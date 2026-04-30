import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import session from "express-session";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { WebSocketServer, WebSocket } from "ws";
import multer from "multer";
import path from "path";
import fs from "fs";

// Multer config for local file uploads
const uploadsDir = path.resolve(import.meta.dirname, "..", "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadsDir),
    filename: (_req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, uniqueSuffix + path.extname(file.originalname));
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp|pdf/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    cb(null, ext && mime);
  },
});

const customDesignsDir = path.resolve(uploadsDir, "custom-designs");
if (!fs.existsSync(customDesignsDir)) {
  fs.mkdirSync(customDesignsDir, { recursive: true });
}

const customUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, customDesignsDir),
    filename: (_req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, "custom-" + uniqueSuffix + path.extname(file.originalname));
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Setup Passport Auth
  app.use(session({
    secret: process.env.SESSION_SECRET || 'velvetvibe-secret',
    resave: false,
    saveUninitialized: false,
  }));
  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(new LocalStrategy(async (username, password, done) => {
    try {
      const user = await storage.getUserByUsername(username);
      if (!user || user.password !== password) {
        return done(null, false);
      }
      return done(null, user);
    } catch (err) {
      return done(err);
    }
  }));

  passport.serializeUser((user: any, done) => done(null, user.id));
  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (err) {
      done(err);
    }
  });

  const requireAuth = (req: Request, res: Response, next: NextFunction) => {
    if (req.isAuthenticated()) return next();
    res.status(401).json({ message: "Unauthorized" });
  };

  const requireBusiness = (req: Request, res: Response, next: NextFunction) => {
    if (req.isAuthenticated() && (req.user as any).role === "ROLE_BUSINESS") return next();
    res.status(401).json({ message: "Unauthorized - Business only" });
  };

  // WebSocket for Real-time Chat & Notifications
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  const clients = new Map<number, WebSocket>();

  wss.on('connection', (ws, req) => {
    // Simple mock auth for WS - in production use session cookie
    ws.on('message', (data) => {
      const msg = JSON.parse(data.toString());
      if (msg.type === 'auth') clients.set(msg.userId, ws);
    });
    ws.on('close', () => {
      clients.forEach((client, userId) => {
        if (client === ws) clients.delete(userId);
      });
    });
  });

  const notifyUser = (userId: number, type: string, payload: any) => {
    const client = clients.get(userId);
    if (client && client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify({ type, payload }));
    }
  };

  // File Upload Endpoint
  app.post('/api/upload', requireAuth, upload.single('file'), (req: Request, res: Response) => {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    const fileUrl = `/uploads/${req.file.filename}`;
    res.status(201).json({ url: fileUrl, filename: req.file.filename });
  });

  // Auth Routes
  app.post(api.auth.login.path, passport.authenticate('local'), (req, res) => {
    res.status(200).json(req.user);
  });

  app.post(api.auth.register.path, async (req, res) => {
    try {
      const input = api.auth.register.input.parse(req.body);
      const existing = await storage.getUserByUsername(input.username);
      if (existing) return res.status(400).json({ message: "Username exists" });
      const user = await storage.createUser(input);

      // Auto-create bakery profile for business users
      if (input.role === "ROLE_BUSINESS") {
        await storage.createBakery({
          userId: user.id,
          name: input.username + "'s Bakery",
          description: "A new bakery on VelvetVibe",
          imageUrl: "https://images.unsplash.com/photo-1517433670267-08bbd4be890f?w=500&q=80",
          address: "Update your address",
          city: "Update city",
          pincode: "000000",
          contactNumber: "0000000000",
          isShopOpen: false,
          deliveryRadiusKm: "5.00",
        });
      }

      req.login(user, (err) => {
        if (err) throw err;
        res.status(201).json(user);
      });
    } catch (err) {
      res.status(400).json({ message: "Invalid request" });
    }
  });

  app.post(api.auth.logout.path, (req, res) => {
    req.logout(() => res.status(200).json({ message: "Logged out" }));
  });

  app.get(api.auth.me.path, requireAuth, (req, res) => res.json(req.user));

  // Bakeries
  app.get(api.bakeries.list.path, async (req, res) => {
    const { city, pincode } = req.query;
    const bakeriesList = await storage.getBakeries(city as string, pincode as string);
    res.json(bakeriesList);
  });

  app.get(api.bakeries.get.path, async (req, res) => {
    const bakery = await storage.getBakery(Number(req.params.id));
    if (!bakery) return res.status(404).json({ message: "Not found" });
    res.json(bakery);
  });

  app.get(api.bakeries.mine.path, requireBusiness, async (req, res) => {
    const user = req.user as any;
    const bakery = await storage.getBakeryByUserId(user.id);
    if (!bakery) return res.status(404).json({ message: "No shop profile" });
    res.json(bakery);
  });

  app.patch(api.bakeries.update.path, requireBusiness, async (req, res) => {
    const user = req.user as any;
    const bakery = await storage.getBakeryByUserId(user.id);
    if (!bakery) return res.status(404).json({ message: "Not found" });
    const updated = await storage.updateBakery(bakery.id, req.body);
    res.json(updated);
  });

  // Products
  app.get(api.products.get.path, async (req, res) => {
    const product = await storage.getProduct(Number(req.params.id));
    if (!product) return res.status(404).json({ message: "Not found" });
    res.json(product);
  });

  app.get(api.products.getBySlug.path, async (req, res) => {
    const product = await storage.getProductBySlug(req.params.slug);
    if (!product) return res.status(404).json({ message: "Not found" });
    res.json(product);
  });

  app.get(api.products.list.path, async (req, res) => {
    const { bakeryId, category, isEggless, search } = req.query;
    const productsList = await storage.getProducts({
      bakeryId: bakeryId ? Number(bakeryId) : undefined,
      category: category as string,
      isEggless: isEggless === 'true',
      search: search as string,
    });
    res.json(productsList);
  });

  app.post(api.products.create.path, requireBusiness, async (req, res) => {
    const user = req.user as any;
    const bakery = await storage.getBakeryByUserId(user.id);
    if (!bakery) return res.status(400).json({ message: "Shop required" });
    const product = await storage.createProduct({ ...req.body, bakeryId: bakery.id });
    res.status(201).json(product);
  });

  app.patch(api.products.update.path, requireBusiness, async (req, res) => {
    const product = await storage.updateProduct(Number(req.params.id), req.body);
    res.json(product);
  });

  app.post('/api/products/validate-cart', async (req, res) => {
    const { items } = req.body;
    if (!Array.isArray(items)) return res.status(400).json({ message: "Invalid items" });
    const results = await Promise.all(items.map(async (item: any) => {
      const product = await storage.getProduct(item.productId);
      return {
        productId: item.productId,
        inStock: product ? !product.isOutOfStock : false,
        currentPrice: product?.price
      };
    }));
    res.json(results);
  });

  // Orders
  app.get(api.orders.list.path, requireAuth, async (req, res) => {
    const user = req.user as any;
    if (user.role === 'ROLE_BUSINESS') {
      const bakery = await storage.getBakeryByUserId(user.id);
      if (!bakery) return res.json([]);
      const orders = await storage.getOrdersByBakery(bakery.id);
      res.json(orders);
    } else {
      const orders = await storage.getOrdersByUser(user.id);
      res.json(orders);
    }
  });

  app.post(api.orders.create.path, requireAuth, async (req, res) => {
    const user = req.user as any;
    const order = await storage.createOrder(user.id, req.body);
    const bakery = await storage.getBakery(order.bakeryId);
    if (bakery) notifyUser(bakery.userId, 'NEW_ORDER', order);
    res.status(201).json(order);
  });

  app.post('/api/custom-cakes', requireAuth, customUpload.single('image'), async (req, res) => {
    try {
      const user = req.user as any;
      const data = JSON.parse(req.body.data);
      // Validate with schema (manual since it's multipart)
      // For brevity, we assume the data is correct or add a zod check

      const totalAmount = Number(data.customDetails.basePrice) + Number(data.customDetails.premiumTotal);
      const commissionAmount = totalAmount * 0.10;

      const orderData = {
        ...data.order,
        userId: user.id,
        bakeryId: data.bakeryId,
        totalAmount: totalAmount.toString(),
        commissionAmount: commissionAmount.toString(),
        status: "Received",
      };

      // We need a way to create the base order without items if it's purely custom
      // Or we can just insert into orders table directly using db (but better via storage)
      // I'll add a temporary direct db insert or extend storage.

      const order = await storage.createOrder(user.id, {
        bakeryId: data.bakeryId,
        order: data.order,
        items: [] // Custom cakes don't necessarily have catalog items
      });

      await storage.createCustomOrder(order.id, {
        ...data.customDetails,
        imageUrl: req.file ? `/uploads/custom-designs/${req.file.filename}` : null,
      });

      const bakery = await storage.getBakery(order.bakeryId);
      if (bakery) notifyUser(bakery.userId, 'NEW_ORDER', order);

      res.status(201).json(order);
    } catch (err) {
      console.error(err);
      res.status(400).json({ message: "Invalid custom cake request" });
    }
  });

  app.patch(api.orders.updateStatus.path, requireBusiness, async (req, res) => {
    const order = await storage.updateOrderStatus(Number(req.params.id), req.body.status);
    if (order) notifyUser(order.userId, 'ORDER_UPDATE', order);
    res.json(order);
  });

  // Reviews
  app.get(api.reviews.list.path, async (req, res) => {
    const reviewsList = await storage.getReviewsByBakery(Number(req.query.bakeryId));
    res.json(reviewsList);
  });

  app.post(api.reviews.create.path, requireAuth, async (req, res) => {
    const user = req.user as any;
    const review = await storage.createReview({ ...req.body, userId: user.id });
    res.status(201).json(review);
  });

  // Chat
  app.get(api.chat.list.path, requireAuth, async (req, res) => {
    const user = req.user as any;
    const msgs = await storage.getMessages(user.id, Number(req.params.otherUserId));
    res.json(msgs);
  });

  app.post(api.chat.send.path, requireAuth, async (req, res) => {
    const user = req.user as any;
    const msg = await storage.createMessage({ ...req.body, senderId: user.id });
    notifyUser(msg.receiverId, 'NEW_MESSAGE', msg);
    res.status(201).json(msg);
  });

  // Seed
  seedDatabase().catch(console.error);

  return httpServer;
}

async function seedDatabase() {
  const existing = await storage.getBakeries();
  if (existing.length === 0) {
    const bUser = await storage.createUser({ username: "bakery1", password: "password", role: "ROLE_BUSINESS" });
    const cUser = await storage.createUser({ username: "customer1", password: "password", role: "ROLE_CUSTOMER" });

    const bakery = await storage.createBakery({
      userId: bUser.id,
      name: "Velvet Delights",
      description: "A premium artisanal bakery.",
      imageUrl: "https://images.unsplash.com/photo-1517433670267-08bbd4be890f?w=500&q=80",
      address: "123 Bakery Lane",
      city: "Mumbai",
      pincode: "400001",
      contactNumber: "9876543210",
      isShopOpen: true,
      deliveryRadiusKm: "10.00"
    });

    await storage.createProduct({
      bakeryId: bakery.id,
      name: "Chocolate Truffle Cake",
      slug: "chocolate-truffle-cake",
      description: "Rich dark chocolate with silky ganache.",
      price: "850.00",
      imageUrl: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500&q=80",
      category: "Cakes",
      flavor: "Chocolate",
      occasion: "Birthday",
      isEggless: true,
      weight: "1kg",
      isOutOfStock: false
    });
  }
}

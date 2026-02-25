import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import session from "express-session";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { WebSocketServer, WebSocket } from "ws";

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
      for (const [userId, client] of clients.entries()) {
        if (client === ws) clients.delete(userId);
      }
    });
  });

  const notifyUser = (userId: number, type: string, payload: any) => {
    const client = clients.get(userId);
    if (client && client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify({ type, payload }));
    }
  };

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
  app.get(api.products.list.path, async (req, res) => {
    const productsList = await storage.getProducts(req.query.bakeryId ? Number(req.query.bakeryId) : undefined);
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

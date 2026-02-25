import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import session from "express-session";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";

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
      if (!user || user.password !== password) { // Plain text password for demo prototype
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

  const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
    if (req.isAuthenticated() && (req.user as any).role === "admin") return next();
    res.status(401).json({ message: "Unauthorized - Admin only" });
  };

  // Auth Routes
  app.post(api.auth.login.path, passport.authenticate('local'), (req, res) => {
    res.status(200).json(req.user);
  });

  app.post(api.auth.register.path, async (req, res) => {
    try {
      const input = api.auth.register.input.parse(req.body);
      const existing = await storage.getUserByUsername(input.username);
      if (existing) {
        return res.status(400).json({ message: "Username already exists" });
      }
      const user = await storage.createUser(input);
      req.login(user, (err) => {
        if (err) throw err;
        res.status(201).json(user);
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      } else {
        res.status(400).json({ message: "Invalid request" });
      }
    }
  });

  app.post(api.auth.logout.path, (req, res) => {
    req.logout(() => {
      res.status(200).json({ message: "Logged out" });
    });
  });

  app.get(api.auth.me.path, requireAuth, (req, res) => {
    res.status(200).json(req.user);
  });

  // Products
  app.get(api.products.list.path, async (req, res) => {
    let products = await storage.getProducts();
    const { category, flavor, occasion, isEggless, search } = req.query;
    
    if (category) products = products.filter(p => p.category.toLowerCase() === String(category).toLowerCase());
    if (flavor) products = products.filter(p => p.flavor.toLowerCase() === String(flavor).toLowerCase());
    if (occasion) products = products.filter(p => p.occasion.toLowerCase() === String(occasion).toLowerCase());
    if (isEggless === 'true') products = products.filter(p => p.isEggless === true);
    if (search) products = products.filter(p => p.name.toLowerCase().includes(String(search).toLowerCase()));

    res.json(products);
  });

  app.get(api.products.get.path, async (req, res) => {
    const product = await storage.getProduct(Number(req.params.id));
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  });

  app.post(api.products.create.path, requireAdmin, async (req, res) => {
    try {
      const input = api.products.create.input.parse(req.body);
      const product = await storage.createProduct(input);
      res.status(201).json(product);
    } catch (err) {
      res.status(400).json({ message: "Invalid request" });
    }
  });

  // Orders
  app.get(api.orders.list.path, requireAuth, async (req, res) => {
    const user = req.user as any;
    if (user.role === 'admin') {
      const orders = await storage.getAllOrders();
      res.json(orders);
    } else {
      const orders = await storage.getOrdersByUser(user.id);
      res.json(orders);
    }
  });

  app.post(api.orders.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.orders.create.input.parse(req.body);
      const user = req.user as any;
      const order = await storage.createOrder(user.id, input);
      res.status(201).json(order);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(400).json({ message: "Invalid request" });
      }
    }
  });

  app.patch(api.orders.updateStatus.path, requireAdmin, async (req, res) => {
    try {
      const input = api.orders.updateStatus.input.parse(req.body);
      const order = await storage.updateOrderStatus(Number(req.params.id), input.status);
      if (!order) return res.status(404).json({ message: "Order not found" });
      res.json(order);
    } catch (err) {
      res.status(400).json({ message: "Invalid request" });
    }
  });

  // Wishlist
  app.get(api.wishlist.list.path, requireAuth, async (req, res) => {
    const user = req.user as any;
    const wishlist = await storage.getUserWishlist(user.id);
    res.json(wishlist);
  });

  app.post(api.wishlist.toggle.path, requireAuth, async (req, res) => {
    try {
      const input = api.wishlist.toggle.input.parse(req.body);
      const user = req.user as any;
      const isWishlisted = await storage.toggleWishlist(user.id, input.productId);
      res.json({ isWishlisted });
    } catch (err) {
      res.status(400).json({ message: "Invalid request" });
    }
  });

  // Admin Analytics
  app.get(api.admin.analytics.path, requireAdmin, async (req, res) => {
    const analytics = await storage.getAnalytics();
    res.json(analytics);
  });

  // Seed database
  seedDatabase().catch(console.error);

  return httpServer;
}

async function seedDatabase() {
  const existing = await storage.getProducts();
  if (existing.length === 0) {
    // Create admin user
    await storage.createUser({
      username: "admin",
      password: "password",
      role: "admin"
    });
    
    // Create normal user
    await storage.createUser({
      username: "user",
      password: "password",
      role: "user"
    });

    // Create products
    await storage.createProduct({
      name: "Truffle Chocolate Cake",
      description: "Rich and dense truffle chocolate cake.",
      price: "699.00",
      imageUrl: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500&q=80",
      category: "Cakes",
      flavor: "Chocolate",
      occasion: "Birthday",
      isEggless: false,
      weight: "0.5kg"
    });

    await storage.createProduct({
      name: "Eggless Black Forest",
      description: "Classic black forest cake, completely eggless.",
      price: "549.00",
      imageUrl: "https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?w=500&q=80",
      category: "Cakes",
      flavor: "Black Forest",
      occasion: "Anniversary",
      isEggless: true,
      weight: "0.5kg"
    });

    await storage.createProduct({
      name: "Red Velvet Jar",
      description: "A cute little jar filled with red velvet goodness.",
      price: "199.00",
      imageUrl: "https://images.unsplash.com/photo-1616541823729-00fe0aacd32c?w=500&q=80",
      category: "Desserts",
      flavor: "Red Velvet",
      occasion: "Casual",
      isEggless: true,
      weight: "0.2kg"
    });

    await storage.createProduct({
      name: "Strawberry Dream Cake",
      description: "Fresh strawberries blended with cream.",
      price: "799.00",
      imageUrl: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=500&q=80",
      category: "Cakes",
      flavor: "Strawberry",
      occasion: "Anniversary",
      isEggless: false,
      weight: "1kg"
    });
  }
}

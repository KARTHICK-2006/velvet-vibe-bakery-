import { db } from "./db";
import {
  users, products, orders, orderItems, wishlists, bakeries, reviews, messages, customOrders,
  type User, type InsertUser,
  type Product, type InsertProduct,
  type Order, type InsertOrder,
  type OrderItem, type InsertOrderItem,
  type Wishlist, type InsertWishlist,
  type CheckoutRequest, type OrderWithItems,
  type Bakery, type InsertBakery,
  type Review, type InsertReview,
  type Message, type InsertMessage,
  type CustomOrder, type InsertCustomOrder
} from "@shared/schema";
import { eq, and, desc, or, sql } from "drizzle-orm";
import { generateSlug } from "@shared/slug-util";

export interface IStorage {
  // Auth
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Bakeries
  getBakeries(city?: string, pincode?: string): Promise<Bakery[]>;
  getBakery(id: number): Promise<Bakery | undefined>;
  getBakeryByUserId(userId: number): Promise<Bakery | undefined>;
  createBakery(bakery: InsertBakery): Promise<Bakery>;
  updateBakery(id: number, bakery: Partial<InsertBakery>): Promise<Bakery>;

  // Products
  getProducts(filters?: {
    bakeryId?: number;
    category?: string;
    isEggless?: boolean;
    search?: string;
  }): Promise<Product[]>;
  getProduct(id: number): Promise<Product | undefined>;
  getProductBySlug(slug: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: number, product: Partial<InsertProduct>): Promise<Product>;


  // Orders
  getOrdersByUser(userId: number): Promise<OrderWithItems[]>;
  getOrdersByBakery(bakeryId: number): Promise<OrderWithItems[]>;
  createOrder(userId: number, req: CheckoutRequest): Promise<OrderWithItems>;
  updateOrderStatus(orderId: number, status: string): Promise<Order | undefined>;

  // Reviews
  getReviewsByBakery(bakeryId: number): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;

  // Chat
  getMessages(userId1: number, userId2: number): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;

  // Wishlist
  getUserWishlist(userId: number): Promise<Product[]>;
  toggleWishlist(userId: number, productId: number): Promise<boolean>;

  // Custom Orders
  getCustomOrder(orderId: number): Promise<CustomOrder | undefined>;
  createCustomOrder(orderId: number, custom: InsertCustomOrder): Promise<CustomOrder>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [created] = await db.insert(users).values(user).returning();
    return created;
  }

  async getBakeries(city?: string, pincode?: string): Promise<Bakery[]> {
    let query = db.select().from(bakeries);
    if (city) return await query.where(eq(bakeries.city, city));
    if (pincode) return await query.where(eq(bakeries.pincode, pincode));
    return await query;
  }

  async getBakery(id: number): Promise<Bakery | undefined> {
    const [bakery] = await db.select().from(bakeries).where(eq(bakeries.id, id));
    return bakery;
  }

  async getBakeryByUserId(userId: number): Promise<Bakery | undefined> {
    const [bakery] = await db.select().from(bakeries).where(eq(bakeries.userId, userId));
    return bakery;
  }

  async createBakery(bakery: InsertBakery): Promise<Bakery> {
    const [created] = await db.insert(bakeries).values(bakery).returning();
    return created;
  }

  async updateBakery(id: number, bakery: Partial<InsertBakery>): Promise<Bakery> {
    const [updated] = await db.update(bakeries).set(bakery).where(eq(bakeries.id, id)).returning();
    return updated;
  }

  async getProducts(filters?: {
    bakeryId?: number;
    category?: string;
    isEggless?: boolean;
    search?: string;
  }): Promise<Product[]> {
    let query = db.select().from(products);
    const conditions = [];

    if (filters?.bakeryId) {
      conditions.push(eq(products.bakeryId, filters.bakeryId));
    }

    if (filters?.category && filters.category !== "All") {
      conditions.push(sql`lower(${products.category}) = ${filters.category.toLowerCase()}`);
    }

    if (filters?.isEggless) {
      conditions.push(eq(products.isEggless, true));
    }

    if (filters?.search) {
      conditions.push(sql`lower(${products.name}) LIKE ${'%' + filters.search.toLowerCase() + '%'}`);
    }

    if (conditions.length > 0) {
      return await query.where(and(...conditions));
    }

    return await query;
  }

  async getProduct(id: number): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async getProductBySlug(slug: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.slug, slug));
    return product;
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const productSlug = generateSlug(product.name);
    const [created] = await db.insert(products).values({ ...product, slug: productSlug }).returning();
    return created;
  }

  async updateProduct(id: number, product: Partial<InsertProduct>): Promise<Product> {
    const [updated] = await db.update(products).set(product).where(eq(products.id, id)).returning();
    return updated;
  }

  async getOrdersByUser(userId: number): Promise<OrderWithItems[]> {
    const userOrders = await db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));
    return this._fetchItemsForOrders(userOrders);
  }

  async getOrdersByBakery(bakeryId: number): Promise<OrderWithItems[]> {
    const bakeryOrders = await db.select().from(orders).where(eq(orders.bakeryId, bakeryId)).orderBy(desc(orders.createdAt));
    return this._fetchItemsForOrders(bakeryOrders);
  }

  private async _fetchItemsForOrders(orderList: Order[]): Promise<OrderWithItems[]> {
    const result: OrderWithItems[] = [];
    for (const o of orderList) {
      const items = await db.select().from(orderItems).where(eq(orderItems.orderId, o.id));
      const itemsWithProduct = await Promise.all(items.map(async item => {
        const [product] = await db.select().from(products).where(eq(products.id, item.productId));
        return { ...item, product };
      }));
      const [bakery] = await db.select().from(bakeries).where(eq(bakeries.id, o.bakeryId));
      const [user] = await db.select().from(users).where(eq(users.id, o.userId));
      const [customOrderData] = await db.select().from(customOrders).where(eq(customOrders.orderId, o.id));
      result.push({ ...o, items: itemsWithProduct, bakery, user, customOrder: customOrderData });
    }
    return result;
  }

  async createOrder(userId: number, req: CheckoutRequest): Promise<OrderWithItems> {
    let totalAmount = 0;
    for (const item of req.items) {
      totalAmount += Number(item.price) * item.quantity;
    }
    const commissionAmount = totalAmount * 0.10; // 10% Platform Commission

    const [order] = await db.insert(orders).values({
      ...req.order,
      userId,
      bakeryId: req.bakeryId,
      totalAmount: totalAmount.toString(),
      commissionAmount: commissionAmount.toString(),
      status: "Received",
    }).returning();

    const createdItems = [];
    for (const item of req.items) {
      const [orderItem] = await db.insert(orderItems).values({
        ...item,
        orderId: order.id,
      }).returning();
      createdItems.push(orderItem);
    }

    const itemsWithProduct = await Promise.all(createdItems.map(async item => {
      const [product] = await db.select().from(products).where(eq(products.id, item.productId));
      return { ...item, product };
    }));

    const [bakery] = await db.select().from(bakeries).where(eq(bakeries.id, order.bakeryId));
    const [user] = await db.select().from(users).where(eq(users.id, order.userId));

    return { ...order, items: itemsWithProduct, bakery, user };
  }

  async updateOrderStatus(orderId: number, status: string): Promise<Order | undefined> {
    const [updated] = await db.update(orders).set({ status }).where(eq(orders.id, orderId)).returning();
    return updated;
  }

  async getReviewsByBakery(bakeryId: number): Promise<Review[]> {
    return await db.select().from(reviews).where(eq(reviews.bakeryId, bakeryId)).orderBy(desc(reviews.createdAt));
  }

  async createReview(review: InsertReview): Promise<Review> {
    const [created] = await db.insert(reviews).values(review).returning();
    return created;
  }

  async getMessages(userId1: number, userId2: number): Promise<Message[]> {
    return await db.select().from(messages).where(
      or(
        and(eq(messages.senderId, userId1), eq(messages.receiverId, userId2)),
        and(eq(messages.senderId, userId2), eq(messages.receiverId, userId1))
      )
    ).orderBy(desc(messages.createdAt));
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const [created] = await db.insert(messages).values(message).returning();
    return created;
  }

  async getUserWishlist(userId: number): Promise<Product[]> {
    const list = await db.select().from(wishlists).where(eq(wishlists.userId, userId));
    const wishlistProducts = [];
    for (const item of list) {
      const [p] = await db.select().from(products).where(eq(products.id, item.productId));
      if (p) wishlistProducts.push(p);
    }
    return wishlistProducts;
  }

  async toggleWishlist(userId: number, productId: number): Promise<boolean> {
    const [existing] = await db.select().from(wishlists)
      .where(and(eq(wishlists.userId, userId), eq(wishlists.productId, productId)));

    if (existing) {
      await db.delete(wishlists).where(eq(wishlists.id, existing.id));
      return false;
    } else {
      await db.insert(wishlists).values({ userId, productId });
      return true;
    }
  }

  async getCustomOrder(orderId: number): Promise<CustomOrder | undefined> {
    const [custom] = await db.select().from(customOrders).where(eq(customOrders.orderId, orderId));
    return custom;
  }

  async createCustomOrder(orderId: number, custom: InsertCustomOrder): Promise<CustomOrder> {
    const [created] = await db.insert(customOrders).values({ ...custom, orderId }).returning();
    return created;
  }
}

export const storage = new DatabaseStorage();

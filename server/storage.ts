import { db } from "./db";
import {
  users, products, orders, orderItems, wishlists,
  type User, type InsertUser,
  type Product, type InsertProduct,
  type Order, type InsertOrder,
  type OrderItem, type InsertOrderItem,
  type Wishlist, type InsertWishlist,
  type CheckoutRequest, type OrderWithItems
} from "@shared/schema";
import { eq, and, desc, sql } from "drizzle-orm";

export interface IStorage {
  // Auth
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Products
  getProducts(): Promise<Product[]>;
  getProduct(id: number): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;

  // Orders
  getOrdersByUser(userId: number): Promise<OrderWithItems[]>;
  getAllOrders(): Promise<OrderWithItems[]>;
  createOrder(userId: number, req: CheckoutRequest): Promise<OrderWithItems>;
  updateOrderStatus(orderId: number, status: string): Promise<Order | undefined>;

  // Wishlist
  getUserWishlist(userId: number): Promise<Product[]>;
  toggleWishlist(userId: number, productId: number): Promise<boolean>;

  // Admin
  getAnalytics(): Promise<any>;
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

  async getProducts(): Promise<Product[]> {
    return await db.select().from(products);
  }

  async getProduct(id: number): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const [created] = await db.insert(products).values(product).returning();
    return created;
  }

  async getOrdersByUser(userId: number): Promise<OrderWithItems[]> {
    const userOrders = await db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));
    return this._fetchItemsForOrders(userOrders);
  }

  async getAllOrders(): Promise<OrderWithItems[]> {
    const allOrders = await db.select().from(orders).orderBy(desc(orders.createdAt));
    return this._fetchItemsForOrders(allOrders);
  }

  private async _fetchItemsForOrders(orderList: Order[]): Promise<OrderWithItems[]> {
    const result: OrderWithItems[] = [];
    for (const o of orderList) {
      const items = await db.select().from(orderItems).where(eq(orderItems.orderId, o.id));
      const itemsWithProduct = await Promise.all(items.map(async item => {
        const [product] = await db.select().from(products).where(eq(products.id, item.productId));
        return { ...item, product };
      }));
      result.push({ ...o, items: itemsWithProduct });
    }
    return result;
  }

  async createOrder(userId: number, req: CheckoutRequest): Promise<OrderWithItems> {
    // Calculate total amount
    let totalAmount = 0;
    for (const item of req.items) {
      totalAmount += Number(item.price) * item.quantity;
    }

    const [order] = await db.insert(orders).values({
      ...req.order,
      userId,
      totalAmount: totalAmount.toString(),
      status: "pending",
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

    return { ...order, items: itemsWithProduct };
  }

  async updateOrderStatus(orderId: number, status: string): Promise<Order | undefined> {
    const [updated] = await db.update(orders)
      .set({ status })
      .where(eq(orders.id, orderId))
      .returning();
    return updated;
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

  async getAnalytics(): Promise<any> {
    const allOrders = await db.select().from(orders);
    const totalOrders = allOrders.length;
    const totalRevenue = allOrders.reduce((sum, order) => sum + Number(order.totalAmount), 0);
    
    // Group by date
    const salesMap = new Map<string, number>();
    allOrders.forEach(o => {
      if (o.createdAt) {
        const date = o.createdAt.toISOString().split('T')[0];
        salesMap.set(date, (salesMap.get(date) || 0) + Number(o.totalAmount));
      }
    });
    
    const salesByDay = Array.from(salesMap.entries()).map(([date, amount]) => ({ date, amount })).slice(-7);

    const recentOrders = await db.select().from(orders).orderBy(desc(orders.createdAt)).limit(5);

    return {
      totalRevenue: totalRevenue.toFixed(2),
      totalOrders,
      recentOrders,
      salesByDay
    };
  }
}

export const storage = new DatabaseStorage();

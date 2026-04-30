import { pgTable, text, serial, integer, boolean, timestamp, jsonb, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("ROLE_CUSTOMER"), // ROLE_CUSTOMER or ROLE_BUSINESS
});

export const bakeries = pgTable("bakeries", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  description: text("description").notNull(),
  imageUrl: text("image_url").notNull(),
  address: text("address").notNull(),
  city: text("city").notNull(),
  pincode: text("pincode").notNull(),
  gstin: text("gstin"),
  fssai: text("fssai"),
  contactNumber: text("contact_number").notNull(),
  isShopOpen: boolean("is_shop_open").notNull().default(true),
  locationCoords: text("location_coords"), // Store as string "lat,lng"
  deliveryRadiusKm: decimal("delivery_radius_km", { precision: 5, scale: 2 }).notNull().default("5.00"),
});

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  bakeryId: integer("bakery_id").notNull().references(() => bakeries.id),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  imageUrl: text("image_url").notNull(),
  category: text("category").notNull(),
  flavor: text("flavor").notNull(),
  occasion: text("occasion").notNull(),
  isEggless: boolean("is_eggless").notNull().default(false),
  weight: text("weight").notNull(),
  isOutOfStock: boolean("is_out_of_stock").notNull().default(false),
});


export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  bakeryId: integer("bakery_id").notNull().references(() => bakeries.id),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  commissionAmount: decimal("commission_amount", { precision: 10, scale: 2 }).notNull(),
  status: text("status").notNull().default("Received"), // Received, Baking, Out for Delivery, Delivered
  deliveryDate: text("delivery_date").notNull(),
  deliverySlot: text("delivery_slot").notNull(),
  deliveryPincode: text("delivery_pincode").notNull(),
  referenceImage: text("reference_image"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const customOrders = pgTable("custom_orders", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull().references(() => orders.id),
  shape: text("shape").notNull(),
  flavorProfile: text("flavor_profile").notNull(),
  instructionText: text("instruction_text"),
  imageUrl: text("image_url"),
  basePrice: decimal("base_price", { precision: 10, scale: 2 }).notNull(),
  premiumTotal: decimal("premium_total", { precision: 10, scale: 2 }).notNull(),
});

export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull().references(() => orders.id),
  productId: integer("product_id").notNull().references(() => products.id),
  quantity: integer("quantity").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  customization: jsonb("customization"),
});

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  bakeryId: integer("bakery_id").notNull().references(() => bakeries.id),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  senderId: integer("sender_id").notNull().references(() => users.id),
  receiverId: integer("receiver_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const wishlists = pgTable("wishlists", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  productId: integer("product_id").notNull().references(() => products.id),
});

// Base schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertBakerySchema = createInsertSchema(bakeries).omit({ id: true });
export const insertProductSchema = createInsertSchema(products).omit({ id: true });
export const insertOrderSchema = createInsertSchema(orders).omit({ id: true, createdAt: true });
export const insertOrderItemSchema = createInsertSchema(orderItems).omit({ id: true });
export const insertReviewSchema = createInsertSchema(reviews).omit({ id: true, createdAt: true });
export const insertMessageSchema = createInsertSchema(messages).omit({ id: true, createdAt: true });
export const insertWishlistSchema = createInsertSchema(wishlists).omit({ id: true });
export const insertCustomOrderSchema = createInsertSchema(customOrders).omit({ id: true });

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Bakery = typeof bakeries.$inferSelect;
export type InsertBakery = z.infer<typeof insertBakerySchema>;
export type Product = typeof products.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type OrderItem = typeof orderItems.$inferSelect;
export type InsertOrderItem = z.infer<typeof insertOrderItemSchema>;
export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Wishlist = typeof wishlists.$inferSelect;
export type InsertWishlist = z.infer<typeof insertWishlistSchema>;
export type CustomOrder = typeof customOrders.$inferSelect;
export type InsertCustomOrder = z.infer<typeof insertCustomOrderSchema>;

// Complex Request/Response schemas
export const checkoutRequestSchema = z.object({
  bakeryId: z.number(),
  order: insertOrderSchema.omit({ userId: true, bakeryId: true, totalAmount: true, commissionAmount: true }),
  items: z.array(insertOrderItemSchema.omit({ orderId: true })),
});
export type CheckoutRequest = z.infer<typeof checkoutRequestSchema>;

export type OrderWithItems = Order & {
  items: (OrderItem & { product: Product })[],
  bakery: Bakery,
  user: User,
  customOrder?: CustomOrder
};

export const customCakeRequestSchema = z.object({
  bakeryId: z.number(),
  order: insertOrderSchema.omit({ userId: true, bakeryId: true, totalAmount: true, commissionAmount: true }),
  customDetails: insertCustomOrderSchema.omit({ orderId: true }),
});
export type CustomCakeRequest = z.infer<typeof customCakeRequestSchema>;

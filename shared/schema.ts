import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, json, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const boxes = pgTable("boxes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  capacity: integer("capacity").notNull(), // in grams
  sections: integer("sections").notNull(),
  imageUrl: text("image_url"),
  isPopular: boolean("is_popular").default(false),
  isAiPick: boolean("is_ai_pick").default(false),
  isPremium: boolean("is_premium").default(false),
});

export const sweets = pgTable("sweets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category"), // milk-based, dry-fruits, traditional, sugar-free
  pricePerWeight: decimal("price_per_weight", { precision: 10, scale: 2 }).notNull(), // per 100g
  pricePerPiece: decimal("price_per_piece", { precision: 10, scale: 2 }).notNull(),
  weightPerPiece: integer("weight_per_piece").notNull(), // in grams
  imageUrl: text("image_url"),
  isPopular: boolean("is_popular").default(false),
  isAiPick: boolean("is_ai_pick").default(false),
  isPremium: boolean("is_premium").default(false),
});

export const customBoxes = pgTable("custom_boxes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  boxId: varchar("box_id").notNull().references(() => boxes.id),
  selectedSweets: json("selected_sweets").$type<SelectedSweet[]>().notNull(),
  totalPrice: decimal("total_price", { precision: 10, scale: 2 }).notNull(),
  totalWeight: integer("total_weight").notNull(), // in grams
  aiDescription: text("ai_description"),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

// Zod schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertBoxSchema = createInsertSchema(boxes).omit({
  id: true,
});

export const insertSweetSchema = createInsertSchema(sweets).omit({
  id: true,
});

export const selectedSweetSchema = z.object({
  sweetId: z.string(),
  quantity: z.number().min(1),
  unit: z.enum(['piece', 'weight']),
  price: z.number(),
  weight: z.number(),
});

export const insertCustomBoxSchema = createInsertSchema(customBoxes).omit({
  id: true,
  createdAt: true,
}).extend({
  selectedSweets: z.array(selectedSweetSchema),
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Box = typeof boxes.$inferSelect;
export type InsertBox = z.infer<typeof insertBoxSchema>;

export type Sweet = typeof sweets.$inferSelect;
export type InsertSweet = z.infer<typeof insertSweetSchema>;

export type SelectedSweet = z.infer<typeof selectedSweetSchema>;
export type CustomBox = typeof customBoxes.$inferSelect;
export type InsertCustomBox = z.infer<typeof insertCustomBoxSchema>;

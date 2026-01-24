import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export * from "./models/chat";

export const clusters = pgTable("clusters", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  // For simplicity, we'll store kubeconfig/token as text. In a real app, encrypt this!
  kubeconfig: text("kubeconfig"), 
  token: text("token"),
  endpoint: text("endpoint"), // API server URL
  status: text("status").default("unknown"), // unknown, active, error
  version: text("version"),
  lastSeen: timestamp("last_seen"),
});

export const insertClusterSchema = createInsertSchema(clusters).omit({ 
  id: true, 
  lastSeen: true,
  status: true,
  version: true 
});

export type Cluster = typeof clusters.$inferSelect;
export type InsertCluster = z.infer<typeof insertClusterSchema>;

export type CreateClusterRequest = InsertCluster;
export type UpdateClusterRequest = Partial<InsertCluster>;

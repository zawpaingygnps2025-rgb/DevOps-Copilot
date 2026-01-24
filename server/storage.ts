import { db } from "./db";
import { clusters, type InsertCluster, type UpdateClusterRequest, type Cluster } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  // Cluster operations
  getClusters(): Promise<Cluster[]>;
  getCluster(id: number): Promise<Cluster | undefined>;
  createCluster(cluster: InsertCluster): Promise<Cluster>;
  updateCluster(id: number, updates: UpdateClusterRequest): Promise<Cluster>;
  deleteCluster(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getClusters(): Promise<Cluster[]> {
    return await db.select().from(clusters);
  }

  async getCluster(id: number): Promise<Cluster | undefined> {
    const [cluster] = await db.select().from(clusters).where(eq(clusters.id, id));
    return cluster;
  }

  async createCluster(insertCluster: InsertCluster): Promise<Cluster> {
    const [cluster] = await db.insert(clusters).values(insertCluster).returning();
    return cluster;
  }

  async updateCluster(id: number, updates: UpdateClusterRequest): Promise<Cluster> {
    const [cluster] = await db.update(clusters)
      .set(updates)
      .where(eq(clusters.id, id))
      .returning();
    return cluster;
  }

  async deleteCluster(id: number): Promise<void> {
    await db.delete(clusters).where(eq(clusters.id, id));
  }
}

export const storage = new DatabaseStorage();

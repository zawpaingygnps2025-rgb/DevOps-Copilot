import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { registerChatRoutes } from "./replit_integrations/chat";
import { K8sClient } from "./lib/k8s";
import { chatStorage } from "./replit_integrations/chat/storage";

async function seedData() {
  const existingClusters = await storage.getClusters();
  if (existingClusters.length === 0) {
    await storage.createCluster({
      name: "Production Cluster",
      endpoint: "https://k8s-api.example.com",
      token: "mock-token",
      status: "active",
      version: "v1.28.2",
    });
    await storage.createCluster({
      name: "Staging Cluster",
      endpoint: "https://staging-k8s.example.com",
      token: "mock-token",
      status: "error", 
      version: "v1.27.5",
    });
  }

  const existingConvos = await chatStorage.getAllConversations();
  if (existingConvos.length === 0) {
    const convo = await chatStorage.createConversation("Welcome");
    await chatStorage.createMessage(convo.id, "assistant", "Hello! I'm your K8s DevOps Copilot. I can help you troubleshoot issues, check logs, and manage your clusters. Ask me anything, like 'Why is my pod crashing?'");
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Register Chat Integration Routes
  registerChatRoutes(app);

  // Seed Data
  seedData().catch(console.error);

  // Cluster Routes
  app.get(api.clusters.list.path, async (req, res) => {
    const clusters = await storage.getClusters();
    res.json(clusters);
  });

  app.get(api.clusters.get.path, async (req, res) => {
    const cluster = await storage.getCluster(Number(req.params.id));
    if (!cluster) {
      return res.status(404).json({ message: 'Cluster not found' });
    }
    res.json(cluster);
  });

  app.post(api.clusters.create.path, async (req, res) => {
    try {
      const input = api.clusters.create.input.parse(req.body);
      
      // Basic validation: ensure either kubeconfig OR (token+endpoint) is provided
      if (!input.kubeconfig && (!input.token || !input.endpoint)) {
         return res.status(400).json({ message: "Either kubeconfig or token+endpoint is required" });
      }

      const cluster = await storage.createCluster(input);
      res.status(201).json(cluster);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete(api.clusters.delete.path, async (req, res) => {
    const id = Number(req.params.id);
    const existing = await storage.getCluster(id);
    if (!existing) {
      return res.status(404).json({ message: "Cluster not found" });
    }
    await storage.deleteCluster(id);
    res.status(204).send();
  });

  app.post(api.clusters.test.path, async (req, res) => {
    const id = Number(req.params.id);
    const cluster = await storage.getCluster(id);
    if (!cluster) {
        return res.status(404).json({ message: "Cluster not found" });
    }

    try {
        const k8s = new K8sClient(cluster.kubeconfig || undefined, cluster.token || undefined, cluster.endpoint || undefined);
        const info = await k8s.getVersion();
        
        // Update cluster status
        await storage.updateCluster(id, { 
            status: 'active', 
            version: info.version,
            lastSeen: new Date()
        });

        res.json({ status: 'active', version: info.version });
    } catch (e) {
        await storage.updateCluster(id, { status: 'error', lastSeen: new Date() });
        res.json({ status: 'error', message: String(e) });
    }
  });

  return httpServer;
}

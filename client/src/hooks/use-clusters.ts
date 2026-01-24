import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertCluster } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useClusters() {
  return useQuery({
    queryKey: [api.clusters.list.path],
    queryFn: async () => {
      const res = await fetch(api.clusters.list.path);
      if (!res.ok) throw new Error("Failed to fetch clusters");
      return api.clusters.list.responses[200].parse(await res.json());
    },
  });
}

export function useCluster(id: number) {
  return useQuery({
    queryKey: [api.clusters.get.path, id],
    enabled: !!id,
    queryFn: async () => {
      const url = buildUrl(api.clusters.get.path, { id });
      const res = await fetch(url);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch cluster");
      return api.clusters.get.responses[200].parse(await res.json());
    },
  });
}

export function useCreateCluster() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertCluster) => {
      const res = await fetch(api.clusters.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      
      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.message || "Failed to create cluster");
      }
      
      return api.clusters.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.clusters.list.path] });
      toast({
        title: "Cluster Added",
        description: "Successfully connected to the Kubernetes cluster.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useDeleteCluster() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.clusters.delete.path, { id });
      const res = await fetch(url, { method: "DELETE" });
      
      if (!res.ok && res.status !== 404) {
        throw new Error("Failed to delete cluster");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.clusters.list.path] });
      toast({
        title: "Cluster Deleted",
        description: "The cluster configuration has been removed.",
      });
    },
  });
}

export function useTestClusterConnection() {
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.clusters.test.path, { id });
      const res = await fetch(url, { method: "POST" });
      
      if (!res.ok) {
        throw new Error("Connection test failed");
      }
      
      return api.clusters.test.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      toast({
        title: "Connection Successful",
        description: `Connected to Kubernetes v${data.version || 'unknown'}`,
        variant: "default", 
        className: "border-green-500/50 bg-green-500/10 text-green-200",
      });
    },
    onError: () => {
      toast({
        title: "Connection Failed",
        description: "Could not reach the cluster API endpoint.",
        variant: "destructive",
      });
    }
  });
}

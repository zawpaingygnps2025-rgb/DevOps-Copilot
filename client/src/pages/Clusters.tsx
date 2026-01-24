import { useClusters, useDeleteCluster, useTestClusterConnection } from "@/hooks/use-clusters";
import { AddClusterDialog } from "@/components/AddClusterDialog";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, Activity, Wifi, WifiOff, MoreVertical } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { motion } from "framer-motion";

export default function Clusters() {
  const { data: clusters, isLoading, error } = useClusters();
  const { mutate: deleteCluster } = useDeleteCluster();
  const { mutate: testConnection, isPending: isTesting } = useTestClusterConnection();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[50vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
          <p className="text-slate-400 font-mono text-sm">Loading clusters...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[50vh] text-center">
        <WifiOff className="w-16 h-16 text-slate-700 mb-4" />
        <h2 className="text-xl font-bold text-white mb-2">Connection Failed</h2>
        <p className="text-slate-400 max-w-md">Unable to fetch cluster configuration. Please check your network settings.</p>
        <Button onClick={() => window.location.reload()} className="mt-6" variant="outline">Retry</Button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Clusters</h1>
          <p className="text-slate-400 mt-1">Manage your Kubernetes environments</p>
        </div>
        <AddClusterDialog />
      </div>

      {!clusters?.length ? (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-900/50 border border-slate-800 rounded-2xl p-12 text-center"
        >
          <div className="w-20 h-20 bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-6 border border-slate-800">
            <Activity className="w-10 h-10 text-slate-700" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">No Clusters Connected</h3>
          <p className="text-slate-400 mb-8 max-w-md mx-auto">
            Connect your first Kubernetes cluster to start diagnosing issues and monitoring health.
          </p>
          <AddClusterDialog />
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {clusters.map((cluster, idx) => (
            <motion.div
              key={cluster.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <Card className="bg-slate-900 border-slate-800 overflow-hidden hover:border-slate-700 transition-colors group">
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                      <Activity className="w-5 h-5" />
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-slate-500 hover:text-white -mr-2 -mt-2">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-slate-900 border-slate-800">
                        <DropdownMenuItem 
                          onClick={() => testConnection(cluster.id)}
                          className="text-slate-200 hover:bg-slate-800 focus:bg-slate-800 cursor-pointer"
                        >
                          Test Connection
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => deleteCluster(cluster.id)}
                          className="text-red-400 hover:bg-slate-800 focus:bg-slate-800 hover:text-red-300 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Disconnect
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  
                  <h3 className="text-lg font-bold text-white mb-1">{cluster.name}</h3>
                  <div className="flex items-center gap-2 mb-6">
                    <span className={cn(
                      "w-2 h-2 rounded-full",
                      cluster.status === "active" ? "bg-emerald-500 shadow-[0_0_8px_hsl(142,71%,45%)]" : "bg-slate-600"
                    )} />
                    <span className="text-xs font-mono text-slate-500 uppercase tracking-wider">
                      {cluster.status || "Unknown"}
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Version</span>
                      <span className="text-slate-300 font-mono">{cluster.version || "---"}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Endpoint</span>
                      <span className="text-slate-300 font-mono text-xs truncate max-w-[150px]" title={cluster.endpoint || ""}>
                        {cluster.endpoint ? new URL(cluster.endpoint).host : "---"}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm pt-2 border-t border-slate-800/50">
                      <span className="text-slate-500">Last seen</span>
                      <span className="text-slate-400">
                        {cluster.lastSeen ? formatDistanceToNow(new Date(cluster.lastSeen)) + " ago" : "Never"}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="bg-slate-950/50 p-3 flex justify-between border-t border-slate-800 gap-2">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-slate-400 hover:text-white hover:bg-slate-800 text-xs font-medium"
                    onClick={() => window.location.href = `/clusters/${cluster.id}`}
                    data-testid={`button-view-cluster-${cluster.id}`}
                  >
                    View Details
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-primary hover:text-primary/80 hover:bg-primary/5 text-xs font-medium"
                    onClick={() => window.location.href = `/query?cluster=${cluster.id}`}
                  >
                    Open in Query →
                  </Button>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

// Helper util import was missing in this file context, implementing simple one
function cn(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(" ");
}

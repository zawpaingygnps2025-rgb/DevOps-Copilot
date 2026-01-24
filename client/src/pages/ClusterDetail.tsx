import { useParams } from "wouter";
import { useCluster } from "@/hooks/use-clusters";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Box, 
  Server, 
  Cpu, 
  Activity, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  ArrowLeft,
  RefreshCw,
  Layers,
  HardDrive,
  Zap
} from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Link } from "wouter";
import { formatDistanceToNow } from "date-fns";

type StatusType = "healthy" | "warning" | "error";

interface PodStatus {
  running: number;
  pending: number;
  failed: number;
  succeeded: number;
}

interface Deployment {
  name: string;
  namespace: string;
  ready: number;
  desired: number;
  status: StatusType;
  age: Date;
}

interface Node {
  name: string;
  status: StatusType;
  cpu: number;
  memory: number;
  pods: number;
  maxPods: number;
  version: string;
}

interface K8sEvent {
  type: "Normal" | "Warning";
  reason: string;
  message: string;
  source: string;
  timestamp: Date;
}

const mockPodStatus: PodStatus = {
  running: 47,
  pending: 3,
  failed: 2,
  succeeded: 12,
};

const mockDeployments: Deployment[] = [
  { name: "api-gateway", namespace: "production", ready: 3, desired: 3, status: "healthy", age: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30) },
  { name: "auth-service", namespace: "production", ready: 2, desired: 2, status: "healthy", age: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15) },
  { name: "payment-processor", namespace: "production", ready: 1, desired: 2, status: "warning", age: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7) },
  { name: "notification-svc", namespace: "staging", ready: 0, desired: 1, status: "error", age: new Date(Date.now() - 1000 * 60 * 60 * 2) },
  { name: "redis-cache", namespace: "production", ready: 3, desired: 3, status: "healthy", age: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60) },
  { name: "postgres-db", namespace: "production", ready: 2, desired: 2, status: "healthy", age: new Date(Date.now() - 1000 * 60 * 60 * 24 * 90) },
];

const mockNodes: Node[] = [
  { name: "node-pool-1-abc12", status: "healthy", cpu: 45, memory: 62, pods: 23, maxPods: 110, version: "v1.28.2" },
  { name: "node-pool-1-def34", status: "healthy", cpu: 78, memory: 81, pods: 31, maxPods: 110, version: "v1.28.2" },
  { name: "node-pool-1-ghi56", status: "warning", cpu: 92, memory: 88, pods: 28, maxPods: 110, version: "v1.28.2" },
  { name: "node-pool-2-jkl78", status: "healthy", cpu: 34, memory: 45, pods: 15, maxPods: 110, version: "v1.28.2" },
];

const mockEvents: K8sEvent[] = [
  { type: "Warning", reason: "BackOff", message: "Back-off restarting failed container notification-svc in pod notification-svc-7d9f8b6c4-x2k9m", source: "kubelet", timestamp: new Date(Date.now() - 1000 * 60 * 5) },
  { type: "Warning", reason: "Unhealthy", message: "Readiness probe failed: HTTP probe failed with statuscode: 503", source: "kubelet", timestamp: new Date(Date.now() - 1000 * 60 * 8) },
  { type: "Normal", reason: "Scheduled", message: "Successfully assigned production/api-gateway-6b8f9c7d5-p4r2n to node-pool-1-abc12", source: "default-scheduler", timestamp: new Date(Date.now() - 1000 * 60 * 15) },
  { type: "Normal", reason: "Pulled", message: "Container image \"gcr.io/myapp/auth-service:v2.3.1\" already present on machine", source: "kubelet", timestamp: new Date(Date.now() - 1000 * 60 * 20) },
  { type: "Normal", reason: "Created", message: "Created container auth-service", source: "kubelet", timestamp: new Date(Date.now() - 1000 * 60 * 21) },
  { type: "Warning", reason: "FailedScheduling", message: "0/4 nodes are available: 1 Insufficient cpu, 3 node(s) didn't match Pod's node affinity.", source: "default-scheduler", timestamp: new Date(Date.now() - 1000 * 60 * 45) },
  { type: "Normal", reason: "ScalingReplicaSet", message: "Scaled up replica set payment-processor-5c7d8e9f1 to 2", source: "deployment-controller", timestamp: new Date(Date.now() - 1000 * 60 * 60) },
];

function StatusIcon({ status }: { status: StatusType }) {
  if (status === "healthy") return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
  if (status === "warning") return <AlertTriangle className="w-4 h-4 text-amber-500" />;
  return <XCircle className="w-4 h-4 text-red-500" />;
}

function StatusDot({ status }: { status: StatusType }) {
  return (
    <span className={cn(
      "w-2 h-2 rounded-full",
      status === "healthy" && "bg-emerald-500 shadow-[0_0_8px_hsl(142,71%,45%)]",
      status === "warning" && "bg-amber-500 shadow-[0_0_8px_hsl(38,92%,50%)]",
      status === "error" && "bg-red-500 shadow-[0_0_8px_hsl(0,72%,51%)]"
    )} />
  );
}

function ProgressBar({ value, max, color }: { value: number; max: number; color: string }) {
  const percent = Math.min((value / max) * 100, 100);
  return (
    <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
      <div 
        className={cn("h-full rounded-full transition-all", color)}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

export default function ClusterDetail() {
  const params = useParams();
  const clusterId = Number(params.id);
  const { data: cluster, isLoading } = useCluster(clusterId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[50vh]">
        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!cluster) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-bold text-white mb-2">Cluster Not Found</h2>
        <Link href="/clusters">
          <Button variant="outline" className="mt-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Clusters
          </Button>
        </Link>
      </div>
    );
  }

  const totalPods = mockPodStatus.running + mockPodStatus.pending + mockPodStatus.failed + mockPodStatus.succeeded;
  const healthyDeployments = mockDeployments.filter(d => d.status === "healthy").length;
  const healthyNodes = mockNodes.filter(n => n.status === "healthy").length;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/clusters">
            <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-white font-mono">{cluster.name}</h1>
              <StatusDot status={cluster.status === "active" ? "healthy" : "error"} />
            </div>
            <p className="text-slate-500 text-sm font-mono mt-1">
              {cluster.endpoint || "No endpoint configured"} • {cluster.version || "Unknown version"}
            </p>
          </div>
        </div>
        <Button variant="outline" className="text-slate-300 border-slate-700">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
              <CardTitle className="text-sm font-medium text-slate-400">Total Pods</CardTitle>
              <Box className="w-4 h-4 text-indigo-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white font-mono">{totalPods}</div>
              <div className="flex items-center gap-4 mt-2 text-xs">
                <span className="text-emerald-500">{mockPodStatus.running} Running</span>
                <span className="text-amber-500">{mockPodStatus.pending} Pending</span>
                <span className="text-red-500">{mockPodStatus.failed} Failed</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
              <CardTitle className="text-sm font-medium text-slate-400">Deployments</CardTitle>
              <Layers className="w-4 h-4 text-cyan-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white font-mono">{healthyDeployments}/{mockDeployments.length}</div>
              <p className="text-xs text-slate-500 mt-2">
                {mockDeployments.length - healthyDeployments === 0 
                  ? "All deployments healthy" 
                  : `${mockDeployments.length - healthyDeployments} require attention`}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
              <CardTitle className="text-sm font-medium text-slate-400">Node Health</CardTitle>
              <Server className="w-4 h-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white font-mono">{healthyNodes}/{mockNodes.length}</div>
              <p className="text-xs text-slate-500 mt-2">
                {mockNodes.filter(n => n.status === "warning").length > 0 
                  ? `${mockNodes.filter(n => n.status === "warning").length} node(s) under pressure`
                  : "All nodes operating normally"}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
              <CardTitle className="text-sm font-medium text-slate-400">Recent Events</CardTitle>
              <Activity className="w-4 h-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white font-mono">
                {mockEvents.filter(e => e.type === "Warning").length}
              </div>
              <p className="text-xs text-amber-500 mt-2">
                Warnings in last hour
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Layers className="w-5 h-5 text-cyan-500" />
                Deployments
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {mockDeployments.map((deployment) => (
                <div 
                  key={`${deployment.namespace}-${deployment.name}`}
                  className="flex items-center justify-between p-3 bg-slate-950 rounded-lg border border-slate-800"
                >
                  <div className="flex items-center gap-3">
                    <StatusIcon status={deployment.status} />
                    <div>
                      <p className="text-white font-mono text-sm">{deployment.name}</p>
                      <p className="text-slate-500 text-xs">{deployment.namespace}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge 
                      variant="outline" 
                      className={cn(
                        "font-mono text-xs",
                        deployment.status === "healthy" && "border-emerald-500/30 text-emerald-400 bg-emerald-500/10",
                        deployment.status === "warning" && "border-amber-500/30 text-amber-400 bg-amber-500/10",
                        deployment.status === "error" && "border-red-500/30 text-red-400 bg-red-500/10"
                      )}
                    >
                      {deployment.ready}/{deployment.desired} ready
                    </Badge>
                    <p className="text-slate-600 text-xs mt-1">
                      {formatDistanceToNow(deployment.age)} old
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Server className="w-5 h-5 text-emerald-500" />
                Nodes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {mockNodes.map((node) => (
                <div 
                  key={node.name}
                  className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <StatusDot status={node.status} />
                      <p className="text-white font-mono text-sm">{node.name}</p>
                    </div>
                    <span className="text-slate-500 text-xs font-mono">{node.version}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-slate-500 flex items-center gap-1">
                          <Cpu className="w-3 h-3" /> CPU
                        </span>
                        <span className={cn(
                          "font-mono",
                          node.cpu > 85 ? "text-red-400" : node.cpu > 70 ? "text-amber-400" : "text-slate-300"
                        )}>{node.cpu}%</span>
                      </div>
                      <ProgressBar 
                        value={node.cpu} 
                        max={100} 
                        color={node.cpu > 85 ? "bg-red-500" : node.cpu > 70 ? "bg-amber-500" : "bg-emerald-500"}
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-slate-500 flex items-center gap-1">
                          <HardDrive className="w-3 h-3" /> Mem
                        </span>
                        <span className={cn(
                          "font-mono",
                          node.memory > 85 ? "text-red-400" : node.memory > 70 ? "text-amber-400" : "text-slate-300"
                        )}>{node.memory}%</span>
                      </div>
                      <ProgressBar 
                        value={node.memory} 
                        max={100} 
                        color={node.memory > 85 ? "bg-red-500" : node.memory > 70 ? "bg-amber-500" : "bg-cyan-500"}
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-slate-500 flex items-center gap-1">
                          <Box className="w-3 h-3" /> Pods
                        </span>
                        <span className="text-slate-300 font-mono">{node.pods}/{node.maxPods}</span>
                      </div>
                      <ProgressBar value={node.pods} max={node.maxPods} color="bg-indigo-500" />
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-500" />
              Recent Events
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {mockEvents.map((event, idx) => (
                <div 
                  key={idx}
                  className={cn(
                    "flex items-start gap-3 p-3 rounded-lg border",
                    event.type === "Warning" 
                      ? "bg-amber-500/5 border-amber-500/20" 
                      : "bg-slate-950 border-slate-800"
                  )}
                >
                  {event.type === "Warning" ? (
                    <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-slate-500 mt-0.5 shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge 
                        variant="outline" 
                        className={cn(
                          "text-xs font-mono",
                          event.type === "Warning" 
                            ? "border-amber-500/30 text-amber-400" 
                            : "border-slate-700 text-slate-400"
                        )}
                      >
                        {event.reason}
                      </Badge>
                      <span className="text-slate-600 text-xs">{event.source}</span>
                    </div>
                    <p className="text-slate-300 text-sm mt-1 font-mono break-all">{event.message}</p>
                  </div>
                  <div className="text-slate-500 text-xs flex items-center gap-1 shrink-0">
                    <Clock className="w-3 h-3" />
                    {formatDistanceToNow(event.timestamp)} ago
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

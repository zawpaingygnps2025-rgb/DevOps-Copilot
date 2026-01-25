import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Heart, Calendar, BarChart3, Network, Loader2, X, CheckCircle, AlertTriangle, XCircle } from "lucide-react";
import { mockPods, mockServices, generateMockEvents, mockResourceMetrics, mockClusterHealth } from "@/lib/mockK8sData";
import { cn } from "@/lib/utils";

type ActionType = 'pod-health' | 'events' | 'resources' | 'network' | null;

interface ActionResult {
  type: ActionType;
  title: string;
  content: React.ReactNode;
}

export function QuickActionsPanel() {
  const [loading, setLoading] = useState<ActionType>(null);
  const [result, setResult] = useState<ActionResult | null>(null);

  const runAction = async (type: ActionType) => {
    if (!type) return;
    setLoading(type);
    setResult(null);
    
    await new Promise(resolve => setTimeout(resolve, 800));
    
    switch (type) {
      case 'pod-health':
        setResult({
          type,
          title: 'Pod Health Check',
          content: (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                  <div className="text-2xl font-mono font-bold text-emerald-400">{mockPods.filter(p => p.status === 'Running').length}</div>
                  <div className="text-xs text-slate-400">Running</div>
                </div>
                <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                  <div className="text-2xl font-mono font-bold text-yellow-400">{mockPods.filter(p => p.status === 'Pending').length}</div>
                  <div className="text-xs text-slate-400">Pending</div>
                </div>
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                  <div className="text-2xl font-mono font-bold text-red-400">{mockPods.filter(p => ['Failed', 'CrashLoopBackOff'].includes(p.status)).length}</div>
                  <div className="text-xs text-slate-400">Failed</div>
                </div>
              </div>
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-white">Issues Detected:</h4>
                {mockPods.filter(p => !['Running'].includes(p.status)).map(pod => (
                  <div key={pod.name} className="flex items-center gap-2 p-2 rounded bg-slate-800/50 text-xs">
                    {pod.status === 'CrashLoopBackOff' ? <XCircle className="w-4 h-4 text-red-400" /> : <AlertTriangle className="w-4 h-4 text-yellow-400" />}
                    <span className="font-mono text-slate-300 truncate flex-1">{pod.name}</span>
                    <Badge variant="outline" className="text-xs">{pod.status}</Badge>
                  </div>
                ))}
              </div>
            </div>
          )
        });
        break;
        
      case 'events':
        const events = generateMockEvents().slice(0, 6);
        setResult({
          type,
          title: 'Recent Events',
          content: (
            <div className="space-y-2">
              {events.map(event => (
                <div key={event.id} className={cn(
                  "p-2 rounded-lg text-xs",
                  event.type === 'Warning' ? 'bg-yellow-500/10 border border-yellow-500/20' : 'bg-slate-800/50'
                )}>
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant={event.type === 'Warning' ? 'destructive' : 'secondary'} className="text-xs">
                      {event.type}
                    </Badge>
                    <span className="font-mono text-slate-400">{event.reason}</span>
                    <span className="text-slate-500 ml-auto">{event.count}x</span>
                  </div>
                  <p className="text-slate-300 truncate">{event.message}</p>
                </div>
              ))}
            </div>
          )
        });
        break;
        
      case 'resources':
        setResult({
          type,
          title: 'Resource Usage Analysis',
          content: (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-slate-800/50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-slate-400">CPU</span>
                    <span className={cn("font-mono text-sm font-bold", mockClusterHealth.cpuUtilization > 80 ? 'text-red-400' : 'text-emerald-400')}>
                      {mockClusterHealth.cpuUtilization}%
                    </span>
                  </div>
                  <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                    <div 
                      className={cn("h-full rounded-full transition-all", mockClusterHealth.cpuUtilization > 80 ? 'bg-red-500' : 'bg-emerald-500')}
                      style={{ width: `${mockClusterHealth.cpuUtilization}%` }}
                    />
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-800/50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-slate-400">Memory</span>
                    <span className={cn("font-mono text-sm font-bold", mockClusterHealth.memoryUtilization > 80 ? 'text-red-400' : 'text-emerald-400')}>
                      {mockClusterHealth.memoryUtilization}%
                    </span>
                  </div>
                  <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                    <div 
                      className={cn("h-full rounded-full transition-all", mockClusterHealth.memoryUtilization > 80 ? 'bg-red-500' : 'bg-emerald-500')}
                      style={{ width: `${mockClusterHealth.memoryUtilization}%` }}
                    />
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-white">Over-provisioned Resources:</h4>
                <div className="p-2 rounded bg-yellow-500/10 border border-yellow-500/20 text-xs">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-yellow-400" />
                    <span className="text-yellow-300">cache-redis: Memory request 4Gi, using 85%</span>
                  </div>
                </div>
                <div className="p-2 rounded bg-slate-800/50 text-xs">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    <span className="text-slate-300">api-gateway: CPU well-balanced (45% avg)</span>
                  </div>
                </div>
              </div>
            </div>
          )
        });
        break;
        
      case 'network':
        setResult({
          type,
          title: 'Network Troubleshoot',
          content: (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div className="p-3 rounded-lg bg-slate-800/50 text-center">
                  <div className="text-lg font-mono font-bold text-white">{mockServices.length}</div>
                  <div className="text-xs text-slate-400">Services</div>
                </div>
                <div className="p-3 rounded-lg bg-slate-800/50 text-center">
                  <div className="text-lg font-mono font-bold text-white">23</div>
                  <div className="text-xs text-slate-400">Endpoints</div>
                </div>
              </div>
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-white">Connectivity Issues:</h4>
                <div className="p-2 rounded bg-red-500/10 border border-red-500/20 text-xs">
                  <div className="flex items-center gap-2 mb-1">
                    <XCircle className="w-4 h-4 text-red-400" />
                    <span className="text-red-300 font-semibold">payment-processor service unreachable</span>
                  </div>
                  <p className="text-slate-400 ml-6">No healthy endpoints available. Backend pods are in CrashLoopBackOff.</p>
                </div>
                <div className="p-2 rounded bg-yellow-500/10 border border-yellow-500/20 text-xs">
                  <div className="flex items-center gap-2 mb-1">
                    <AlertTriangle className="w-4 h-4 text-yellow-400" />
                    <span className="text-yellow-300 font-semibold">High latency to user-service</span>
                  </div>
                  <p className="text-slate-400 ml-6">P99 latency: 850ms (threshold: 500ms)</p>
                </div>
                <div className="p-2 rounded bg-slate-800/50 text-xs">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    <span className="text-slate-300">DNS resolution: Healthy</span>
                  </div>
                </div>
              </div>
            </div>
          )
        });
        break;
    }
    
    setLoading(null);
  };

  const actions = [
    { type: 'pod-health' as const, label: 'Check Pod Health', icon: Heart, color: 'text-rose-400' },
    { type: 'events' as const, label: 'View Recent Events', icon: Calendar, color: 'text-blue-400' },
    { type: 'resources' as const, label: 'Analyze Resource Usage', icon: BarChart3, color: 'text-amber-400' },
    { type: 'network' as const, label: 'Network Troubleshoot', icon: Network, color: 'text-purple-400' }
  ];

  return (
    <Card className="bg-slate-900/50 border-slate-800 p-4" data-testid="quick-actions-panel">
      <h3 className="font-mono font-semibold text-white mb-4">Quick Actions</h3>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        {actions.map(action => (
          <Button
            key={action.type}
            variant="outline"
            className="h-auto py-3 flex flex-col gap-2 hover:bg-slate-800 border-slate-700"
            onClick={() => runAction(action.type)}
            disabled={loading !== null}
            data-testid={`action-${action.type}`}
          >
            {loading === action.type ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <action.icon className={cn("w-5 h-5", action.color)} />
            )}
            <span className="text-xs text-slate-300">{action.label}</span>
          </Button>
        ))}
      </div>
      
      {result && (
        <div className="mt-4 p-4 rounded-lg bg-slate-800/50 border border-slate-700" data-testid="action-result">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-mono font-semibold text-white">{result.title}</h4>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => setResult(null)}
              data-testid="close-result"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
          <ScrollArea className="max-h-64">
            {result.content}
          </ScrollArea>
        </div>
      )}
    </Card>
  );
}

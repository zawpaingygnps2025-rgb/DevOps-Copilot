import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Activity, Server, Clock, AlertCircle, AlertTriangle, CheckCircle, Cpu, HardDrive } from "lucide-react";
import { mockClusterHealth } from "@/lib/mockK8sData";
import { cn } from "@/lib/utils";

function HealthScore({ score }: { score: number }) {
  const color = score >= 80 ? 'text-emerald-400' : score >= 60 ? 'text-yellow-400' : 'text-red-400';
  const bgColor = score >= 80 ? 'from-emerald-500/20' : score >= 60 ? 'from-yellow-500/20' : 'from-red-500/20';
  const status = score >= 80 ? 'Healthy' : score >= 60 ? 'Degraded' : 'Critical';
  
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center" data-testid="health-score">
      <div className="relative w-32 h-32">
        <svg className="w-32 h-32 -rotate-90" viewBox="0 0 100 100">
          <circle
            className="text-slate-800"
            strokeWidth="8"
            stroke="currentColor"
            fill="transparent"
            r="45"
            cx="50"
            cy="50"
          />
          <circle
            className={color}
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            stroke="currentColor"
            fill="transparent"
            r="45"
            cx="50"
            cy="50"
            style={{ transition: 'stroke-dashoffset 0.5s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={cn("text-3xl font-mono font-bold", color)}>{score}</span>
          <span className="text-xs text-slate-500">/ 100</span>
        </div>
      </div>
      <Badge 
        variant="outline" 
        className={cn("mt-2", 
          score >= 80 ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' :
          score >= 60 ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30' :
          'bg-red-500/10 text-red-400 border-red-500/30'
        )}
      >
        {status}
      </Badge>
    </div>
  );
}

export function ClusterHealthDashboard() {
  const health = mockClusterHealth;

  return (
    <Card className="bg-slate-900/50 border-slate-800 p-6" data-testid="cluster-health-dashboard">
      <h3 className="font-mono font-semibold text-white mb-6">Cluster Health</h3>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="flex flex-col items-center justify-center">
          <HealthScore score={health.score} />
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm text-slate-400 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-400" />
                  Critical Alerts
                </span>
                <span className="font-mono font-bold text-red-400">{health.criticalAlerts}</span>
              </div>
              <Progress value={health.criticalAlerts * 25} className="h-2 bg-slate-800" />
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm text-slate-400 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-yellow-400" />
                  Warning Alerts
                </span>
                <span className="font-mono font-bold text-yellow-400">{health.warningAlerts}</span>
              </div>
              <Progress value={health.warningAlerts * 10} className="h-2 bg-slate-800" />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-3 mt-4">
            <div className="p-3 rounded-lg bg-slate-800/50 text-center">
              <Cpu className="w-5 h-5 text-primary mx-auto mb-1" />
              <div className="text-lg font-mono font-bold text-white">{health.cpuUtilization}%</div>
              <div className="text-xs text-slate-500">CPU Usage</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-800/50 text-center">
              <HardDrive className="w-5 h-5 text-cyan-400 mx-auto mb-1" />
              <div className="text-lg font-mono font-bold text-white">{health.memoryUtilization}%</div>
              <div className="text-xs text-slate-500">Memory Usage</div>
            </div>
          </div>
        </div>
        
        <div className="space-y-3">
          <div className="p-3 rounded-lg bg-slate-800/50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Server className="w-5 h-5 text-slate-400" />
              <span className="text-sm text-slate-300">Nodes</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30">
                <CheckCircle className="w-3 h-3 mr-1" />
                {health.nodes.ready} ready
              </Badge>
              {health.nodes.notReady > 0 && (
                <Badge variant="outline" className="bg-red-500/10 text-red-400 border-red-500/30">
                  {health.nodes.notReady} down
                </Badge>
              )}
            </div>
          </div>
          
          <div className="p-3 rounded-lg bg-slate-800/50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Activity className="w-5 h-5 text-slate-400" />
              <span className="text-sm text-slate-300">Version</span>
            </div>
            <Badge variant="outline" className="font-mono">
              {health.version}
            </Badge>
          </div>
          
          <div className="p-3 rounded-lg bg-slate-800/50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-slate-400" />
              <span className="text-sm text-slate-300">Uptime</span>
            </div>
            <span className="font-mono text-sm text-slate-300">{health.uptime}</span>
          </div>
          
          <div className="p-3 rounded-lg bg-slate-800/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-300">Pod Capacity</span>
              <span className="font-mono text-sm text-slate-400">
                {health.podCapacity.used}/{health.podCapacity.total}
              </span>
            </div>
            <Progress 
              value={(health.podCapacity.used / health.podCapacity.total) * 100} 
              className="h-2 bg-slate-700" 
            />
          </div>
        </div>
      </div>
    </Card>
  );
}

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Box, Server, Cloud, Globe, AlertTriangle, CheckCircle, XCircle, Clock } from "lucide-react";
import { mockPods, mockServices, mockDeployments, mockIngresses } from "@/lib/mockK8sData";
import { cn } from "@/lib/utils";

const statusColors = {
  Running: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  Active: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  Available: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  Pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  Progressing: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  Failed: 'bg-red-500/20 text-red-400 border-red-500/30',
  Error: 'bg-red-500/20 text-red-400 border-red-500/30',
  CrashLoopBackOff: 'bg-red-500/20 text-red-400 border-red-500/30',
  Terminating: 'bg-slate-500/20 text-slate-400 border-slate-500/30'
};

const statusIcons = {
  Running: CheckCircle,
  Active: CheckCircle,
  Available: CheckCircle,
  Pending: Clock,
  Progressing: Clock,
  Failed: XCircle,
  Error: XCircle,
  CrashLoopBackOff: AlertTriangle,
  Terminating: Clock
};

interface ResourceCardProps {
  title: string;
  icon: React.ElementType;
  items: { name: string; status: string; details: string }[];
  healthy: number;
  total: number;
}

function ResourceCard({ title, icon: Icon, items, healthy, total }: ResourceCardProps) {
  const healthPercentage = total > 0 ? (healthy / total) * 100 : 100;
  const statusColor = healthPercentage === 100 ? 'text-emerald-400' : healthPercentage >= 70 ? 'text-yellow-400' : 'text-red-400';

  return (
    <Card className="bg-slate-900/50 border-slate-800 p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
            <Icon className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-mono font-semibold text-white">{title}</h3>
            <p className={cn("text-sm font-mono", statusColor)}>
              {healthy}/{total} healthy
            </p>
          </div>
        </div>
        <div className={cn("text-2xl font-mono font-bold", statusColor)}>
          {Math.round(healthPercentage)}%
        </div>
      </div>
      
      <div className="space-y-2 max-h-48 overflow-y-auto">
        {items.slice(0, 5).map((item) => {
          const StatusIcon = statusIcons[item.status as keyof typeof statusIcons] || AlertTriangle;
          return (
            <div 
              key={item.name}
              className="flex items-center justify-between p-2 rounded-lg bg-slate-800/50 hover:bg-slate-800 transition-colors"
              data-testid={`resource-item-${item.name}`}
            >
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <StatusIcon className={cn("w-4 h-4 shrink-0", statusColors[item.status as keyof typeof statusColors]?.split(' ')[1] || 'text-slate-400')} />
                <span className="font-mono text-xs text-slate-300 truncate">{item.name}</span>
              </div>
              <Badge className={cn("text-xs shrink-0 ml-2", statusColors[item.status as keyof typeof statusColors] || 'bg-slate-500/20 text-slate-400')}>
                {item.status}
              </Badge>
            </div>
          );
        })}
      </div>
      
      {items.length > 5 && (
        <p className="text-xs text-slate-500 mt-2 text-center">
          +{items.length - 5} more
        </p>
      )}
    </Card>
  );
}

export function ResourceStatusCards() {
  const podItems = mockPods.map(p => ({ name: p.name, status: p.status, details: `${p.ready} ready, ${p.restarts} restarts` }));
  const serviceItems = mockServices.map(s => ({ name: s.name, status: s.status, details: s.type }));
  const deploymentItems = mockDeployments.map(d => ({ name: d.name, status: d.status, details: d.ready }));
  const ingressItems = mockIngresses.map(i => ({ name: i.name, status: i.status, details: i.hosts.join(', ') }));

  const healthyPods = mockPods.filter(p => p.status === 'Running').length;
  const healthyServices = mockServices.filter(s => s.status === 'Active').length;
  const healthyDeployments = mockDeployments.filter(d => d.status === 'Available').length;
  const healthyIngresses = mockIngresses.filter(i => i.status === 'Active').length;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" data-testid="resource-status-cards">
      <ResourceCard
        title="Pods"
        icon={Box}
        items={podItems}
        healthy={healthyPods}
        total={mockPods.length}
      />
      <ResourceCard
        title="Services"
        icon={Server}
        items={serviceItems}
        healthy={healthyServices}
        total={mockServices.length}
      />
      <ResourceCard
        title="Deployments"
        icon={Cloud}
        items={deploymentItems}
        healthy={healthyDeployments}
        total={mockDeployments.length}
      />
      <ResourceCard
        title="Ingresses"
        icon={Globe}
        items={ingressItems}
        healthy={healthyIngresses}
        total={mockIngresses.length}
      />
    </div>
  );
}

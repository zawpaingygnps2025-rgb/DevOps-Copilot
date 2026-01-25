import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { mockResourceMetrics, mockClusterHealth } from "@/lib/mockK8sData";
import { cn } from "@/lib/utils";
import { Cpu, HardDrive, Wifi, TrendingUp, TrendingDown, AlertTriangle } from "lucide-react";
import { format } from "date-fns";

interface MiniChartProps {
  data: { timestamp: Date; value: number }[];
  color: string;
  height?: number;
}

function MiniChart({ data, color, height = 60 }: MiniChartProps) {
  const max = Math.max(...data.map(d => d.value));
  const min = Math.min(...data.map(d => d.value));
  const range = max - min || 1;
  
  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * 100;
    const y = height - ((d.value - min) / range) * height;
    return `${x},${y}`;
  }).join(' ');

  const areaPoints = `0,${height} ${points} 100,${height}`;

  return (
    <svg width="100%" height={height} className="overflow-visible">
      <defs>
        <linearGradient id={`gradient-${color}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon 
        points={areaPoints} 
        fill={`url(#gradient-${color})`}
      />
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface MetricCardProps {
  title: string;
  icon: React.ElementType;
  value: number;
  unit: string;
  trend: number;
  data: { timestamp: Date; value: number }[];
  color: string;
  threshold?: number;
}

function MetricCard({ title, icon: Icon, value, unit, trend, data, color, threshold }: MetricCardProps) {
  const isOverThreshold = threshold && value > threshold;
  const TrendIcon = trend > 0 ? TrendingUp : TrendingDown;
  
  return (
    <Card className="bg-slate-900/50 border-slate-800 p-4" data-testid={`metric-${title.toLowerCase()}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${color}20` }}>
            <Icon className="w-4 h-4" style={{ color }} />
          </div>
          <span className="font-mono text-sm text-slate-400">{title}</span>
        </div>
        {isOverThreshold && (
          <Badge variant="destructive" className="text-xs">
            <AlertTriangle className="w-3 h-3 mr-1" />
            High
          </Badge>
        )}
      </div>
      
      <div className="flex items-baseline gap-2 mb-4">
        <span className="text-3xl font-mono font-bold text-white">{value.toFixed(1)}</span>
        <span className="text-sm text-slate-500">{unit}</span>
        <div className={cn(
          "flex items-center gap-1 text-xs ml-auto",
          trend > 0 ? 'text-red-400' : 'text-emerald-400'
        )}>
          <TrendIcon className="w-3 h-3" />
          <span>{Math.abs(trend).toFixed(1)}%</span>
        </div>
      </div>
      
      <div className="h-16">
        <MiniChart data={data} color={color} height={60} />
      </div>
      
      <div className="flex justify-between mt-2 text-xs text-slate-500">
        <span>{format(data[0]?.timestamp || new Date(), 'HH:mm')}</span>
        <span>Last 24h</span>
        <span>{format(data[data.length - 1]?.timestamp || new Date(), 'HH:mm')}</span>
      </div>
    </Card>
  );
}

export function ResourceUsageCharts() {
  const cpuData = mockResourceMetrics.cpu;
  const memoryData = mockResourceMetrics.memory;
  const networkData = mockResourceMetrics.network;
  
  const avgCpu = cpuData.reduce((acc, d) => acc + d.value, 0) / cpuData.length;
  const avgMemory = memoryData.reduce((acc, d) => acc + d.value, 0) / memoryData.length;
  const avgNetwork = networkData.reduce((acc, d) => acc + d.value, 0) / networkData.length;
  
  const cpuTrend = ((cpuData[cpuData.length - 1]?.value || 0) - (cpuData[0]?.value || 0)) / (cpuData[0]?.value || 1) * 100;
  const memoryTrend = ((memoryData[memoryData.length - 1]?.value || 0) - (memoryData[0]?.value || 0)) / (memoryData[0]?.value || 1) * 100;
  const networkTrend = ((networkData[networkData.length - 1]?.value || 0) - (networkData[0]?.value || 0)) / (networkData[0]?.value || 1) * 100;

  return (
    <div data-testid="resource-usage-charts">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-mono font-semibold text-white">Resource Usage</h3>
        <div className="flex items-center gap-4 text-xs text-slate-500">
          <span>Pod Capacity: {mockClusterHealth.podCapacity.used}/{mockClusterHealth.podCapacity.total}</span>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <MetricCard
          title="CPU"
          icon={Cpu}
          value={avgCpu}
          unit="%"
          trend={cpuTrend}
          data={cpuData}
          color="#8b5cf6"
          threshold={80}
        />
        <MetricCard
          title="Memory"
          icon={HardDrive}
          value={avgMemory}
          unit="%"
          trend={memoryTrend}
          data={memoryData}
          color="#06b6d4"
          threshold={80}
        />
        <MetricCard
          title="Network"
          icon={Wifi}
          value={avgNetwork}
          unit="MB/s"
          trend={networkTrend}
          data={networkData}
          color="#22c55e"
        />
      </div>
      
      <Card className="bg-slate-900/50 border-slate-800 p-4 mt-4">
        <h4 className="font-mono text-sm text-white mb-3">Bottleneck Analysis</h4>
        <div className="space-y-2">
          <div className="flex items-center gap-3 p-2 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
            <AlertTriangle className="w-4 h-4 text-yellow-400 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm text-yellow-300">Memory pressure detected on node-3</p>
              <p className="text-xs text-slate-400">Redis and PostgreSQL consuming 78% of node memory</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-2 rounded-lg bg-slate-800/50">
            <Cpu className="w-4 h-4 text-slate-400 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm text-slate-300">CPU utilization stable</p>
              <p className="text-xs text-slate-400">All nodes within acceptable thresholds</p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

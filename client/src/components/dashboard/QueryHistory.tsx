import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { History, Heart, Calendar, BarChart3, Network, MessageSquare, Play, Trash2, Clock } from "lucide-react";
import { QueryHistoryItem } from "@/lib/mockK8sData";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

const typeConfig = {
  'pod-health': { icon: Heart, color: 'text-rose-400', label: 'Pod Health' },
  'events': { icon: Calendar, color: 'text-blue-400', label: 'Events' },
  'resources': { icon: BarChart3, color: 'text-amber-400', label: 'Resources' },
  'network': { icon: Network, color: 'text-purple-400', label: 'Network' },
  'custom': { icon: MessageSquare, color: 'text-emerald-400', label: 'Custom' }
};

const mockHistory: QueryHistoryItem[] = [
  {
    id: '1',
    query: 'Check Pod Health',
    response: 'Found 7 running pods, 1 pending, and 2 failed. Critical issue: payment-processor in CrashLoopBackOff state.',
    timestamp: new Date(Date.now() - 10 * 60 * 1000),
    type: 'pod-health'
  },
  {
    id: '2',
    query: 'View Recent Events',
    response: 'Detected 10 events in last 6 hours. 4 warnings including BackOff, FailedScheduling, and Unhealthy events.',
    timestamp: new Date(Date.now() - 30 * 60 * 1000),
    type: 'events'
  },
  {
    id: '3',
    query: 'Analyze Resource Usage',
    response: 'CPU at 68%, Memory at 74%. Over-provisioned: cache-redis using 85% of 4Gi allocation.',
    timestamp: new Date(Date.now() - 60 * 60 * 1000),
    type: 'resources'
  },
  {
    id: '4',
    query: 'Network Troubleshoot',
    response: 'payment-processor service unreachable - no healthy endpoints. High latency detected to user-service (P99: 850ms).',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    type: 'network'
  },
  {
    id: '5',
    query: 'Why is my payment service failing?',
    response: 'Payment processor pod is in CrashLoopBackOff due to connection refused errors to external payment gateway. Check network policies and DNS resolution.',
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
    type: 'custom'
  },
  {
    id: '6',
    query: 'How do I scale my frontend deployment?',
    response: 'Use: kubectl scale deployment frontend-web --replicas=6 -n production. Current replicas: 4, available capacity: 63 pods.',
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
    type: 'custom'
  }
];

interface QueryHistoryProps {
  onRerun?: (item: QueryHistoryItem) => void;
}

export function QueryHistory({ onRerun }: QueryHistoryProps) {
  const [history, setHistory] = useState<QueryHistoryItem[]>(mockHistory);
  const [selectedItem, setSelectedItem] = useState<QueryHistoryItem | null>(null);

  const handleDelete = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
    if (selectedItem?.id === id) {
      setSelectedItem(null);
    }
  };

  const handleRerun = (item: QueryHistoryItem) => {
    onRerun?.(item);
  };

  return (
    <Card className="bg-slate-900/50 border-slate-800 p-4" data-testid="query-history">
      <div className="flex items-center gap-2 mb-4">
        <History className="w-5 h-5 text-primary" />
        <h3 className="font-mono font-semibold text-white">Query History</h3>
        <Badge variant="outline" className="ml-auto">
          {history.length} queries
        </Badge>
      </div>

      {history.length === 0 ? (
        <div className="py-8 text-center text-slate-500">
          <History className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p className="text-sm">No query history yet</p>
          <p className="text-xs mt-1">Your troubleshooting sessions will appear here</p>
        </div>
      ) : (
        <ScrollArea className="h-80">
          <div className="space-y-2 pr-4">
            {history.map(item => {
              const type = typeConfig[item.type];
              const TypeIcon = type.icon;
              const isSelected = selectedItem?.id === item.id;

              return (
                <div
                  key={item.id}
                  className={cn(
                    "p-3 rounded-lg border transition-all cursor-pointer",
                    isSelected 
                      ? 'bg-primary/10 border-primary/30' 
                      : 'bg-slate-800/30 border-slate-700/50 hover:bg-slate-800/50'
                  )}
                  onClick={() => setSelectedItem(isSelected ? null : item)}
                  data-testid={`history-item-${item.id}`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <TypeIcon className={cn("w-4 h-4", type.color)} />
                    <Badge variant="outline" className="text-xs">
                      {type.label}
                    </Badge>
                    <span className="text-xs text-slate-500 ml-auto flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatDistanceToNow(item.timestamp, { addSuffix: true })}
                    </span>
                  </div>
                  
                  <p className="text-sm font-medium text-white mb-1">{item.query}</p>
                  <p className="text-xs text-slate-400 line-clamp-2">{item.response}</p>
                  
                  {isSelected && (
                    <div className="flex gap-2 mt-3 pt-3 border-t border-slate-700">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => { e.stopPropagation(); handleRerun(item); }}
                        data-testid={`rerun-${item.id}`}
                      >
                        <Play className="w-3 h-3 mr-1" />
                        Re-run
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                        onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }}
                        data-testid={`delete-${item.id}`}
                      >
                        <Trash2 className="w-3 h-3 mr-1" />
                        Delete
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </ScrollArea>
      )}
    </Card>
  );
}

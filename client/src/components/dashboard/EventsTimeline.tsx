import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertTriangle, CheckCircle, Clock, Filter, RefreshCw } from "lucide-react";
import { K8sEvent, generateMockEvents, generateNewEvent } from "@/lib/mockK8sData";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

interface EventsTimelineProps {
  isLive?: boolean;
  onNewEvent?: (event: K8sEvent) => void;
}

export function EventsTimeline({ isLive = false, onNewEvent }: EventsTimelineProps) {
  const [events, setEvents] = useState<K8sEvent[]>(generateMockEvents());
  const [filter, setFilter] = useState<'all' | 'Warning' | 'Normal'>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    if (!isLive) return;
    
    const interval = setInterval(() => {
      const shouldAddEvent = Math.random() > 0.7;
      if (shouldAddEvent) {
        const newEvent = generateNewEvent();
        setEvents(prev => [newEvent, ...prev].slice(0, 50));
        onNewEvent?.(newEvent);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [isLive, onNewEvent]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    setEvents(generateMockEvents());
    setIsRefreshing(false);
  };

  const filteredEvents = filter === 'all' 
    ? events 
    : events.filter(e => e.type === filter);

  const warningCount = events.filter(e => e.type === 'Warning').length;
  const normalCount = events.filter(e => e.type === 'Normal').length;

  return (
    <Card className="bg-slate-900/50 border-slate-800 p-4" data-testid="events-timeline">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <h3 className="font-mono font-semibold text-white">Events Timeline</h3>
          {isLive && (
            <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse mr-2" />
              Live
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-slate-700 overflow-hidden">
            <Button
              variant={filter === 'all' ? 'secondary' : 'ghost'}
              size="sm"
              className="rounded-none h-8"
              onClick={() => setFilter('all')}
              data-testid="filter-all"
            >
              All ({events.length})
            </Button>
            <Button
              variant={filter === 'Warning' ? 'secondary' : 'ghost'}
              size="sm"
              className="rounded-none h-8 border-l border-slate-700"
              onClick={() => setFilter('Warning')}
              data-testid="filter-warning"
            >
              <AlertTriangle className="w-3 h-3 mr-1 text-yellow-400" />
              {warningCount}
            </Button>
            <Button
              variant={filter === 'Normal' ? 'secondary' : 'ghost'}
              size="sm"
              className="rounded-none h-8 border-l border-slate-700"
              onClick={() => setFilter('Normal')}
              data-testid="filter-normal"
            >
              <CheckCircle className="w-3 h-3 mr-1 text-emerald-400" />
              {normalCount}
            </Button>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={handleRefresh}
            disabled={isRefreshing}
            data-testid="refresh-events"
          >
            <RefreshCw className={cn("w-4 h-4", isRefreshing && "animate-spin")} />
          </Button>
        </div>
      </div>

      <ScrollArea className="h-80">
        <div className="space-y-1">
          {filteredEvents.map((event, index) => (
            <div
              key={`${event.id}-${index}`}
              className={cn(
                "relative pl-6 pb-4 border-l-2",
                event.type === 'Warning' ? 'border-yellow-500/50' : 'border-slate-700',
                index === filteredEvents.length - 1 && 'pb-0'
              )}
              data-testid={`event-${event.id}`}
            >
              <div 
                className={cn(
                  "absolute left-0 top-0 w-3 h-3 rounded-full -translate-x-[7px]",
                  event.type === 'Warning' ? 'bg-yellow-500' : 'bg-slate-600'
                )}
              />
              
              <div className={cn(
                "p-3 rounded-lg ml-2",
                event.type === 'Warning' ? 'bg-yellow-500/5' : 'bg-slate-800/30'
              )}>
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <Badge 
                    variant={event.type === 'Warning' ? 'destructive' : 'secondary'}
                    className="text-xs"
                  >
                    {event.type}
                  </Badge>
                  <span className="font-mono text-xs text-primary">{event.reason}</span>
                  {event.count > 1 && (
                    <Badge variant="outline" className="text-xs">
                      {event.count}x
                    </Badge>
                  )}
                  <span className="text-xs text-slate-500 ml-auto flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDistanceToNow(event.timestamp, { addSuffix: true })}
                  </span>
                </div>
                
                <p className="font-mono text-xs text-slate-400 mb-1">{event.object}</p>
                <p className="text-sm text-slate-300">{event.message}</p>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </Card>
  );
}

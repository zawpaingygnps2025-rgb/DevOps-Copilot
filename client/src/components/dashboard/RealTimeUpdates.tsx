import { useState, useEffect, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Radio, Pause, Play, Bell, BellOff, Trash2, Activity, Box, AlertTriangle, CheckCircle } from "lucide-react";
import { generateNewEvent, getRandomPodStatusChange, K8sEvent } from "@/lib/mockK8sData";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

interface Notification {
  id: string;
  type: 'event' | 'pod-change' | 'metric';
  severity: 'critical' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
}

interface RealTimeUpdatesProps {
  onNewNotification?: (notification: Notification) => void;
}

export function RealTimeUpdates({ onNewNotification }: RealTimeUpdatesProps) {
  const [isLive, setIsLive] = useState(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  const addNotification = useCallback((notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    const newNotification: Notification = {
      ...notification,
      id: `notif-${Date.now()}-${Math.random()}`,
      timestamp: new Date(),
      read: false
    };
    
    setNotifications(prev => [newNotification, ...prev].slice(0, 50));
    setUnreadCount(prev => prev + 1);
    
    if (notificationsEnabled) {
      onNewNotification?.(newNotification);
    }
  }, [notificationsEnabled, onNewNotification]);

  useEffect(() => {
    if (!isLive) return;

    const eventInterval = setInterval(() => {
      const shouldGenerateEvent = Math.random() > 0.6;
      if (shouldGenerateEvent) {
        const event = generateNewEvent();
        addNotification({
          type: 'event',
          severity: event.type === 'Warning' ? 'warning' : 'info',
          title: `${event.reason}: ${event.object}`,
          message: event.message
        });
      }
    }, 4000);

    const podInterval = setInterval(() => {
      const shouldChangePod = Math.random() > 0.7;
      if (shouldChangePod) {
        const change = getRandomPodStatusChange();
        const severity = change.newStatus === 'Running' ? 'info' : 
                        change.newStatus === 'CrashLoopBackOff' || change.newStatus === 'Failed' ? 'critical' : 'warning';
        addNotification({
          type: 'pod-change',
          severity,
          title: `Pod Status Changed`,
          message: `${change.podName}: ${change.oldStatus} -> ${change.newStatus}`
        });
      }
    }, 6000);

    const metricInterval = setInterval(() => {
      const shouldAlertMetric = Math.random() > 0.85;
      if (shouldAlertMetric) {
        const metrics = [
          { title: 'High CPU Usage', message: 'node-2 CPU utilization at 89%', severity: 'warning' as const },
          { title: 'Memory Pressure', message: 'cluster memory at 82% capacity', severity: 'warning' as const },
          { title: 'Network Latency Spike', message: 'P99 latency increased to 1.2s', severity: 'warning' as const },
          { title: 'Disk Usage Critical', message: 'node-1 disk at 95% capacity', severity: 'critical' as const }
        ];
        const metric = metrics[Math.floor(Math.random() * metrics.length)];
        addNotification({
          type: 'metric',
          ...metric
        });
      }
    }, 8000);

    return () => {
      clearInterval(eventInterval);
      clearInterval(podInterval);
      clearInterval(metricInterval);
    };
  }, [isLive, addNotification]);

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  const clearAll = () => {
    setNotifications([]);
    setUnreadCount(0);
  };

  const severityConfig = {
    critical: { icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/30' },
    warning: { icon: AlertTriangle, color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/30' },
    info: { icon: CheckCircle, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/30' }
  };

  const typeIcons = {
    'event': Activity,
    'pod-change': Box,
    'metric': Activity
  };

  return (
    <Card className="bg-slate-900/50 border-slate-800 p-4" data-testid="real-time-updates">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <h3 className="font-mono font-semibold text-white flex items-center gap-2">
            <Radio className="w-5 h-5" />
            Live Updates
          </h3>
          {isLive && (
            <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse mr-2" />
              Live
            </Badge>
          )}
          {unreadCount > 0 && (
            <Badge variant="destructive" className="animate-pulse">
              {unreadCount} new
            </Badge>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setNotificationsEnabled(!notificationsEnabled)}
            data-testid="toggle-notifications"
          >
            {notificationsEnabled ? (
              <Bell className="w-4 h-4" />
            ) : (
              <BellOff className="w-4 h-4 text-slate-500" />
            )}
          </Button>
          <Button
            variant={isLive ? "default" : "outline"}
            size="sm"
            onClick={() => setIsLive(!isLive)}
            data-testid="toggle-live"
          >
            {isLive ? (
              <>
                <Pause className="w-4 h-4 mr-1" />
                Pause
              </>
            ) : (
              <>
                <Play className="w-4 h-4 mr-1" />
                Resume
              </>
            )}
          </Button>
        </div>
      </div>

      {notifications.length > 0 && (
        <div className="flex gap-2 mb-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={markAllRead}
            className="text-xs"
            data-testid="mark-all-read"
          >
            Mark all read
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={clearAll}
            className="text-xs text-red-400 hover:text-red-300"
            data-testid="clear-all"
          >
            <Trash2 className="w-3 h-3 mr-1" />
            Clear all
          </Button>
        </div>
      )}

      <ScrollArea className="h-64">
        {notifications.length === 0 ? (
          <div className="py-8 text-center text-slate-500">
            <Radio className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="text-sm">No notifications yet</p>
            <p className="text-xs mt-1">
              {isLive ? 'Watching for cluster changes...' : 'Updates paused'}
            </p>
          </div>
        ) : (
          <div className="space-y-2 pr-4">
            {notifications.map(notification => {
              const severity = severityConfig[notification.severity];
              const SeverityIcon = severity.icon;
              const TypeIcon = typeIcons[notification.type];

              return (
                <div
                  key={notification.id}
                  className={cn(
                    "p-3 rounded-lg border transition-all",
                    severity.bg,
                    severity.border,
                    !notification.read && "ring-1 ring-primary/30"
                  )}
                  data-testid={`notification-${notification.id}`}
                >
                  <div className="flex items-start gap-2">
                    <SeverityIcon className={cn("w-4 h-4 mt-0.5 shrink-0", severity.color)} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-sm text-white truncate">{notification.title}</span>
                        {!notification.read && (
                          <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-slate-400 truncate">{notification.message}</p>
                      <span className="text-xs text-slate-500 mt-1 block">
                        {formatDistanceToNow(notification.timestamp, { addSuffix: true })}
                      </span>
                    </div>
                    <Badge variant="outline" className="text-xs shrink-0">
                      <TypeIcon className="w-3 h-3 mr-1" />
                      {notification.type}
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </ScrollArea>
    </Card>
  );
}

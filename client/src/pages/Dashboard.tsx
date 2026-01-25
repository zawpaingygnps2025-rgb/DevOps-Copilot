import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  ResourceStatusCards,
  QuickActionsPanel,
  EventsTimeline,
  ResourceUsageCharts,
  RecommendationsPanel,
  ClusterHealthDashboard,
  LogAnalysis,
  QueryHistory,
  RealTimeUpdates,
  ExportDiagnostics
} from "@/components/dashboard";
import { 
  LayoutDashboard, 
  Activity, 
  FileText, 
  Lightbulb, 
  History, 
  Download,
  Bell
} from "lucide-react";
import { mockClusterHealth } from "@/lib/mockK8sData";
import { cn } from "@/lib/utils";

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [notificationCount, setNotificationCount] = useState(0);

  const handleNewNotification = () => {
    setNotificationCount(prev => prev + 1);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6" data-testid="dashboard-page">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-mono font-bold text-white mb-1">
            Kubernetes Diagnostics
          </h1>
          <p className="text-sm text-slate-400">
            Monitor, troubleshoot, and optimize your cluster
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge 
            variant="outline" 
            className={cn(
              mockClusterHealth.score >= 80 ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' :
              mockClusterHealth.score >= 60 ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30' :
              'bg-red-500/10 text-red-400 border-red-500/30'
            )}
          >
            Health: {mockClusterHealth.score}/100
          </Badge>
          {mockClusterHealth.criticalAlerts > 0 && (
            <Badge variant="destructive">
              {mockClusterHealth.criticalAlerts} Critical
            </Badge>
          )}
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="bg-slate-900/50 border border-slate-800 p-1">
          <TabsTrigger 
            value="overview" 
            className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary"
            data-testid="tab-overview"
          >
            <LayoutDashboard className="w-4 h-4 mr-2" />
            Overview
          </TabsTrigger>
          <TabsTrigger 
            value="monitoring"
            className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary"
            data-testid="tab-monitoring"
          >
            <Activity className="w-4 h-4 mr-2" />
            Monitoring
            {notificationCount > 0 && (
              <Badge variant="destructive" className="ml-2 h-5 px-1.5">
                {notificationCount}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger 
            value="logs"
            className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary"
            data-testid="tab-logs"
          >
            <FileText className="w-4 h-4 mr-2" />
            Logs
          </TabsTrigger>
          <TabsTrigger 
            value="recommendations"
            className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary"
            data-testid="tab-recommendations"
          >
            <Lightbulb className="w-4 h-4 mr-2" />
            Recommendations
          </TabsTrigger>
          <TabsTrigger 
            value="history"
            className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary"
            data-testid="tab-history"
          >
            <History className="w-4 h-4 mr-2" />
            History
          </TabsTrigger>
          <TabsTrigger 
            value="export"
            className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary"
            data-testid="tab-export"
          >
            <Download className="w-4 h-4 mr-2" />
            Export
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6 mt-0">
          <ClusterHealthDashboard />
          <ResourceStatusCards />
          <QuickActionsPanel />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <EventsTimeline />
            <ResourceUsageCharts />
          </div>
        </TabsContent>

        <TabsContent value="monitoring" className="space-y-6 mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <RealTimeUpdates onNewNotification={handleNewNotification} />
            <EventsTimeline isLive />
          </div>
          <ResourceUsageCharts />
          <ResourceStatusCards />
        </TabsContent>

        <TabsContent value="logs" className="mt-0">
          <LogAnalysis />
        </TabsContent>

        <TabsContent value="recommendations" className="mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <RecommendationsPanel />
            </div>
            <div className="space-y-6">
              <ClusterHealthDashboard />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="history" className="mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <QueryHistory />
            <div className="space-y-6">
              <QuickActionsPanel />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="export" className="mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <ExportDiagnostics />
            <div className="lg:col-span-2">
              <ClusterHealthDashboard />
              <div className="mt-6">
                <ResourceStatusCards />
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

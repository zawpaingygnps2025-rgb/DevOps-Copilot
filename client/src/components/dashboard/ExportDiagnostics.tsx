import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Download, FileText, File, Loader2, CheckCircle } from "lucide-react";
import { mockClusterHealth, mockPods, mockServices, mockDeployments, mockRecommendations, generateMockEvents, generateMockLogs } from "@/lib/mockK8sData";
import { format as formatDate } from "date-fns";

type ExportFormat = 'pdf' | 'text';

interface ExportSection {
  id: string;
  label: string;
  enabled: boolean;
}

export function ExportDiagnostics() {
  const [exportFormat, setExportFormat] = useState<ExportFormat>('text');
  const [exporting, setExporting] = useState(false);
  const [exported, setExported] = useState(false);
  const [sections, setSections] = useState<ExportSection[]>([
    { id: 'health', label: 'Cluster Health Summary', enabled: true },
    { id: 'pods', label: 'Pod Status Report', enabled: true },
    { id: 'events', label: 'Recent Events', enabled: true },
    { id: 'recommendations', label: 'Recommendations & Actions', enabled: true },
    { id: 'logs', label: 'Error Logs', enabled: true },
    { id: 'resources', label: 'Resource Metrics', enabled: false }
  ]);

  const toggleSection = (id: string) => {
    setSections(prev => prev.map(s => 
      s.id === id ? { ...s, enabled: !s.enabled } : s
    ));
  };

  const generateReport = () => {
    const timestamp = formatDate(new Date(), 'yyyy-MM-dd HH:mm:ss');
    const lines: string[] = [];
    
    lines.push('='.repeat(60));
    lines.push('KUBERNETES DIAGNOSTIC REPORT');
    lines.push(`Generated: ${timestamp}`);
    lines.push('='.repeat(60));
    lines.push('');

    if (sections.find(s => s.id === 'health')?.enabled) {
      lines.push('## CLUSTER HEALTH SUMMARY');
      lines.push('-'.repeat(40));
      lines.push(`Health Score: ${mockClusterHealth.score}/100`);
      lines.push(`Status: ${mockClusterHealth.score >= 80 ? 'Healthy' : mockClusterHealth.score >= 60 ? 'Degraded' : 'Critical'}`);
      lines.push(`Critical Alerts: ${mockClusterHealth.criticalAlerts}`);
      lines.push(`Warning Alerts: ${mockClusterHealth.warningAlerts}`);
      lines.push(`Nodes: ${mockClusterHealth.nodes.ready}/${mockClusterHealth.nodes.total} ready`);
      lines.push(`Cluster Version: ${mockClusterHealth.version}`);
      lines.push(`Uptime: ${mockClusterHealth.uptime}`);
      lines.push(`Pod Capacity: ${mockClusterHealth.podCapacity.used}/${mockClusterHealth.podCapacity.total}`);
      lines.push(`CPU Utilization: ${mockClusterHealth.cpuUtilization}%`);
      lines.push(`Memory Utilization: ${mockClusterHealth.memoryUtilization}%`);
      lines.push('');
    }

    if (sections.find(s => s.id === 'pods')?.enabled) {
      lines.push('## POD STATUS REPORT');
      lines.push('-'.repeat(40));
      const running = mockPods.filter(p => p.status === 'Running').length;
      const pending = mockPods.filter(p => p.status === 'Pending').length;
      const failed = mockPods.filter(p => ['Failed', 'CrashLoopBackOff'].includes(p.status)).length;
      lines.push(`Total Pods: ${mockPods.length}`);
      lines.push(`Running: ${running}`);
      lines.push(`Pending: ${pending}`);
      lines.push(`Failed/CrashLoopBackOff: ${failed}`);
      lines.push('');
      lines.push('Problem Pods:');
      mockPods.filter(p => !['Running'].includes(p.status)).forEach(pod => {
        lines.push(`  - ${pod.name}`);
        lines.push(`    Namespace: ${pod.namespace}`);
        lines.push(`    Status: ${pod.status}`);
        lines.push(`    Restarts: ${pod.restarts}`);
      });
      lines.push('');
    }

    if (sections.find(s => s.id === 'events')?.enabled) {
      lines.push('## RECENT EVENTS');
      lines.push('-'.repeat(40));
      const events = generateMockEvents();
      events.forEach(event => {
        lines.push(`[${event.type}] ${event.reason}`);
        lines.push(`  Object: ${event.object}`);
        lines.push(`  Message: ${event.message}`);
        lines.push(`  Count: ${event.count}`);
        lines.push('');
      });
    }

    if (sections.find(s => s.id === 'recommendations')?.enabled) {
      lines.push('## RECOMMENDATIONS');
      lines.push('-'.repeat(40));
      mockRecommendations.forEach((rec, i) => {
        lines.push(`${i + 1}. [${rec.severity.toUpperCase()}] ${rec.title}`);
        lines.push(`   Category: ${rec.category}`);
        lines.push(`   Description: ${rec.description}`);
        lines.push(`   Impact: ${rec.impact}`);
        lines.push(`   Command:`);
        lines.push(`   ${rec.kubectl}`);
        lines.push('');
      });
    }

    if (sections.find(s => s.id === 'logs')?.enabled) {
      lines.push('## ERROR LOGS');
      lines.push('-'.repeat(40));
      const logs = generateMockLogs().filter(l => l.level === 'ERROR');
      logs.forEach(log => {
        lines.push(`[${formatDate(log.timestamp, 'HH:mm:ss')}] ${log.level}`);
        lines.push(`  Pod: ${log.pod}`);
        lines.push(`  Container: ${log.container}`);
        lines.push(`  Message: ${log.message}`);
        lines.push('');
      });
    }

    if (sections.find(s => s.id === 'resources')?.enabled) {
      lines.push('## RESOURCE METRICS');
      lines.push('-'.repeat(40));
      lines.push(`CPU Usage: ${mockClusterHealth.cpuUtilization}%`);
      lines.push(`Memory Usage: ${mockClusterHealth.memoryUtilization}%`);
      lines.push('');
      lines.push('Top Resource Consumers:');
      [...mockPods].sort((a, b) => b.memory - a.memory).slice(0, 5).forEach(pod => {
        lines.push(`  - ${pod.name}: ${pod.memory}Mi memory, ${pod.cpu}% CPU`);
      });
      lines.push('');
    }

    lines.push('='.repeat(60));
    lines.push('END OF REPORT');
    lines.push('='.repeat(60));

    return lines.join('\n');
  };

  const handleExport = async () => {
    setExporting(true);
    setExported(false);
    
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const report = generateReport();
    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `k8s-diagnostic-report-${formatDate(new Date(), 'yyyy-MM-dd-HHmmss')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    setExporting(false);
    setExported(true);
    setTimeout(() => setExported(false), 3000);
  };

  const enabledCount = sections.filter(s => s.enabled).length;

  return (
    <Card className="bg-slate-900/50 border-slate-800 p-4" data-testid="export-diagnostics">
      <div className="flex items-center gap-2 mb-4">
        <Download className="w-5 h-5 text-primary" />
        <h3 className="font-mono font-semibold text-white">Export Diagnostics</h3>
      </div>

      <div className="space-y-4">
        <div>
          <Label className="text-sm text-slate-400 mb-2 block">Export Format</Label>
          <div className="flex gap-2">
            <Button
              variant={exportFormat === 'text' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setExportFormat('text')}
              data-testid="format-text"
            >
              <FileText className="w-4 h-4 mr-2" />
              Text (.txt)
            </Button>
            <Button
              variant={exportFormat === 'pdf' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setExportFormat('pdf')}
              disabled
              data-testid="format-pdf"
            >
              <File className="w-4 h-4 mr-2" />
              PDF
              <Badge variant="outline" className="ml-2 text-xs">Soon</Badge>
            </Button>
          </div>
        </div>

        <div>
          <Label className="text-sm text-slate-400 mb-2 block">Include Sections</Label>
          <div className="space-y-2">
            {sections.map(section => (
              <div 
                key={section.id}
                className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-800/50"
              >
                <Checkbox
                  id={section.id}
                  checked={section.enabled}
                  onCheckedChange={() => toggleSection(section.id)}
                  data-testid={`section-${section.id}`}
                />
                <Label 
                  htmlFor={section.id}
                  className="text-sm text-slate-300 cursor-pointer flex-1"
                >
                  {section.label}
                </Label>
              </div>
            ))}
          </div>
        </div>

        <Button
          onClick={handleExport}
          disabled={exporting || enabledCount === 0}
          className="w-full"
          data-testid="export-button"
        >
          {exporting ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Generating Report...
            </>
          ) : exported ? (
            <>
              <CheckCircle className="w-4 h-4 mr-2" />
              Downloaded!
            </>
          ) : (
            <>
              <Download className="w-4 h-4 mr-2" />
              Export Report ({enabledCount} sections)
            </>
          )}
        </Button>
      </div>
    </Card>
  );
}

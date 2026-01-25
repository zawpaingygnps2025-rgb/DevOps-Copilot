import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Search, Sparkles, Filter, AlertCircle, AlertTriangle, Info, Bug, Loader2, X } from "lucide-react";
import { generateMockLogs, LogEntry } from "@/lib/mockK8sData";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

const levelConfig = {
  ERROR: { icon: AlertCircle, color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/30' },
  WARN: { icon: AlertTriangle, color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/30' },
  INFO: { icon: Info, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/30' },
  DEBUG: { icon: Bug, color: 'text-slate-400', bg: 'bg-slate-500/10', border: 'border-slate-500/30' }
};

export function LogAnalysis() {
  const [logs] = useState<LogEntry[]>(generateMockLogs());
  const [filter, setFilter] = useState<'all' | 'ERROR' | 'WARN' | 'INFO' | 'DEBUG'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLog, setSelectedLog] = useState<LogEntry | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<string | null>(null);

  const filteredLogs = logs.filter(log => {
    const matchesFilter = filter === 'all' || log.level === filter;
    const matchesSearch = searchQuery === '' || 
      log.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.pod.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const analyzeLog = async (log: LogEntry) => {
    setSelectedLog(log);
    setAnalyzing(true);
    setAnalysis(null);
    
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const analyses: Record<string, string> = {
      'Connection refused': `**Root Cause Analysis:**
The payment processor is unable to establish a connection to the external payment gateway.

**Possible Causes:**
1. Network policy blocking egress to external services
2. Payment gateway service outage
3. DNS resolution failure
4. Firewall rules blocking port 443

**Recommended Actions:**
1. Check network policies: \`kubectl get networkpolicies -n production\`
2. Verify DNS resolution: \`kubectl exec -it payment-processor -- nslookup gateway.stripe.com\`
3. Check egress rules: \`kubectl describe networkpolicy payment-egress -n production\`
4. Test connectivity: \`kubectl exec -it payment-processor -- curl -v https://gateway.stripe.com\``,
      
      'Liveness probe failed': `**Root Cause Analysis:**
The metrics server health endpoint is returning HTTP 503, indicating the service is unavailable.

**Possible Causes:**
1. Application startup delay exceeding probe timeout
2. Resource exhaustion (CPU/Memory)
3. Dependency failure (database, cache)
4. Application crash or deadlock

**Recommended Actions:**
1. Increase probe timeouts in deployment spec
2. Check resource usage: \`kubectl top pod -l app=metrics-server\`
3. Review recent logs: \`kubectl logs -l app=metrics-server --tail=100\`
4. Check for OOMKilled events: \`kubectl describe pod -l app=metrics-server\``,
      
      'Memory usage at 85%': `**Root Cause Analysis:**
Redis cache is approaching memory limit, which may cause evictions or OOM kills.

**Possible Causes:**
1. Cache size exceeding allocated memory
2. Memory leak in application
3. Insufficient memory limits configured
4. Large key values being stored

**Recommended Actions:**
1. Review memory policy: \`redis-cli CONFIG GET maxmemory-policy\`
2. Check key distribution: \`redis-cli --bigkeys\`
3. Consider scaling horizontally or increasing limits
4. Implement TTL on cached items`,
      
      'default': `**AI Analysis:**
This log entry indicates a potential issue that requires attention.

**Key Observations:**
- Timestamp suggests recent activity
- Log level indicates severity
- Context points to specific component

**Suggested Next Steps:**
1. Correlate with other events at this timestamp
2. Check resource utilization of affected pod
3. Review deployment configuration
4. Examine related service dependencies`
    };

    const key = Object.keys(analyses).find(k => log.message.includes(k)) || 'default';
    setAnalysis(analyses[key]);
    setAnalyzing(false);
  };

  const errorCount = logs.filter(l => l.level === 'ERROR').length;
  const warnCount = logs.filter(l => l.level === 'WARN').length;

  return (
    <div data-testid="log-analysis">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <h3 className="font-mono font-semibold text-white flex items-center gap-2">
          <FileText className="w-5 h-5" />
          Log Analysis
        </h3>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <Input
              placeholder="Search logs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 w-48 h-9 bg-slate-800/50 border-slate-700"
              data-testid="log-search"
            />
          </div>
          <Select value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
            <SelectTrigger className="w-32 h-9 bg-slate-800/50 border-slate-700" data-testid="log-filter">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              <SelectItem value="ERROR">ERROR ({errorCount})</SelectItem>
              <SelectItem value="WARN">WARN ({warnCount})</SelectItem>
              <SelectItem value="INFO">INFO</SelectItem>
              <SelectItem value="DEBUG">DEBUG</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="bg-slate-900/50 border-slate-800 p-4">
          <ScrollArea className="h-96">
            <div className="space-y-2 pr-4">
              {filteredLogs.map(log => {
                const level = levelConfig[log.level];
                const LevelIcon = level.icon;
                const isSelected = selectedLog?.id === log.id;
                
                return (
                  <div
                    key={log.id}
                    className={cn(
                      "p-3 rounded-lg cursor-pointer transition-all",
                      level.bg,
                      "border",
                      isSelected ? 'ring-2 ring-primary' : '',
                      level.border
                    )}
                    onClick={() => setSelectedLog(log)}
                    data-testid={`log-entry-${log.id}`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <LevelIcon className={cn("w-4 h-4", level.color)} />
                      <Badge variant="outline" className={cn("text-xs", level.border, level.color)}>
                        {log.level}
                      </Badge>
                      <span className="text-xs text-slate-500 font-mono ml-auto">
                        {format(log.timestamp, 'HH:mm:ss.SSS')}
                      </span>
                    </div>
                    <p className="text-xs font-mono text-slate-400 mb-1">
                      {log.pod} / {log.container}
                    </p>
                    <p className="text-sm text-slate-200 line-clamp-2">{log.message}</p>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        </Card>

        <Card className="bg-slate-900/50 border-slate-800 p-4">
          {selectedLog ? (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-mono font-semibold text-white">Log Details</h4>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => { setSelectedLog(null); setAnalysis(null); }}
                  data-testid="close-log-details"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              
              <div className="space-y-3 mb-4">
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-slate-500">Timestamp:</span>
                    <p className="font-mono text-slate-300">{format(selectedLog.timestamp, 'yyyy-MM-dd HH:mm:ss.SSS')}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Level:</span>
                    <Badge 
                      variant="outline" 
                      className={cn("ml-2", levelConfig[selectedLog.level].border, levelConfig[selectedLog.level].color)}
                    >
                      {selectedLog.level}
                    </Badge>
                  </div>
                  <div>
                    <span className="text-slate-500">Pod:</span>
                    <p className="font-mono text-slate-300 text-xs">{selectedLog.pod}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Container:</span>
                    <p className="font-mono text-slate-300">{selectedLog.container}</p>
                  </div>
                </div>
                
                <div>
                  <span className="text-slate-500 text-sm">Message:</span>
                  <pre className="mt-1 p-3 bg-slate-800 rounded-lg text-sm text-slate-300 font-mono whitespace-pre-wrap">
                    {selectedLog.message}
                  </pre>
                </div>
              </div>

              <Button
                onClick={() => analyzeLog(selectedLog)}
                disabled={analyzing}
                className="w-full"
                data-testid="analyze-log-button"
              >
                {analyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Analyze with AI
                  </>
                )}
              </Button>

              {analysis && (
                <div className="mt-4 p-4 rounded-lg bg-primary/5 border border-primary/20">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="w-4 h-4 text-primary" />
                    <span className="font-mono text-sm text-primary">AI Analysis</span>
                  </div>
                  <div className="prose-invert text-sm">
                    {analysis.split('\n').map((line, i) => (
                      <p key={i} className={cn(
                        "mb-2",
                        line.startsWith('**') && "font-bold text-white",
                        line.startsWith('1.') || line.startsWith('2.') || line.startsWith('3.') || line.startsWith('4.') 
                          ? "ml-4 font-mono text-xs" : ""
                      )}>
                        {line.replace(/\*\*/g, '')}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="h-96 flex flex-col items-center justify-center text-slate-500">
              <FileText className="w-12 h-12 mb-4 opacity-50" />
              <p className="text-sm">Select a log entry to view details</p>
              <p className="text-xs mt-1">Click "Analyze with AI" for insights</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

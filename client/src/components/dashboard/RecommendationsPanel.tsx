import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { AlertTriangle, AlertCircle, Info, ChevronDown, Copy, Check, Terminal, Shield, Gauge, Zap } from "lucide-react";
import { mockRecommendations, Recommendation } from "@/lib/mockK8sData";
import { cn } from "@/lib/utils";

const severityConfig = {
  critical: { icon: AlertCircle, color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/30' },
  warning: { icon: AlertTriangle, color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/30' },
  info: { icon: Info, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/30' }
};

const categoryConfig = {
  resource: { icon: Gauge, label: 'Resource', color: 'text-cyan-400' },
  security: { icon: Shield, label: 'Security', color: 'text-purple-400' },
  performance: { icon: Zap, label: 'Performance', color: 'text-amber-400' },
  reliability: { icon: Terminal, label: 'Reliability', color: 'text-emerald-400' }
};

interface RecommendationItemProps {
  recommendation: Recommendation;
}

function RecommendationItem({ recommendation }: RecommendationItemProps) {
  const [isOpen, setIsOpen] = useState(recommendation.severity === 'critical');
  const [copied, setCopied] = useState(false);
  
  const severity = severityConfig[recommendation.severity];
  const category = categoryConfig[recommendation.category];
  const SeverityIcon = severity.icon;
  const CategoryIcon = category.icon;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(recommendation.kubectl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card 
        className={cn(
          "border transition-all",
          severity.bg,
          severity.border,
          isOpen && 'ring-1 ring-primary/20'
        )}
        data-testid={`recommendation-${recommendation.id}`}
      >
        <CollapsibleTrigger asChild>
          <button className="w-full p-4 text-left">
            <div className="flex items-start gap-3">
              <SeverityIcon className={cn("w-5 h-5 mt-0.5 shrink-0", severity.color)} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <Badge variant="outline" className={cn("text-xs", severity.border, severity.color)}>
                    {recommendation.severity}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    <CategoryIcon className={cn("w-3 h-3 mr-1", category.color)} />
                    {category.label}
                  </Badge>
                </div>
                <h4 className="font-semibold text-white text-sm mb-1">{recommendation.title}</h4>
                <p className="text-xs text-slate-400 line-clamp-2">{recommendation.description}</p>
              </div>
              <ChevronDown className={cn(
                "w-5 h-5 text-slate-400 transition-transform shrink-0",
                isOpen && "rotate-180"
              )} />
            </div>
          </button>
        </CollapsibleTrigger>
        
        <CollapsibleContent>
          <div className="px-4 pb-4 pt-0">
            <div className="border-t border-slate-700/50 pt-4">
              <div className="mb-3">
                <span className="text-xs text-slate-500 uppercase tracking-wider">Impact</span>
                <p className="text-sm text-slate-300 mt-1">{recommendation.impact}</p>
              </div>
              
              <div className="mb-3">
                <span className="text-xs text-slate-500 uppercase tracking-wider">Recommended Action</span>
                <div className="mt-2 relative">
                  <pre className="bg-slate-900 rounded-lg p-3 text-xs font-mono text-slate-300 overflow-x-auto whitespace-pre-wrap break-all">
                    {recommendation.kubectl}
                  </pre>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-2 right-2 h-7 w-7"
                    onClick={handleCopy}
                    data-testid={`copy-kubectl-${recommendation.id}`}
                  >
                    {copied ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}

export function RecommendationsPanel() {
  const [filter, setFilter] = useState<'all' | 'critical' | 'warning' | 'info'>('all');
  
  const filteredRecommendations = filter === 'all'
    ? mockRecommendations
    : mockRecommendations.filter(r => r.severity === filter);

  const criticalCount = mockRecommendations.filter(r => r.severity === 'critical').length;
  const warningCount = mockRecommendations.filter(r => r.severity === 'warning').length;
  const infoCount = mockRecommendations.filter(r => r.severity === 'info').length;

  return (
    <div data-testid="recommendations-panel">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <h3 className="font-mono font-semibold text-white">Recommendations</h3>
        <div className="flex rounded-lg border border-slate-700 overflow-hidden">
          <Button
            variant={filter === 'all' ? 'secondary' : 'ghost'}
            size="sm"
            className="rounded-none h-8"
            onClick={() => setFilter('all')}
          >
            All ({mockRecommendations.length})
          </Button>
          <Button
            variant={filter === 'critical' ? 'secondary' : 'ghost'}
            size="sm"
            className="rounded-none h-8 border-l border-slate-700"
            onClick={() => setFilter('critical')}
          >
            <AlertCircle className="w-3 h-3 mr-1 text-red-400" />
            {criticalCount}
          </Button>
          <Button
            variant={filter === 'warning' ? 'secondary' : 'ghost'}
            size="sm"
            className="rounded-none h-8 border-l border-slate-700"
            onClick={() => setFilter('warning')}
          >
            <AlertTriangle className="w-3 h-3 mr-1 text-yellow-400" />
            {warningCount}
          </Button>
          <Button
            variant={filter === 'info' ? 'secondary' : 'ghost'}
            size="sm"
            className="rounded-none h-8 border-l border-slate-700"
            onClick={() => setFilter('info')}
          >
            <Info className="w-3 h-3 mr-1 text-blue-400" />
            {infoCount}
          </Button>
        </div>
      </div>

      <ScrollArea className="h-[500px]">
        <div className="space-y-3 pr-4">
          {filteredRecommendations.map(rec => (
            <RecommendationItem key={rec.id} recommendation={rec} />
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}

import { useEffect } from "react";
import { useLocation } from "wouter";
import { useClusters } from "@/hooks/use-clusters";

export default function Home() {
  const [_, setLocation] = useLocation();
  const { data: clusters, isLoading } = useClusters();

  useEffect(() => {
    if (!isLoading) {
      if (clusters && clusters.length > 0) {
        // If user has clusters, go to clusters page
        setLocation("/clusters");
      } else {
        // Otherwise prompt to add one
        setLocation("/clusters");
      }
    }
  }, [clusters, isLoading, setLocation]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-950">
      <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
    </div>
  );
}

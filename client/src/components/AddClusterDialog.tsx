import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertClusterSchema, type InsertCluster } from "@shared/schema";
import { useCreateCluster } from "@/hooks/use-clusters";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Loader2 } from "lucide-react";
import { z } from "zod";

// Extend schema to make kubeconfig optional if endpoint/token provided, but we'll stick to simple form
const formSchema = insertClusterSchema;

export function AddClusterDialog() {
  const [open, setOpen] = useState(false);
  const { mutateAsync: createCluster, isPending } = useCreateCluster();
  
  const { register, handleSubmit, formState: { errors }, reset } = useForm<InsertCluster>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      kubeconfig: "",
      endpoint: "",
      token: "",
    }
  });

  const onSubmit = async (data: InsertCluster) => {
    try {
      await createCluster(data);
      setOpen(false);
      reset();
    } catch (error) {
      // Error handled by hook
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/25">
          <Plus className="w-4 h-4" />
          Add Cluster
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] bg-slate-950 border-slate-800 text-slate-200">
        <DialogHeader>
          <DialogTitle className="text-white font-mono text-xl">Connect Cluster</DialogTitle>
          <DialogDescription className="text-slate-400">
            Add a new Kubernetes cluster to your dashboard. Provide either a Kubeconfig or API Endpoint & Token.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 mt-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-slate-300">Cluster Name</Label>
            <Input 
              id="name" 
              {...register("name")} 
              placeholder="production-us-east-1"
              className="bg-slate-900 border-slate-800 focus:border-primary/50 text-slate-200 placeholder:text-slate-600 font-mono"
            />
            {errors.name && <p className="text-xs text-red-400">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="endpoint" className="text-slate-300">API Endpoint (Optional)</Label>
            <Input 
              id="endpoint" 
              {...register("endpoint")} 
              placeholder="https://api.k8s.example.com:6443"
              className="bg-slate-900 border-slate-800 focus:border-primary/50 text-slate-200 placeholder:text-slate-600 font-mono"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="token" className="text-slate-300">Auth Token (Optional)</Label>
            <Input 
              id="token" 
              type="password"
              {...register("token")} 
              placeholder="eyJhbGciOiJSUzI1NiIsImtpZ..."
              className="bg-slate-900 border-slate-800 focus:border-primary/50 text-slate-200 placeholder:text-slate-600 font-mono"
            />
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-slate-800" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-slate-950 px-2 text-slate-500 font-mono">Or paste Kubeconfig</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="kubeconfig" className="text-slate-300">Kubeconfig YAML</Label>
            <Textarea 
              id="kubeconfig" 
              {...register("kubeconfig")} 
              placeholder="apiVersion: v1..."
              className="bg-slate-900 border-slate-800 focus:border-primary/50 text-slate-200 placeholder:text-slate-600 font-mono min-h-[120px]"
            />
          </div>

          <div className="flex justify-end pt-2">
            <Button 
              type="submit" 
              disabled={isPending}
              className="bg-primary hover:bg-primary/90 text-white w-full sm:w-auto"
            >
              {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {isPending ? "Connecting..." : "Connect Cluster"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

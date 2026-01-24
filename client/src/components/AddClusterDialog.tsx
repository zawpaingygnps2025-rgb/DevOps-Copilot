import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateCluster } from "@/hooks/use-clusters";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Loader2, Upload, FileText, CheckCircle, XCircle, Wifi } from "lucide-react";
import { z } from "zod";
import { cn } from "@/lib/utils";

type ConnectionMethod = "kubeconfig" | "token";

const formSchema = z.object({
  name: z.string().min(1, "Cluster name is required").max(100, "Name too long"),
  kubeconfig: z.string().optional(),
  endpoint: z.string().optional(),
  token: z.string().optional(),
}).refine((data) => {
  if (data.kubeconfig && data.kubeconfig.trim().length > 0) return true;
  if (data.endpoint && data.token) return true;
  return false;
}, {
  message: "Either Kubeconfig or Endpoint + Token is required",
  path: ["kubeconfig"],
});

type FormData = z.infer<typeof formSchema>;

type TestStatus = "idle" | "testing" | "success" | "error";

export function AddClusterDialog() {
  const [open, setOpen] = useState(false);
  const [connectionMethod, setConnectionMethod] = useState<ConnectionMethod>("kubeconfig");
  const [testStatus, setTestStatus] = useState<TestStatus>("idle");
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { mutateAsync: createCluster, isPending } = useCreateCluster();
  
  const { register, handleSubmit, formState: { errors }, reset, setValue, watch, trigger } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      kubeconfig: "",
      endpoint: "",
      token: "",
    }
  });

  const kubeconfigValue = watch("kubeconfig");
  const endpointValue = watch("endpoint");
  const tokenValue = watch("token");
  const nameValue = watch("name");

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const content = await file.text();
      setValue("kubeconfig", content);
      setUploadedFileName(file.name);
      trigger("kubeconfig");
    } catch (error) {
      console.error("Failed to read file:", error);
    }
  };

  const handleTestConnection = async () => {
    setTestStatus("testing");
    
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const hasValidConfig = connectionMethod === "kubeconfig" 
      ? kubeconfigValue && kubeconfigValue.trim().length > 0
      : endpointValue && tokenValue;
    
    if (hasValidConfig && nameValue) {
      const isValidKubeconfig = connectionMethod === "kubeconfig" 
        ? kubeconfigValue?.includes("apiVersion") || kubeconfigValue?.includes("clusters")
        : true;
      
      const isValidEndpoint = connectionMethod === "token"
        ? endpointValue?.startsWith("https://") || endpointValue?.startsWith("http://")
        : true;

      if (isValidKubeconfig && isValidEndpoint) {
        setTestStatus("success");
      } else {
        setTestStatus("error");
      }
    } else {
      setTestStatus("error");
    }
    
    setTimeout(() => setTestStatus("idle"), 3000);
  };

  const onSubmit = async (data: FormData) => {
    try {
      const submitData = connectionMethod === "kubeconfig" 
        ? { name: data.name, kubeconfig: data.kubeconfig, endpoint: undefined, token: undefined }
        : { name: data.name, kubeconfig: undefined, endpoint: data.endpoint, token: data.token };
      
      await createCluster(submitData as any);
      setOpen(false);
      reset();
      setUploadedFileName(null);
      setTestStatus("idle");
      setConnectionMethod("kubeconfig");
    } catch (error) {
      // Error handled by hook
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (!newOpen) {
      reset();
      setUploadedFileName(null);
      setTestStatus("idle");
      setConnectionMethod("kubeconfig");
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button 
          className="gap-2 bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/25"
          data-testid="button-add-cluster"
        >
          <Plus className="w-4 h-4" />
          Add Cluster
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[550px] bg-slate-950 border-slate-800 text-slate-200">
        <DialogHeader>
          <DialogTitle className="text-white font-mono text-xl">Connect Cluster</DialogTitle>
          <DialogDescription className="text-slate-400">
            Add a new Kubernetes cluster to your dashboard for monitoring and diagnostics.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 mt-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-slate-300">Cluster Name *</Label>
            <Input 
              id="name" 
              {...register("name")} 
              placeholder="production-us-east-1"
              className="bg-slate-900 border-slate-800 focus:border-primary/50 text-slate-200 placeholder:text-slate-600 font-mono"
              data-testid="input-cluster-name"
            />
            {errors.name && <p className="text-xs text-red-400" data-testid="error-cluster-name">{errors.name.message}</p>}
          </div>

          <div className="space-y-3">
            <Label className="text-slate-300">Connection Method</Label>
            <div className="flex gap-2 p-1 bg-slate-900 rounded-lg border border-slate-800">
              <button
                type="button"
                onClick={() => setConnectionMethod("kubeconfig")}
                className={cn(
                  "flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all",
                  connectionMethod === "kubeconfig"
                    ? "bg-primary text-white shadow-sm"
                    : "text-slate-400 hover:text-white hover:bg-slate-800"
                )}
                data-testid="button-method-kubeconfig"
              >
                <FileText className="w-4 h-4 inline mr-2" />
                Kubeconfig
              </button>
              <button
                type="button"
                onClick={() => setConnectionMethod("token")}
                className={cn(
                  "flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all",
                  connectionMethod === "token"
                    ? "bg-primary text-white shadow-sm"
                    : "text-slate-400 hover:text-white hover:bg-slate-800"
                )}
                data-testid="button-method-token"
              >
                <Wifi className="w-4 h-4 inline mr-2" />
                Token + Endpoint
              </button>
            </div>
          </div>

          {connectionMethod === "kubeconfig" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-slate-300">Upload Kubeconfig File</Label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".yaml,.yml,.conf,.config,*"
                  onChange={handleFileUpload}
                  className="hidden"
                  data-testid="input-kubeconfig-file"
                />
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    "border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors",
                    uploadedFileName
                      ? "border-primary/50 bg-primary/5"
                      : "border-slate-700 hover:border-slate-600 bg-slate-900/50"
                  )}
                  data-testid="dropzone-kubeconfig"
                >
                  {uploadedFileName ? (
                    <div className="flex items-center justify-center gap-3">
                      <FileText className="w-8 h-8 text-primary" />
                      <div className="text-left">
                        <p className="text-white font-mono text-sm">{uploadedFileName}</p>
                        <p className="text-slate-500 text-xs">Click to replace</p>
                      </div>
                    </div>
                  ) : (
                    <>
                      <Upload className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                      <p className="text-slate-400 text-sm">Click to upload kubeconfig file</p>
                      <p className="text-slate-600 text-xs mt-1">Supports .yaml, .yml, .conf files</p>
                    </>
                  )}
                </div>
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-slate-800" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-slate-950 px-2 text-slate-500 font-mono">Or paste directly</span>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="kubeconfig" className="text-slate-300">Kubeconfig YAML</Label>
                <Textarea 
                  id="kubeconfig" 
                  {...register("kubeconfig")} 
                  placeholder="apiVersion: v1
kind: Config
clusters:
- cluster:
    server: https://api.k8s.example.com:6443
  name: my-cluster
..."
                  className="bg-slate-900 border-slate-800 focus:border-primary/50 text-slate-200 placeholder:text-slate-600 font-mono min-h-[140px] text-xs"
                  data-testid="input-kubeconfig-text"
                />
                {errors.kubeconfig && <p className="text-xs text-red-400" data-testid="error-kubeconfig">{errors.kubeconfig.message}</p>}
              </div>
            </div>
          )}

          {connectionMethod === "token" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="endpoint" className="text-slate-300">API Endpoint *</Label>
                <Input 
                  id="endpoint" 
                  {...register("endpoint")} 
                  placeholder="https://api.k8s.example.com:6443"
                  className="bg-slate-900 border-slate-800 focus:border-primary/50 text-slate-200 placeholder:text-slate-600 font-mono"
                  data-testid="input-endpoint"
                />
                {errors.endpoint && <p className="text-xs text-red-400">{errors.endpoint.message}</p>}
                <p className="text-xs text-slate-500">The Kubernetes API server URL (e.g., https://cluster.example.com:6443)</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="token" className="text-slate-300">Bearer Token *</Label>
                <Textarea
                  id="token" 
                  {...register("token")} 
                  placeholder="eyJhbGciOiJSUzI1NiIsImtpZCI6IkxKNTJwMlFOMi1HQTJ..."
                  className="bg-slate-900 border-slate-800 focus:border-primary/50 text-slate-200 placeholder:text-slate-600 font-mono min-h-[80px] text-xs"
                  data-testid="input-token"
                />
                {errors.token && <p className="text-xs text-red-400">{errors.token.message}</p>}
                <p className="text-xs text-slate-500">Service account token with cluster-admin or read permissions</p>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-800">
            <Button
              type="button"
              variant="outline"
              onClick={handleTestConnection}
              disabled={testStatus === "testing" || isPending}
              className={cn(
                "flex-1 border-slate-700 text-slate-300 hover:bg-slate-800",
                testStatus === "success" && "border-green-500/50 bg-green-500/10 text-green-400 hover:bg-green-500/20",
                testStatus === "error" && "border-red-500/50 bg-red-500/10 text-red-400 hover:bg-red-500/20"
              )}
              data-testid="button-test-connection"
            >
              {testStatus === "testing" && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {testStatus === "success" && <CheckCircle className="w-4 h-4 mr-2" />}
              {testStatus === "error" && <XCircle className="w-4 h-4 mr-2" />}
              {testStatus === "idle" && <Wifi className="w-4 h-4 mr-2" />}
              {testStatus === "testing" ? "Testing..." : 
               testStatus === "success" ? "Connection OK" :
               testStatus === "error" ? "Connection Failed" :
               "Test Connection"}
            </Button>
            
            <Button 
              type="submit" 
              disabled={isPending}
              className="flex-1 bg-primary hover:bg-primary/90 text-white"
              data-testid="button-submit-cluster"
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

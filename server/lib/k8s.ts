import { KubeConfig, CoreV1Api } from '@kubernetes/client-node';

export class K8sClient {
  private kc: KubeConfig;
  private k8sApi: CoreV1Api;

  constructor(kubeconfig?: string, token?: string, endpoint?: string) {
    this.kc = new KubeConfig();
    
    if (kubeconfig) {
      this.kc.loadFromString(kubeconfig);
    } else if (token && endpoint) {
      this.kc.loadFromOptions({
        clusters: [{
          name: 'cluster',
          server: endpoint,
          skipTLSVerify: true, // In production, we'd want CA cert
        }],
        users: [{
          name: 'user',
          token: token,
        }],
        contexts: [{
          name: 'context',
          user: 'user',
          cluster: 'cluster',
        }],
        currentContext: 'context',
      });
    } else {
      // Default to in-cluster or default config if nothing provided
      this.kc.loadFromDefault();
    }

    this.k8sApi = this.kc.makeApiClient(CoreV1Api);
  }

  async getVersion() {
    // Basic test: list nodes or system pods to verify connection
    try {
        const res = await this.k8sApi.listNode();
        return {
            nodes: res.body.items.length,
            version: res.body.items[0]?.status?.nodeInfo?.kubeletVersion || 'unknown'
        };
    } catch (e) {
        throw new Error(`Failed to connect to cluster: ${e}`);
    }
  }
}

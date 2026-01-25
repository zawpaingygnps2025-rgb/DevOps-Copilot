export interface Pod {
  name: string;
  namespace: string;
  status: 'Running' | 'Pending' | 'Failed' | 'CrashLoopBackOff' | 'Terminating';
  ready: string;
  restarts: number;
  age: string;
  cpu: number;
  memory: number;
  node: string;
}

export interface Service {
  name: string;
  namespace: string;
  type: 'ClusterIP' | 'NodePort' | 'LoadBalancer';
  clusterIP: string;
  externalIP: string;
  ports: string;
  age: string;
  status: 'Active' | 'Pending' | 'Error';
}

export interface Deployment {
  name: string;
  namespace: string;
  ready: string;
  upToDate: number;
  available: number;
  age: string;
  status: 'Available' | 'Progressing' | 'Failed';
}

export interface Ingress {
  name: string;
  namespace: string;
  hosts: string[];
  address: string;
  ports: string;
  age: string;
  status: 'Active' | 'Error' | 'Pending';
}

export interface K8sEvent {
  id: string;
  type: 'Normal' | 'Warning';
  reason: string;
  object: string;
  message: string;
  timestamp: Date;
  count: number;
}

export interface LogEntry {
  id: string;
  timestamp: Date;
  pod: string;
  container: string;
  level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';
  message: string;
}

export interface Recommendation {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  title: string;
  description: string;
  kubectl: string;
  impact: string;
  category: 'resource' | 'security' | 'performance' | 'reliability';
}

export interface MetricPoint {
  timestamp: Date;
  value: number;
}

export interface ResourceMetrics {
  cpu: MetricPoint[];
  memory: MetricPoint[];
  network: MetricPoint[];
}

export interface ClusterHealth {
  score: number;
  criticalAlerts: number;
  warningAlerts: number;
  nodes: { total: number; ready: number; notReady: number };
  version: string;
  uptime: string;
  podCapacity: { used: number; total: number };
  cpuUtilization: number;
  memoryUtilization: number;
}

export interface QueryHistoryItem {
  id: string;
  query: string;
  response: string;
  timestamp: Date;
  type: 'pod-health' | 'events' | 'resources' | 'network' | 'custom';
}

const generateTimeSeriesData = (hours: number, baseValue: number, variance: number): MetricPoint[] => {
  const points: MetricPoint[] = [];
  const now = new Date();
  for (let i = hours; i >= 0; i--) {
    points.push({
      timestamp: new Date(now.getTime() - i * 60 * 60 * 1000),
      value: Math.max(0, baseValue + (Math.random() - 0.5) * variance)
    });
  }
  return points;
};

export const mockPods: Pod[] = [
  { name: 'api-gateway-7d8f9c6b5-x2n4p', namespace: 'production', status: 'Running', ready: '1/1', restarts: 0, age: '5d', cpu: 45, memory: 512, node: 'node-1' },
  { name: 'auth-service-5c4d3b2a1-k8m2q', namespace: 'production', status: 'Running', ready: '1/1', restarts: 2, age: '3d', cpu: 23, memory: 256, node: 'node-1' },
  { name: 'payment-processor-8e7f6d5c-j9l1r', namespace: 'production', status: 'CrashLoopBackOff', ready: '0/1', restarts: 47, age: '1d', cpu: 0, memory: 0, node: 'node-2' },
  { name: 'user-service-3b2a1c0d-h6k8s', namespace: 'production', status: 'Running', ready: '2/2', restarts: 0, age: '7d', cpu: 67, memory: 1024, node: 'node-2' },
  { name: 'notification-worker-9f8e7d6c-m3n5t', namespace: 'production', status: 'Pending', ready: '0/1', restarts: 0, age: '2h', cpu: 0, memory: 0, node: '' },
  { name: 'cache-redis-0', namespace: 'production', status: 'Running', ready: '1/1', restarts: 0, age: '14d', cpu: 12, memory: 2048, node: 'node-3' },
  { name: 'database-postgres-0', namespace: 'production', status: 'Running', ready: '1/1', restarts: 0, age: '30d', cpu: 34, memory: 4096, node: 'node-3' },
  { name: 'frontend-web-6c5b4a3d-p7q9u', namespace: 'production', status: 'Running', ready: '1/1', restarts: 1, age: '2d', cpu: 15, memory: 128, node: 'node-1' },
  { name: 'log-collector-daemonset-abc12', namespace: 'monitoring', status: 'Running', ready: '1/1', restarts: 0, age: '21d', cpu: 8, memory: 64, node: 'node-1' },
  { name: 'metrics-server-1a2b3c4d-r8s0v', namespace: 'monitoring', status: 'Failed', ready: '0/1', restarts: 12, age: '5d', cpu: 0, memory: 0, node: 'node-2' }
];

export const mockServices: Service[] = [
  { name: 'api-gateway', namespace: 'production', type: 'LoadBalancer', clusterIP: '10.96.0.1', externalIP: '34.120.15.42', ports: '443:30443/TCP', age: '30d', status: 'Active' },
  { name: 'auth-service', namespace: 'production', type: 'ClusterIP', clusterIP: '10.96.0.15', externalIP: '<none>', ports: '8080/TCP', age: '30d', status: 'Active' },
  { name: 'payment-processor', namespace: 'production', type: 'ClusterIP', clusterIP: '10.96.0.23', externalIP: '<none>', ports: '8081/TCP', age: '15d', status: 'Error' },
  { name: 'user-service', namespace: 'production', type: 'ClusterIP', clusterIP: '10.96.0.31', externalIP: '<none>', ports: '8082/TCP', age: '30d', status: 'Active' },
  { name: 'redis-master', namespace: 'production', type: 'ClusterIP', clusterIP: '10.96.0.45', externalIP: '<none>', ports: '6379/TCP', age: '30d', status: 'Active' },
  { name: 'postgres-primary', namespace: 'production', type: 'ClusterIP', clusterIP: '10.96.0.52', externalIP: '<none>', ports: '5432/TCP', age: '30d', status: 'Active' }
];

export const mockDeployments: Deployment[] = [
  { name: 'api-gateway', namespace: 'production', ready: '3/3', upToDate: 3, available: 3, age: '30d', status: 'Available' },
  { name: 'auth-service', namespace: 'production', ready: '2/2', upToDate: 2, available: 2, age: '30d', status: 'Available' },
  { name: 'payment-processor', namespace: 'production', ready: '0/2', upToDate: 2, available: 0, age: '15d', status: 'Failed' },
  { name: 'user-service', namespace: 'production', ready: '3/3', upToDate: 3, available: 3, age: '30d', status: 'Available' },
  { name: 'notification-worker', namespace: 'production', ready: '1/2', upToDate: 2, available: 1, age: '7d', status: 'Progressing' },
  { name: 'frontend-web', namespace: 'production', ready: '4/4', upToDate: 4, available: 4, age: '30d', status: 'Available' }
];

export const mockIngresses: Ingress[] = [
  { name: 'main-ingress', namespace: 'production', hosts: ['api.example.com', 'www.example.com'], address: '34.120.15.42', ports: '80, 443', age: '30d', status: 'Active' },
  { name: 'admin-ingress', namespace: 'production', hosts: ['admin.example.com'], address: '34.120.15.42', ports: '443', age: '20d', status: 'Active' },
  { name: 'staging-ingress', namespace: 'staging', hosts: ['staging.example.com'], address: '', ports: '80', age: '5d', status: 'Pending' }
];

export const generateMockEvents = (): K8sEvent[] => {
  const now = new Date();
  return [
    { id: '1', type: 'Warning', reason: 'BackOff', object: 'pod/payment-processor-8e7f6d5c-j9l1r', message: 'Back-off restarting failed container', timestamp: new Date(now.getTime() - 5 * 60 * 1000), count: 47 },
    { id: '2', type: 'Warning', reason: 'FailedScheduling', object: 'pod/notification-worker-9f8e7d6c-m3n5t', message: 'Insufficient cpu, Insufficient memory', timestamp: new Date(now.getTime() - 15 * 60 * 1000), count: 12 },
    { id: '3', type: 'Normal', reason: 'Scheduled', object: 'pod/frontend-web-6c5b4a3d-p7q9u', message: 'Successfully assigned production/frontend-web to node-1', timestamp: new Date(now.getTime() - 30 * 60 * 1000), count: 1 },
    { id: '4', type: 'Warning', reason: 'Unhealthy', object: 'pod/metrics-server-1a2b3c4d-r8s0v', message: 'Liveness probe failed: HTTP probe failed with statuscode: 503', timestamp: new Date(now.getTime() - 45 * 60 * 1000), count: 24 },
    { id: '5', type: 'Normal', reason: 'Pulled', object: 'pod/auth-service-5c4d3b2a1-k8m2q', message: 'Container image "auth:v2.1.0" already present on machine', timestamp: new Date(now.getTime() - 60 * 60 * 1000), count: 1 },
    { id: '6', type: 'Normal', reason: 'NodeReady', object: 'node/node-3', message: 'Node node-3 status is now: NodeReady', timestamp: new Date(now.getTime() - 2 * 60 * 60 * 1000), count: 1 },
    { id: '7', type: 'Warning', reason: 'FailedMount', object: 'pod/database-postgres-0', message: 'MountVolume.SetUp failed for volume "postgres-data"', timestamp: new Date(now.getTime() - 3 * 60 * 60 * 1000), count: 3 },
    { id: '8', type: 'Normal', reason: 'ScalingReplicaSet', object: 'deployment/frontend-web', message: 'Scaled up replica set frontend-web-6c5b4a3d to 4', timestamp: new Date(now.getTime() - 4 * 60 * 60 * 1000), count: 1 },
    { id: '9', type: 'Normal', reason: 'SuccessfulCreate', object: 'job/backup-cronjob-28401234', message: 'Created pod: backup-cronjob-28401234-abc12', timestamp: new Date(now.getTime() - 5 * 60 * 60 * 1000), count: 1 },
    { id: '10', type: 'Warning', reason: 'OOMKilled', object: 'pod/cache-redis-0', message: 'Container redis was OOMKilled', timestamp: new Date(now.getTime() - 6 * 60 * 60 * 1000), count: 2 }
  ];
};

export const generateMockLogs = (): LogEntry[] => {
  const now = new Date();
  return [
    { id: '1', timestamp: new Date(now.getTime() - 1000), pod: 'payment-processor-8e7f6d5c-j9l1r', container: 'main', level: 'ERROR', message: 'Connection refused: unable to connect to payment gateway at https://gateway.stripe.com:443' },
    { id: '2', timestamp: new Date(now.getTime() - 2000), pod: 'payment-processor-8e7f6d5c-j9l1r', container: 'main', level: 'ERROR', message: 'Retrying connection (attempt 3/5)...' },
    { id: '3', timestamp: new Date(now.getTime() - 5000), pod: 'api-gateway-7d8f9c6b5-x2n4p', container: 'envoy', level: 'WARN', message: 'High latency detected on upstream cluster: payment-processor (p99: 2500ms)' },
    { id: '4', timestamp: new Date(now.getTime() - 10000), pod: 'auth-service-5c4d3b2a1-k8m2q', container: 'main', level: 'INFO', message: 'Token validation successful for user_id: usr_12345' },
    { id: '5', timestamp: new Date(now.getTime() - 15000), pod: 'user-service-3b2a1c0d-h6k8s', container: 'main', level: 'INFO', message: 'Successfully processed user profile update request' },
    { id: '6', timestamp: new Date(now.getTime() - 20000), pod: 'metrics-server-1a2b3c4d-r8s0v', container: 'metrics', level: 'ERROR', message: 'Failed to scrape metrics from node-2: connection timeout after 10s' },
    { id: '7', timestamp: new Date(now.getTime() - 25000), pod: 'database-postgres-0', container: 'postgres', level: 'WARN', message: 'Connection pool exhausted, waiting for available connection (current: 100/100)' },
    { id: '8', timestamp: new Date(now.getTime() - 30000), pod: 'cache-redis-0', container: 'redis', level: 'WARN', message: 'Memory usage at 85% of maxmemory limit' },
    { id: '9', timestamp: new Date(now.getTime() - 35000), pod: 'frontend-web-6c5b4a3d-p7q9u', container: 'nginx', level: 'INFO', message: 'GET /api/health 200 2ms' },
    { id: '10', timestamp: new Date(now.getTime() - 40000), pod: 'log-collector-daemonset-abc12', container: 'fluentd', level: 'DEBUG', message: 'Flushed 1024 log entries to elasticsearch' },
    { id: '11', timestamp: new Date(now.getTime() - 45000), pod: 'notification-worker-9f8e7d6c-m3n5t', container: 'init', level: 'ERROR', message: 'Init container failed: ConfigMap "notification-config" not found in namespace "production"' },
    { id: '12', timestamp: new Date(now.getTime() - 50000), pod: 'api-gateway-7d8f9c6b5-x2n4p', container: 'envoy', level: 'INFO', message: 'New upstream host added: user-service:8082' }
  ];
};

export const mockRecommendations: Recommendation[] = [
  {
    id: '1',
    severity: 'critical',
    title: 'Fix CrashLoopBackOff on payment-processor',
    description: 'Pod is continuously restarting due to connection failures. Check network policies and payment gateway connectivity.',
    kubectl: 'kubectl logs -f deployment/payment-processor -n production --previous',
    impact: 'Payment processing is currently unavailable',
    category: 'reliability'
  },
  {
    id: '2',
    severity: 'critical',
    title: 'Investigate metrics-server failures',
    description: 'Liveness probe is failing, causing monitoring gaps. Service health checks are returning 503 errors.',
    kubectl: 'kubectl describe pod -l app=metrics-server -n monitoring',
    impact: 'Cluster metrics collection is degraded',
    category: 'reliability'
  },
  {
    id: '3',
    severity: 'warning',
    title: 'Reduce memory request for cache-redis',
    description: 'Redis is using 85% of allocated memory. Consider increasing limits or optimizing cache eviction policies.',
    kubectl: 'kubectl patch statefulset cache-redis -n production -p \'{"spec":{"template":{"spec":{"containers":[{"name":"redis","resources":{"limits":{"memory":"4Gi"}}}]}}}}\'',
    impact: 'Risk of OOMKilled events and cache unavailability',
    category: 'resource'
  },
  {
    id: '4',
    severity: 'warning',
    title: 'Scale down notification-worker replicas',
    description: 'Deployment has insufficient resources for requested replicas. Reduce to 1 replica or request more node capacity.',
    kubectl: 'kubectl scale deployment notification-worker --replicas=1 -n production',
    impact: 'Pod scheduling failures causing message delays',
    category: 'resource'
  },
  {
    id: '5',
    severity: 'warning',
    title: 'Fix database connection pool exhaustion',
    description: 'PostgreSQL connection pool is at capacity. Consider increasing pool size or optimizing connection usage.',
    kubectl: 'kubectl exec -it database-postgres-0 -n production -- psql -c "SHOW max_connections;"',
    impact: 'Database queries may timeout under load',
    category: 'performance'
  },
  {
    id: '6',
    severity: 'info',
    title: 'Create missing ConfigMap for notification-worker',
    description: 'Init container cannot start due to missing configuration. Create the required ConfigMap.',
    kubectl: 'kubectl create configmap notification-config --from-literal=key=value -n production',
    impact: 'Notification worker pods cannot initialize',
    category: 'reliability'
  },
  {
    id: '7',
    severity: 'info',
    title: 'Consider enabling PodDisruptionBudget for api-gateway',
    description: 'Critical service should have PDB to maintain availability during node maintenance.',
    kubectl: 'kubectl apply -f - <<EOF\napiVersion: policy/v1\nkind: PodDisruptionBudget\nmetadata:\n  name: api-gateway-pdb\nspec:\n  minAvailable: 2\n  selector:\n    matchLabels:\n      app: api-gateway\nEOF',
    impact: 'Improved resilience during cluster operations',
    category: 'reliability'
  },
  {
    id: '8',
    severity: 'info',
    title: 'Update cluster to latest patch version',
    description: 'Cluster is running v1.28.2, latest stable is v1.28.5 with security fixes.',
    kubectl: 'kubectl version --short',
    impact: 'Security vulnerabilities may be present',
    category: 'security'
  }
];

export const mockResourceMetrics: ResourceMetrics = {
  cpu: generateTimeSeriesData(24, 65, 30),
  memory: generateTimeSeriesData(24, 72, 20),
  network: generateTimeSeriesData(24, 450, 200)
};

export const mockClusterHealth: ClusterHealth = {
  score: 73,
  criticalAlerts: 2,
  warningAlerts: 5,
  nodes: { total: 5, ready: 4, notReady: 1 },
  version: 'v1.28.2',
  uptime: '45d 12h 34m',
  podCapacity: { used: 47, total: 110 },
  cpuUtilization: 68,
  memoryUtilization: 74
};

export const generateNewEvent = (): K8sEvent => {
  const eventTypes = [
    { type: 'Normal' as const, reason: 'Pulled', object: 'pod/api-gateway-new', message: 'Successfully pulled image' },
    { type: 'Warning' as const, reason: 'BackOff', object: 'pod/payment-processor', message: 'Back-off restarting failed container' },
    { type: 'Normal' as const, reason: 'Scheduled', object: 'pod/worker-new', message: 'Successfully scheduled pod' },
    { type: 'Warning' as const, reason: 'FailedMount', object: 'pod/database-0', message: 'Volume mount failed' },
    { type: 'Normal' as const, reason: 'Created', object: 'pod/frontend-new', message: 'Created container nginx' }
  ];
  const event = eventTypes[Math.floor(Math.random() * eventTypes.length)];
  return {
    id: `event-${Date.now()}`,
    ...event,
    timestamp: new Date(),
    count: 1
  };
};

export const getRandomPodStatusChange = (): { podName: string; oldStatus: string; newStatus: string } => {
  const changes = [
    { podName: 'payment-processor-8e7f6d5c-j9l1r', oldStatus: 'CrashLoopBackOff', newStatus: 'Running' },
    { podName: 'notification-worker-9f8e7d6c-m3n5t', oldStatus: 'Pending', newStatus: 'Running' },
    { podName: 'api-gateway-7d8f9c6b5-x2n4p', oldStatus: 'Running', newStatus: 'Terminating' },
    { podName: 'metrics-server-1a2b3c4d-r8s0v', oldStatus: 'Failed', newStatus: 'Running' }
  ];
  return changes[Math.floor(Math.random() * changes.length)];
};

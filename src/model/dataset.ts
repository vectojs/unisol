import type { KnowledgeGraph, ConceptNode, ConceptEdge } from "./types";

/**
 * Curated Kubernetes knowledge graph.
 *
 * Node set and relationships were derived from a real local `kind` cluster
 * (67 API resources across core/apps/batch/networking/rbac/storage/… groups,
 * plus the observed kube-system control-plane pods: etcd, kube-apiserver,
 * kube-controller-manager, kube-scheduler, coredns, kube-proxy, kindnet) and
 * then curated down to the concepts that best explain how Kubernetes fits
 * together. Every `docsUrl` points at the canonical kubernetes.io page.
 *
 * `weight` is a relative importance used only for node radius; it is not a
 * measured quantity.
 */

const nodes: readonly ConceptNode[] = [
  // ── Control plane ──────────────────────────────────────────────────────
  {
    id: "kube-apiserver",
    label: "kube-apiserver",
    category: "control-plane",
    summary:
      "The front door to the cluster. Every read and write goes through the API server, which validates requests, handles authentication and authorization, and persists state to etcd. All other components talk to each other only through it.",
    weight: 10,
    apiVersion: "control-plane component",
    docsUrl:
      "https://kubernetes.io/docs/concepts/overview/components/#kube-apiserver",
  },
  {
    id: "etcd",
    label: "etcd",
    category: "control-plane",
    summary:
      "The clusterʼs backing store: a consistent, highly-available key-value database that holds the entire desired and observed state of every object. Only the API server talks to it directly.",
    weight: 8,
    apiVersion: "control-plane component",
    docsUrl: "https://kubernetes.io/docs/concepts/overview/components/#etcd",
  },
  {
    id: "kube-scheduler",
    label: "kube-scheduler",
    category: "control-plane",
    summary:
      "Watches for newly created Pods with no assigned Node and selects the best Node for each one, weighing resource requests, affinity/anti-affinity, taints and tolerations, and other constraints.",
    weight: 7,
    apiVersion: "control-plane component",
    docsUrl:
      "https://kubernetes.io/docs/concepts/overview/components/#kube-scheduler",
  },
  {
    id: "kube-controller-manager",
    label: "kube-controller-manager",
    category: "control-plane",
    summary:
      "Runs the built-in controllers as a single process. Each controller is a reconciliation loop that watches the API server and drives the actual cluster state toward the declared desired state (nodes, replicas, endpoints, service accounts, and more).",
    weight: 8,
    apiVersion: "control-plane component",
    docsUrl:
      "https://kubernetes.io/docs/concepts/overview/components/#kube-controller-manager",
  },

  // ── Node ───────────────────────────────────────────────────────────────
  {
    id: "Node",
    label: "Node",
    category: "node",
    summary:
      "A worker machine (virtual or physical) that runs Pods. Each Node is managed by the control plane and runs a kubelet, a container runtime, and kube-proxy.",
    weight: 9,
    apiVersion: "v1",
    docsUrl: "https://kubernetes.io/docs/concepts/architecture/nodes/",
  },
  {
    id: "kubelet",
    label: "kubelet",
    category: "node",
    summary:
      "The primary node agent. It registers the Node with the API server, watches for Pods bound to its Node, and ensures the described containers are running and healthy via the container runtime.",
    weight: 7,
    apiVersion: "node component",
    docsUrl: "https://kubernetes.io/docs/concepts/overview/components/#kubelet",
  },
  {
    id: "kube-proxy",
    label: "kube-proxy",
    category: "node",
    summary:
      "A per-Node network proxy that maintains the network rules (iptables/IPVS) implementing the Service abstraction, so traffic to a Service virtual IP is load-balanced to the backing Pods.",
    weight: 6,
    apiVersion: "node component",
    docsUrl:
      "https://kubernetes.io/docs/concepts/overview/components/#kube-proxy",
  },

  // ── Workloads ────────────────────────────────────────────────────────────
  {
    id: "Pod",
    label: "Pod",
    category: "workload",
    summary:
      "The smallest deployable unit: one or more containers that share a network namespace and storage, always scheduled together onto a single Node. Higher-level workload objects create and manage Pods.",
    weight: 10,
    apiVersion: "v1",
    docsUrl: "https://kubernetes.io/docs/concepts/workloads/pods/",
  },
  {
    id: "Deployment",
    label: "Deployment",
    category: "workload",
    summary:
      "Declarative management of a stateless application. You describe the desired state and the Deployment controller rolls out changes, creating and updating ReplicaSets to match.",
    weight: 9,
    apiVersion: "apps/v1",
    docsUrl:
      "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/",
  },
  {
    id: "ReplicaSet",
    label: "ReplicaSet",
    category: "workload",
    summary:
      "Maintains a stable set of replica Pods running at any given time. Usually not used directly — a Deployment owns and manages ReplicaSets for you.",
    weight: 6,
    apiVersion: "apps/v1",
    docsUrl:
      "https://kubernetes.io/docs/concepts/workloads/controllers/replicaset/",
  },
  {
    id: "StatefulSet",
    label: "StatefulSet",
    category: "workload",
    summary:
      "Manages stateful applications, giving each Pod a stable, unique network identity and stable persistent storage that survives rescheduling.",
    weight: 7,
    apiVersion: "apps/v1",
    docsUrl:
      "https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/",
  },
  {
    id: "DaemonSet",
    label: "DaemonSet",
    category: "workload",
    summary:
      "Ensures that all (or some) Nodes run a copy of a Pod — used for node-local agents like log collectors, monitoring daemons, and CNI plugins.",
    weight: 6,
    apiVersion: "apps/v1",
    docsUrl:
      "https://kubernetes.io/docs/concepts/workloads/controllers/daemonset/",
  },
  {
    id: "Job",
    label: "Job",
    category: "workload",
    summary:
      "Runs one or more Pods to completion for a batch task, retrying until a specified number of them successfully terminate.",
    weight: 5,
    apiVersion: "batch/v1",
    docsUrl: "https://kubernetes.io/docs/concepts/workloads/controllers/job/",
  },
  {
    id: "CronJob",
    label: "CronJob",
    category: "workload",
    summary:
      "Creates Jobs on a repeating schedule, expressed in Cron syntax — the Kubernetes equivalent of a scheduled task.",
    weight: 5,
    apiVersion: "batch/v1",
    docsUrl:
      "https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/",
  },
  {
    id: "HorizontalPodAutoscaler",
    label: "HorizontalPodAutoscaler",
    category: "workload",
    summary:
      "Automatically scales the number of Pods in a workload up or down based on observed CPU/memory utilization or custom metrics.",
    weight: 5,
    apiVersion: "autoscaling/v2",
    docsUrl:
      "https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/",
  },

  // ── Service & networking ──────────────────────────────────────────────────
  {
    id: "Service",
    label: "Service",
    category: "service-networking",
    summary:
      "A stable network endpoint (virtual IP + DNS name) for a logical set of Pods selected by labels. Decouples clients from the ephemeral IPs of individual Pods.",
    weight: 9,
    apiVersion: "v1",
    docsUrl: "https://kubernetes.io/docs/concepts/services-networking/service/",
  },
  {
    id: "Ingress",
    label: "Ingress",
    category: "service-networking",
    summary:
      "Manages external HTTP/HTTPS access to Services, providing host- and path-based routing, TLS termination, and virtual hosting through an Ingress controller.",
    weight: 7,
    apiVersion: "networking.k8s.io/v1",
    docsUrl: "https://kubernetes.io/docs/concepts/services-networking/ingress/",
  },
  {
    id: "Endpoints",
    label: "EndpointSlice",
    category: "service-networking",
    summary:
      "Tracks the actual IP addresses and ports backing a Service. The endpoints controller keeps these in sync as matching Pods come and go.",
    weight: 4,
    apiVersion: "discovery.k8s.io/v1",
    docsUrl:
      "https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/",
  },
  {
    id: "NetworkPolicy",
    label: "NetworkPolicy",
    category: "service-networking",
    summary:
      "Specifies how groups of Pods are allowed to communicate with each other and other network endpoints — a firewall for Pod-to-Pod traffic, enforced by the CNI plugin.",
    weight: 5,
    apiVersion: "networking.k8s.io/v1",
    docsUrl:
      "https://kubernetes.io/docs/concepts/services-networking/network-policies/",
  },
  {
    id: "coredns",
    label: "CoreDNS",
    category: "service-networking",
    summary:
      "The cluster DNS server. It serves DNS records for Services and Pods so workloads can find each other by name rather than by IP.",
    weight: 5,
    apiVersion: "add-on component",
    docsUrl:
      "https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/",
  },

  // ── Config & storage ──────────────────────────────────────────────────────
  {
    id: "ConfigMap",
    label: "ConfigMap",
    category: "config-storage",
    summary:
      "Stores non-confidential configuration as key-value pairs, injected into Pods as environment variables, command-line args, or mounted files — keeping config out of the container image.",
    weight: 6,
    apiVersion: "v1",
    docsUrl: "https://kubernetes.io/docs/concepts/configuration/configmap/",
  },
  {
    id: "Secret",
    label: "Secret",
    category: "config-storage",
    summary:
      "Holds a small amount of sensitive data such as passwords, tokens, or keys, so this data does not need to be baked into an image or Pod spec.",
    weight: 6,
    apiVersion: "v1",
    docsUrl: "https://kubernetes.io/docs/concepts/configuration/secret/",
  },
  {
    id: "PersistentVolumeClaim",
    label: "PersistentVolumeClaim",
    category: "config-storage",
    summary:
      "A request for storage by a user. It binds to a PersistentVolume and is mounted into Pods, abstracting how the underlying storage is actually provisioned.",
    weight: 6,
    apiVersion: "v1",
    docsUrl: "https://kubernetes.io/docs/concepts/storage/persistent-volumes/",
  },
  {
    id: "PersistentVolume",
    label: "PersistentVolume",
    category: "config-storage",
    summary:
      "A piece of cluster storage provisioned by an administrator or dynamically via a StorageClass. Its lifecycle is independent of any individual Pod that uses it.",
    weight: 5,
    apiVersion: "v1",
    docsUrl: "https://kubernetes.io/docs/concepts/storage/persistent-volumes/",
  },
  {
    id: "StorageClass",
    label: "StorageClass",
    category: "config-storage",
    summary:
      'Describes a "class" of storage and enables dynamic provisioning of PersistentVolumes on demand when a PersistentVolumeClaim requests it.',
    weight: 4,
    apiVersion: "storage.k8s.io/v1",
    docsUrl: "https://kubernetes.io/docs/concepts/storage/storage-classes/",
  },
  {
    id: "Namespace",
    label: "Namespace",
    category: "config-storage",
    summary:
      "A virtual cluster that scopes and isolates groups of resources within a single physical cluster, providing a boundary for names, quotas, and access control.",
    weight: 6,
    apiVersion: "v1",
    docsUrl:
      "https://kubernetes.io/docs/concepts/overview/working-with-objects/namespaces/",
  },

  // ── Access control (RBAC) ─────────────────────────────────────────────────
  {
    id: "ServiceAccount",
    label: "ServiceAccount",
    category: "access-control",
    summary:
      "Provides an identity for processes running in a Pod, so workloads can authenticate to the API server and be authorized by RBAC.",
    weight: 5,
    apiVersion: "v1",
    docsUrl: "https://kubernetes.io/docs/concepts/security/service-accounts/",
  },
  {
    id: "Role",
    label: "Role",
    category: "access-control",
    summary:
      "A namespaced set of permissions — rules that allow specified verbs (get, list, create…) on specified resources within one Namespace.",
    weight: 5,
    apiVersion: "rbac.authorization.k8s.io/v1",
    docsUrl:
      "https://kubernetes.io/docs/reference/access-authn-authz/rbac/#role-and-clusterrole",
  },
  {
    id: "RoleBinding",
    label: "RoleBinding",
    category: "access-control",
    summary:
      "Grants the permissions defined in a Role (or ClusterRole) to a set of users, groups, or ServiceAccounts within a Namespace.",
    weight: 4,
    apiVersion: "rbac.authorization.k8s.io/v1",
    docsUrl:
      "https://kubernetes.io/docs/reference/access-authn-authz/rbac/#rolebinding-and-clusterrolebinding",
  },
  {
    id: "ClusterRole",
    label: "ClusterRole",
    category: "access-control",
    summary:
      "Like a Role but cluster-scoped: it can grant access to cluster-wide resources (like Nodes) or to namespaced resources across all Namespaces.",
    weight: 5,
    apiVersion: "rbac.authorization.k8s.io/v1",
    docsUrl:
      "https://kubernetes.io/docs/reference/access-authn-authz/rbac/#role-and-clusterrole",
  },
];

const edges: readonly ConceptEdge[] = [
  // Control-plane internal wiring
  { source: "kube-apiserver", target: "etcd", kind: "stores" },
  { source: "kube-scheduler", target: "kube-apiserver", kind: "watches" },
  {
    source: "kube-controller-manager",
    target: "kube-apiserver",
    kind: "watches",
  },
  { source: "kubelet", target: "kube-apiserver", kind: "watches" },
  { source: "kube-proxy", target: "kube-apiserver", kind: "watches" },

  // Scheduling & node ownership
  { source: "kube-scheduler", target: "Pod", kind: "schedules" },
  { source: "Node", target: "Pod", kind: "manages" },
  { source: "kubelet", target: "Node", kind: "manages" },
  { source: "kube-proxy", target: "Node", kind: "manages" },

  // Workload ownership chain
  { source: "Deployment", target: "ReplicaSet", kind: "manages" },
  { source: "ReplicaSet", target: "Pod", kind: "manages" },
  { source: "StatefulSet", target: "Pod", kind: "manages" },
  { source: "DaemonSet", target: "Pod", kind: "manages" },
  { source: "Job", target: "Pod", kind: "manages" },
  { source: "CronJob", target: "Job", kind: "manages" },
  { source: "HorizontalPodAutoscaler", target: "Deployment", kind: "manages" },

  // Service & networking
  { source: "Service", target: "Pod", kind: "routes-to" },
  { source: "Service", target: "Endpoints", kind: "manages" },
  { source: "Endpoints", target: "Pod", kind: "routes-to" },
  { source: "Ingress", target: "Service", kind: "routes-to" },
  { source: "coredns", target: "Service", kind: "watches" },
  { source: "NetworkPolicy", target: "Pod", kind: "watches" },
  { source: "kube-proxy", target: "Service", kind: "routes-to" },

  // Config & storage consumption
  { source: "Pod", target: "ConfigMap", kind: "mounts" },
  { source: "Pod", target: "Secret", kind: "mounts" },
  { source: "Pod", target: "PersistentVolumeClaim", kind: "mounts" },
  {
    source: "PersistentVolumeClaim",
    target: "PersistentVolume",
    kind: "stores",
  },
  { source: "StorageClass", target: "PersistentVolume", kind: "manages" },
  { source: "StatefulSet", target: "PersistentVolumeClaim", kind: "mounts" },
  { source: "Namespace", target: "Pod", kind: "manages" },

  // Access control
  { source: "Pod", target: "ServiceAccount", kind: "mounts" },
  { source: "RoleBinding", target: "Role", kind: "grants" },
  { source: "RoleBinding", target: "ServiceAccount", kind: "grants" },
  { source: "Role", target: "kube-apiserver", kind: "watches" },
  { source: "ClusterRole", target: "Node", kind: "watches" },
];

export const KNOWLEDGE_GRAPH: KnowledgeGraph = { nodes, edges };

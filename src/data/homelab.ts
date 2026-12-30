const GITHUB = "https://github.com/AlexHilberer/";

export type HomelabNodeId =
  | "client"
  | "dns"
  | "proxy"
  | "sso"
  | "apps"
  | "db"
  | "gateway"
  | "mlflow"
  | "media"
  | "files"
  | "scheduler"
  | "acme"
  | "prometheus"
  | "grafana";

/** Diagram nodes: centre position in the 990 x 560 box. `repo` marks the public repositories, the others have none. `clientUse` marks components the client also uses for work outside the homelab. */
export const homelabNodes: { id: HomelabNodeId; tech: string; x: number; y: number; repo?: string; clientUse?: boolean }[] = [
  { id: "dns", tech: "CoreDNS", x: 90, y: 60, repo: "local-coredns" },
  { id: "client", tech: "Laptop / phone", x: 90, y: 280 },
  { id: "acme", tech: "Let's Encrypt", x: 90, y: 500 },
  { id: "media", tech: "Jellyfin", x: 330, y: 170, repo: "local-jellyfin" },
  { id: "proxy", tech: "Caddy", x: 330, y: 280, repo: "local-caddy" },
  { id: "files", tech: "Quantum", x: 590, y: 60, repo: "local_quantum" },
  { id: "sso", tech: "Authentik", x: 590, y: 170, repo: "local-authentik" },
  { id: "apps", tech: "Docker Compose", x: 590, y: 280 },
  { id: "prometheus", tech: "Prometheus", x: 590, y: 390 },
  { id: "grafana", tech: "Grafana", x: 590, y: 500 },
  { id: "scheduler", tech: "cronn", x: 880, y: 60, repo: "local-cronn" },
  { id: "db", tech: "PostgreSQL", x: 880, y: 170, repo: "central_postgres" },
  { id: "gateway", tech: "LiteLLM", x: 880, y: 280, repo: "local_litellm", clientUse: true },
  { id: "mlflow", tech: "MLflow", x: 880, y: 390, clientUse: true }
];

export const BOX = { width: 990, height: 560 };

type Side = "t" | "b" | "l" | "r";

/** Connections: `label` is a key below `homelab.edges` (empty: none). `path` is the side of each end and, for two bends, where the middle part runs. */
export const homelabEdges: { from: HomelabNodeId; to: HomelabNodeId; label: string; path: [Side, Side] | [Side, Side, number] }[] = [
  { from: "client", to: "dns", label: "lookup", path: ["t", "b"] },
  { from: "client", to: "proxy", label: "https", path: ["r", "l"] },
  { from: "proxy", to: "apps", label: "route", path: ["r", "l"] },
  { from: "proxy", to: "sso", label: "", path: ["r", "l", 424] },
  { from: "proxy", to: "files", label: "", path: ["r", "l", 424] },
  { from: "proxy", to: "media", label: "", path: ["t", "b"] },
  { from: "proxy", to: "acme", label: "dns01", path: ["b", "r"] },
  { from: "apps", to: "sso", label: "oidc", path: ["t", "b"] },
  { from: "apps", to: "db", label: "schemas", path: ["r", "l", 698] },
  { from: "apps", to: "gateway", label: "models", path: ["r", "l"] },
  { from: "apps", to: "mlflow", label: "tracking", path: ["r", "l", 698] },
  { from: "gateway", to: "db", label: "usage", path: ["t", "b"] },
  { from: "scheduler", to: "db", label: "automation", path: ["b", "t"] },
  { from: "prometheus", to: "apps", label: "metrics", path: ["t", "b"] },
  { from: "grafana", to: "prometheus", label: "queries", path: ["t", "b"] }
];

/** Narrow screens list the components by group instead of drawing the diagram. */
export const homelabGroups: { id: string; nodes: HomelabNodeId[] }[] = [
  { id: "access", nodes: ["client", "dns", "proxy", "sso", "acme"] },
  { id: "services", nodes: ["apps", "files", "media"] },
  { id: "data", nodes: ["db", "gateway", "mlflow"] },
  { id: "operations", nodes: ["scheduler", "prometheus", "grafana"] }
];

export const NODE_WIDTH = 150;
export const NODE_HEIGHT = 58;

export const repoUrl = (repo: string) => GITHUB + repo;

export const homelabComponents: HomelabNodeId[] = ["dns", "proxy", "sso", "db", "gateway", "mlflow", "media", "files", "prometheus", "grafana", "scheduler"];

/** Mini architecture per component: the label keys of its drawing, texts below `homelab.mini.<id>.<key>`. The drawings are in `HomelabMini.tsx`. */
export const homelabMini: Partial<Record<HomelabNodeId, string[]>> = {
  dns: ["devices", "local", "other", "hosts", "public"],
  proxy: ["browsers", "https", "services", "sso", "certs"],
  sso: ["proxy", "apps", "db", "blueprints"],
  db: ["apps", "gateway", "sso", "stack", "backups"],
  gateway: ["apps", "one", "providers", "usage", "admins"],
  media: ["library", "play", "clients", "sso"],
  files: ["browsers", "writable", "readonly", "sso"],
  mlflow: ["apps", "client", "runs", "store"],
  prometheus: ["hosts", "checks", "store", "grafana"],
  grafana: ["prometheus", "dashboards", "alerts", "sso"],
  scheduler: ["schedule", "backup", "cleanup", "imports", "sso"]
};
export const homelabRequestSteps = ["lookup", "connect", "authenticate", "serve"] as const;
export const homelabCertSteps = ["delegate", "request", "challenge", "issue", "renew"] as const;
export const homelabDecisions = ["schemas", "sso", "gateway", "config"] as const;

/** Every component lists three duties, keys `a` to `c` below `homelab.duties.<id>`. */
export const homelabDuties = ["a", "b", "c"] as const;

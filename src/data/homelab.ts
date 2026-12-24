const GITHUB = "https://github.com/AlexHilberer/";

export type HomelabNodeId = "client" | "dns" | "proxy" | "sso" | "apps" | "db" | "gateway" | "media" | "files" | "scheduler" | "runner" | "acme" | "monitoring";

/** Diagram nodes: centre position in a 990 x 560 box (`x`, `y`) and in the 360 x 520 portrait box for narrow screens (`px`, `py`). `repo` marks the public repositories; the runner and the external services have none. */
export const homelabNodes: { id: HomelabNodeId; tech: string; x: number; y: number; px: number; py: number; repo?: string }[] = [
  { id: "client", tech: "Laptop / phone", x: 90, y: 230, px: 180, py: 40 },
  { id: "dns", tech: "CoreDNS", x: 360, y: 60, px: 56, py: 150, repo: "local-coredns" },
  { id: "proxy", tech: "Caddy", x: 360, y: 230, px: 180, py: 150, repo: "local-caddy" },
  { id: "acme", tech: "Let's Encrypt", x: 360, y: 400, px: 304, py: 150 },
  { id: "sso", tech: "Authentik", x: 630, y: 60, px: 56, py: 260, repo: "local-authentik" },
  { id: "apps", tech: "Docker Compose", x: 630, y: 230, px: 180, py: 260 },
  { id: "runner", tech: "GitHub Actions", x: 630, y: 400, px: 304, py: 260 },
  { id: "scheduler", tech: "cronn", x: 900, y: 60, px: 56, py: 370, repo: "local-cronn" },
  { id: "db", tech: "PostgreSQL", x: 900, y: 230, px: 180, py: 370, repo: "central_postgres" },
  { id: "gateway", tech: "LiteLLM", x: 900, y: 400, px: 304, py: 480, repo: "local_litellm" },
  { id: "monitoring", tech: "Prometheus / Grafana", x: 820, y: 510, px: 304, py: 370 },
  { id: "media", tech: "Jellyfin", x: 90, y: 400, px: 304, py: 40, repo: "local-jellyfin" },
  { id: "files", tech: "Quantum", x: 90, y: 60, px: 56, py: 40, repo: "local_quantum" }
];

/** Connections: `label` is a key below `homelab.edges`, empty where the label would sit on another line. */
export const homelabEdges: { from: HomelabNodeId; to: HomelabNodeId; label: string }[] = [
  { from: "client", to: "dns", label: "lookup" },
  { from: "client", to: "proxy", label: "https" },
  { from: "proxy", to: "apps", label: "route" },
  { from: "proxy", to: "media", label: "route" },
  { from: "proxy", to: "files", label: "" },
  { from: "proxy", to: "sso", label: "forwardAuth" },
  { from: "apps", to: "sso", label: "oidc" },
  { from: "apps", to: "db", label: "schemas" },
  { from: "apps", to: "gateway", label: "models" },
  { from: "gateway", to: "db", label: "usage" },
  { from: "scheduler", to: "db", label: "automation" },
  { from: "scheduler", to: "apps", label: "automation" },
  { from: "proxy", to: "acme", label: "dns01" },
  { from: "runner", to: "apps", label: "deploy" },
  { from: "monitoring", to: "apps", label: "metrics" }
];

export const NODE_WIDTH = 160;
export const NODE_HEIGHT = 66;
export const PORTRAIT_NODE_WIDTH = 100;
export const PORTRAIT_NODE_HEIGHT = 54;

export const repoUrl = (repo: string) => GITHUB + repo;

export const homelabComponents: HomelabNodeId[] = ["dns", "proxy", "sso", "db", "gateway", "media", "files", "monitoring", "scheduler", "runner"];

/** Mini architecture per component: the label keys of its drawing, texts below `homelab.mini.<id>.<key>`. The drawings are in `HomelabMini.tsx`. */
export const homelabMini: Partial<Record<HomelabNodeId, string[]>> = {
  dns: ["devices", "local", "other", "hosts", "public"],
  proxy: ["browsers", "https", "services", "sso", "certs"],
  sso: ["proxy", "apps", "db", "blueprints"],
  db: ["apps", "gateway", "sso", "stack", "backups"],
  gateway: ["apps", "one", "providers", "usage", "admins"],
  media: ["library", "play", "clients", "sso"],
  files: ["browsers", "writable", "readonly", "sso"],
  monitoring: ["hosts", "checks", "dashboards", "sso"],
  scheduler: ["schedule", "backup", "cleanup", "imports", "sso"],
  runner: ["push", "runner", "lock", "live"]
};
export const homelabRequestSteps = ["lookup", "connect", "authenticate", "serve"] as const;
export const homelabCertSteps = ["delegate", "request", "challenge", "issue", "renew"] as const;
export const homelabDecisions = ["schemas", "sso", "gateway", "config"] as const;

/** Every component lists three duties, keys `a` to `c` below `homelab.duties.<id>`. */
export const homelabDuties = ["a", "b", "c"] as const;

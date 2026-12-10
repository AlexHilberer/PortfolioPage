const GITHUB = "https://github.com/AlexHilberer/";

export type HomelabNodeId = "client" | "dns" | "proxy" | "sso" | "apps" | "db" | "scheduler" | "runner" | "acme";

/** Diagram nodes: centre position in a 990 x 460 box (`x`, `y`) and in the 360 x 520 portrait box for narrow screens (`px`, `py`). `repo` marks the public repositories; the runner and the external services have none. */
export const homelabNodes: { id: HomelabNodeId; tech: string; x: number; y: number; px: number; py: number; repo?: string }[] = [
  { id: "client", tech: "Laptop / phone", x: 90, y: 230, px: 290, py: 40 },
  { id: "dns", tech: "CoreDNS", x: 360, y: 60, px: 70, py: 40, repo: "local-coredns" },
  { id: "proxy", tech: "Caddy", x: 360, y: 230, px: 290, py: 150, repo: "local-caddy" },
  { id: "acme", tech: "Let's Encrypt", x: 360, y: 400, px: 290, py: 260 },
  { id: "sso", tech: "authentik", x: 630, y: 60, px: 70, py: 150, repo: "local-authentik" },
  { id: "apps", tech: "Docker Compose", x: 630, y: 230, px: 70, py: 260 },
  { id: "runner", tech: "GitHub Actions", x: 630, y: 400, px: 290, py: 370 },
  { id: "scheduler", tech: "cronn", x: 900, y: 60, px: 70, py: 480, repo: "local-cronn" },
  { id: "db", tech: "PostgreSQL", x: 900, y: 230, px: 70, py: 370, repo: "central_postgres" }
];

/** Connections: `label` is a key below `homelab.edges`. */
export const homelabEdges: { from: HomelabNodeId; to: HomelabNodeId; label: string }[] = [
  { from: "client", to: "dns", label: "lookup" },
  { from: "client", to: "proxy", label: "https" },
  { from: "proxy", to: "apps", label: "route" },
  { from: "proxy", to: "sso", label: "forwardAuth" },
  { from: "apps", to: "sso", label: "oidc" },
  { from: "apps", to: "db", label: "schemas" },
  { from: "scheduler", to: "db", label: "backup" },
  { from: "proxy", to: "acme", label: "dns01" },
  { from: "runner", to: "apps", label: "deploy" }
];

export const NODE_WIDTH = 160;
export const NODE_HEIGHT = 66;
export const PORTRAIT_NODE_WIDTH = 130;
export const PORTRAIT_NODE_HEIGHT = 54;

export const repoUrl = (repo: string) => GITHUB + repo;

export const homelabComponents: HomelabNodeId[] = ["dns", "proxy", "sso", "db", "scheduler", "runner"];
export const homelabRequestSteps = ["lookup", "connect", "authenticate", "serve"] as const;
export const homelabDeploySteps = ["push", "pickup", "sync", "start"] as const;
export const homelabCertSteps = ["delegate", "request", "challenge", "issue", "renew"] as const;
export const homelabDecisions = ["schemas", "sso", "dns01", "config", "lock"] as const;

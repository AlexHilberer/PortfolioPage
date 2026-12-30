import type { CaseStudy } from "./types";

export const agenticBi: CaseStudy = {
  id: "agentic-bi",
  repo: "On-Prem-AgenticBI",
  docs: [{ id: "architecture", path: "docs/ARCHITECTURE.md" }],
  stats: [
    { id: "agents", value: "3" },
    { id: "token", value: "60 s" },
    { id: "roles", value: "2" }
  ],
  diagrams: [
    {
      id: "platform",
      box: { width: 1100, height: 560 },
      nodes: [
        { id: "user", x: 90, y: 280, tech: "Analyst or admin", kind: "edge" },
        { id: "chat", x: 320, y: 280, tech: "Chat UI, agents", kind: "app" },
        { id: "model", x: 320, y: 70, tech: "Inference, outside", kind: "model" },
        { id: "authentik", x: 320, y: 490, tech: "OIDC and OAuth", kind: "identity" },
        { id: "ldap", x: 90, y: 490, tech: "Users and groups", kind: "identity" },
        { id: "cubemcp", x: 550, y: 110, tech: "OAuth gateway", kind: "app" },
        { id: "sqlmcp", x: 550, y: 220, tech: "Semantic SQL gateway", kind: "app" },
        { id: "verified", x: 550, y: 330, tech: "Judge and audit gate", kind: "check" },
        { id: "audit", x: 550, y: 450, tech: "Encrypted evidence", kind: "store" },
        { id: "cube", x: 780, y: 220, tech: "Policies, PII masks", kind: "compute" },
        { id: "superset", x: 780, y: 450, tech: "Shared Cube identity", kind: "app" },
        { id: "warehouse", x: 1010, y: 220, tech: "PostgreSQL, Pagila", kind: "store" }
      ],
      edges: [
        { from: "user", to: "chat", label: "chat", path: ["r", "l"] },
        { from: "chat", to: "model", label: "prompts", path: ["t", "b"] },
        { from: "chat", to: "authentik", label: "sign-in", path: ["b", "t"] },
        { from: "ldap", to: "authentik", label: "users", path: ["r", "l"] },
        { from: "chat", to: "cubemcp", label: "token", path: ["r", "l", 435] },
        { from: "chat", to: "sqlmcp", path: ["r", "l", 435] },
        { from: "chat", to: "verified", path: ["r", "l", 435] },
        { from: "cubemcp", to: "cube", label: "Cube JWT", path: ["r", "l", 665] },
        { from: "sqlmcp", to: "cube", path: ["r", "l"] },
        { from: "verified", to: "sqlmcp", label: "delegates", path: ["t", "b"] },
        { from: "verified", to: "audit", label: "evidence", path: ["b", "t"] },
        { from: "cube", to: "warehouse", label: "read-only", path: ["r", "l"] },
        { from: "superset", to: "cube", label: "shared SQL", path: ["t", "b"] }
      ],
      groups: [
        { id: "people", nodes: ["user", "chat", "model"] },
        { id: "identity", nodes: ["authentik", "ldap"] },
        { id: "tools", nodes: ["cubemcp", "sqlmcp", "verified", "audit"] },
        { id: "data", nodes: ["cube", "superset", "warehouse"] }
      ],
      legend: ["edge", "app", "model", "identity", "check", "store", "compute"]
    },
    {
      id: "identity",
      box: { width: 1100, height: 420 },
      nodes: [
        { id: "person", x: 90, y: 150, tech: "Signs in with LDAP", kind: "edge" },
        { id: "idp", x: 320, y: 150, tech: "Token with groups", kind: "identity" },
        { id: "gateway", x: 550, y: 150, tech: "Issuer, JWKS, scope", kind: "app" },
        { id: "mapping", x: 780, y: 150, tech: "One group, one role", kind: "rule" },
        { id: "policy", x: 1010, y: 150, tech: "View policy, masks", kind: "compute" },
        { id: "denied", x: 780, y: 310, tech: "Unknown or both groups", kind: "check" }
      ],
      edges: [
        { from: "person", to: "idp", label: "login", path: ["r", "l"] },
        { from: "idp", to: "gateway", label: "bearer", path: ["r", "l"] },
        { from: "gateway", to: "mapping", label: "groups", path: ["r", "l"] },
        { from: "mapping", to: "policy", label: "60 s JWT", path: ["r", "l"] },
        { from: "mapping", to: "denied", label: "no match", path: ["b", "t"] }
      ],
      groups: [{ id: "flow", nodes: ["person", "idp", "gateway", "mapping", "policy", "denied"] }],
      legend: ["edge", "identity", "app", "rule", "compute", "check"]
    },
    {
      id: "verified",
      box: { width: 1100, height: 420 },
      nodes: [
        { id: "ask", x: 90, y: 150, tech: "Verified SQL analyst", kind: "model" },
        { id: "run", x: 320, y: 150, tech: "Cube runs the SQL", kind: "check" },
        { id: "judge", x: 550, y: 150, tech: "Request and SQL, no rows", kind: "model" },
        { id: "release", x: 780, y: 150, tech: "Rows only on a pass", kind: "check" },
        { id: "answer", x: 1010, y: 150, tech: "Back to the agent", kind: "app" },
        { id: "record", x: 550, y: 310, tech: "Prompts, SQL, verdict", kind: "store" },
        { id: "console", x: 780, y: 310, tech: "Admin-only review", kind: "human" }
      ],
      edges: [
        { from: "ask", to: "run", label: "question", path: ["r", "l"] },
        { from: "run", to: "judge", label: "accepted", path: ["r", "l"] },
        { from: "judge", to: "release", label: "pass", path: ["r", "l"] },
        { from: "release", to: "answer", label: "rows", path: ["r", "l"] },
        { from: "judge", to: "record", label: "verdict", path: ["b", "t"] },
        { from: "console", to: "record", label: "reads", path: ["l", "r"] }
      ],
      groups: [
        { id: "gate", nodes: ["ask", "run", "judge", "release", "answer"] },
        { id: "evidence", nodes: ["record", "console"] }
      ],
      legend: ["model", "check", "app", "store", "human"]
    }
  ],
  pipelines: [
    {
      id: "agents",
      steps: [
        { id: "analyst", kind: "model" },
        { id: "verified", kind: "check" },
        { id: "reviewer", kind: "rule" },
        { id: "sandbox", kind: "rule" }
      ]
    },
    {
      id: "gate",
      steps: [
        { id: "run", kind: "check" },
        { id: "judge", kind: "model" },
        { id: "release", kind: "check" },
        { id: "audit", kind: "rule" }
      ]
    }
  ],
  matrices: [
    {
      id: "access",
      cols: ["analyst", "admin", "unknown"],
      rows: [
        { id: "views", cells: ["allow", "allow", "deny"] },
        { id: "pii", cells: ["mask", "allow", "deny"] },
        { id: "raw", cells: ["deny", "allow", "deny"] }
      ]
    }
  ]
};

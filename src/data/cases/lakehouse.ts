import type { CaseStudy } from "./types";

export const lakehouse: CaseStudy = {
  id: "lakehouse",
  repo: "On-Prem-Data-Lakehouse",
  docs: [
    { id: "architecture", path: "docs/architecture.md" },
    { id: "security", path: "docs/security.md" },
    { id: "operations", path: "docs/operations.md" }
  ],
  stats: [
    { id: "services", value: "1" },
    { id: "layers", value: "3" },
    { id: "engines", value: "2" }
  ],
  diagrams: [
    {
      id: "platform",
      box: { width: 1100, height: 560 },
      nodes: [
        { id: "user", x: 90, y: 280, tech: "Browser, DBeaver", kind: "edge" },
        { id: "traefik", x: 320, y: 280, tech: "HTTPS, local CA", kind: "edge" },
        { id: "authentik", x: 320, y: 490, tech: "OIDC provider", kind: "identity" },
        { id: "ldap", x: 90, y: 490, tech: "OpenLDAP", kind: "identity" },
        { id: "airflow", x: 550, y: 110, tech: "Orchestration", kind: "app" },
        { id: "jupyter", x: 550, y: 220, tech: "JupyterHub", kind: "app" },
        { id: "superset", x: 550, y: 450, tech: "Dashboards", kind: "app" },
        { id: "spark", x: 780, y: 110, tech: "Master and worker", kind: "compute" },
        { id: "trino", x: 780, y: 330, tech: "SQL engine", kind: "compute" },
        { id: "cube", x: 780, y: 450, tech: "Semantic layer", kind: "app" },
        { id: "garage", x: 1010, y: 70, tech: "S3-compatible", kind: "store" },
        { id: "polaris", x: 1010, y: 200, tech: "Iceberg REST catalog", kind: "store" },
        { id: "ranger", x: 1010, y: 330, tech: "Policies and masking", kind: "policy" }
      ],
      edges: [
        { from: "user", to: "traefik", label: "HTTPS", path: ["r", "l"] },
        { from: "traefik", to: "airflow", path: ["r", "l", 424] },
        { from: "traefik", to: "jupyter", path: ["r", "l", 424] },
        { from: "traefik", to: "superset", path: ["r", "l", 424] },
        { from: "traefik", to: "authentik", label: "sign-in", path: ["b", "t"] },
        { from: "ldap", to: "authentik", label: "users", path: ["r", "l"] },
        { from: "airflow", to: "spark", label: "jobs", path: ["r", "l"] },
        { from: "jupyter", to: "spark", path: ["r", "l", 700] },
        { from: "jupyter", to: "trino", path: ["r", "l", 700] },
        { from: "superset", to: "cube", path: ["r", "l"] },
        { from: "cube", to: "trino", label: "SQL", path: ["t", "b"] },
        { from: "spark", to: "polaris", label: "catalog", path: ["r", "l", 895] },
        { from: "trino", to: "polaris", path: ["t", "l"] },
        { from: "polaris", to: "garage", label: "files", path: ["t", "b"] },
        { from: "ranger", to: "trino", label: "authorizes", path: ["l", "r"] }
      ],
      groups: [
        { id: "access", nodes: ["user", "traefik", "authentik", "ldap"] },
        { id: "apps", nodes: ["airflow", "jupyter", "superset", "cube"] },
        { id: "engines", nodes: ["spark", "trino", "ranger"] },
        { id: "storage", nodes: ["polaris", "garage"] }
      ],
      legend: ["edge", "identity", "app", "compute", "policy", "store"]
    },
    {
      id: "journey",
      box: { width: 1100, height: 420 },
      nodes: [
        { id: "generator", x: 90, y: 70, tech: "Period, volume, seed", kind: "data" },
        { id: "source", x: 320, y: 70, tech: "PostgreSQL, six tables", kind: "data" },
        { id: "bronze", x: 550, y: 70, tech: "Iceberg, raw copy", kind: "bronze" },
        { id: "silver", x: 780, y: 70, tech: "Customers, products", kind: "silver" },
        { id: "lines", x: 1010, y: 70, tech: "order_lines, joined", kind: "silver" },
        { id: "gold", x: 1010, y: 210, tech: "Three curated models", kind: "gold" },
        { id: "quality", x: 780, y: 210, tech: "Spark checks", kind: "check" },
        { id: "cube", x: 550, y: 210, tech: "Semantic models", kind: "app" },
        { id: "dash", x: 320, y: 210, tech: "Three dashboards", kind: "app" },
        { id: "fail", x: 780, y: 350, tech: "Airflow task fails", kind: "check" }
      ],
      edges: [
        { from: "generator", to: "source", path: ["r", "l"] },
        { from: "source", to: "bronze", label: "batch ids", path: ["r", "l"] },
        { from: "bronze", to: "silver", path: ["r", "l"] },
        { from: "silver", to: "lines", label: "join", path: ["r", "l"] },
        { from: "lines", to: "gold", label: "aggregate", path: ["b", "t"] },
        { from: "gold", to: "quality", path: ["l", "r"] },
        { from: "quality", to: "cube", label: "pass", path: ["l", "r"] },
        { from: "cube", to: "dash", path: ["l", "r"] },
        { from: "quality", to: "fail", label: "fail", path: ["b", "t"] }
      ],
      groups: [
        { id: "layers", nodes: ["generator", "source", "bronze", "silver", "lines", "gold"] },
        { id: "serve", nodes: ["quality", "fail", "cube", "dash"] }
      ],
      legend: ["data", "bronze", "silver", "gold", "check", "app"]
    },
    {
      id: "access",
      box: { width: 1100, height: 420 },
      nodes: [
        { id: "person", x: 90, y: 200, tech: "alice or bob", kind: "edge" },
        { id: "idp", x: 320, y: 200, tech: "authentik, OIDC", kind: "identity" },
        { id: "notebook", x: 550, y: 200, tech: "Token in every kernel", kind: "app" },
        { id: "sql", x: 780, y: 90, tech: "%sql as the user", kind: "compute" },
        { id: "session", x: 780, y: 310, tech: "spark_builder", kind: "compute" },
        { id: "masks", x: 1010, y: 90, tech: "Table and column policies", kind: "policy" },
        { id: "roles", x: 1010, y: 310, tech: "Principal roles", kind: "policy" }
      ],
      edges: [
        { from: "person", to: "idp", label: "login", path: ["r", "l"] },
        { from: "idp", to: "notebook", label: "token", path: ["r", "l"] },
        { from: "notebook", to: "sql", path: ["r", "l", 665] },
        { from: "notebook", to: "session", path: ["r", "l", 665] },
        { from: "sql", to: "masks", label: "Ranger", path: ["r", "l"] },
        { from: "session", to: "roles", label: "Polaris", path: ["r", "l"] }
      ],
      groups: [
        { id: "who", nodes: ["person", "idp", "notebook"] },
        { id: "enforce", nodes: ["sql", "masks", "session", "roles"] }
      ],
      legend: ["edge", "identity", "app", "compute", "policy"]
    }
  ],
  pipelines: [
    {
      id: "daily",
      steps: [
        { id: "generate", kind: "rule" },
        { id: "bronze", kind: "rule" },
        { id: "silver", kind: "rule" },
        { id: "gold", kind: "rule" }
      ]
    },
    {
      id: "gate",
      steps: [
        { id: "checks", kind: "check" },
        { id: "serve", kind: "check" },
        { id: "semantic", kind: "rule" },
        { id: "dashboards", kind: "rule" }
      ]
    }
  ],
  matrices: [
    {
      id: "access",
      cols: ["alice", "bob"],
      rows: [
        { id: "emails", cells: ["mask", "allow"] },
        { id: "gold", cells: ["allow", "allow"] },
        { id: "bronzeTrino", cells: ["deny", "allow"] },
        { id: "bronzeSpark", cells: ["deny", "allow"] },
        { id: "create", cells: ["deny", "allow"] }
      ]
    }
  ]
};

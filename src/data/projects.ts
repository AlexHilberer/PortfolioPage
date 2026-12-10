export const projects = [
  {
    id: "onprem-data-lakehouse",
    title: "On-Prem Data Lakehouse",
    link: "https://github.com/AlexHilberer/On-Prem-Data-Lakehouse",
    environment: "onprem",
    highlights: ["identity", "orchestration", "analytics"],
    tech: ["Apache Spark", "Apache Iceberg", "Apache Airflow", "Trino", "Apache Ranger"],
    order: 1
  },
  {
    id: "onprem-agentic-bi",
    title: "On-Prem AgenticBI",
    link: "https://github.com/AlexHilberer/On-Prem-AgenticBI",
    environment: "onprem",
    highlights: ["access", "governance", "tools"],
    tech: ["LibreChat", "Authentik", "Cube", "Apache Superset", "Azure AI Foundry"],
    order: 2
  },
  {
    id: "onprem-mlops",
    title: "On-Prem Machine Learning Operations",
    link: "https://github.com/AlexHilberer/On-Prem-Machine-Learning-Operations",
    environment: "onprem",
    highlights: ["lifecycle", "monitoring", "delivery"],
    tech: ["Apache Airflow", "MLflow", "PostgreSQL", "SHAP", "scikit-learn"],
    order: 3
  },
  {
    id: "certprepper",
    title: "CertPrepper",
    link: "https://github.com/AlexHilberer/CredPrepper",
    environment: "selfbuilt",
    highlights: ["import", "quality", "assistants"],
    tech: ["Django", "React", "PostgreSQL", "MCP", "Agentic Pipelining"],
    order: 4
  },
  {
    id: "expense-tracker",
    title: "Expense Tracker",
    link: "https://github.com/AlexHilberer/Expense-Tracker",
    environment: "selfbuilt",
    highlights: ["extraction", "checks", "matching"],
    tech: ["FastAPI", "React", "PostgreSQL", "Azure Document Intelligence", "Agentic Pipelining"],
    order: 5
  },
  {
    id: "homelab",
    title: "Homelab",
    link: "https://github.com/AlexHilberer",
    page: "homelab",
    featured: true,
    environment: "onprem",
    highlights: ["sso", "database", "delivery"],
    tech: ["Caddy", "Authentik", "PostgreSQL", "CoreDNS", "Let's Encrypt"],
    order: 0
  }
] as const;

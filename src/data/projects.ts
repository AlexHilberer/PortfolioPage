export const projects = [
  {
    id: "onprem-data-lakehouse",
    title: "On-Prem Data Lakehouse",
    link: "https://github.com/AlexHilberer/On-Prem-Data-Lakehouse",
    environment: "onprem",
    highlights: ["identity", "orchestration", "analytics"],
    tech: ["Apache Spark", "Apache Iceberg", "Apache Airflow", "Trino", "Apache Ranger"],
    category: "data",
    order: 1
  },
  {
    id: "onprem-agentic-bi",
    title: "On-Prem AgenticBI",
    link: "https://github.com/AlexHilberer/On-Prem-AgenticBI",
    environment: "onprem",
    highlights: ["access", "governance", "tools"],
    tech: ["LibreChat", "Authentik", "Cube", "Apache Superset", "Azure AI Foundry"],
    category: "ai",
    order: 2
  },
  {
    id: "onprem-mlops",
    title: "On-Prem Machine Learning Operations",
    link: "https://github.com/AlexHilberer/On-Prem-Machine-Learning-Operations",
    environment: "onprem",
    highlights: ["lifecycle", "monitoring", "delivery"],
    tech: ["Apache Airflow", "MLflow", "PostgreSQL", "SHAP", "scikit-learn"],
    category: "ai",
    order: 3
  },
  {
    id: "modern-hadoop",
    title: "Modern Hadoop Stack",
    link: "https://github.com/AlexHilberer/Modern_Hadoop",
    environment: "onprem",
    highlights: ["engines", "orchestration", "control"],
    tech: ["Apache Hadoop", "Apache Hive", "Apache HBase", "Apache Spark", "Apache Flink"],
    category: "data",
    order: 4
  },
  {
    id: "certprepper",
    title: "CertPrepper",
    link: "https://github.com/AlexHilberer/CredPrepper",
    page: "certprepper",
    environment: "selfbuilt",
    highlights: ["import", "quality", "assistants"],
    tech: ["Django", "React", "PostgreSQL", "MCP", "Agentic Pipelining"],
    category: "software",
    order: 5
  },
  {
    id: "expense-tracker",
    title: "Expense Tracker",
    link: "https://github.com/AlexHilberer/Expense-Tracker",
    environment: "selfbuilt",
    page: "expense-tracker",
    highlights: ["extraction", "checks", "matching"],
    tech: ["FastAPI", "React", "PostgreSQL", "Azure Document Intelligence", "Agentic Pipelining"],
    category: "software",
    order: 6
  },
  {
    id: "skillatlas",
    title: "SkillAtlas",
    link: "https://github.com/AlexHilberer/SkillAtlas",
    page: "skillatlas",
    environment: "selfbuilt",
    highlights: ["pipeline", "classification", "evaluation"],
    tech: ["FastAPI", "React", "PostgreSQL", "pgvector", "MinHash", "MLflow", "Agentic Pipelining"],
    category: "data",
    order: 7
  },
  {
    id: "homelab",
    title: "Homelab",
    link: "https://github.com/AlexHilberer",
    page: "homelab",
    featured: true,
    environment: "onprem",
    highlights: ["sso", "database", "gateway"],
    tech: ["Caddy", "Authentik", "PostgreSQL", "CoreDNS", "Let's Encrypt", "LiteLLM", "Grafana", "Prometheus"],
    order: 0
  }
] as const;

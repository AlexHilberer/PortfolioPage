import type { CaseStudy } from "./types";

export const mlops: CaseStudy = {
  id: "mlops",
  repo: "On-Prem-Machine-Learning-Operations",
  docs: [
    { id: "architecture", path: "docs/architecture.md" },
    { id: "pipelines", path: "docs/pipelines.md" },
    { id: "monitoring", path: "docs/monitoring.md" }
  ],
  stats: [
    { id: "dags", value: "7" },
    { id: "metrics", value: "6" },
    { id: "alias", value: "1" }
  ],
  diagrams: [
    {
      id: "platform",
      box: { width: 1100, height: 560 },
      nodes: [
        { id: "panel", x: 90, y: 70, tech: "Streamlit, runs DAGs", kind: "app" },
        { id: "board", x: 90, y: 210, tech: "Streamlit, metrics", kind: "app" },
        { id: "lab", x: 90, y: 350, tech: "Notebooks", kind: "app" },
        { id: "evidently", x: 90, y: 490, tech: "Drift and metric reports", kind: "app" },
        { id: "airflow", x: 550, y: 70, tech: "Seven DAGs", kind: "compute" },
        { id: "serving", x: 550, y: 280, tech: "Flask and Gunicorn", kind: "compute" },
        { id: "db", x: 1010, y: 70, tech: "Schemas per stage", kind: "store" },
        { id: "mlflow", x: 1010, y: 280, tech: "Experiments, registry", kind: "store" },
        { id: "files", x: 1010, y: 490, tech: "Data and reports", kind: "store" }
      ],
      edges: [
        { from: "panel", to: "airflow", label: "trigger", path: ["r", "l"] },
        { from: "board", to: "serving", label: "model info", path: ["r", "l", 320] },
        { from: "lab", to: "mlflow", label: "experiments", path: ["r", "l", 850] },
        { from: "evidently", to: "files", label: "reports", path: ["r", "l"] },
        { from: "airflow", to: "db", label: "read, write", path: ["r", "l"] },
        { from: "airflow", to: "serving", label: "reload", path: ["b", "t"] },
        { from: "serving", to: "mlflow", label: "loads model", path: ["r", "l"] }
      ],
      groups: [
        { id: "people", nodes: ["panel", "board", "lab", "evidently"] },
        { id: "run", nodes: ["airflow", "serving"] },
        { id: "store", nodes: ["db", "mlflow", "files"] }
      ],
      legend: ["app", "compute", "store"]
    },
    {
      id: "lifecycle",
      box: { width: 1100, height: 420 },
      nodes: [
        { id: "infer", x: 90, y: 70, tech: "Generate, score, store", kind: "rule" },
        { id: "hard", x: 320, y: 70, tech: "ROC-AUC, PR-AUC, F1", kind: "check" },
        { id: "drift", x: 320, y: 210, tech: "KS test per feature", kind: "check" },
        { id: "shap", x: 320, y: 350, tech: "Per-customer values", kind: "rule" },
        { id: "retrain", x: 780, y: 70, tech: "Search, train on all", kind: "compute" },
        { id: "quality", x: 1010, y: 70, tech: "Beats production?", kind: "check" },
        { id: "registry", x: 1010, y: 210, tech: "Production alias", kind: "store" },
        { id: "reload", x: 780, y: 210, tech: "Hot swap, no downtime", kind: "compute" },
        { id: "notebook", x: 780, y: 350, tech: "Train, log a run id", kind: "human" },
        { id: "challenger", x: 1010, y: 350, tech: "5-fold CV, margin 0.05", kind: "check" }
      ],
      edges: [
        { from: "infer", to: "hard", path: ["r", "l"] },
        { from: "infer", to: "drift", path: ["b", "l"] },
        { from: "infer", to: "shap", path: ["b", "l"] },
        { from: "hard", to: "retrain", label: "below threshold", path: ["r", "l"] },
        { from: "retrain", to: "quality", label: "candidate", path: ["r", "l"] },
        { from: "quality", to: "registry", label: "promote", path: ["b", "t"] },
        { from: "registry", to: "reload", label: "reload", path: ["l", "r"] },
        { from: "notebook", to: "challenger", label: "run id", path: ["r", "l"] },
        { from: "challenger", to: "registry", label: "wins", path: ["t", "b"] }
      ],
      groups: [
        { id: "monitor", nodes: ["infer", "hard", "drift", "shap"] },
        { id: "promote", nodes: ["retrain", "quality", "registry", "reload"] },
        { id: "challenge", nodes: ["notebook", "challenger"] }
      ],
      legend: ["rule", "check", "compute", "store", "human"]
    }
  ],
  pipelines: [
    {
      id: "monitoring",
      steps: [
        { id: "infer", kind: "rule" },
        { id: "metrics", kind: "check" },
        { id: "drift", kind: "check" },
        { id: "shap", kind: "rule" }
      ]
    },
    {
      id: "promotion",
      steps: [
        { id: "train", kind: "compute" },
        { id: "gate", kind: "check" },
        { id: "alias", kind: "rule" },
        { id: "swap", kind: "compute" }
      ]
    }
  ],
  charts: [
    {
      id: "thresholds",
      rows: [
        { id: "auc", value: 0.6, max: 1 },
        { id: "score", value: 0.2, max: 1 },
        { id: "fraction", value: 0.3, max: 1 },
        { id: "margin", value: 0.05, max: 1 }
      ]
    }
  ]
};

import type { CaseStudy } from "./types";

export const expenseTracker: CaseStudy = {
  id: "expense-tracker",
  repo: "Expense-Tracker",
  docs: [
    { id: "evaluation", path: "docs/evaluation.md" },
    { id: "journey", path: "docs/evaluation-journey.md" },
    { id: "matching", path: "docs/matching.md" }
  ],
  box: { width: 1100, height: 560 },
  nodes: [
    { id: "upload", x: 90, y: 70, tech: "Photo or PDF", kind: "data" },
    { id: "ocr", x: 320, y: 70, tech: "Document Intelligence", kind: "rule" },
    { id: "extract", x: 550, y: 70, tech: "LLM, strict JSON", kind: "model" },
    { id: "checks", x: 780, y: 70, tech: "VAT, sums, OCR match", kind: "check" },
    { id: "review", x: 1010, y: 70, tech: "Review workspace", kind: "human" },
    { id: "reread", x: 550, y: 210, tech: "LLM on the image", kind: "model" },
    { id: "alias", x: 1010, y: 350, tech: "Learned receipt texts", kind: "rule" },
    { id: "match", x: 780, y: 350, tech: "LLM with catalog tools", kind: "model" },
    { id: "catalog", x: 780, y: 490, tech: "PostgreSQL, pg_trgm", kind: "data" },
    { id: "store", x: 550, y: 350, tech: "PostgreSQL", kind: "data" },
    { id: "analysis", x: 320, y: 350, tech: "Dashboards", kind: "data" }
  ],
  edges: [
    { from: "upload", to: "ocr", path: ["r", "l"] },
    { from: "ocr", to: "extract", path: ["r", "l"] },
    { from: "extract", to: "checks", path: ["r", "l"] },
    { from: "checks", to: "review", label: "passed", path: ["r", "l"] },
    { from: "checks", to: "reread", label: "failed", path: ["b", "r"] },
    { from: "reread", to: "extract", path: ["t", "b"] },
    { from: "review", to: "alias", label: "lines", path: ["b", "t"] },
    { from: "alias", to: "match", label: "unknown", path: ["l", "r"] },
    { from: "match", to: "catalog", label: "explores", path: ["b", "t"] },
    { from: "match", to: "store", label: "products", path: ["l", "r"] },
    { from: "store", to: "analysis", path: ["l", "r"] }
  ],
  groups: [
    { id: "read", nodes: ["upload", "ocr", "extract", "checks", "reread", "review"] },
    { id: "file", nodes: ["alias", "match", "catalog", "store", "analysis"] }
  ],
  stats: [
    { id: "reference", value: "98" },
    { id: "tokens", value: "-16 %" },
    { id: "checks", value: "100 %" }
  ],
  pipelines: [
    {
      id: "extraction",
      steps: [
        { id: "text", kind: "rule" },
        { id: "read", kind: "model" },
        { id: "checks", kind: "check" },
        { id: "reread", kind: "model" }
      ]
    },
    {
      id: "matching",
      steps: [
        { id: "alias", kind: "rule" },
        { id: "explore", kind: "model" },
        { id: "answer", kind: "check" },
        { id: "learn", kind: "rule" }
      ]
    }
  ],
  results: [
    { id: "checks", a: 0.9, b: 1.0, verdict: "better" },
    { id: "effortLeaf", a: 0.91, b: 0.9, verdict: "same" },
    { id: "effortParent", a: 0.94, b: 0.92, verdict: "same" }
  ],
  compare: {
    rows: [
      { id: "leaf", a: 0.91, b: 0.93, verdict: "same" },
      { id: "parent", a: 0.94, b: 0.98, verdict: "same" }
    ]
  },
  rejected: ["prompt", "reread"]
};

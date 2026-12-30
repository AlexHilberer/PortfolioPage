import type { CaseStudy } from "./types";

export const certprepper: CaseStudy = {
  id: "certprepper",
  repo: "CredPrepper",
  docs: [
    { id: "importEval", path: "docs/import-evaluation.md" },
    { id: "importPipeline", path: "docs/architecture.md#import-pipeline" },
    { id: "decisions", path: "docs/design-decisions.md" }
  ],
  box: { width: 1100, height: 420 },
  nodes: [
    { id: "upload", x: 90, y: 70, tech: "Upload in pieces", kind: "data" },
    { id: "pages", x: 320, y: 70, tech: "Text layer and images", kind: "rule" },
    { id: "windows", x: 550, y: 70, tech: "7 pages, 2 overlap", kind: "model" },
    { id: "stitch", x: 780, y: 70, tech: "Join cut questions", kind: "check" },
    { id: "convert", x: 1010, y: 70, tech: "Hotspot, drag and drop", kind: "model" },
    { id: "picture", x: 550, y: 210, tech: "Image to Markdown", kind: "model" },
    { id: "areas", x: 1010, y: 210, tech: "Exam areas", kind: "model" },
    { id: "gate", x: 1010, y: 350, tech: "Completeness check", kind: "check" },
    { id: "dupes", x: 780, y: 350, tech: "Embeddings", kind: "model" },
    { id: "review", x: 550, y: 350, tech: "Uploader decides", kind: "human" },
    { id: "commit", x: 320, y: 350, tech: "PostgreSQL", kind: "data" }
  ],
  edges: [
    { from: "upload", to: "pages", path: ["r", "l"] },
    { from: "pages", to: "windows", path: ["r", "l"] },
    { from: "windows", to: "stitch", label: "questions", path: ["r", "l"] },
    { from: "windows", to: "picture", label: "pictures", path: ["b", "t"] },
    { from: "picture", to: "stitch", label: "text", path: ["r", "b"] },
    { from: "stitch", to: "convert", path: ["r", "l"] },
    { from: "convert", to: "areas", path: ["b", "t"] },
    { from: "areas", to: "gate", path: ["b", "t"] },
    { from: "gate", to: "dupes", label: "complete", path: ["l", "r"] },
    { from: "dupes", to: "review", label: "similar", path: ["l", "r"] },
    { from: "review", to: "commit", label: "unverified", path: ["l", "r"] }
  ],
  groups: [
    { id: "read", nodes: ["upload", "pages", "windows", "picture", "stitch", "convert"] },
    { id: "file", nodes: ["areas", "gate", "dupes", "review", "commit"] }
  ],
  stats: [
    { id: "questions", value: "44" },
    { id: "tokens", value: "+49 %" },
    { id: "time", value: "x1.9" }
  ],
  pipelines: [
    {
      id: "reading",
      steps: [
        { id: "windows", kind: "model" },
        { id: "pictures", kind: "model" },
        { id: "stitch", kind: "check" },
        { id: "convert", kind: "model" }
      ]
    },
    {
      id: "gate",
      steps: [
        { id: "areas", kind: "model" },
        { id: "complete", kind: "check" },
        { id: "dupes", kind: "model" },
        { id: "review", kind: "human" }
      ]
    }
  ],
  results: [
    { id: "found", a: 1.0, b: 1.0, verdict: "same" },
    { id: "text", a: 0.727, b: 0.674, verdict: "edge" },
    { id: "options", a: 0.954, b: 0.977, verdict: "same" },
    { id: "answer", a: 0.966, b: 0.974, verdict: "same" },
    { id: "explanation", a: 0.932, b: 0.939, verdict: "same" },
    { id: "stable", a: 0.895, b: 0.789, verdict: "worse" }
  ],
  rejected: ["converter", "edge"]
};

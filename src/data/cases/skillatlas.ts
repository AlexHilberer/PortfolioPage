import type { CaseStudy } from "./types";

export const skillatlas: CaseStudy = {
  id: "skillatlas",
  repo: "SkillAtlas",
  docs: [
    { id: "evaluation", path: "docs/evaluation.md" },
    { id: "journey", path: "docs/evaluation-journey.md" },
    { id: "dataPipeline", path: "docs/data-pipeline.md" },
    { id: "decisions", path: "docs/design-decisions.md" }
  ],
  box: { width: 1100, height: 560 },
  nodes: [
    { id: "boards", x: 90, y: 70, tech: "Six job boards", kind: "data" },
    { id: "scrape", x: 320, y: 70, tech: "Incremental, per board", kind: "rule" },
    { id: "bronze", x: 550, y: 70, tech: "Ads as delivered", kind: "data" },
    { id: "clean", x: 780, y: 70, tech: "MinHash, fuzzy title", kind: "rule" },
    { id: "silver", x: 1010, y: 70, tech: "One row per real job", kind: "data" },
    { id: "extract", x: 1010, y: 210, tech: "Rules and dictionary", kind: "rule" },
    { id: "judge", x: 780, y: 210, tech: "Type, level, industry", kind: "model" },
    { id: "skills", x: 550, y: 210, tech: "Skills of every ad", kind: "model" },
    { id: "agent", x: 320, y: 210, tech: "Two runs must agree", kind: "model" },
    { id: "gold", x: 90, y: 210, tech: "Star schema of views", kind: "data" },
    { id: "dict", x: 320, y: 350, tech: "Skills and spellings", kind: "data" },
    { id: "review", x: 320, y: 490, tech: "Unsure terms wait", kind: "human" }
  ],
  edges: [
    { from: "boards", to: "scrape", path: ["r", "l"] },
    { from: "scrape", to: "bronze", path: ["r", "l"] },
    { from: "bronze", to: "clean", path: ["r", "l"] },
    { from: "clean", to: "silver", label: "jobs", path: ["r", "l"] },
    { from: "silver", to: "extract", path: ["b", "t"] },
    { from: "extract", to: "judge", label: "open cases", path: ["l", "r"] },
    { from: "judge", to: "skills", path: ["l", "r"] },
    { from: "skills", to: "agent", label: "new names", path: ["l", "r"] },
    { from: "agent", to: "gold", label: "views", path: ["l", "r"] },
    { from: "agent", to: "dict", label: "terms", path: ["b", "t"] },
    { from: "dict", to: "extract", label: "read again", path: ["r", "b"] },
    { from: "dict", to: "review", label: "unsure", path: ["b", "t"] }
  ],
  groups: [
    { id: "collect", nodes: ["boards", "scrape", "bronze", "clean", "silver"] },
    { id: "learn", nodes: ["extract", "judge", "skills", "agent", "dict", "review", "gold"] }
  ],
  stats: [
    { id: "reference", value: "446" },
    { id: "skills", value: "0.52 to 0.70" },
    { id: "holdout", value: "400" }
  ],
  pipelines: [
    {
      id: "judge",
      steps: [
        { id: "rules", kind: "rule" },
        { id: "model", kind: "model" },
        { id: "priority", kind: "check" },
        { id: "manual", kind: "human" }
      ]
    },
    {
      id: "skills",
      steps: [
        { id: "match", kind: "rule" },
        { id: "read", kind: "model" },
        { id: "agent", kind: "model" },
        { id: "consensus", kind: "check" }
      ]
    }
  ],
  results: [
    { id: "relevance", a: 0.85, b: 0.94, verdict: "better" },
    { id: "type", a: 0.58, b: 0.82, verdict: "better" },
    { id: "skills", a: 0.52, b: 0.7, verdict: "better" },
    { id: "level", a: 0.69, b: 0.78, verdict: "same" },
    { id: "industry", a: 0.71, b: 0.75, verdict: "same" }
  ],
  compare: {
    rows: [
      { id: "relevance", a: 0.949, b: 0.957, verdict: "same" },
      { id: "type", a: 0.877, b: 0.858, verdict: "same" },
      { id: "level", a: 0.784, b: 0.753, verdict: "same" },
      { id: "industry", a: 0.765, b: 0.783, verdict: "same" },
      { id: "skills", a: 0.628, b: 0.683, verdict: "edge" },
      { id: "agent", a: 0.589, b: 0.692, verdict: "better" },
      { id: "agentStable", a: 0.447, b: 0.811, verdict: "better" }
    ]
  },
  rejected: ["rating", "twice", "noise", "hidden"]
};

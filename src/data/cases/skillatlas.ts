import type { CaseStudy } from "./types";

export const skillatlas: CaseStudy = {
  id: "skillatlas",
  repo: "SkillAtlas",
  docs: [
    { id: "dataPipeline", path: "docs/data-pipeline.md" },
    { id: "dataModel", path: "docs/data-model.md" },
    { id: "decisions", path: "docs/design-decisions.md" },
    { id: "evaluation", path: "docs/evaluation.md" },
    { id: "journey", path: "docs/evaluation-journey.md" }
  ],
  stats: [
    { id: "boards", value: "6" },
    { id: "funnel", value: "1,141 to 777" },
    { id: "skills", value: "349" }
  ],
  diagrams: [
    {
      id: "medallion",
      box: { width: 1100, height: 560 },
      nodes: [
        { id: "boards", x: 90, y: 70, tech: "Six job boards", kind: "data" },
        { id: "scrape", x: 320, y: 70, tech: "Incremental, per board", kind: "rule" },
        { id: "bronze", x: 550, y: 70, tech: "JSONB, payload 30 days", kind: "bronze" },
        { id: "clean", x: 780, y: 70, tech: "Normalise, MinHash", kind: "rule" },
        { id: "silver", x: 1010, y: 70, tech: "One row per real job", kind: "silver" },
        { id: "extract", x: 1010, y: 210, tech: "Rules and dictionary", kind: "rule" },
        { id: "judge", x: 780, y: 210, tech: "Type, level, industry", kind: "model" },
        { id: "skills", x: 550, y: 210, tech: "Skills of every ad", kind: "model" },
        { id: "agent", x: 320, y: 210, tech: "Two runs must agree", kind: "model" },
        { id: "gold", x: 90, y: 210, tech: "Star schema of views", kind: "gold" },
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
      legend: ["bronze", "silver", "gold", "rule", "model", "human", "data"]
    },
    {
      id: "dedup",
      box: { width: 1100, height: 420 },
      nodes: [
        { id: "ad", x: 90, y: 70, tech: "From any board", kind: "bronze" },
        { id: "norm", x: 320, y: 70, tech: "Company, title, city", kind: "rule" },
        { id: "same", x: 550, y: 70, tech: "Same company, open jobs", kind: "rule" },
        { id: "text", x: 780, y: 70, tech: "MinHash 0.8, title 85", kind: "check" },
        { id: "attach", x: 1010, y: 70, tech: "Ad joins the job", kind: "silver" },
        { id: "new", x: 780, y: 210, tech: "A new job", kind: "silver" },
        { id: "merged", x: 90, y: 210, tech: "Ad joins the job", kind: "silver" },
        { id: "pair", x: 550, y: 210, tech: "Candidate pair", kind: "rule" },
        { id: "embed", x: 320, y: 210, tech: "Cosine 0.95, same title", kind: "model" },
        { id: "review", x: 320, y: 350, tech: "Decided in the app", kind: "human" }
      ],
      edges: [
        { from: "ad", to: "norm", path: ["r", "l"] },
        { from: "norm", to: "same", path: ["r", "l"] },
        { from: "same", to: "text", path: ["r", "l"] },
        { from: "text", to: "attach", label: "similar", path: ["r", "l"] },
        { from: "text", to: "new", label: "no match", path: ["b", "t"] },
        { from: "new", to: "pair", label: "looks alike", path: ["l", "r"] },
        { from: "pair", to: "embed", path: ["l", "r"] },
        { from: "embed", to: "merged", label: "merge", path: ["l", "r"] },
        { from: "embed", to: "review", label: "unclear", path: ["b", "t"] }
      ],
      groups: [{ id: "decide", nodes: ["ad", "norm", "same", "text", "attach", "new", "pair", "embed", "merged", "review"] }],
      legend: ["bronze", "rule", "check", "model", "silver", "human"]
    },
    {
      id: "star",
      box: { width: 1100, height: 560 },
      nodes: [
        { id: "dim_date", x: 90, y: 70, tech: "date, week, month", kind: "dim" },
        { id: "dim_company", x: 320, y: 70, tech: "industry and its source", kind: "dim" },
        { id: "fact_posting", x: 550, y: 210, tech: "one row per real job", kind: "fact" },
        { id: "fact_fit", x: 1010, y: 210, tech: "score 0 to 100", kind: "fact" },
        { id: "bridge_skill", x: 320, y: 350, tech: "required, preferred", kind: "bridge" },
        { id: "bridge_city", x: 550, y: 350, tech: "towns of a job", kind: "bridge" },
        { id: "bridge_search", x: 780, y: 350, tech: "found by", kind: "bridge" },
        { id: "dim_skill", x: 320, y: 490, tech: "kind, category", kind: "dim" },
        { id: "dim_city", x: 550, y: 490, tech: "country, lat, lon", kind: "dim" },
        { id: "dim_search", x: 780, y: 490, tech: "term at a place", kind: "dim" }
      ],
      edges: [
        { from: "dim_date", to: "fact_posting", label: "posted_on", path: ["b", "l", 0] },
        { from: "dim_company", to: "fact_posting", label: "company_id", path: ["b", "t", 140] },
        { from: "fact_posting", to: "fact_fit", label: "posting_id", path: ["r", "l"] },
        { from: "fact_posting", to: "bridge_skill", path: ["b", "t", 280] },
        { from: "fact_posting", to: "bridge_city", path: ["b", "t"] },
        { from: "fact_posting", to: "bridge_search", path: ["b", "t", 280] },
        { from: "bridge_skill", to: "dim_skill", path: ["b", "t"] },
        { from: "bridge_city", to: "dim_city", path: ["b", "t"] },
        { from: "bridge_search", to: "dim_search", path: ["b", "t"] }
      ],
      groups: [
        { id: "facts", nodes: ["fact_posting", "fact_fit"] },
        { id: "dims", nodes: ["dim_date", "dim_company", "dim_skill", "dim_city", "dim_search"] },
        { id: "bridges", nodes: ["bridge_skill", "bridge_city", "bridge_search"] }
      ],
      legend: ["fact", "dim", "bridge"]
    }
  ],
  pipelines: [
    {
      id: "transform",
      steps: [
        { id: "normalise", kind: "rule" },
        { id: "signature", kind: "rule" },
        { id: "embedding", kind: "model" },
        { id: "latest", kind: "check" }
      ]
    },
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
  charts: [
    {
      id: "funnel",
      rows: [
        { id: "ads", value: 1141, max: 1141 },
        { id: "text", value: 301, max: 1141 },
        { id: "meaning", value: 62, max: 1141 },
        { id: "jobs", value: 777, max: 1141 },
        { id: "boards", value: 297, max: 1141 }
      ]
    },
    {
      id: "skillshare",
      unit: "%",
      rows: [
        { id: "python", value: 67, max: 100 },
        { id: "sql", value: 64, max: 100 },
        { id: "etl", value: 58, max: 100 },
        { id: "quality", value: 49, max: 100 },
        { id: "warehouse", value: 44, max: 100 }
      ]
    },
    {
      id: "languages",
      unit: "%",
      rows: [
        { id: "luEnglish", value: 93, max: 100 },
        { id: "luFrench", value: 36, max: 100 },
        { id: "luGerman", value: 4, max: 100 },
        { id: "deGerman", value: 86, max: 100 }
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
  }
};

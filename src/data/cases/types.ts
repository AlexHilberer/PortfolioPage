import type { ProjectPageId } from "../../i18n/config";

type Side = "t" | "b" | "l" | "r";

/** What a node is. The first five describe a pipeline, the rest colour layers, schema tables and platform roles. */
export type Kind =
  | "rule"
  | "model"
  | "check"
  | "human"
  | "data"
  | "fact"
  | "dim"
  | "bridge"
  | "bronze"
  | "silver"
  | "gold"
  | "edge"
  | "identity"
  | "app"
  | "compute"
  | "policy"
  | "store";

export type CaseNode = { id: string; x: number; y: number; tech: string; kind: Kind };
export type CaseEdge = { from: string; to: string; label?: string; path: [Side, Side] | [Side, Side, number] };

/** One drawing of the page. `legend` lists the kinds that appear in it, in the order the legend shows them. */
export type CaseDiagram = {
  id: string;
  box: { width: number; height: number };
  nodes: CaseNode[];
  edges: CaseEdge[];
  /** Narrow screens show the nodes as a vertical flow, by group. */
  groups: { id: string; nodes: string[] }[];
  legend: Kind[];
};

/** A row of the evaluation: `a` before and `b` after (or the reference model and the other one), both 0 to 1. */
export type CaseRow = { id: string; a: number; b: number; verdict: "better" | "same" | "worse" | "edge" };

/** Horizontal bars: shares in percent, or counts when `unit` is empty. */
export type CaseChart = { id: string; unit?: "%"; rows: { id: string; value: number; max?: number }[] };

/** Who may do what: one row per action, one column per identity. */
export type CaseMatrix = { id: string; cols: string[]; rows: { id: string; cells: ("allow" | "deny" | "mask")[] }[] };

export type CaseStudy = {
  id: ProjectPageId;
  /** Public repository, with the documents the page links to (paths below the repository). */
  repo: string;
  docs: { id: string; path: string }[];
  /** Facts about the application, three tiles. */
  stats: { id: string; value: string }[];
  diagrams: CaseDiagram[];
  pipelines?: { id: string; steps: { id: string; kind: Kind }[] }[];
  charts?: CaseChart[];
  matrices?: CaseMatrix[];
  /** Evaluation: before and after of the changes that were kept, and the comparison with another model. */
  results?: CaseRow[];
  compare?: { rows: CaseRow[] };
};

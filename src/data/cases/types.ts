import type { ProjectPageId } from "../../i18n/config";

type Side = "t" | "b" | "l" | "r";

/** Role of a step in the pipeline: a fixed rule, a model call, an automatic check, a person, or plain data. */
export type Kind = "rule" | "model" | "check" | "human" | "data";

export type CaseNode = { id: string; x: number; y: number; tech: string; kind: Kind };
export type CaseEdge = { from: string; to: string; label?: string; path: [Side, Side] | [Side, Side, number] };

/** A row of the evaluation: `a` before and `b` after (or the reference model and the other one), both 0 to 1. */
export type CaseRow = { id: string; a: number; b: number; verdict: "better" | "same" | "worse" | "edge" };

export type CaseStudy = {
  id: ProjectPageId;
  /** Public repository, with the documents the page links to (paths below the repository). */
  repo: string;
  docs: { id: string; path: string }[];
  box: { width: number; height: number };
  nodes: CaseNode[];
  edges: CaseEdge[];
  /** Narrow screens list the nodes by group. */
  groups: { id: string; nodes: string[] }[];
  stats: { id: string; value: string }[];
  pipelines: { id: string; steps: { id: string; kind: Kind }[] }[];
  /** Before and after of the changes that were kept. */
  results: CaseRow[];
  /** The comparison with another model, if the page has one. */
  compare?: { rows: CaseRow[] };
  rejected: string[];
};

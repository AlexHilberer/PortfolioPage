import type { ProjectPageId } from "../../i18n/config";
import { expenseTracker } from "./expense-tracker";
import type { CaseStudy } from "./types";

export const cases: Record<ProjectPageId, CaseStudy> = {
  "expense-tracker": expenseTracker
};

export type { CaseStudy, CaseRow, Kind } from "./types";

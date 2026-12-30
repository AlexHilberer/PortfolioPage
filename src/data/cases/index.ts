import type { ProjectPageId } from "../../i18n/config";
import { certprepper } from "./certprepper";
import { expenseTracker } from "./expense-tracker";
import type { CaseStudy } from "./types";

export const cases: Record<ProjectPageId, CaseStudy> = {
  certprepper,
  "expense-tracker": expenseTracker
};

export type { CaseStudy, CaseRow, Kind } from "./types";

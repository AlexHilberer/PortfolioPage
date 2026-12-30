import type { ProjectPageId } from "../../i18n/config";
import { agenticBi } from "./agentic-bi";
import { certprepper } from "./certprepper";
import { expenseTracker } from "./expense-tracker";
import { lakehouse } from "./lakehouse";
import { mlops } from "./mlops";
import { skillatlas } from "./skillatlas";
import type { CaseStudy } from "./types";

export const cases: Record<ProjectPageId, CaseStudy> = {
  lakehouse,
  "agentic-bi": agenticBi,
  mlops,
  certprepper,
  skillatlas,
  "expense-tracker": expenseTracker
};

export type { CaseStudy, CaseRow, CaseDiagram, Kind } from "./types";

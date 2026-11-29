import { BREEZY } from "./breezy";
import { ORACARE } from "./oracare";
import type { CaseStudy } from "./types";

/** Every case study, found by its address. */
export const CASE_STUDIES: CaseStudy[] = [BREEZY, ORACARE];
const clean = (p: string) => p.replace(/\/$/, "");
export const caseStudyAt = (path: string) => CASE_STUDIES.find((c) => c.path === clean(path)) ?? null;

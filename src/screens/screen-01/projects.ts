/**
 * Project tickets (Ayushi's artwork, 2026-11-30), in the order they appear
 * left-to-right when spread out. `image` is the asset base name in public/assets/home.
 */
export type Project = {
  id: "oce" | "oracare" | "breezy";
  /** Project name shown under the ticket in "More work". */
  name: string;
  image: string;
  caseStudyUrl: string;
};

export const PROJECTS: Project[] = [
  { id: "oce", name: "Oral Care Ecosystem", image: "ticket-oce", caseStudyUrl: "/work/oral-care" },
  { id: "oracare", name: "Oracare App", image: "ticket-oracare", caseStudyUrl: "/work/oracare" },
  { id: "breezy", name: "Breezy", image: "ticket-breezy", caseStudyUrl: "/work/breezy" },
];

/** Resume PDF for the download link. Replace public/resume.pdf with the latest version. */
export const RESUME_PDF = "resume.pdf";
export const RESUME_PDF_NAME = "Ayushi_Gupta_Resume_Product_UX_Portfolio.pdf";

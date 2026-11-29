/**
 * Project cards, in the order they appear left-to-right when spread out.
 * caseStudyUrl: Ayushi will send these; until then clicking a card does nothing.
 * back: artwork for the card's back; null shows a labelled placeholder.
 */
export type Project = {
  id: string;
  title: string;
  /** Project name shown under the card in "More work"; falls back to title. */
  name?: string;
  image: string; // asset base name in public/assets/screen-01
  back: string | null;
  caseStudyUrl: string | null;
};

export const PROJECTS: Project[] = [
  { id: "mumbai", title: "Mumbai", name: "Oral Care Ecosystem", image: "project-2", back: null, caseStudyUrl: "/work/oral-care" },
  { id: "ahmedabad", title: "Ahmedabad", name: "Oracare App", image: "project-1", back: null, caseStudyUrl: "/work/oracare" },
  { id: "vadodara", title: "Vadodara", name: "Breezy", image: "project-3", back: null, caseStudyUrl: "/work/breezy" },
];

/** Resume PDF for the download link. Replace public/resume.pdf with the latest version. */
export const RESUME_PDF = "resume.pdf";
export const RESUME_PDF_NAME = "Ayushi_Gupta_Resume_Product_UX_Portfolio.pdf";

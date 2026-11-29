import { motion } from "motion/react";
import { RESUME_PDF, RESUME_PDF_NAME } from "./projects";
import styles from "./Panels.module.css";

const A = import.meta.env.BASE_URL + "assets/screen-01/";

/** The resume's words, for screen readers and search (the sheet itself is an image). */
const RESUME_TEXT: string[] = [
  "Ayushi Gupta",
  "Pune, India +91 99967 16176 ayushiguptaa29@gmail.com linkedin.com/in/ayushig29 behance.net/ayushiguptaa29",
  "An architect-turned product designer who codes and develops with AI, owning UX end to end — from user research and",
  "flows to accessible, high-fidelity interfaces and working builds. 3 years across physical and digital design; aligns clients and",
  "multidisciplinary teams around research-backed decisions.",
  "Experience",
  "UX Design Intern, Samsung R&D Institute India Jul 2026 – Oct 2026",
  "India, remote",
  "• Delivered 4–5 design insights from ∼20 survey responses, by designing user surveys and synthesising responses into",
  "themes (project confidential).",
  "• Identified product gaps across 7+ competitors by benchmarking features and flows, and extended them into concepts",
  "through speculative design.",
  "Spatial Experiential Designer, FSix Experience Design 2023 – 2025",
  "Delhi, on-site",
  "• Delivered 15+ client projects, each tied to a significant brief, by translating complex briefs into physical and digital",
  "experiences through ethnographic research and experience mapping.",
  "• Aligned multidisciplinary teams and clients on design direction, by presenting concepts and folding in feedback at every",
  "stage.",
  "Skills",
  "• Product & UX: User Flows, Information Architecture, Wireframing, Interactive Prototyping, High-Fidelity UI, Responsive",
  "Design, Design Systems, Accessibility (WCAG), Material 3",
  "• Research: User Interviews, Surveys, Contextual Inquiry, Competitive Analysis, Usability Testing, Heuristic Evaluation,",
  "Journey Mapping",
  "• Collaboration: Stakeholder & Client Communication, Cross-functional Teamwork, Design Presentations, Design",
  "Documentation, Storytelling",
  "• Tools: Figma, FigJam, Adobe XD, Photoshop, Illustrator, Miro, GitHub, Vercel, HTML/CSS/JavaScript (basics)",
  "• AI: Claude, Figma Make, Google Stitch, NotebookLM, Prompt Engineering, Vibe Coding, Agentic AI Workflows",
  "Projects",
  "• Oracare ↗ — Individually designed 50+ screens and 2 low-cognitive-load flows for an elderly oral-care companion app",
  "in one week, grounded in 34 interviews with dentists, older adults and caregivers; built on Material 3 under WCAG within a",
  "4-member team.",
  "• Breezy ↗ — Designed the interaction loop, UI and IA of a four-module web game where a child’s breath, captured by a",
  "flute and sensor, drives gameplay; set the visual direction from moodboard to mascot in a 5-member team.",
  "• Tactile Play — Built a 50+ component design system with colour tokens and a type system in 2 weeks, applied to",
  "drill-tracking and performance-dashboard screens (individual project).",
  "• Anu:Vana — Co-created brand strategy, identity and a responsive experiential website for a sustainable luxury furniture",
  "brand, sharing equal responsibility in a 4-member team.",
  "Education",
  "M.Des, User Experience Design — MIT Institute of Design, Pune | CGPA 8.45 2025 – 2027",
  "B.Arch, Bachelor of Architecture — World University of Design, Haryana | CGPA 7.2 2017 – 2022"
];

/**
 * The resume as a letter: Ayushi's resume printed onto the ResumeOpen paper
 * (blue recoloured to the frame's red), with the download link in the space at the bottom.
 * Sheet size 1193 x 1514.
 */
export function ResumeLetter({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <div className={styles.letterWrap} data-backdrop="true">
      <motion.article
        className={styles.letter}
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 60, rotate: -2 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 40 }}
        transition={{ duration: reducedMotion ? 0.15 : 0.55, ease: [0.22, 1, 0.36, 1] }}
        aria-label="Resume"
      >
        <img
          className={styles.sheet}
          src={`${A}resume-sheet@2x.webp`}
          srcSet={`${A}resume-sheet@1x.webp 1x, ${A}resume-sheet@2x.webp 2x`}
          width={1193}
          height={1514}
          alt=""
          draggable={false}
        />
        <div className="visually-hidden">
          {RESUME_TEXT.map((l, i) => (
            <p key={i}>{l}</p>
          ))}
        </div>
        <div className={styles.downloadRow}>
          <a className={styles.download} href={import.meta.env.BASE_URL + RESUME_PDF} download={RESUME_PDF_NAME}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 19h14" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Download resume (PDF)
          </a>
        </div>
      </motion.article>
    </div>
  );
}

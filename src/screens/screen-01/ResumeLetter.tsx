import { motion } from "motion/react";
import { RESUME_PDF, RESUME_PDF_NAME } from "./projects";
import styles from "./Panels.module.css";

const A = import.meta.env.BASE_URL + "assets/screen-01/";

/** How many 5-wave strips make up the letter's middle. Grows when the resume text arrives. */
const STRIPS = 4;

const bg = (name: string) => `image-set(url("${A}${name}@1x.webp") 1x, url("${A}${name}@2x.webp") 2x)`;

/**
 * The resume as a long letter. Built from three slices of ResumeOpen.png
 * (top, a seamless 5-wave middle strip, bottom) so it can be any length.
 * Content is a labelled placeholder until Ayushi supplies it.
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
        <div className={styles.letterTop} style={{ backgroundImage: bg("resume-letter-top") }} />
        <div
          className={styles.letterMiddle}
          style={{ backgroundImage: bg("resume-letter-strip"), ["--strips" as string]: STRIPS }}
        >
          <p className={styles.placeholder}>PLACEHOLDER — resume text goes here</p>
        </div>
        <div className={styles.letterBottom} style={{ backgroundImage: bg("resume-letter-bottom") }}>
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

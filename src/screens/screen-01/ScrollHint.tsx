import { motion, useTransform, type MotionValue } from "motion/react";
import styles from "./ScrollHint.module.css";

type Props = { progress: MotionValue<number>; centerX: number };

/** Small "Scroll" cue, centred under the scene. Fades out as soon as the flip starts. Styling provisional. */
export function ScrollHint({ progress, centerX }: Props) {
  const opacity = useTransform(progress, [0, 0.08], [1, 0]);
  return (
    <motion.div className={styles.hint} style={{ opacity, left: centerX }} aria-hidden="true">
      <span className={styles.mouse}>
        <span className={styles.wheel} />
      </span>
      Scroll
    </motion.div>
  );
}

/**
 * End-of-scroll cue: when the resume and cards have landed, the pill comes back
 * with what to do next. Hidden once the visitor has opened something.
 */
export function EndHint({ visible, centerX }: { visible: boolean; centerX: number }) {
  return (
    <motion.div
      className={styles.hint}
      style={{ left: centerX }}
      initial={false}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.4, delay: visible ? 0.6 : 0 }}
      aria-live="polite"
    >
      <svg className={styles.hand} viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10m0-1.5a1.5 1.5 0 0 1 3 0V11m0-1a1.5 1.5 0 0 1 3 0v4.5a5.5 5.5 0 0 1-5.5 5.5h-.6a5 5 0 0 1-3.9-1.9L5 14.6a1.4 1.4 0 0 1 2.1-1.8L9 14.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {visible ? "Click the resume to open it · keep scrolling for my work" : ""}
    </motion.div>
  );
}

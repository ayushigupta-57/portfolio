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

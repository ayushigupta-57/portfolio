import type { CSSProperties } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";
import styles from "./Screen01.module.css";

const A = import.meta.env.BASE_URL + "assets/screen-01/";

type Props = {
  progress: MotionValue<number>;
  reducedMotion: boolean;
  style: CSSProperties;
};

/**
 * "2026" wax seal on the postcard's corner.
 * Disappears as soon as the flip starts (first 6% of the scroll) and comes back
 * when the visitor scrolls back to the top. Lifts slightly as it fades.
 */
export function YearStamp({ progress, reducedMotion, style }: Props) {
  const opacity = useTransform(progress, [0, 0.06], [1, 0]);
  const scale = useTransform(progress, [0, 0.06], [1, 1.08]);
  const visibility = useTransform(progress, (p) => (p >= 0.06 ? "hidden" : "visible"));

  return (
    <motion.img
      src={`${A}year-stamp@2x.webp`}
      srcSet={`${A}year-stamp@1x.webp 1x, ${A}year-stamp@2x.webp 2x`}
      alt="Wax seal: 2026"
      className={styles.object}
      draggable={false}
      decoding="async"
      style={{ ...style, opacity, visibility, scale: reducedMotion ? 1 : scale }}
    />
  );
}

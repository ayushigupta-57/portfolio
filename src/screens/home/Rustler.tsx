import { useRef } from "react";
import { animate, motion, useMotionValue } from "motion/react";
import type { Rustler as Spec } from "../screen-01/layout";
import styles from "./Home.module.css";

const A = import.meta.env.BASE_URL + "assets/home/";
/** How far a flower or leaf may drift from where it started (world units). */
const MAX_DRIFT = 70;

/**
 * A flower or leaf that a gust pushes away when the pointer passes over it
 * (a tap on touch screens). It flutters, then settles in its new spot.
 */
export function Rustler({ spec, reducedMotion }: { spec: Spec; reducedMotion: boolean }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const r = useMotionValue((spec.flip ? 180 : 0) + spec.rotate);
  const lastGust = useRef(0);

  const gust = (clientX: number, clientY: number, el: HTMLElement) => {
    const now = performance.now();
    if (now - lastGust.current < 350) return;
    lastGust.current = now;
    const rect = el.getBoundingClientRect();
    // Pushed away from where the pointer came in, with a breeze from the left.
    let dx = rect.left + rect.width / 2 - clientX + rect.width * 0.25;
    let dy = rect.top + rect.height / 2 - clientY;
    const len = Math.hypot(dx, dy) || 1;
    dx /= len;
    dy /= len;
    const push = reducedMotion ? 8 : 22 + Math.random() * 14;
    const clamp = (v: number) => Math.max(-MAX_DRIFT, Math.min(MAX_DRIFT, v));
    const tx = clamp(x.get() + dx * push);
    const ty = clamp(y.get() + dy * push);
    const base = r.get();
    const turn = (dx >= 0 ? 1 : -1) * (6 + Math.random() * 10);
    if (reducedMotion) {
      animate(x, tx, { duration: 0.3 });
      animate(y, ty, { duration: 0.3 });
      return;
    }
    animate(x, tx, { type: "spring", stiffness: 90, damping: 9 });
    animate(y, ty, { type: "spring", stiffness: 90, damping: 9 });
    animate(r, [base, base + turn, base + turn * 0.35, base + turn * 0.7], { duration: 1.4, ease: "easeOut" });
  };

  return (
    <motion.div
      className={styles.rustler}
      style={{ left: spec.cx - spec.w / 2, top: spec.cy - spec.h / 2, width: spec.w, height: spec.h, x, y, rotate: r }}
      aria-hidden="true"
    >
      <img src={`${A}${spec.kind}@2x.webp`} srcSet={`${A}${spec.kind}@1x.webp 1x, ${A}${spec.kind}@2x.webp 2x`} alt="" draggable={false} />
      {/* Hit area: the middle of the image, not its transparent corners. */}
      <span
        className={styles.rustleHit}
        onPointerEnter={(e) => e.pointerType === "mouse" && gust(e.clientX, e.clientY, e.currentTarget.parentElement!)}
        onPointerDown={(e) => e.pointerType !== "mouse" && gust(e.clientX, e.clientY, e.currentTarget.parentElement!)}
      />
    </motion.div>
  );
}

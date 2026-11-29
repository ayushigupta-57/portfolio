import { useState } from "react";
import { motion } from "motion/react";
import { PROJECTS } from "./projects";
import styles from "./Panels.module.css";

const A = import.meta.env.BASE_URL + "assets/screen-01/";

/** Small resting tilts so the spread still feels like paper on a table. */
const TILTS = [-3, 2, -1.5];

/**
 * Project cards laid out side by side over the blurred table, each fully visible.
 * Hover (or keyboard focus) flips a card to its back; clicking opens its case study.
 * On touch: first tap flips, second tap opens.
 */
export function ProjectSpread({ reducedMotion }: { reducedMotion: boolean }) {
  const [flipped, setFlipped] = useState<string | null>(null);

  const open = (url: string | null) => {
    if (url) window.open(url, "_blank", "noopener");
  };

  return (
    <div className={styles.spread} data-backdrop="true">
      {PROJECTS.map((p, i) => (
        <motion.div
          key={p.id}
          className={styles.cardSlot}
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 50, rotate: TILTS[i] * 3 }}
          animate={{ opacity: 1, y: 0, rotate: TILTS[i] }}
          exit={{ opacity: 0, y: reducedMotion ? 0 : 30 }}
          transition={{ duration: reducedMotion ? 0.15 : 0.5, delay: reducedMotion ? 0 : i * 0.08, ease: [0.22, 1, 0.36, 1] }}
        >
          <button
            className={styles.card}
            data-flipped={flipped === p.id}
            aria-label={`${p.title} project${p.caseStudyUrl ? " — open case study" : " — case study coming soon"}`}
            onPointerUp={(e) => {
              if (e.pointerType !== "touch") return;
              e.preventDefault();
              if (flipped !== p.id) setFlipped(p.id);
              else open(p.caseStudyUrl);
            }}
            onClick={(e) => {
              // Mouse/keyboard: hover/focus already shows the back, so click opens.
              if ((e.nativeEvent as PointerEvent).pointerType === "touch") return;
              open(p.caseStudyUrl);
            }}
            onMouseLeave={() => setFlipped((f) => (f === p.id ? null : f))}
          >
            <span className={styles.cardInner}>
              <span className={styles.cardFace}>
                <img src={`${A}${p.image}@2x.webp`} srcSet={`${A}${p.image}@1x.webp 1x, ${A}${p.image}@2x.webp 2x`} alt="" draggable={false} />
              </span>
              <span className={`${styles.cardFace} ${styles.cardBack}`}>
                {p.back ? (
                  <img src={`${A}${p.back}@2x.webp`} alt="" draggable={false} />
                ) : (
                  <span className={styles.backPlaceholder}>
                    <strong>{p.title}</strong>
                    <span>PLACEHOLDER — card back</span>
                    <span>{p.caseStudyUrl ? "Click to open the case study" : "Case study link coming soon"}</span>
                  </span>
                )}
              </span>
            </span>
          </button>
        </motion.div>
      ))}
    </div>
  );
}

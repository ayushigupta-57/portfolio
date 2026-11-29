import { motion } from "motion/react";
import { BREEZY } from "./breezy";
import styles from "./CaseStudySheet.module.css";

const A = import.meta.env.BASE_URL + "work/breezy/";
const CARDS = import.meta.env.BASE_URL + "assets/screen-01/";
const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * The Breezy case study as a sheet of paper over the blurred table, opened
 * the same way as the resume. The opening (title, two sentences, facts) is
 * live text; the chapters below are Ayushi's Figma frames, each fading in
 * as it scrolls into view.
 */
export function CaseStudySheet({ reducedMotion, onBack }: { reducedMotion: boolean; onBack: () => void }) {
  const { intro, chapters } = BREEZY;

  // One shared fade: rise a little and fade in. Reduced motion: fade only.
  const reveal = (delay = 0) => ({
    initial: reducedMotion ? { opacity: 0 } : { opacity: 0, y: 28 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.12 },
    transition: { duration: reducedMotion ? 0.2 : 0.7, ease: EASE, delay: reducedMotion ? 0 : delay },
  });

  return (
    <div className={styles.wrap} data-backdrop="true">
      <motion.article
        className={styles.sheet}
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 80 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 50 }}
        transition={{ duration: reducedMotion ? 0.15 : 0.6, ease: EASE }}
        aria-labelledby="cs-title"
      >
        <button className={styles.back} onClick={onBack}>
          <span aria-hidden="true">←</span> Back
        </button>

        <header className={styles.hero}>
          <div className={styles.heroText}>
            <motion.h2 id="cs-title" className={styles.title} {...reveal(0.15)}>
              {intro.title}
            </motion.h2>
            <motion.p className={styles.description} {...reveal(0.25)}>
              {intro.description}
            </motion.p>
          </div>

          <motion.div className={styles.stamp} {...reveal(0.35)} aria-hidden="true">
            <Postmark />
            <img
              src={`${CARDS}${intro.card}@2x.webp`}
              srcSet={`${CARDS}${intro.card}@1x.webp 1x, ${CARDS}${intro.card}@2x.webp 2x`}
              alt=""
              draggable={false}
            />
          </motion.div>

          <motion.dl className={styles.facts} {...reveal(0.4)}>
            {intro.facts.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </motion.dl>

          <motion.p className={styles.note} {...reveal(0.45)}>
            {intro.note}{" "}
            {intro.play && (
              <a href={intro.play.href} target="_blank" rel="noopener">
                {intro.play.label} →
              </a>
            )}
          </motion.p>
        </header>

        <div className={styles.body}>
          {chapters.map((c) => (
            <section key={c.id} className={styles.chapter} aria-label={c.title}>
              {c.sections.map((s) => (
                <motion.figure key={s.img} className={styles.figure} {...reveal()}>
                  <img
                    src={`${A}${s.img}.webp`}
                    width={s.w}
                    height={s.h}
                    alt={s.text}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />
                </motion.figure>
              ))}
            </section>
          ))}
        </div>

        <footer className={styles.footer}>
          <button className={styles.backBottom} onClick={onBack}>
            <span aria-hidden="true">←</span> Back to the table
          </button>
        </footer>
      </motion.article>
    </div>
  );
}

/** Wavy cancellation lines running onto the card (its own artwork carries the date stamp). */
function Postmark() {
  return (
    <svg className={styles.postmark} viewBox="0 0 124 70" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        {[10, 24, 38, 52].map((y) => (
          <path key={y} d={`M4 ${y} q10 -8 20 0 t20 0 t20 0 t20 0 t20 0 t20 0`} />
        ))}
      </g>
    </svg>
  );
}

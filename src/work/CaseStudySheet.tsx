import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import type { CaseStudy } from "./types";
import { PROJECTS } from "../screens/screen-01/projects";
import styles from "./CaseStudySheet.module.css";

const CARDS = import.meta.env.BASE_URL + "assets/home/";
const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * A case study as a sheet of paper over the blurred table, opened
 * the same way as the resume. The opening (title, two sentences, facts) is
 * live text; the chapters below are Ayushi's Figma frames, each fading in
 * as it scrolls into view.
 */
export function CaseStudySheet({
  study,
  reducedMotion,
  onBack,
  onOpenProject,
}: {
  study: CaseStudy;
  reducedMotion: boolean;
  onBack: () => void;
  /** Opens another project's case study (internal /work/... or outside link). */
  onOpenProject: (url: string) => void;
}) {
  const { intro, chapters } = study;
  const A = `${import.meta.env.BASE_URL}work/${study.dir}/`;

  // One shared fade: each block waits until it is well on screen, then rises
  // and fades in slowly enough to see. Reduced motion: a short fade only.
  const reveal = (delay = 0) => ({
    initial: reducedMotion ? { opacity: 0 } : { opacity: 0, y: 72, scale: 0.97 },
    whileInView: { opacity: 1, y: 0, scale: 1 },
    viewport: { once: true, amount: 0.2, margin: "0px 0px -12% 0px" },
    transition: { duration: reducedMotion ? 0.25 : 1.1, ease: EASE, delay: reducedMotion ? 0 : delay },
  });
  // The other projects, for the row at the end.
  const others = PROJECTS.filter((p) => p.caseStudyUrl !== study.path);
  // Next project, in the order the tickets lie on the table (wrapping round).
  const here = PROJECTS.findIndex((p) => p.caseStudyUrl === study.path);
  const next = PROJECTS[(here + 1) % PROJECTS.length];
  const topRef = useRef<HTMLElement>(null);

  return (
    <div className={styles.wrap} data-backdrop="true">
      <motion.article
        ref={topRef}
        className={styles.sheet}
        style={{ background: study.paper }}
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 80 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 50 }}
        transition={{ duration: reducedMotion ? 0.15 : 0.6, ease: EASE }}
        aria-labelledby="cs-title"
      >
        <button className={styles.back} onClick={onBack}>
          <span aria-hidden="true">←</span> Back
        </button>
        {next && next.caseStudyUrl !== study.path && (
          <button className={styles.next} onClick={() => onOpenProject(next.caseStudyUrl)} aria-label={`Next case study: ${next.name}`}>
            Next <span aria-hidden="true">→</span>
          </button>
        )}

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

          {(intro.buttons?.length || intro.related) && (
            <motion.div className={styles.playRow} {...reveal(0.45)}>
              {intro.buttons?.map((b) => (
                <a key={b.href} className={styles.play} href={b.href} target="_blank" rel="noopener">
                  {b.label} <span aria-hidden="true">→</span>
                </a>
              ))}
              {intro.related &&
                (intro.related.href.startsWith("/") ? (
                  <button className={styles.related} onClick={() => onOpenProject(intro.related!.href)}>
                    {intro.related.label}
                  </button>
                ) : (
                  <a className={styles.related} href={intro.related.href} target="_blank" rel="noopener">
                    {intro.related.label}
                  </a>
                ))}
            </motion.div>
          )}
        </header>

        <div className={styles.body}>
          {chapters.map((c) => (
            <section key={c.id} className={styles.chapter} aria-label={c.title}>
              {c.sections.map((s) => (
                <motion.figure key={s.img} className={styles.figure} {...reveal()}>
                  {s.video && !reducedMotion ? (
                    <LazyVideo base={`${A}${s.video}`} poster={`${A}${s.img}.webp`} width={s.w} height={s.h} label={s.text} />
                  ) : (
                    <img
                      src={`${A}${s.img}.webp`}
                      width={s.w}
                      height={s.h}
                      alt={s.text}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                    />
                  )}
                </motion.figure>
              ))}
            </section>
          ))}
        </div>

        <div className={styles.toTopRow}>
          <button
            className={styles.toTop}
            onClick={() => {
              // Scroll whichever box holds the sheet (the overlay) back to its top.
              let el = topRef.current?.parentElement ?? null;
              while (el && !/(auto|scroll)/.test(getComputedStyle(el).overflowY)) el = el.parentElement;
              (el ?? window).scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
            }}
          >
            <span aria-hidden="true">↑</span> Back to top
          </button>
        </div>

        <motion.nav className={styles.more} aria-labelledby="cs-more" {...reveal()}>
          <h3 id="cs-more" className={styles.moreTitle}>More work</h3>
          <ul className={styles.moreList}>
            {others.map((p) => {
              const url = p.caseStudyUrl;
              return (
                <li key={p.id}>
                  <button
                    className={styles.moreCard}
                    onClick={() => url && onOpenProject(url)}
                    aria-disabled={!url}
                    data-soon={!url}
                  >
                    <img
                      src={`${CARDS}${p.image}@2x.webp`}
                      srcSet={`${CARDS}${p.image}@1x.webp 1x, ${CARDS}${p.image}@2x.webp 2x`}
                      alt=""
                      loading="lazy"
                      draggable={false}
                    />
                    <span className={styles.moreName}>
                      {p.name}
                    </span>
                    {!url && <span className={styles.moreSoon}>Case study coming soon</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </motion.nav>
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

/**
 * A looping clip that downloads only when it nears the screen and pauses when it leaves.
 * WebM (VP9, about a third of the size) first; MP4 for browsers that can't play it.
 */
// Safari (and every browser on iPhone/iPad, which all use Safari's engine) can claim
// WebM support and then fail to play it, leaving only the still poster. Give Apple
// devices the MP4 first; everyone else gets the smaller WebM first.
const PREFER_MP4 =
  typeof navigator !== "undefined" &&
  (/Apple/.test(navigator.vendor) ||
    (typeof document !== "undefined" && document.createElement("video").canPlayType('video/webm; codecs="vp9"') !== "probably"));

function LazyVideo({ base, poster, width, height, label }: { base: string; poster: string; width: number; height: number; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    // Autoplay is only allowed for muted video; set it on the element itself,
    // not just through React, so the browser sees it before play().
    v.muted = true;
    v.defaultMuted = true;
    v.setAttribute("muted", "");
    let inView = false;
    const tryPlay = () => {
      if (inView) v.play().catch(() => {});
    };
    // If the first format fails to decode, switch to the MP4.
    const onError = () => {
      const mp4 = `${base}.mp4`;
      if (!v.currentSrc.endsWith(".mp4")) {
        v.src = mp4;
        v.load();
        tryPlay();
      }
    };
    v.addEventListener("canplay", tryPlay);
    v.addEventListener("error", onError, true);
    const io = new IntersectionObserver(
      ([e]) => {
        inView = e.isIntersecting;
        if (inView) {
          if (v.preload !== "auto") {
            v.preload = "auto";
            v.load();
          }
          tryPlay();
        } else {
          v.pause();
        }
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(v);
    return () => {
      io.disconnect();
      v.removeEventListener("canplay", tryPlay);
      v.removeEventListener("error", onError, true);
    };
  }, [base]);
  const webm = <source key="webm" src={`${base}.webm`} type='video/webm; codecs="vp9"' />;
  const mp4 = <source key="mp4" src={`${base}.mp4`} type="video/mp4" />;
  return (
    <video ref={ref} poster={poster} width={width} height={height} loop muted playsInline preload="none" aria-label={label}>
      {PREFER_MP4 ? [mp4, webm] : [webm, mp4]}
    </video>
  );
}

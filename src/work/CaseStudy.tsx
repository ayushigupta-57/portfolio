import { useEffect, useRef, useState } from "react";
import { BREEZY } from "./breezy";
import styles from "./CaseStudy.module.css";

const A = import.meta.env.BASE_URL + "work/breezy/";

/**
 * Layout versions (Ayushi, 2026-11-29):
 *  - "sidebar" (default): a dedicated left column with every chapter name always
 *    visible; the deck sits in a narrower, centred column.
 *  - "overlay": the earlier version — full-width deck, slim bars over its left edge,
 *    names on hover. Open with ?layout=overlay.
 */
const LAYOUT: "sidebar" | "overlay" = (() => {
  try {
    return new URLSearchParams(window.location.search).get("layout") === "overlay" ? "overlay" : "sidebar";
  } catch {
    return "sidebar";
  }
})();

/** Breezy case study page, with a slim chapter rail on the left. */
export function CaseStudy() {
  const { chapters } = BREEZY;
  const refs = useRef<(HTMLElement | null)[]>([]);
  // Fill of each chapter's bar, 0..1.
  const [fill, setFill] = useState<number[]>(() => chapters.map(() => 0));
  const [active, setActive] = useState(0);
  // Each bar's length follows its chapter's length.
  const lengths = chapters.map((c) => c.sections.reduce((t, s) => t + s.h, 0));
  const total = lengths.reduce((a, b) => a + b, 0);

  useEffect(() => {
    document.title = `${BREEZY.title} · Ayushi Gupta`;
    window.scrollTo(0, 0);
    let raf = 0;
    const update = () => {
      raf = 0;
      const mid = window.innerHeight * 0.35;
      const next = chapters.map((_, i) => {
        const el = refs.current[i];
        if (!el) return 0;
        const r = el.getBoundingClientRect();
        return Math.max(0, Math.min(1, (mid - r.top) / r.height));
      });
      setFill(next);
      let a = 0;
      next.forEach((v, i) => { if (v > 0) a = i; });
      setActive(a);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [chapters]);

  const jump = (i: number) => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    refs.current[i]?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  return (
    <div className={styles.page} data-layout={LAYOUT}>
      <a className={styles.back} href={import.meta.env.BASE_URL + "?return=work"}>
        <span aria-hidden="true">←</span> Back to the table
      </a>

      <nav className={styles.rail} aria-label="Chapters">
        <p className={styles.railTitle}>
          <span>Case study</span>
          Breezy
        </p>
        <ol>
          {chapters.map((c, i) => (
            <li key={c.id} style={{ ["--share" as string]: lengths[i] / total }}>
              <button
                className={styles.step}
                data-active={i === active}
                aria-current={i === active ? "true" : undefined}
                onClick={() => jump(i)}
              >
                <span className={styles.bar} aria-hidden="true">
                  <span className={styles.barFill} style={{ ["--f" as string]: fill[i] }} />
                </span>
                <span className={styles.label}>
                  <span className={styles.num}>{String(i + 1).padStart(2, "0")}</span> {c.title}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <main className={styles.deck}>
        <h1 className={styles.srOnly}>{BREEZY.title}</h1>
        {chapters.map((c, i) => (
          <section key={c.id} id={c.id} ref={(el) => { refs.current[i] = el; }} aria-label={c.title} className={styles.chapter}>
            {c.sections.map((s, k) => (
              <figure key={s.img} className={styles.section}>
                <img
                  src={`${A}${s.img}.webp`}
                  width={s.w}
                  height={s.h}
                  alt=""
                  loading={i === 0 && k === 0 ? "eager" : "lazy"}
                  decoding="async"
                />
                <figcaption className={styles.srOnly}>{s.text}</figcaption>
              </figure>
            ))}
          </section>
        ))}
      </main>
    </div>
  );
}

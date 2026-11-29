import { useLayoutEffect, useRef } from "react";
import { useMotionValueEvent, type MotionValue } from "motion/react";
import type { DragOut as DragOutSpec, Pose } from "./layout";
import { SHADOWS, shadowFilter } from "./shadows";
import { PROJECTS } from "./projects";
import { easeOut, jitter, range, stepped } from "./stopMotion";
import styles from "./Screen01.module.css";

const A = import.meta.env.BASE_URL + "assets/screen-01/";

/** Bottom to top, matching DragOut.projects. */
const PROJECT_IMAGES = ["project-3", "project-2", "project-1"];
const PROJECT_LABELS = ["Project: Vadodara store", "Project: Mumbai", "Project: Ahmedabad store"];
/** Case-study data for each card, matching PROJECT_IMAGES order. */
const PROJECT_DATA = ["vadodara", "mumbai", "ahmedabad"].map((id) => PROJECTS.find((p) => p.id === id)!);

/** Timeline inside the drag-out stage (0..1). */
const EXIT_END = 0.6; // resume and stack both out by here
const EXIT_FRAMES = 8;
const FAN_FRAMES = 3;

type Props = {
  spec: DragOutSpec;
  /** Postcard centre and CSS tilt, where everything starts hidden. */
  card: { cx: number; cy: number; rotate: number };
  /** 0 = all hidden under the postcard, 1 = Screen 2 end state. */
  progress: MotionValue<number>;
  reducedMotion: boolean;
  onOpenResume: () => void;
  /** Opens one of my own case studies (internal /work/... links) over the table. */
  onOpenProject: (url: string) => void;
  /** Scroll stage 3: 0 = cards on the table, 1 = spread across the table. */
  spread: MotionValue<number>;
  /** Stop the "click me" cues once the visitor has opened something. */
  hinted: boolean;
  /** Called when the pieces finish landing (true) or start moving again (false). */
  onReadyChange: (ready: boolean) => void;
};

/**
 * Handwritten labels beside each piece, in stage units.
 * PROVISIONAL: wording and lettering are placeholders until Ayushi supplies hers.
 */
const LABELS = {
  resume: { text: "my resume, open me", cx: 520, cy: 140, rotate: -9, arrow: "down-right" as const },
  projects: { text: "my work", cx: 950, cy: 80, rotate: -4, arrow: "right" as const },
};

type Live = { cx: number; cy: number; rotate: number };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const between = (a: Live, b: Live, t: number): Live => ({
  cx: lerp(a.cx, b.cx, t),
  cy: lerp(a.cy, b.cy, t),
  rotate: lerp(a.rotate, b.rotate, t),
});

/** A point in the postcard's own (upright) coordinates, as a stage position. */
function onCard(card: Props["card"], localX: number, localY: number): { cx: number; cy: number } {
  const a = (card.rotate * Math.PI) / 180;
  return {
    cx: card.cx + localX * Math.cos(a) - localY * Math.sin(a),
    cy: card.cy + localX * Math.sin(a) + localY * Math.cos(a),
  };
}

function place(el: HTMLElement | null, pose: Pose, live: Live, j = { x: 0, y: 0, r: 0 }, k = 1) {
  if (!el) return;
  const dx = live.cx - pose.cx + j.x;
  const dy = live.cy - pose.cy + j.y;
  el.style.transform = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) rotate(${(live.rotate + j.r).toFixed(3)}deg) scale(${k.toFixed(4)})`;
}

/**
 * Screen 2 stage: the resume and the project bundle are dragged out from under
 * the postcard in stop-motion frames, then the project cards fan out one by one.
 * Scrolling back runs the same frames in reverse.
 */
export function DragOut({ spec, card, progress, reducedMotion, onOpenResume, onOpenProject, spread, hinted, onReadyChange }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const resumeRef = useRef<HTMLDivElement>(null);
  const projectRefs = useRef<(HTMLDivElement | null)[]>([]);
  const readyRef = useRef(false);

  // Start poses: fully hidden under the (opaque) postcard, lined up with it.
  const resumeStart: Live = { ...onCard(card, 0, 0), rotate: card.rotate };
  const stackStart: Live = { ...onCard(card, 200, -110), rotate: card.rotate };
  const stackOut = spec.projects[spec.stackIndex];

  const apply = () => {
    const p = progress.get();
    const sp = spread.get();
    const root = rootRef.current;
    if (!root) return;
    root.style.visibility = p <= 0 ? "hidden" : "visible";
    // Clickable only once everything has landed.
    const ready = p >= 1;
    root.dataset.ready = ready ? "true" : "false";
    // Stage 3: the cards spread across the table; table dims behind them.
    root.dataset.spread = sp >= 0.999 ? "open" : sp > 0.001 ? "moving" : "closed";
    root.style.setProperty("--spread", sp.toFixed(3));
    if (ready !== readyRef.current) {
      readyRef.current = ready;
      onReadyChange(ready);
    }

    const frames = reducedMotion ? 3 : EXIT_FRAMES;
    const exit = stepped(range(p, 0, EXIT_END), frames);
    const exitT = easeOut(exit.t);
    const amp = reducedMotion ? 0 : 1;

    // Resume.
    place(resumeRef.current, spec.resume, between(resumeStart, spec.resume, exitT), scale(jitter(exit.frame, frames, 1), amp));

    // Project bundle: out together as one stack, then fan one card at a time.
    const stackLive = between(stackStart, stackOut, exitT);
    const stackJ = scale(jitter(exit.frame, frames, 2), amp);
    spec.projects.forEach((pose, i) => {
      // Stage 3 (only after the drag-out has finished): from its resting pose to the spread.
      if (sp > 0 && p >= 1) {
        const t = sp * sp * (3 - 2 * sp);
        const target = spec.spread[i];
        place(projectRefs.current[i], pose, between(pose, target, t), undefined, 1 + (target.h / pose.h - 1) * t);
        return;
      }
      const fanSlot = spec.fanOrder.indexOf(i);
      if (fanSlot === -1 || exit.t < 1) {
        place(projectRefs.current[i], pose, stackLive, exit.t < 1 ? stackJ : undefined);
        return;
      }
      const span = (1 - EXIT_END) / spec.fanOrder.length;
      const from = EXIT_END + fanSlot * span;
      const fan = stepped(range(p, from, from + span), reducedMotion ? 1 : FAN_FRAMES);
      const live = between(stackOut, pose, easeOut(fan.t));
      place(projectRefs.current[i], pose, live, scale(jitter(fan.frame, FAN_FRAMES, 3 + i, 1.5, 0.8), amp));
    });
  };

  useMotionValueEvent(progress, "change", apply);
  useMotionValueEvent(spread, "change", apply);
  useLayoutEffect(() => apply());


  const boxOf = (pose: Pose) => ({ left: pose.cx - pose.w / 2, top: pose.cy - pose.h / 2, width: pose.w, height: pose.h });

  return (
    <div
      ref={rootRef}
      className={styles.dragOut}
      data-spread="closed"
      style={{ visibility: "hidden" }}
      data-ready="false"
      data-hinted={hinted}
    >
      {/* Dims the table while the cards are spread across it. */}
      <div className={styles.spreadDim} aria-hidden="true" />
      {spec.projects.map((pose, i) => (
        <div key={i} className={`${styles.shadowLayer} ${styles.projectLayer}`} style={{ filter: shadowFilter(SHADOWS.paperSmall) }}>
          <div ref={(el) => { projectRefs.current[i] = el; }} className={styles.piece} style={boxOf(pose)}>
            <button
              className={`${styles.hit} ${styles.cardHit}`}
              onClick={() => {
                // Cards open their case study only once spread across the table.
                if (rootRef.current?.dataset.spread !== "open") return;
                const url = PROJECT_DATA[i]?.caseStudyUrl;
                if (!url) return;
                // Own case studies open over the table; outside links in a new tab.
                if (url.startsWith("/")) onOpenProject(url);
                else window.open(url, "_blank", "noopener");
              }}
              title={PROJECT_DATA[i]?.caseStudyUrl ? "Open case study" : "Case study coming soon"}
              aria-label={`${PROJECT_DATA[i]?.name ? `Project: ${PROJECT_DATA[i].name}` : PROJECT_LABELS[i]} — ${PROJECT_DATA[i]?.caseStudyUrl ? "open case study" : "case study coming soon"}`}
              style={{ ["--fan" as string]: `${(i - 1) * 5 + 2}deg` }}
            >
              <span className={styles.lift}>
                <img
                  src={`${A}${PROJECT_IMAGES[i]}@2x.webp`}
                  srcSet={`${A}${PROJECT_IMAGES[i]}@1x.webp 1x, ${A}${PROJECT_IMAGES[i]}@2x.webp 2x`}
                  alt=""
                  draggable={false}
                  decoding="async"
                  loading="lazy"
                />
              </span>
            </button>
          </div>
        </div>
      ))}
      <div className={`${styles.shadowLayer} ${styles.resumeLayer}`} style={{ filter: shadowFilter(SHADOWS.paperLarge) }}>
        <div ref={resumeRef} className={styles.piece} style={boxOf(spec.resume)}>
          <button className={`${styles.hit} ${styles.resumeHit}`} onClick={onOpenResume} aria-label="Open resume">
            <span className={styles.lift}>
              <img
                src={`${A}resume@2x.webp`}
                srcSet={`${A}resume@1x.webp 1x, ${A}resume@2x.webp 2x`}
                alt=""
                draggable={false}
                decoding="async"
                loading="lazy"
              />
            </span>
          </button>
        </div>
      </div>

      <HandLabel {...LABELS.resume} which="resume" onClick={onOpenResume} />
      <HandLabel {...LABELS.projects} which="projects" onClick={() => window.scrollBy({ top: window.innerHeight, behavior: "smooth" })} />
    </div>
  );
}

/** A small paper tag with handwritten text and a doodled arrow. Clicking it opens the same panel. */
function HandLabel({ text, cx, cy, rotate, arrow, onClick, picked = false, which }: { which: "resume" | "projects"; text: string; cx: number; cy: number; rotate: number; arrow: "right" | "down-right"; onClick: () => void; picked?: boolean }) {
  return (
    <button
      className={styles.label}
      data-picked={picked}
      data-for={which}
      onClick={onClick}
      onPointerEnter={(e) => { const r = e.currentTarget.closest<HTMLElement>("[data-ready]"); if (r) r.dataset.hover = which; }}
      onPointerLeave={(e) => { const r = e.currentTarget.closest<HTMLElement>("[data-ready]"); if (r) r.dataset.hover = ""; }}
      tabIndex={-1}
      aria-hidden="true"
      style={{ left: cx, top: cy, ["--r" as string]: `${rotate}deg` }}
    >
      <span className={styles.labelText}>{text}</span>
      <svg className={styles.labelArrow} data-dir={arrow} viewBox="0 0 90 70" width="90" height="70" aria-hidden="true">
        {arrow === "right" ? (
          <path d="M4 40 C 26 22, 52 52, 80 30 M66 24 L81 30 L72 44" />
        ) : (
          <path d="M6 10 C 34 6, 56 22, 72 56 M58 52 L73 58 L76 42" />
        )}
      </svg>
    </button>
  );
}

function scale(j: { x: number; y: number; r: number }, k: number) {
  return { x: j.x * k, y: j.y * k, r: j.r * k };
}

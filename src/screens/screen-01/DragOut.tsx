import { useLayoutEffect, useRef } from "react";
import { useMotionValueEvent, type MotionValue } from "motion/react";
import type { DragOut as DragOutSpec, Pose } from "./layout";
import { SHADOWS, shadowFilter } from "./shadows";
import { PROJECTS } from "./projects";
import { easeOut, jitter, range, stepped } from "./stopMotion";
import styles from "./Screen01.module.css";

const A = import.meta.env.BASE_URL + "assets/home/";

const FRAMES = 8;

type Props = {
  spec: DragOutSpec;
  /** Postcard centre, where everything starts hidden. */
  card: { cx: number; cy: number };
  /** 0 = all hidden under the postcard, 1 = everything out. */
  progress: MotionValue<number>;
  reducedMotion: boolean;
  onOpenResume: () => void;
  onOpenProject: (url: string) => void;
  /** 0 = tickets on the table, 1 = spread across the screen. */
  spread: MotionValue<number>;
  /** 0 = spread (or on the table), 1 = dropped on the grass below the picnic. */
  ground: MotionValue<number>;
  hinted: boolean;
  /** False until the first screen is up: the artwork loads after it. */
  loadImages: boolean;
  onReadyChange: (ready: boolean) => void;
};

type Live = { cx: number; cy: number; rotate: number };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const between = (a: Live, b: Live, t: number): Live => ({ cx: lerp(a.cx, b.cx, t), cy: lerp(a.cy, b.cy, t), rotate: lerp(a.rotate, b.rotate, t) });

function place(el: HTMLElement | null, pose: Pose, live: Live, j = { x: 0, y: 0, r: 0 }, k = 1) {
  if (!el) return;
  const dx = live.cx - pose.cx + j.x;
  const dy = live.cy - pose.cy + j.y;
  el.style.transform = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) rotate(${(live.rotate + j.r).toFixed(3)}deg) scale(${k.toFixed(4)})`;
  el.style.setProperty("--k", k.toFixed(4));
}

/** Each piece's slot in the drag-out timeline: resume first, then the tickets one after another. */
const WINDOWS = [
  [0, 0.55], // resume
  [0.25, 0.7], // oracare
  [0.4, 0.85], // oce
  [0.55, 1], // breezy
] as const;

/**
 * The resume and the three project tickets are dragged out from under the
 * postcard in stop-motion frames. Later, scrolling spreads the tickets across
 * the screen, where each opens its case study.
 */
export function DragOut({ spec, card, progress, reducedMotion, onOpenResume, onOpenProject, spread, ground, hinted, loadImages, onReadyChange }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const resumeRef = useRef<HTMLDivElement>(null);
  const ticketRefs = useRef<(HTMLDivElement | null)[]>([]);
  const readyRef = useRef(false);

  // Start: hidden under the (opaque) postcard, nudged towards where each piece ends up.
  const startOf = (pose: Pose): Live => ({
    cx: card.cx + (pose.cx - card.cx) * 0.15,
    cy: card.cy + (pose.cy - card.cy) * 0.15,
    rotate: pose.rotate * 0.4,
  });

  const apply = () => {
    const p = progress.get();
    const sp = spread.get();
    const g = ground.get();
    const root = rootRef.current;
    if (!root) return;
    root.style.visibility = p <= 0 ? "hidden" : "visible";
    const ready = p >= 1;
    root.dataset.ready = ready ? "true" : "false";
    root.dataset.spread =
      g >= 0.999 ? "ground" : sp >= 0.999 && g <= 0.001 ? "open" : sp > 0.001 || g > 0.001 ? "moving" : "closed";
    root.style.setProperty("--spread", (sp * (1 - g)).toFixed(3));
    if (ready !== readyRef.current) {
      readyRef.current = ready;
      onReadyChange(ready);
    }
    const frames = reducedMotion ? 3 : FRAMES;
    const amp = reducedMotion ? 0 : 1;
    const step = (i: number) => stepped(range(p, WINDOWS[i][0], WINDOWS[i][1]), frames);

    const r = step(0);
    place(resumeRef.current, spec.resume, between(startOf(spec.resume), spec.resume, easeOut(r.t)), scale(jitter(r.frame, frames, 1), amp));

    spec.tickets.forEach((pose, i) => {
      const el = ticketRefs.current[i];
      const ease = (v: number) => v * v * (3 - 2 * v);
      if (g > 0 && p >= 1) {
        // From the spread down onto the grass.
        const t = ease(g);
        const a = spec.spread[i], b = spec.ground[i];
        const k = a.h / pose.h + (b.h / pose.h - a.h / pose.h) * t;
        place(el, pose, between(a, b, t), undefined, k);
        return;
      }
      if (sp > 0 && p >= 1) {
        const t = ease(sp);
        const target = spec.spread[i];
        place(el, pose, between(pose, target, t), undefined, 1 + (target.h / pose.h - 1) * t);
        return;
      }
      const s = step(i + 1);
      place(el, pose, between(startOf(pose), pose, easeOut(s.t)), scale(jitter(s.frame, frames, 2 + i), amp));
    });
  };

  useMotionValueEvent(progress, "change", apply);
  useMotionValueEvent(spread, "change", apply);
  useMotionValueEvent(ground, "change", apply);
  useLayoutEffect(() => apply());

  const boxOf = (pose: Pose) => ({ left: pose.cx - pose.w / 2, top: pose.cy - pose.h / 2, width: pose.w, height: pose.h });

  return (
    <div ref={rootRef} className={styles.dragOut} data-spread="closed" style={{ visibility: "hidden" }} data-ready="false" data-hinted={hinted}>
      <div className={styles.spreadDim} aria-hidden="true" />
      <div className={`${styles.shadowLayer} ${styles.resumeLayer}`} style={{ filter: shadowFilter(SHADOWS.paperLarge) }}>
        <div ref={resumeRef} className={styles.piece} style={boxOf(spec.resume)}>
          <button className={`${styles.hit} ${styles.resumeHit}`} onClick={onOpenResume} aria-label="Open resume">
            <span className={styles.lift}>
              {loadImages && <img src={`${A}resume-table@2x.webp`} srcSet={`${A}resume-table@1x.webp 1x, ${A}resume-table@2x.webp 2x`} alt="" draggable={false} decoding="async" />}
            </span>
          </button>
        </div>
      </div>
      {spec.tickets.map((pose, i) => {
        const project = PROJECTS.find((p) => p.id === pose.id)!;
        return (
          <div key={pose.id} className={`${styles.shadowLayer} ${styles.projectLayer}`} style={{ filter: shadowFilter(SHADOWS.paperSmall) }}>
            <div ref={(el) => { ticketRefs.current[i] = el; }} className={styles.piece} style={boxOf(pose)}>
              <button
                className={`${styles.hit} ${styles.cardHit}`}
                onClick={() => {
                  // Tickets open their case study once spread out, or lying on the grass.
                  const state = rootRef.current?.dataset.spread;
                  if (state !== "open" && state !== "ground") return;
                  onOpenProject(project.caseStudyUrl);
                }}
                aria-label={`Project: ${project.name} — open case study`}
                style={{ ["--fan" as string]: `${(i - 1) * 5 + 2}deg` }}
              >
                <span className={styles.lift}>
                  {loadImages && <img src={`${A}${project.image}@2x.webp`} srcSet={`${A}${project.image}@1x.webp 1x, ${A}${project.image}@2x.webp 2x`} alt="" draggable={false} decoding="async" />}
                </span>
                {/* Name under the ticket, shown when spread out or lying on the grass. */}
                <span className={styles.ticketName} aria-hidden="true">
                  {project.name}
                </span>
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function scale(j: { x: number; y: number; r: number }, k: number) {
  return { x: j.x * k, y: j.y * k, r: j.r * k };
}

import { useEffect, useLayoutEffect, useRef } from "react";
import { useMotionValueEvent, type MotionValue } from "motion/react";
import type { DragOut as DragOutSpec, Pose } from "./layout";
import { SHADOWS, shadowFilter } from "./shadows";
import { easeOut, jitter, range, stepped } from "./stopMotion";
import styles from "./Screen01.module.css";

const A = import.meta.env.BASE_URL + "assets/screen-01/";

/** Bottom to top, matching DragOut.projects. */
const PROJECT_IMAGES = ["project-3", "project-2", "project-1"];
const PROJECT_LABELS = ["Project: Vadodara store", "Project: Mumbai", "Project: Ahmedabad store"];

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
  onOpenProjects: () => void;
  /** Stop the "click me" cues once the visitor has opened something. */
  hinted: boolean;
  /** Called when the pieces finish landing (true) or start moving again (false). */
  onReadyChange: (ready: boolean) => void;
};

/** Idle nudge: first after this long with no click, then repeating. */
const IDLE_FIRST_MS = 5000;
const IDLE_REPEAT_MS = 10000;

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

function place(el: HTMLElement | null, pose: Pose, live: Live, j = { x: 0, y: 0, r: 0 }) {
  if (!el) return;
  const dx = live.cx - pose.cx + j.x;
  const dy = live.cy - pose.cy + j.y;
  el.style.transform = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) rotate(${(live.rotate + j.r).toFixed(3)}deg)`;
}

/**
 * Screen 2 stage: the resume and the project bundle are dragged out from under
 * the postcard in stop-motion frames, then the project cards fan out one by one.
 * Scrolling back runs the same frames in reverse.
 */
export function DragOut({ spec, card, progress, reducedMotion, onOpenResume, onOpenProjects, hinted, onReadyChange }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const resumeRef = useRef<HTMLDivElement>(null);
  const projectRefs = useRef<(HTMLDivElement | null)[]>([]);
  const readyRef = useRef(false);

  // Start poses: fully hidden under the (opaque) postcard, lined up with it.
  const resumeStart: Live = { ...onCard(card, 0, 0), rotate: card.rotate };
  const stackStart: Live = { ...onCard(card, 200, -110), rotate: card.rotate };
  const stackOut = spec.projects[spec.stackIndex];

  const apply = (p: number) => {
    const root = rootRef.current;
    if (!root) return;
    root.style.visibility = p <= 0 ? "hidden" : "visible";
    // Clickable only once everything has landed.
    const ready = p >= 1;
    root.dataset.ready = ready ? "true" : "false";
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
  useLayoutEffect(() => apply(progress.get()));

  // Idle nudge: if nobody clicks within 5s of landing, the resume slides a little
  // further out and the cards fan open and closed; repeats every 10s until a click.
  useEffect(() => {
    if (hinted || reducedMotion) return;
    let timer = 0;
    const root = rootRef.current;
    const fire = () => {
      if (root && root.dataset.ready === "true") {
        root.dataset.nudge = "false";
        void root.offsetWidth; // restart the animation
        root.dataset.nudge = "true";
      }
      timer = window.setTimeout(fire, IDLE_REPEAT_MS);
    };
    const unsub = progress.on("change", () => {
      window.clearTimeout(timer);
      if (root) root.dataset.nudge = "false";
      timer = window.setTimeout(fire, IDLE_FIRST_MS);
    });
    timer = window.setTimeout(fire, IDLE_FIRST_MS);
    return () => {
      window.clearTimeout(timer);
      unsub();
    };
  }, [hinted, reducedMotion, progress]);

  const boxOf = (pose: Pose) => ({ left: pose.cx - pose.w / 2, top: pose.cy - pose.h / 2, width: pose.w, height: pose.h });

  return (
    <div ref={rootRef} className={styles.dragOut} style={{ visibility: "hidden" }} data-ready="false" data-hinted={hinted}>
      {spec.projects.map((pose, i) => (
        <div key={i} className={styles.shadowLayer} style={{ filter: shadowFilter(SHADOWS.paperSmall) }}>
          <div ref={(el) => { projectRefs.current[i] = el; }} className={styles.piece} style={boxOf(pose)}>
            <button
              className={`${styles.hit} ${styles.fanNudge}`}
              onClick={onOpenProjects}
              aria-label={`Open projects (${PROJECT_LABELS[i]})`}
              style={{ ["--hint-delay" as string]: `${0.5 + i * 0.12}s`, ["--fan" as string]: `${(i - 1) * 5 + 2}deg` }}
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
      <div className={styles.shadowLayer} style={{ filter: shadowFilter(SHADOWS.paperLarge) }}>
        <div ref={resumeRef} className={styles.piece} style={boxOf(spec.resume)}>
          <button className={`${styles.hit} ${styles.slideNudge}`} onClick={onOpenResume} aria-label="Open resume" style={{ ["--hint-delay" as string]: "0s" }}>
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

      <HandLabel {...LABELS.resume} onClick={onOpenResume} />
      <HandLabel {...LABELS.projects} onClick={onOpenProjects} />
    </div>
  );
}

/** A small paper tag with handwritten text and a doodled arrow. Clicking it opens the same panel. */
function HandLabel({ text, cx, cy, rotate, arrow, onClick }: { text: string; cx: number; cy: number; rotate: number; arrow: "right" | "down-right"; onClick: () => void }) {
  return (
    <button
      className={styles.label}
      onClick={onClick}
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

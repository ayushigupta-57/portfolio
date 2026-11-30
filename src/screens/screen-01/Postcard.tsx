import { useLayoutEffect, useMemo, useRef, type CSSProperties, type ReactNode } from "react";
import { motion, useMotionValueEvent, useTransform, type MotionValue } from "motion/react";
import { CARD } from "./layout";
import { STRIPS_PER_HALF, poseAt, shadeFor } from "./paperFlip";
import { FLIP_FRAMES, FLIP_STYLE, jitter, stepped } from "./stopMotion";
import styles from "./Postcard.module.css";

const A = import.meta.env.BASE_URL + "assets/home/";

type Props = {
  /** 0 = front showing, 1 = back showing. Driven by scroll. */
  progress: MotionValue<number>;
  reducedMotion: boolean;
  /** The card's on-screen tilt (CSS degrees), so the in-air shadow can still fall down-right. */
  cardRotate: number;
};

const W = CARD.width;
const H = CARD.height;
const STRIP_W = W / (STRIPS_PER_HALF * 2);
const OVERLAP = 0.6; // hides hairline seams between strips

const img = (name: string) =>
  `image-set(url("${A}${name}@1x.webp") 1x, url("${A}${name}@2x.webp") 2x)`;

type Layer = { image: string; x: number; y: number; w: number; h: number };

// Ayushi's finished faces (2026-11-30): the front carries the photo stamp, the
// "Open for work 2027" stamp and her intro; the back carries the About Me route map.
// The front is drawn without the photo: the photo is the separate stamp that sits on it
// and lifts off to the corner as the card turns, so it leaves the card when flipped.
const FRONT: Layer[] = [{ image: img("postcard-front-blank"), x: 0, y: 0, w: W, h: H }];
const BACK: Layer[] = [{ image: img("postcard-back"), x: 0, y: 0, w: W, h: H }];

/** One face (or a slice of it) as stacked background layers, plus a shade layer on top. */
function faceStyle(layers: Layer[], offsetX: number): CSSProperties {
  // Shade blends from this strip's left edge to its right edge, so strips join smoothly.
  const shade = "linear-gradient(to right, rgba(0,0,0,var(--shade-l,0)), rgba(0,0,0,var(--shade-r,0)))";
  return {
    backgroundImage: [shade, ...layers.map((l) => l.image)].join(","),
    backgroundSize: ["100% 100%", ...layers.map((l) => `${l.w}px ${l.h}px`)].join(","),
    backgroundPosition: ["0 0", ...layers.map((l) => `${l.x - offsetX}px ${l.y}px`)].join(","),
    backgroundRepeat: "no-repeat",
  };
}

/**
 * Builds one chain of strips going outwards from the card's centre.
 * side = 1 for the right half, -1 for the left half.
 * Each strip is nested in the previous one, so small angles add up into a curve.
 */
function Chain({ side, register }: { side: 1 | -1; register: (side: 1 | -1, k: number, el: HTMLDivElement | null) => void }) {
  let node: ReactNode = null;
  for (let k = STRIPS_PER_HALF - 1; k >= 0; k--) {
    // Card-space x of this strip's left edge.
    const x0 = side === 1 ? W / 2 + k * STRIP_W : W / 2 - (k + 1) * STRIP_W;
    // Seen from the back, this strip shows the mirrored slice.
    const backX0 = W - x0 - STRIP_W;
    const child = node;
    node = (
      <div
        ref={(el) => register(side, k, el)}
        className={styles.strip}
        style={{
          width: STRIP_W + OVERLAP,
          height: H,
          left: side === 1 ? (k === 0 ? 0 : STRIP_W) : -STRIP_W,
          transformOrigin: side === 1 ? "0 50%" : "100% 50%",
        }}
      >
        <div className={styles.stripFace} style={faceStyle(FRONT, x0)} />
        <div className={`${styles.stripFace} ${styles.stripBack}`} style={faceStyle(BACK, backX0 - OVERLAP)} />
        {child}
      </div>
    );
  }
  return <>{node}</>;
}

/**
 * Two-sided postcard that turns over like real paper: the leading edge curls up,
 * the card bows and lifts off the grass, then settles flat.
 * Text slots are empty until copy is supplied.
 */
export function Postcard({ progress, reducedMotion, cardRotate }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const flipperRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const strips = useRef<{ 1: (HTMLDivElement | null)[]; [-1]: (HTMLDivElement | null)[] }>({ 1: [], [-1]: [] });

  const register = useMemo(
    () => (side: 1 | -1, k: number, el: HTMLDivElement | null) => {
      strips.current[side][k] = el;
    },
    [],
  );

  const apply = (raw: number) => {
    const root = rootRef.current;
    if (!root) return;
    // Stop-motion style snaps the flip to distinct frames with a small wobble.
    // Smooth style (?flip=smooth) is the original continuous flip.
    const sm = FLIP_STYLE === "stopmotion" ? stepped(raw, FLIP_FRAMES) : null;
    const p = sm ? sm.t : raw;
    const j = sm ? jitter(sm.frame, FLIP_FRAMES, 11, 3, 1.2) : { x: 0, y: 0, r: 0 };
    const state = p <= 0.003 ? "front" : p >= 0.997 ? "back" : "turning";
    root.dataset.state = state;
    if (state !== "turning") {
      if (shadowRef.current) shadowRef.current.style.opacity = "0";
      return;
    }
    const pose = poseAt(p, W);
    if (flipperRef.current) {
      flipperRef.current.style.transform = `translate(${j.x}px, ${j.y}px) rotate(${j.r}deg) translateZ(${pose.lift}px) rotateY(${pose.turn}deg)`;
    }
    // Orientation of every strip from far-left to far-right, then shade each
    // strip as a gradient between the averages with its neighbours.
    const n = STRIPS_PER_HALF;
    const angles: number[] = new Array(n * 2);
    let acc = 0;
    pose.rightBends.forEach((b, k) => {
      acc -= b; // right half curls towards the viewer
      angles[n + k] = pose.turn + acc;
      const el = strips.current[1][k];
      if (el) el.style.transform = `rotateY(${-b}deg)`;
    });
    acc = 0;
    pose.leftBends.forEach((b, k) => {
      acc += b;
      angles[n - 1 - k] = pose.turn + acc;
      const el = strips.current[-1][k];
      if (el) el.style.transform = `rotateY(${b}deg)`;
    });
    const edge = (i: number) => {
      const a = angles[Math.max(0, i - 1)];
      const b = angles[Math.min(angles.length - 1, i)];
      return shadeFor((a + b) / 2);
    };
    for (let i = 0; i < angles.length; i++) {
      const el = i >= n ? strips.current[1][i - n] : strips.current[-1][n - 1 - i];
      if (!el) continue;
      // Each strip carries both faces; the back face is mirrored, so swap its edges.
      const l = edge(i), r = edge(i + 1);
      el.style.setProperty("--sl", l.toFixed(3));
      el.style.setProperty("--sr", r.toFixed(3));
    }
    const sh = shadowRef.current;
    if (sh) {
      const spread = Math.max(0.2, Math.abs(Math.cos((pose.turn * Math.PI) / 180)));
      sh.style.opacity = (0.62 * pose.air).toFixed(3);
      // Sits far below the card in depth so a bowed edge never dips under it;
      // the scale cancels the perspective shrink (2600px perspective, 600px back).
      // Screen-space offset down-right (light from top-left), converted into the
      // tilted card's own coordinates.
      const a = (-cardRotate * Math.PI) / 180;
      const sx = pose.air * 70, sy = pose.air * 90;
      const lx = Math.cos(a) * sx - Math.sin(a) * sy;
      const ly = Math.sin(a) * sx + Math.cos(a) * sy;
      sh.style.transform = `translateZ(-600px) scale(1.2308) translate(${lx.toFixed(1)}px, ${ly.toFixed(1)}px) scaleX(${spread})`;
    }
  };

  useMotionValueEvent(progress, "change", (p) => {
    if (!reducedMotion) apply(p);
  });
  useLayoutEffect(() => {
    if (!reducedMotion) apply(progress.get());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion]);

  // Reduced motion: no turning. The back fades in over the still-opaque front.
  const frontOpacity = useTransform(progress, [0.59, 0.6], [1, 0]);
  const backOpacity = useTransform(progress, [0.4, 0.6], [0, 1]);

  if (reducedMotion) {
    return (
      <div className={styles.root} data-state="static">
        <motion.div className={styles.flat} style={{ ...faceStyle(FRONT, 0), opacity: frontOpacity }}>
          <div className={styles.frontText} data-slot="postcard-front-text" />
        </motion.div>
        <motion.div className={styles.flat} style={{ ...faceStyle(BACK, 0), opacity: backOpacity }}>
          <div className={styles.backText} data-slot="postcard-back-text" />
        </motion.div>
        <PostcardText />
      </div>
    );
  }

  return (
    <div ref={rootRef} className={styles.root} data-state="front">
      <div ref={shadowRef} className={styles.shadow} aria-hidden="true" />

      {/* Flat faces at rest: crisp, no strip seams. */}
      <div className={`${styles.flat} ${styles.flatFront}`} style={faceStyle(FRONT, 0)}>
        <div className={styles.frontText} data-slot="postcard-front-text" />
      </div>
      <div className={`${styles.flat} ${styles.flatBack}`} style={faceStyle(BACK, 0)}>
        <div className={styles.backText} data-slot="postcard-back-text" />
      </div>

      {/* Bending card, only while turning. */}
      <div ref={flipperRef} className={styles.flipper} aria-hidden="true">
        <div className={styles.anchor}>
          <Chain side={1} register={register} />
          <Chain side={-1} register={register} />
        </div>
      </div>

      <PostcardText />
    </div>
  );
}

/** The words printed on both faces, for screen readers and search. */
function PostcardText() {
  return (
    <div className={styles.srOnly}>
      <h2>Product Designer</h2>
      <p>I design experiences around people, connecting pixel-level details with meaningful systems.</p>
      <p>Ayushi Gupta · 4+ years of design experience · Open for work 2027</p>
      <h2>About me: same story, new medium</h2>
      <ol>
        <li>2017–22: Bachelor's in Architecture. Space, structure and how people relate to their surroundings.</li>
        <li>2022–23: Designing within spaces. How people use the spaces they live in: form, detail, function.</li>
        <li>2023–25: Experiences around spaces. The interactions and systems that surround a space.</li>
        <li>2025–27: Master's in UX Design. Spatial thinking, brought to interfaces and connected experiences.</li>
      </ol>
      <p>The medium has changed, but my approach remains rooted in understanding how people experience the world.</p>
    </div>
  );
}

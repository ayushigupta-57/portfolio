import { useRef } from "react";
import type { Box } from "../screen-01/layout";
import styles from "./Home.module.css";

const A = import.meta.env.BASE_URL + "assets/home/";

/**
 * String positions in the ukulele image (local units of the 500 x 1520 layer),
 * measured from Ukulele.png: x of each string at two heights; lines between.
 * Order from the top string down: G C E A.
 */
const Y1 = 400, Y2 = 1200;
const AT_Y1 = [226.5, 251, 275, 299.5];
const AT_Y2 = [207, 240, 272, 304];
/**
 * Each string plays its note of an F major chord shape (A C F A), the chord
 * "Stack 1" opens on (measured: F, A, C strongest in its first seconds; ~105 BPM),
 * so the strum flows straight into the track.
 */
const NOTES = [440, 261.63, 349.23, 440];
/** Where the strings can be strummed (local units). */
const BAND = { x0: 165, x1: 345, y0: 200, y1: 1270 };
/** Size of the ukulele image in those units. */
const IMG_W = 500.3, IMG_H = 1519.7;

const stringX = (k: number, y: number) => AT_Y1[k] + ((AT_Y2[k] - AT_Y1[k]) * (y - Y1)) / (Y2 - Y1);

let audioCtx: AudioContext | null = null;
function pluck(freq: number) {
  try {
    audioCtx ??= new AudioContext();
    if (audioCtx.state === "suspended") void audioCtx.resume();
    const ctx = audioCtx;
    const t = ctx.currentTime;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.12, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(freq * 6, t);
    filter.frequency.exponentialRampToValueAtTime(freq * 1.5, t + 0.6);
    for (const [mult, type, level] of [[1, "triangle", 1], [2, "sine", 0.35], [3, "sine", 0.12]] as const) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.value = freq * mult;
      g.gain.value = level;
      o.connect(g).connect(filter);
      o.start(t);
      o.stop(t + 1.3);
    }
    filter.connect(gain).connect(ctx.destination);
  } catch {
    // No audio available: strumming stays silent.
  }
}

type Props = {
  box: Box;
  /** Converts a pointer position to world units. */
  toWorld: (clientX: number, clientY: number) => { x: number; y: number };
  /** A strum: the pointer swept across at least three strings. */
  onStrum: () => void;
  /**
   * Strings silent: while the music plays ("Stop music" frees them), and whenever
   * the ukulele isn't plainly on screen (tickets spread over it, view moved down, a panel open).
   */
  locked: boolean;
  reducedMotion: boolean;
};

/**
 * The ukulele. Click and drag across the strings (or swipe on touch) to pluck
 * them; plucking any string starts the music.
 * Hovering does nothing.
 */
export function Ukulele({ box, toWorld, onStrum, locked, reducedMotion }: Props) {
  const imgRef = useRef<HTMLImageElement>(null);
  const lineRefs = useRef<(SVGPathElement | null)[]>([]);

  /** A plucked string shimmers: a blurred, widening copy swings side to side and dies away. */
  const vibrate = (k: number) => {
    const el = lineRefs.current[k];
    if (!el || reducedMotion) return;
    const amp = [2.2, -1.8, 1.4, -1.1, 0.8, -0.5, 0.3, 0];
    el.animate(
      amp.map((a, i) => ({ transform: `translateX(${a}px)`, opacity: i === amp.length - 1 ? 0 : 0.9 - i * 0.08, strokeWidth: `${3.4 - i * 0.25}px` })),
      { duration: 700, easing: "linear" },
    );
  };
  const last = useRef<{ x: number; t: number } | null>(null);
  const sweep = useRef<{ strings: Set<number>; t: number }>({ strings: new Set(), t: 0 });

  const toLocal = (clientX: number, clientY: number) => {
    const w = toWorld(clientX, clientY);
    const a = (-box.rotate * Math.PI) / 180;
    const dx = w.x - box.cx, dy = w.y - box.cy;
    // In the ukulele image's own units (500 x 1520), whatever size it's drawn at.
    const k = IMG_W / box.w;
    return { x: (dx * Math.cos(a) - dy * Math.sin(a) + box.w / 2) * k, y: (dx * Math.sin(a) + dy * Math.cos(a) + box.h / 2) * k };
  };

  const shake = () => {
    const el = imgRef.current;
    if (!el || reducedMotion) return;
    el.animate(
      [{ transform: "rotate(0deg)" }, { transform: "rotate(0.5deg)" }, { transform: "rotate(-0.35deg)" }, { transform: "rotate(0deg)" }],
      { duration: 260, easing: "ease-out" },
    );
  };

  const onMove = (e: React.PointerEvent) => {
    // Strumming needs a press: a mouse button held down, or a finger/pen on the screen.
    if (locked || (e.pointerType === "mouse" && e.buttons === 0)) {
      last.current = null;
      return;
    }
    const p = toLocal(e.clientX, e.clientY);
    const now = performance.now();
    const prev = last.current;
    last.current = { x: p.x, t: now };
    if (!prev) return;
    if (p.y < BAND.y0 || p.y > BAND.y1) return;
    const lo = Math.min(prev.x, p.x), hi = Math.max(prev.x, p.x);
    const hit: number[] = [];
    for (let k = 0; k < 4; k++) {
      const sx = stringX(k, p.y);
      if (sx > lo && sx <= hi) hit.push(k);
    }
    if (!hit.length) return;
    hit.forEach((k, i) =>
      setTimeout(() => {
        pluck(NOTES[k]);
        vibrate(k);
      }, i * 18),
    );
    shake();
    const s = sweep.current;
    // Any string plucked starts the music (Ayushi, 2026-12-02: one string is enough).
    if (now - s.t > 2500) s.strings.clear();
    s.t = now;
    hit.forEach((k) => s.strings.add(k));
    if (s.strings.size >= 1) {
      s.strings.clear();
      onStrum();
    }
  };

  const style = { left: box.cx - box.w / 2, top: box.cy - box.h / 2, width: box.w, height: box.h, transform: `rotate(${box.rotate}deg)` };
  return (
    <div className={styles.ukulele} style={style}>
      <img ref={imgRef} src={`${A}ukulele@2x.webp`} srcSet={`${A}ukulele@1x.webp 1x, ${A}ukulele@2x.webp 2x`} alt="" draggable={false} />
      <svg className={styles.stringLines} viewBox={`0 0 ${IMG_W} ${IMG_H}`} aria-hidden="true">
        {[0, 1, 2, 3].map((k) => (
          <path
            key={k}
            ref={(el) => {
              lineRefs.current[k] = el;
            }}
            d={`M ${stringX(k, BAND.y0)} ${BAND.y0} L ${stringX(k, BAND.y1)} ${BAND.y1}`}
          />
        ))}
      </svg>
      <div
        className={styles.strings}
        data-locked={locked}
        style={{ left: (BAND.x0 * box.w) / IMG_W, top: (BAND.y0 * box.w) / IMG_W, width: ((BAND.x1 - BAND.x0) * box.w) / IMG_W, height: ((BAND.y1 - BAND.y0) * box.w) / IMG_W }}
        onPointerMove={onMove}
        onPointerDown={(e) => {
          // A click-and-drag here is a strum, not a text/image selection: without this the
          // browser starts selecting and paints the ukulele blue mid-strum.
          if (e.pointerType === "mouse") e.preventDefault();
          window.getSelection?.()?.removeAllRanges();
          (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
          last.current = null;
        }}
        onPointerLeave={() => {
          last.current = null;
          sweep.current.strings.clear();
        }}
        role="img"
        aria-label="Ukulele. Strum the strings to play some music."
      />
    </div>
  );
}

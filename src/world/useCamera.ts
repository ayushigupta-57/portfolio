import { useCallback, useEffect, useRef, useState } from "react";
import { animate, useMotionValue, type MotionValue } from "motion/react";
import { SETTLE_RADIUS, SPOTS, WORLD } from "./worldLayout";

export type Viewport = { w: number; h: number };

/** Scale at which one 1440×1024 area fills the screen (portrait phones: fit ~1000 wide). */
export function areaScale(v: Viewport) {
  // Phones: show ~1000 units across, but never less than the world's full height (no empty bands).
  return v.w / v.h < 0.8 ? Math.max(v.w / 1000, v.h / WORLD.height) : Math.min(v.w / 1440, v.h / 1024);
}

/** Scale at which the whole world fits on screen (the opening view). */
export function overviewScale(v: Viewport) {
  // Landscape: fill the screen (slight crop). Portrait: show the whole world (grass fills around it).
  return v.w / v.h < 0.8 ? Math.min(v.w / WORLD.width, v.h / WORLD.height) : Math.max(v.w / WORLD.width, v.h / WORLD.height);
}

/** Keeps the camera centre inside the world so no empty space shows. */
export function clampCenter(x: number, y: number, s: number, v: Viewport) {
  const hw = v.w / 2 / s, hh = v.h / 2 / s;
  const cx = hw * 2 >= WORLD.width ? WORLD.width / 2 : Math.min(WORLD.width - hw, Math.max(hw, x));
  const cy = hh * 2 >= WORLD.height ? WORLD.height / 2 : Math.min(WORLD.height - hh, Math.max(hh, y));
  return { x: cx, y: cy };
}

export type Camera = {
  x: MotionValue<number>;
  y: MotionValue<number>;
  s: MotionValue<number>;
  viewport: Viewport;
  /** Glide to a world point at area scale. */
  goTo: (cx: number, cy: number, opts?: { duration?: number }) => void;
  /** Free drag with momentum, then a gentle settle onto a nearby spot. */
  bindDrag: (el: HTMLElement | null) => void;
  /** True if the last pointer interaction was a drag (so it isn't treated as a click). */
  wasDrag: () => boolean;
  /** Distance (world units) from the camera centre to a point. */
  distanceTo: (cx: number, cy: number) => number;
  dragging: boolean;
};

/**
 * Camera over the world: x/y are the world point at the screen centre, s the scale.
 */
export function useCamera(reducedMotion: boolean): Camera {
  const [viewport, setViewport] = useState<Viewport>(() => ({ w: window.innerWidth, h: window.innerHeight }));
  const x = useMotionValue(WORLD.width / 2);
  const y = useMotionValue(WORLD.height / 2);
  const s = useMotionValue(overviewScale(viewport));
  const vpRef = useRef(viewport);
  vpRef.current = viewport;
  const moved = useRef(false);
  const [dragging, setDragging] = useState(false);
  const anims = useRef<{ stop: () => void }[]>([]);

  const stopAll = () => {
    anims.current.forEach((a) => a.stop());
    anims.current = [];
  };

  useEffect(() => {
    const onResize = () => {
      const v = { w: window.innerWidth, h: window.innerHeight };
      setViewport(v);
      // Keep the same world point centred; stay inside bounds.
      const c = clampCenter(x.get(), y.get(), s.get(), v);
      x.set(c.x);
      y.set(c.y);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [x, y, s]);

  const goTo = useCallback(
    (cx: number, cy: number, opts?: { duration?: number }) => {
      stopAll();
      const v = vpRef.current;
      const ts = areaScale(v);
      const c = clampCenter(cx, cy, ts, v);
      const d = reducedMotion ? 0 : opts?.duration ?? 0.9;
      const t = { duration: d, ease: [0.45, 0, 0.2, 1] as [number, number, number, number] };
      anims.current = [animate(x, c.x, t), animate(y, c.y, t), animate(s, ts, t)];
    },
    [x, y, s, reducedMotion],
  );

  const settle = useCallback(
    (tx: number, ty: number) => {
      const v = vpRef.current;
      const sc = s.get();
      // Gentle settle: if the glide ends near a spot, ease onto it; otherwise stop where it is.
      let target = clampCenter(tx, ty, sc, v);
      for (const spot of SPOTS) {
        if (Math.hypot(spot.cx - target.x, spot.cy - target.y) < SETTLE_RADIUS) {
          target = clampCenter(spot.cx, spot.cy, sc, v);
          break;
        }
      }
      const t = reducedMotion
        ? { duration: 0 }
        : { type: "spring" as const, stiffness: 120, damping: 26, mass: 1 };
      anims.current = [animate(x, target.x, t), animate(y, target.y, t)];
    },
    [x, y, s, reducedMotion],
  );

  const bindDrag = useCallback(
    (el: HTMLElement | null) => {
      if (!el) return;
      let startX = 0, startY = 0, lastX = 0, lastY = 0, lastT = 0, vx = 0, vy = 0, id = -1;
      const down = (e: PointerEvent) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        // Buttons and form controls keep their own clicks.
        if ((e.target as HTMLElement).closest("button, a, input, textarea, [data-no-drag]")) {
          moved.current = false;
          return;
        }
        stopAll();
        id = e.pointerId;
        startX = lastX = e.clientX;
        startY = lastY = e.clientY;
        lastT = performance.now();
        vx = vy = 0;
        moved.current = false;
      };
      const move = (e: PointerEvent) => {
        if (e.pointerId !== id) return;
        const dx = e.clientX - lastX, dy = e.clientY - lastY;
        if (!moved.current && Math.hypot(e.clientX - startX, e.clientY - startY) > 6) {
          moved.current = true;
          setDragging(true);
          el.setPointerCapture(id);
        }
        if (!moved.current) return;
        const sc = s.get();
        const c = clampCenter(x.get() - dx / sc, y.get() - dy / sc, sc, vpRef.current);
        x.set(c.x);
        y.set(c.y);
        const now = performance.now(), dt = Math.max(1, now - lastT);
        vx = 0.8 * (dx / dt) + 0.2 * vx;
        vy = 0.8 * (dy / dt) + 0.2 * vy;
        lastX = e.clientX;
        lastY = e.clientY;
        lastT = now;
      };
      const up = (e: PointerEvent) => {
        if (e.pointerId !== id) return;
        id = -1;
        if (!moved.current) return;
        setDragging(false);
        // Momentum: keep gliding ~250ms worth of the release speed, then settle.
        const sc = s.get();
        const fresh = performance.now() - lastT < 80;
        const gx = fresh ? (vx * 250) / sc : 0, gy = fresh ? (vy * 250) / sc : 0;
        settle(x.get() - gx, y.get() - gy);
      };
      el.addEventListener("pointerdown", down);
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerup", up);
      el.addEventListener("pointercancel", up);
    },
    [x, y, s, settle],
  );

  const distanceTo = useCallback((cx: number, cy: number) => Math.hypot(x.get() - cx, y.get() - cy), [x, y]);

  return { x, y, s, viewport, goTo, bindDrag, wasDrag: () => moved.current, distanceTo, dragging };
}

export type { MotionValue };

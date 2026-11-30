import { useEffect, useRef, useState } from "react";
import styles from "./Home.module.css";

type Rect = { x: number; y: number; w: number; h: number };

/** Canvas pixels per world unit. */
const RES = 1.5;
/** Fingertip width, world units. */
const FINGER = 13;

/**
 * Draw in the sand with a finger (or the mouse, pressed).
 * Strokes build a depth mask; the sand is then lit like a real dug-in groove:
 * light from the top left, so the groove's upper-left wall falls into shadow,
 * its lower-right wall catches the light, the floor is darker, compressed sand,
 * and the pushed-aside sand forms a faint ridge along the edges.
 * "Smooth the sand" rakes it flat. Nothing is saved.
 */
export function Sandpit({ rect, button }: { rect: Rect; button: { cx: number; cy: number } }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const maskRef = useRef<HTMLCanvasElement | null>(null);
  const tmpRef = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef<{ x: number; y: number } | null>(null);
  const frame = useRef(0);
  const [dirty, setDirty] = useState(false);
  const [smoothing, setSmoothing] = useState(false);

  useEffect(() => {
    const w = Math.round(rect.w * RES), h = Math.round(rect.h * RES);
    const c = canvasRef.current!;
    c.width = w;
    c.height = h;
    const make = () => {
      const m = document.createElement("canvas");
      m.width = w;
      m.height = h;
      return m;
    };
    maskRef.current = make();
    tmpRef.current = make();
  }, [rect.w, rect.h]);

  const local = (e: React.PointerEvent) => {
    const b = canvasRef.current!.getBoundingClientRect();
    return { x: ((e.clientX - b.left) / b.width) * rect.w, y: ((e.clientY - b.top) / b.height) * rect.h };
  };

  /** Adds a stretch of finger path to the depth mask: soft edges, solid core. */
  const dig = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const ctx = maskRef.current!.getContext("2d")!;
    ctx.save();
    ctx.scale(RES, RES);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const [width, alpha] of [[FINGER + 6, 0.25], [FINGER + 2, 0.5], [FINGER - 3, 1]] as const) {
      ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x + 0.01, b.y);
      ctx.stroke();
    }
    ctx.restore();
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(render);
  };

  /** One lit layer: the mask, minus the mask shifted by (dx, dy), tinted. */
  const layer = (out: CanvasRenderingContext2D, dx: number, dy: number, color: string, invert = false) => {
    const m = maskRef.current!, t = tmpRef.current!;
    const ctx = t.getContext("2d")!;
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, t.width, t.height);
    if (invert) {
      // Just outside the groove on the (dx, dy) side: the mask shifted, minus the mask.
      ctx.drawImage(m, dx, dy);
      ctx.globalCompositeOperation = "destination-out";
      ctx.drawImage(m, 0, 0);
    } else {
      ctx.drawImage(m, 0, 0);
      ctx.globalCompositeOperation = "destination-out";
      ctx.drawImage(m, dx, dy);
    }
    ctx.globalCompositeOperation = "source-in";
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, t.width, t.height);
    out.drawImage(t, 0, 0);
  };

  const render = () => {
    const out = canvasRef.current!.getContext("2d")!;
    const m = maskRef.current!, t = tmpRef.current!;
    out.clearRect(0, 0, m.width, m.height);
    const s = 3.2 * RES;
    // Floor: compressed, slightly darker sand.
    const ctx = t.getContext("2d")!;
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, t.width, t.height);
    ctx.drawImage(m, 0, 0);
    ctx.globalCompositeOperation = "source-in";
    ctx.fillStyle = "rgba(96, 64, 30, 0.2)";
    ctx.fillRect(0, 0, t.width, t.height);
    out.drawImage(t, 0, 0);
    // Upper-left inner wall faces away from the light: shadow.
    layer(out, s, s, "rgba(58, 36, 14, 0.62)");
    layer(out, s * 0.5, s * 0.5, "rgba(58, 36, 14, 0.35)");
    // Lower-right inner wall faces the light.
    layer(out, -s, -s, "rgba(255, 238, 205, 0.5)");
    // Sand pushed aside: a ridge lit on the upper left, shaded behind on the lower right.
    layer(out, -s * 1.3, -s * 1.3, "rgba(255, 242, 214, 0.28)", true);
    layer(out, s * 1.3, s * 1.3, "rgba(70, 46, 20, 0.16)", true);
  };

  const smooth = () => {
    if (!dirty) return;
    setSmoothing(true);
    setTimeout(() => {
      for (const c of [canvasRef.current!, maskRef.current!, tmpRef.current!]) c.getContext("2d")!.clearRect(0, 0, c.width, c.height);
      setSmoothing(false);
      setDirty(false);
    }, 650);
  };

  return (
    <>
      <canvas
        ref={canvasRef}
        className={styles.sand}
        data-smoothing={smoothing}
        style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drawing.current = local(e);
          dig(drawing.current, drawing.current);
          setDirty(true);
        }}
        onPointerMove={(e) => {
          if (!drawing.current) return;
          const p = local(e);
          if (Math.hypot(p.x - drawing.current.x, p.y - drawing.current.y) < 1.5) return;
          dig(drawing.current, p);
          drawing.current = p;
        }}
        onPointerUp={() => (drawing.current = null)}
        onPointerCancel={() => (drawing.current = null)}
        aria-label="Sandpit: draw anything in the sand"
        role="img"
      />
      {/* Engraved into the sandbox's bottom beam. */}
      <button className={styles.smooth} style={{ left: button.cx, top: button.cy }} onClick={smooth} data-idle={!dirty}>
        Smooth the Sand
      </button>
    </>
  );
}

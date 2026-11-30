import { useEffect, useRef, useState } from "react";
import styles from "./Home.module.css";

type Rect = { x: number; y: number; w: number; h: number };

/** Canvas pixels per world unit. */
const RES = 2;

/**
 * Draw in the sand with a finger (or the mouse, pressed). Each stroke is a
 * groove: a dark trough with a lighter ridge pushed up along one side.
 * "Smooth the sand" rakes it flat again. Nothing is saved.
 */
export function Sandpit({ rect, button }: { rect: Rect; button: { cx: number; cy: number } }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef<{ x: number; y: number } | null>(null);
  const [dirty, setDirty] = useState(false);
  const [smoothing, setSmoothing] = useState(false);

  useEffect(() => {
    const c = canvasRef.current!;
    c.width = rect.w * RES;
    c.height = rect.h * RES;
  }, [rect.w, rect.h]);

  const local = (e: React.PointerEvent) => {
    const b = canvasRef.current!.getBoundingClientRect();
    return { x: ((e.clientX - b.left) / b.width) * rect.w, y: ((e.clientY - b.top) / b.height) * rect.h };
  };

  const groove = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const ctx = canvasRef.current!.getContext("2d")!;
    ctx.save();
    ctx.scale(RES, RES);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const seg = (dx: number, dy: number, width: number, color: string) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(a.x + dx, a.y + dy);
      ctx.lineTo(b.x + dx, b.y + dy);
      ctx.stroke();
    };
    // Light from the top left: the ridge catches light up-left, the trough is shaded down-right.
    seg(-3.5, -4, 13, "rgba(255, 240, 212, 0.10)");
    seg(2.5, 3, 12, "rgba(70, 45, 20, 0.10)");
    seg(0, 0, 10, "rgba(120, 84, 46, 0.16)");
    seg(1, 1.5, 5, "rgba(80, 52, 24, 0.14)");
    // Loose grains kicked up along the edge.
    ctx.fillStyle = "rgba(250, 232, 200, 0.5)";
    for (let i = 0; i < 3; i++) {
      const t = Math.random();
      const side = Math.random() < 0.5 ? -1 : 1;
      ctx.fillRect(a.x + (b.x - a.x) * t + side * (7 + Math.random() * 4), a.y + (b.y - a.y) * t + side * (7 + Math.random() * 4), 1.2, 1.2);
    }
    ctx.restore();
  };

  const smooth = () => {
    setSmoothing(true);
    setTimeout(() => {
      const c = canvasRef.current!;
      c.getContext("2d")!.clearRect(0, 0, c.width, c.height);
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
          groove(drawing.current, drawing.current);
          setDirty(true);
        }}
        onPointerMove={(e) => {
          if (!drawing.current) return;
          const p = local(e);
          if (Math.hypot(p.x - drawing.current.x, p.y - drawing.current.y) < 1.5) return;
          groove(drawing.current, p);
          drawing.current = p;
        }}
        onPointerUp={() => (drawing.current = null)}
        onPointerCancel={() => (drawing.current = null)}
        aria-label="Sandpit: draw anything in the sand"
        role="img"
      />
      <button className={styles.smooth} style={{ left: button.cx, top: button.cy }} onClick={smooth} disabled={!dirty || smoothing}>
        Smooth the sand
      </button>
    </>
  );
}

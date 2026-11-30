import { useCallback, useEffect, useRef, type RefObject } from "react";

/**
 * One gesture, one step. A wheel flick, a swipe or an arrow key glides the page to
 * the next stop (each stop is a point in the homepage's scroll timeline), and the
 * scroll-driven animations play out on the way. Gestures that arrive while it's
 * gliding, and the tail of a trackpad's momentum, are swallowed so one flick never
 * skips two stops.
 *
 * Stops are fractions (0–1) of the section's scrollable height.
 */
export function useStepScroll({
  sectionRef,
  stops,
  enabled,
  reducedMotion,
}: {
  sectionRef: RefObject<HTMLElement | null>;
  stops: number[];
  /** Off while an overlay (resume, case study) is open. */
  enabled: boolean;
  reducedMotion: boolean;
}) {
  const state = useRef({ raf: 0, busyUntil: 0, lastWheel: 0, target: -1 });
  const stopsRef = useRef(stops);
  stopsRef.current = stops;

  const span = () => {
    const el = sectionRef.current;
    if (!el) return { start: 0, total: 1 };
    return { start: el.offsetTop, total: Math.max(1, el.offsetHeight - window.innerHeight) };
  };
  const progressNow = () => {
    const { start, total } = span();
    return Math.max(0, Math.min(1, (window.scrollY - start) / total));
  };

  const goTo = useCallback(
    (i: number) => {
      const list = stopsRef.current;
      const idx = Math.max(0, Math.min(list.length - 1, i));
      const { start, total } = span();
      const to = Math.round(start + list[idx] * total);
      const from = window.scrollY;
      const s = state.current;
      cancelAnimationFrame(s.raf);
      s.target = idx;
      const dist = Math.abs(to - from);
      if (reducedMotion || dist < 2) {
        window.scrollTo(0, to);
        s.busyUntil = performance.now() + 250;
        return;
      }
      // Long enough to watch the card turn; longer hops take a little longer.
      const dur = Math.min(1600, 900 + dist * 0.12);
      const t0 = performance.now();
      s.busyUntil = t0 + dur + 120;
      const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      const html = document.documentElement;
      const prevBehavior = html.style.scrollBehavior;
      html.style.scrollBehavior = "auto";
      const tick = (now: number) => {
        const t = Math.min(1, (now - t0) / dur);
        window.scrollTo(0, from + (to - from) * ease(t));
        if (t < 1) s.raf = requestAnimationFrame(tick);
        else html.style.scrollBehavior = prevBehavior;
      };
      s.raf = requestAnimationFrame(tick);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [reducedMotion],
  );

  /** Next stop in a direction from where the page is now (it may sit between stops). */
  const stepFrom = useCallback(
    (dir: 1 | -1) => {
      const list = stopsRef.current;
      const s = state.current;
      const busy = performance.now() < s.busyUntil;
      let i: number;
      if (busy && s.target >= 0) i = s.target + dir;
      else {
        const p = progressNow();
        i = dir > 0 ? list.findIndex((v) => v > p + 0.004) : list.length - 1 - [...list].reverse().findIndex((v) => v < p - 0.004);
        if (dir > 0 && i < 0) i = list.length; // already at the end
        if (dir < 0 && i > list.length - 1) i = -1;
      }
      if (i < 0 || i >= list.length) return;
      goTo(i);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [goTo],
  );

  useEffect(() => {
    if (!enabled) return;
    const s = state.current;
    const ownGesture = (t: EventTarget | null) => {
      let el = t instanceof Element ? t : null;
      for (let n = 0; el && n < 6; n++, el = el.parentElement) {
        if (getComputedStyle(el).touchAction === "none") return true;
      }
      return false;
    };
    const typing = (t: EventTarget | null) =>
      t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      if (e.target instanceof Element && e.target.closest('[aria-modal="true"]')) return;
      e.preventDefault();
      // When the event was made, not when it got here (a busy frame can delay delivery).
      const now = e.timeStamp || performance.now();
      const gap = now - s.lastWheel;
      s.lastWheel = now;
      if (Math.abs(e.deltaY) < 3) return;
      // Busy gliding, or still inside the same gesture (momentum tail): ignore.
      if (now < s.busyUntil || gap < 140) return;
      stepFrom(e.deltaY > 0 ? 1 : -1);
    };

    let startY = 0;
    let startX = 0;
    let tracking = false;
    const onTouchStart = (e: TouchEvent) => {
      const inPage = e.target instanceof Node && !!sectionRef.current?.contains(e.target);
      tracking = e.touches.length === 1 && inPage && !ownGesture(e.target);
      startY = e.touches[0].clientY;
      startX = e.touches[0].clientX;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (tracking && e.cancelable) e.preventDefault();
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (!tracking) return;
      tracking = false;
      const t = e.changedTouches[0];
      const dy = startY - t.clientY;
      if (Math.abs(dy) < 36 || Math.abs(dy) < Math.abs(startX - t.clientX)) return;
      if (performance.now() < s.busyUntil) return;
      stepFrom(dy > 0 ? 1 : -1);
    };

    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('[aria-modal="true"]')) return;
      if (e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey || typing(e.target)) return;
      const k = e.key;
      let dir: 1 | -1 | 0 = 0;
      if (k === "ArrowDown" || k === "PageDown" || (k === " " && !e.shiftKey)) dir = 1;
      else if (k === "ArrowUp" || k === "PageUp" || (k === " " && e.shiftKey)) dir = -1;
      else if (k === "Home") {
        e.preventDefault();
        goTo(0);
        return;
      } else if (k === "End") {
        e.preventDefault();
        goTo(stopsRef.current.length - 1);
        return;
      }
      if (!dir) return;
      // Space on a button presses it.
      if (k === " " && e.target instanceof HTMLButtonElement) return;
      e.preventDefault();
      if (performance.now() < s.busyUntil) return;
      stepFrom(dir);
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKey);
    };
  }, [enabled, goTo, stepFrom]);

  // A drag on the scrollbar (or a resize) can leave the page between stops; that's fine,
  // the next gesture carries on from wherever it is.
  useEffect(() => () => cancelAnimationFrame(state.current.raf), []);

  return { goTo };
}

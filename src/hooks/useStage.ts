import { useEffect, useState } from "react";
import { ANCHOR_LEFT, DESKTOP, MOBILE, MOBILE_MAX_ASPECT, type StageLayout } from "../screens/screen-01/layout";

type Stage = {
  layout: StageLayout;
  scale: number;
  isMobile: boolean;
  left: number;
  top: number;
  /** The window's edges in artboard units (they can lie outside the artboard). */
  view: { left: number; right: number; top: number; bottom: number };
};

/**
 * At most this many artboard units of height need to show. Wide windows (16:9 and
 * wider) fill their width and crop a little off the top and bottom instead of
 * leaving wide grass margins, which shrank everything and pulled the ukulele fully
 * into view on full-screen desktops.
 */
const MIN_VISIBLE_HEIGHT = 800;
/** Artboard y kept at the middle of the window (the postcard sits slightly below 512). */
const FOCUS_Y = 540;

function measure(): Stage {
  const vw = window.innerWidth;
  // Visual viewport height avoids mobile browser-bar jumps.
  const vh = window.visualViewport?.height ?? window.innerHeight;
  const isMobile = vw / vh < MOBILE_MAX_ASPECT;
  const layout = isMobile ? MOBILE : DESKTOP;
  // Fill the width, unless that would show fewer than MIN_VISIBLE_HEIGHT units of height.
  const scale = Math.min(vw / layout.width, vh / Math.min(layout.height, MIN_VISIBLE_HEIGHT));
  const spareX = vw - layout.width * scale;
  const left = ANCHOR_LEFT[isMobile ? "mobile" : "desktop"] ? 0 : spareX / 2;
  const fitsHeight = layout.height * scale <= vh;
  const top = fitsHeight ? (vh - layout.height * scale) / 2 : vh / 2 - FOCUS_Y * scale;
  const view = { left: -left / scale, right: (vw - left) / scale, top: -top / scale, bottom: (vh - top) / scale };
  return { layout, scale, isMobile, left, top, view };
}

/** Picks the desktop or mobile artboard and the scale to fit the viewport. */
export function useStage(): Stage {
  const [stage, setStage] = useState(measure);
  useEffect(() => {
    let frame = 0;
    const onResize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setStage(measure()));
    };
    window.addEventListener("resize", onResize);
    window.visualViewport?.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      window.visualViewport?.removeEventListener("resize", onResize);
    };
  }, []);
  return stage;
}

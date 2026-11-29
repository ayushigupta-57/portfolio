import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent } from "react";
import { animate, motion, useMotionTemplate, useMotionValue, useMotionValueEvent, useReducedMotion, useSpring, useTransform } from "motion/react";
import { DESKTOP, CARD } from "../screens/screen-01/layout";
import { PostcardScene, restAmount } from "../screens/screen-01/Screen01";
import { Overlay } from "../screens/screen-01/Overlay";
import { ProjectSpread } from "../screens/screen-01/ProjectSpread";
import { ResumeLetter } from "../screens/screen-01/ResumeLetter";
import { EndHint, ScrollHint } from "../screens/screen-01/ScrollHint";
import { SHADOWS, shadowFilter } from "../screens/screen-01/shadows";
import sceneStyles from "../screens/screen-01/Screen01.module.css";
import { useCamera, areaScale } from "./useCamera";
import { GRASS_TILE, PLACEHOLDERS, POSTCARD_AREA, SPOTS, STUDIO, WORLD } from "./worldLayout";
import styles from "./World.module.css";

const A1 = import.meta.env.BASE_URL + "assets/screen-01/";
const AW = import.meta.env.BASE_URL + "assets/world/";
const SLACK = 0.97;
const postcardSpot = SPOTS[0];
/** On phones, centre on the card itself rather than the whole 1440-wide area. */
const focusPostcard = (portrait: boolean) =>
  portrait ? { cx: POSTCARD_AREA.x + 881, cy: POSTCARD_AREA.y + 560 } : { cx: postcardSpot.cx, cy: postcardSpot.cy };

/**
 * The whole portfolio as one draggable picnic world.
 * Opens zoomed out on the whole world, then glides into the postcard.
 * Drag to travel; scroll (near the postcard) runs the flip and drag-out as before.
 */
export function World() {
  const reducedMotion = useReducedMotion() ?? false;
  const cam = useCamera(reducedMotion);
  const viewportRef = useRef<HTMLDivElement>(null);
  const cardShadowRef = useRef<HTMLDivElement>(null);
  const [introDone, setIntroDone] = useState(false);
  const [panel, setPanel] = useState<null | "resume" | "projects">(null);
  const [hinted, setHinted] = useState(false);
  const [landed, setLanded] = useState(false);
  const [hasDragged, setHasDragged] = useState(false);

  // ---- Story progress (0..1): first half flip, second half drag-out. Driven by wheel, keys or taps.
  const story = useMotionValue(0);
  const flipP = useTransform(story, (p) => Math.min(1, (p * 2) / SLACK));
  const flipSmooth = useSpring(flipP, { stiffness: 170, damping: 30, mass: 0.6, restDelta: 0.0002 });
  const dragP = useTransform(story, (p) => Math.max(0, Math.min(1, (p * 2 - 1) / SLACK)));

  const updateCardShadow = (p: number) => {
    const el = cardShadowRef.current;
    if (el) el.style.filter = shadowFilter(SHADOWS.postcard, 1, reducedMotion ? 1 : restAmount(p));
  };
  useMotionValueEvent(flipSmooth, "change", updateCardShadow);
  useLayoutEffect(() => updateCardShadow(flipSmooth.get()));

  // Story only responds while the postcard area is in view.
  const nearPostcard = useCallback(() => cam.distanceTo(postcardSpot.cx, postcardSpot.cy) < 500, [cam]);
  const storyDistance = () => cam.viewport.h * 2; // same feel as the scroll version: one screen per stage

  // ---- Camera transform
  const tx = useTransform(() => cam.viewport.w / 2 - cam.x.get() * cam.s.get());
  const ty = useTransform(() => cam.viewport.h / 2 - cam.y.get() * cam.s.get());
  const transform = useMotionTemplate`translate3d(${tx}px, ${ty}px, 0) scale(${cam.s})`;

  // ---- Intro: whole world, then glide into the postcard.
  useEffect(() => {
    const f = focusPostcard(cam.viewport.w / cam.viewport.h < 0.8);
    if (reducedMotion) {
      cam.goTo(f.cx, f.cy);
      setIntroDone(true);
      return;
    }
    const t = window.setTimeout(() => {
      cam.goTo(f.cx, f.cy, { duration: 1.9 });
      window.setTimeout(() => setIntroDone(true), 1900);
    }, 1100);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- Drag to travel
  useEffect(() => {
    cam.bindDrag(viewportRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (cam.dragging) setHasDragged(true);
  }, [cam.dragging]);

  // ---- Wheel / trackpad scroll drives the story near the postcard.
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (panel) return;
      e.preventDefault();
      if (!introDone || !nearPostcard()) return;
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? cam.viewport.h : 1;
      story.set(Math.min(1, Math.max(0, story.get() + (e.deltaY * unit) / storyDistance())));
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [panel, introDone, cam.viewport.h]);

  // ---- Keyboard: arrows travel; Space / Page Down / Page Up run the story.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (panel || (e.target as HTMLElement).closest("input, textarea")) return;
      const step = 220;
      const k = e.key;
      if (k === "ArrowLeft" || k === "ArrowRight" || k === "ArrowUp" || k === "ArrowDown") {
        e.preventDefault();
        const dx = k === "ArrowLeft" ? -step : k === "ArrowRight" ? step : 0;
        const dy = k === "ArrowUp" ? -step : k === "ArrowDown" ? step : 0;
        cam.goTo(cam.x.get() + dx / (cam.s.get() / areaScale(cam.viewport)), cam.y.get() + dy, { duration: 0.35 });
        setHasDragged(true);
      } else if ((k === " " || k === "PageDown" || k === "PageUp") && nearPostcard()) {
        e.preventDefault();
        const dir = k === "PageUp" || e.shiftKey ? -1 : 1;
        animate(story, Math.min(1, Math.max(0, story.get() + dir * 0.5)), { duration: reducedMotion ? 0 : 0.9, ease: "easeInOut" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panel, cam, story, nearPostcard, reducedMotion]);

  // ---- Tap (not drag) on the table near the postcard plays the next part of the story (touch-friendly).
  const onTap = (e: ReactMouseEvent) => {
    if (cam.wasDrag() || panel || !introDone) return;
    if ((e.target as HTMLElement).closest("button, a")) return;
    if (!nearPostcard() || story.get() >= 1) return;
    const next = story.get() < 0.5 ? 0.5 : 1;
    animate(story, next, { duration: reducedMotion ? 0 : 1.1, ease: "easeInOut" });
  };

  const openPanel = (which: "resume" | "projects") => {
    if (cam.wasDrag()) return;
    setPanel(which);
    setHinted(true);
  };
  const closePanel = useCallback(() => setPanel(null), []);

  const grassStyle: CSSProperties = {
    width: WORLD.width,
    height: WORLD.height,
    backgroundImage: `image-set(url("${AW}grass-tile@1x.webp") 1x, url("${AW}grass-tile@2x.webp") 2x)`,
    backgroundSize: `${GRASS_TILE.w}px ${GRASS_TILE.h}px`,
  };

  const storyHintsVisible = introDone && panel === null;

  return (
    <div
      className={styles.root}
      data-dimmed={panel !== null}
      data-dragging={cam.dragging}
      style={{ backgroundImage: `url("${AW}grass-tile@1x.webp")`, backgroundSize: "720px 512px" }}
    >
      <div ref={viewportRef} className={styles.viewport} onClick={onTap} aria-label="Picnic table — drag to look around" role="application">
        <motion.div className={styles.world} style={{ width: WORLD.width, height: WORLD.height, transform }}>
          <div className={styles.grass} style={grassStyle} aria-hidden="true" />

          {/* Screens 1–2: the postcard scene, placed at its spot in the world. */}
          <div className={styles.area} style={{ left: POSTCARD_AREA.x, top: POSTCARD_AREA.y, width: POSTCARD_AREA.w, height: POSTCARD_AREA.h }}>
            <PostcardScene
              layout={DESKTOP}
              flipP={flipP}
              flipSmooth={flipSmooth}
              dragP={dragP}
              reducedMotion={reducedMotion}
              cardShadowRef={cardShadowRef}
              onOpen={openPanel}
              hinted={hinted}
              onLanded={setLanded}
              panel={panel}
            />
          </div>

          {/* Studio (Figma "Screen 6"): cutting board + blank postcard. Drawing comes next. */}
          <div className={sceneStyles.shadowLayer} style={{ filter: shadowFilter(SHADOWS.ipod) }}>
            <img
              className={styles.piece}
              src={`${AW}cutting-board@2x.webp`}
              alt=""
              draggable={false}
              style={{ left: STUDIO.cuttingBoard.x, top: STUDIO.cuttingBoard.y, width: STUDIO.cuttingBoard.w, height: STUDIO.cuttingBoard.h }}
            />
          </div>
          <div className={sceneStyles.shadowLayer} style={{ filter: shadowFilter(SHADOWS.postcard) }}>
            <div className={styles.piece} style={{ left: STUDIO.card.x, top: STUDIO.card.y, width: STUDIO.card.w, height: STUDIO.card.h }}>
              <img src={`${A1}postcard-pattern@2x.webp`} alt="" draggable={false} className={styles.fill} />
              <img
                src={`${A1}postcard-paper@2x.webp`}
                alt=""
                draggable={false}
                className={styles.piece}
                style={{ left: CARD.paper.cx - CARD.paper.w / 2, top: CARD.paper.cy - CARD.paper.h / 2, width: CARD.paper.w, height: CARD.paper.h }}
              />
              <span className={styles.placeholderTag} style={{ left: "50%", top: "45%" }}>
                PLACEHOLDER — drawing studio (next)
              </span>
            </div>
          </div>

          {PLACEHOLDERS.map((p) => (
            <span key={p.id} className={styles.placeholderTag} style={{ left: p.x, top: p.y, ["--r" as string]: `${p.rotate}deg` }}>
              {p.text}
            </span>
          ))}
        </motion.div>
      </div>

      {/* Hints: scroll at the postcard → click when landed → drag to explore. */}
      {storyHintsVisible && <ScrollHint progress={flipP} centerX={cam.viewport.w / 2} />}
      <EndHint visible={storyHintsVisible && landed && !hinted} centerX={cam.viewport.w / 2} />
      <div className={styles.dragHint} data-visible={storyHintsVisible && hinted && !hasDragged} aria-hidden="true">
        ✥ Drag to look around the table
      </div>

      <Overlay open={panel === "resume"} onClose={closePanel} label="Resume" reducedMotion={reducedMotion}>
        <ResumeLetter reducedMotion={reducedMotion} />
      </Overlay>
      <Overlay open={panel === "projects"} onClose={closePanel} label="Projects" reducedMotion={reducedMotion}>
        <ProjectSpread reducedMotion={reducedMotion} />
      </Overlay>
    </div>
  );
}

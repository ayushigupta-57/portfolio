import { useLayoutEffect, useRef, type CSSProperties, type ReactNode, type Ref } from "react";
import { useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { Img } from "../../components/Img";
import { useStage } from "../../hooks/useStage";
import { CARD, type Box } from "./layout";
import { Postcard } from "./Postcard";
import { ScrollHint } from "./ScrollHint";
import { SHADOWS, shadowFilter, type ShadowSpec } from "./shadows";
import { YearStamp } from "./YearStamp";
import styles from "./Screen01.module.css";

const A = import.meta.env.BASE_URL + "assets/screen-01/";

const boxStyle = (b: Box): CSSProperties => ({
  left: b.cx - b.w / 2,
  top: b.cy - b.h / 2,
  width: b.w,
  height: b.h,
  transform: b.rotate ? `rotate(${b.rotate}deg)` : undefined,
});

/**
 * Casts a drop shadow for whatever is inside it. The layer itself is never
 * rotated, so the shadow always falls the same way (down-right, away from the
 * top-left light) even when the object inside is turned.
 */
function ShadowLayer({ spec, scale = 1, children, layerRef }: { spec?: ShadowSpec; scale?: number; children: ReactNode; layerRef?: Ref<HTMLDivElement> }) {
  return (
    <div ref={layerRef} className={styles.shadowLayer} style={spec ? { filter: shadowFilter(spec, scale) } : undefined}>
      {children}
    </div>
  );
}

/** Artwork in a layer box, with its shadow; handles exports that cover only part of the box. */
function Artwork({ name, box, shadow, priority }: { name: string; box: Box; shadow: ShadowSpec; priority?: boolean }) {
  const img = box.image ? (
    <div className={styles.object} style={boxStyle(box)}>
      <Img src={A + name} alt="" className={styles.object} style={{ left: box.image.x, top: box.image.y, width: box.image.w, height: box.image.h }} priority={priority} />
    </div>
  ) : (
    <Img src={A + name} alt="" className={styles.object} style={boxStyle(box)} priority={priority} />
  );
  return (
    <ShadowLayer spec={shadow} scale={box.shadowScale}>
      {img}
    </ShadowLayer>
  );
}

/** How much of the resting shadow the postcard shows: full at rest, none while it's in the air. */
const restAmount = (p: number) => (p < 0.1 ? 1 - p / 0.1 : p > 0.9 ? (p - 0.9) / 0.1 : 0);

/**
 * S01 — Postcard on the grass.
 * The whole page is this one screen: scrolling only turns the postcard over
 * (and scrolling up turns it back). Nothing scrolls away.
 */
export function Screen01() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardShadowRef = useRef<HTMLDivElement>(null);
  const { layout, scale, isMobile, left, top } = useStage();
  const reducedMotion = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const { postcard: pc } = layout;

  // The postcard's resting shadow fades out as it lifts (the flip draws its own
  // moving shadow in the air) and fades back in as it lands.
  const updateCardShadow = (p: number) => {
    const el = cardShadowRef.current;
    if (el) el.style.filter = shadowFilter(SHADOWS.postcard, pc.scale, reducedMotion ? 1 : restAmount(p));
  };
  useMotionValueEvent(scrollYProgress, "change", updateCardShadow);
  useLayoutEffect(() => updateCardShadow(scrollYProgress.get()));

  return (
    <section ref={sectionRef} className={styles.section} aria-label="Postcard">
      <div className={styles.sticky}>
        <Img src={A + "grass-blur"} alt="" className={styles.grass} priority />

        <div
          className={styles.stage}
          data-layout={isMobile ? "mobile" : "desktop"}
          style={{
            width: layout.width,
            height: layout.height,
            transform: `translate(${left}px, ${top}px) scale(${scale})`,
          }}
        >
          {layout.placemat && <Artwork name="placemat" box={layout.placemat} shadow={SHADOWS.placemat} priority />}
          <Artwork name="envelope" box={layout.envelope} shadow={SHADOWS.envelope} priority />

          <ShadowLayer layerRef={cardShadowRef}>
            <div
              className={styles.card}
              style={{
                left: pc.cx - CARD.width / 2,
                top: pc.cy - CARD.height / 2,
                width: CARD.width,
                height: CARD.height,
                transform: `rotate(${pc.rotate}deg) scale(${pc.scale})`,
              }}
            >
              <Postcard progress={scrollYProgress} reducedMotion={reducedMotion} cardRotate={pc.rotate} />
            </div>
          </ShadowLayer>

          <Artwork name="ipod" box={layout.ipod} shadow={SHADOWS.ipod} priority />

          {layout.yearStamp && (
            <ShadowLayer spec={SHADOWS.yearStamp} scale={layout.yearStamp.shadowScale}>
              <YearStamp progress={scrollYProgress} reducedMotion={reducedMotion} style={boxStyle(layout.yearStamp)} />
            </ShadowLayer>
          )}
        </div>

        <ScrollHint progress={scrollYProgress} centerX={left + (layout.width * scale) / 2} />
      </div>
    </section>
  );
}

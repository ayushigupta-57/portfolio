import { useRef, type CSSProperties } from "react";
import { useReducedMotion, useScroll } from "motion/react";
import { Img } from "../../components/Img";
import { useStage } from "../../hooks/useStage";
import { CARD, type Box } from "./layout";
import { Postcard } from "./Postcard";
import { ScrollHint } from "./ScrollHint";
import { YearStamp } from "./YearStamp";
import styles from "./Screen01.module.css";

const A = import.meta.env.BASE_URL + "assets/screen-01/";

/** Artwork in a layer box; handles exports that cover only part of the box. */
function Artwork({ name, box, priority }: { name: string; box: Box; priority?: boolean }) {
  if (!box.image) {
    return <Img src={A + name} alt="" className={styles.object} style={boxStyle(box)} priority={priority} />;
  }
  const { x, y, w, h } = box.image;
  return (
    <div className={styles.object} style={boxStyle(box)}>
      <Img src={A + name} alt="" className={styles.object} style={{ left: x, top: y, width: w, height: h }} priority={priority} />
    </div>
  );
}

const boxStyle = (b: Box): CSSProperties => ({
  left: b.cx - b.w / 2,
  top: b.cy - b.h / 2,
  width: b.w,
  height: b.h,
  transform: b.rotate ? `rotate(${b.rotate}deg)` : undefined,
});

/**
 * S01 — Postcard on the grass.
 * The whole page is this one screen: scrolling only turns the postcard over
 * (and scrolling up turns it back). Nothing scrolls away.
 */
export function Screen01() {
  const sectionRef = useRef<HTMLElement>(null);
  const { layout, scale, isMobile, left, top } = useStage();
  const reducedMotion = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const { postcard: pc } = layout;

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
          {layout.placemat && <Artwork name="placemat" box={layout.placemat} priority />}
          <Artwork name="envelope" box={layout.envelope} priority />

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
            <Postcard progress={scrollYProgress} reducedMotion={reducedMotion} />
          </div>

          <Artwork name="ipod" box={layout.ipod} priority />

          {layout.yearStamp && (
            <YearStamp progress={scrollYProgress} reducedMotion={reducedMotion} style={boxStyle(layout.yearStamp)} />
          )}
        </div>

        <ScrollHint progress={scrollYProgress} centerX={left + (layout.width * scale) / 2} />
      </div>
    </section>
  );
}

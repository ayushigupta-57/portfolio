import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type Ref } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { Img } from "../../components/Img";
import { useStage } from "../../hooks/useStage";
import { ContactArea } from "../contact/ContactScreen";
import { DragOut } from "./DragOut";
import { Overlay } from "./Overlay";
import { CaseStudySheet } from "../../work/CaseStudySheet";
import { CASE_STUDIES, caseStudyAt } from "../../work";
import { ResumeLetter } from "./ResumeLetter";
import { CARD, type Box } from "./layout";
import { Postcard } from "./Postcard";
import { EndHint, ScrollHint } from "./ScrollHint";
import { SHADOWS, shadowFilter, type ShadowSpec } from "./shadows";
import { YearStamp } from "./YearStamp";
import styles from "./Screen01.module.css";

const A = import.meta.env.BASE_URL + "assets/screen-01/";
const GRASS = import.meta.env.BASE_URL + "assets/world/grass-tile";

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
 * S01 + S02 — Postcard on the grass.
 * The whole page is this one screen. Scroll stage 1 turns the postcard over;
 * stage 2 drags the resume and project cards out from under it (Figma
 * "Screen 2"). Scrolling up reverses everything. Nothing scrolls away.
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

  // Case studies have their own address (/work/<name>) so a link can open one directly.
  const studyHere = () => caseStudyAt(window.location.pathname)?.id ?? null;
  const [panel, setPanel] = useState<null | "resume" | { study: string }>(() => {
    const id = studyHere();
    return id ? { study: id } : null;
  });
  const [hinted, setHinted] = useState(false);
  const [landed, setLanded] = useState(false);
  const openPanel = (which: "resume" | { study: string }) => {
    setPanel(which);
    setHinted(true);
  };
  const openCaseStudy = (url: string) => {
    const study = caseStudyAt(url);
    if (!study) return;
    // From one case study to another: swap the address instead of stacking history.
    if (studyHere()) history.replaceState({ caseStudy: true }, "", study.path);
    else history.pushState({ caseStudy: true }, "", study.path);
    openPanel({ study: study.id });
  };
  const closePanel = useCallback(() => {
    if (studyHere()) {
      // Opened from the table: step back in history. Opened from a link: just drop the address.
      if ((history.state as { caseStudy?: boolean } | null)?.caseStudy) {
        history.back();
        return; // popstate closes it
      }
      history.replaceState(null, "", "/");
    }
    setPanel(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Browser back/forward opens and closes case studies.
  useEffect(() => {
    const onPop = () =>
      setPanel((p) => {
        const id = studyHere();
        if (id) return { study: id };
        return p && p !== "resume" ? null : p;
      });
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const openStudy = panel && panel !== "resume" ? CASE_STUDIES.find((c) => c.id === panel.study) ?? null : null;

  // Scroll is split into stages: the flip, the drag-out (if this layout has it),
  // then the view slides down the world to the contact area.
  // Desktop: flip → drag-out → a screen of rest with the resume out (click it here)
  // → cards spread across the table → spread holds still (two screens of scroll to
  // look at them) → cards gather back and the view slides down to contact.
  // Mobile (no drag-out yet): flip → slide down to contact.
  const stages = layout.dragOut ? 7 : 2;
  /** Stage in which the project cards spread out. */
  const SPREAD_STAGE = 3;
  // Each stage completes slightly before its end (3% slack): browsers with display
  // scaling (e.g. Windows at 125%) can stop a fraction of a pixel short of the
  // bottom, which would otherwise leave the last stage unfinished.
  const SLACK = 0.97;
  const stageP = (p: number, i: number) => Math.max(0, Math.min(1, (p * stages - i) / SLACK));
  const flipP = useTransform(scrollYProgress, (p) => stageP(p, 0));
  // A light spring between scroll and flip: the card glides between mouse-wheel
  // notches instead of jumping, and eases to rest when scrolling stops.
  // The drag-out stays tied directly to scroll (its stop-motion is intentional).
  const flipSmooth = useSpring(flipP, { stiffness: 170, damping: 30, mass: 0.6, restDelta: 0.0002 });
  const dragP = useTransform(scrollYProgress, (p) => (layout.dragOut ? stageP(p, 1) : 0));
  const contactRaw = useTransform(scrollYProgress, (p) => stageP(p, stages - 1));
  // Last stage: first the spread cards gather back into their bundle, then the view slides down.
  const GATHER = layout.dragOut ? 0.35 : 0;
  const spreadRaw = useTransform(scrollYProgress, (p) => {
    if (!layout.dragOut) return 0;
    const gather = Math.min(1, stageP(p, stages - 1) / GATHER);
    return stageP(p, SPREAD_STAGE) * (1 - gather);
  });
  const spreadP = useSpring(spreadRaw, { stiffness: 160, damping: 30, mass: 0.6, restDelta: 0.0005 });
  const contactP = useTransform(contactRaw, (v) => Math.max(0, (v - GATHER) / (1 - GATHER)));
  const contactSmooth = useSpring(contactP, { stiffness: 140, damping: 30, mass: 0.7, restDelta: 0.0005 });
  // Slide the whole world up by one artboard height, ending on the contact area.
  const cameraY = useTransform(contactSmooth, (v) => -v * layout.height);
  // Back from a case study (?return=work): jump straight to the open project spread.
  useLayoutEffect(() => {
    const q = new URLSearchParams(window.location.search);
    // Also when the page is opened at a case study's address: the spread waits behind it.
    if ((q.get("return") !== "work" && !studyHere()) || !layout.dragOut) return;
    if (!studyHere()) history.replaceState(null, "", window.location.pathname);
    const el = sectionRef.current;
    if (!el) return;
    const total = el.offsetHeight - window.innerHeight;
    window.scrollTo(0, total * ((SPREAD_STAGE + 1.5) / stages));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [atContact, setAtContact] = useState(false);
  useMotionValueEvent(contactRaw, "change", (v) => setAtContact(v > 0.02));
  const [spreading, setSpreading] = useState(false);
  useMotionValueEvent(spreadRaw, "change", (v) => setSpreading(v > 0.02));

  // The postcard's resting shadow fades out as it lifts (the flip draws its own
  // moving shadow in the air) and fades back in as it lands.
  const updateCardShadow = (p: number) => {
    const el = cardShadowRef.current;
    if (el) el.style.filter = shadowFilter(SHADOWS.postcard, pc.scale, reducedMotion ? 1 : restAmount(p));
  };
  useMotionValueEvent(flipSmooth, "change", updateCardShadow);
  useLayoutEffect(() => updateCardShadow(flipSmooth.get()));

  return (
    <section
      ref={sectionRef}
      className={styles.section}
      aria-label="Postcard"
      style={{ ["--stages" as string]: stages } as CSSProperties}
    >
      <div className={styles.sticky} data-dimmed={panel !== null}>
        <div
          className={styles.stage}
          data-layout={isMobile ? "mobile" : "desktop"}
          style={{
            width: layout.width,
            height: layout.height,
            transform: `translate(${left}px, ${top}px) scale(${scale})`,
          }}
        >
          <motion.div className={styles.camera} style={{ y: cameraY }}>
          {/* Seamless grass that moves with the world, so the screens join without a seam. */}
          <div
            className={styles.worldGrass}
            aria-hidden="true"
            style={{ backgroundImage: `image-set(url("${GRASS}@1x.webp") 1x, url("${GRASS}@2x.webp") 2x)` }}
          />
          {layout.placemat && <Artwork name="placemat" box={layout.placemat} shadow={SHADOWS.placemat} priority />}
          <Artwork name="envelope" box={layout.envelope} shadow={SHADOWS.envelope} priority />

          {layout.dragOut && (
            <DragOut
              spec={layout.dragOut}
              card={{ cx: pc.cx, cy: pc.cy, rotate: pc.rotate }}
              progress={dragP}
              reducedMotion={reducedMotion}
              onOpenResume={() => openPanel("resume")}
              onOpenProject={openCaseStudy}
              spread={spreadP}
              hinted={hinted}
              onReadyChange={setLanded}
            />
          )}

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
              <Postcard progress={flipSmooth} reducedMotion={reducedMotion} cardRotate={pc.rotate} />
            </div>
          </ShadowLayer>

          <Artwork name="ipod" box={layout.ipod} shadow={SHADOWS.ipod} priority />

          {layout.yearStamp && (
            <ShadowLayer spec={SHADOWS.yearStamp} scale={layout.yearStamp.shadowScale}>
              <YearStamp progress={flipP} reducedMotion={reducedMotion} style={boxStyle(layout.yearStamp)} />
            </ShadowLayer>
          )}

          <ContactArea spec={layout.contact} />
          </motion.div>
        </div>

        {!atContact && <ScrollHint progress={flipP} centerX={left + (layout.width * scale) / 2} />}
        {layout.dragOut && (
          <EndHint visible={landed && panel === null && !atContact && !spreading} centerX={left + (layout.width * scale) / 2} />
        )}
      </div>

      <Overlay open={panel === "resume"} onClose={closePanel} label="Resume" reducedMotion={reducedMotion}>
        <ResumeLetter reducedMotion={reducedMotion} />
      </Overlay>

      {CASE_STUDIES.map((study) => (
        <Overlay
          key={study.id}
          open={openStudy?.id === study.id}
          onClose={closePanel}
          label={study.label}
          reducedMotion={reducedMotion}
          showClose={false}
        >
          <CaseStudySheet
            study={study}
            reducedMotion={reducedMotion}
            onBack={closePanel}
            onOpenProject={(url) => (url.startsWith("/") ? openCaseStudy(url) : window.open(url, "_blank", "noopener"))}
          />
        </Overlay>
      ))}

    </section>
  );
}

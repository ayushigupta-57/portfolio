import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type Ref } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { Img } from "../../components/Img";
import { useStage } from "../../hooks/useStage";
import { useStepScroll } from "../../hooks/useStepScroll";
import { DragOut } from "./DragOut";
import { Overlay } from "./Overlay";
import { CaseStudySheet } from "../../work/CaseStudySheet";
import { CASE_STUDIES, caseStudyAt } from "../../work";
import { ResumeLetter } from "./ResumeLetter";
import { CARD, type Box } from "./layout";
import { Postcard } from "./Postcard";
import { EndHint, ScrollHint } from "./ScrollHint";
import { SHADOWS, shadowFilter, type ShadowSpec } from "./shadows";
import { ChalkNote } from "../home/ChalkNote";
import { Rustler } from "../home/Rustler";
import { Sandpit } from "../home/Sandpit";
import { Ukulele } from "../home/Ukulele";
import { useMusic } from "../home/useMusic";
import { DesktopHint } from "../home/DesktopHint";
import home from "../home/Home.module.css";
import styles from "./Screen01.module.css";

const A = import.meta.env.BASE_URL + "assets/screen-01/";
const STRIP_H = 92;
const H = import.meta.env.BASE_URL + "assets/home/";
const GRASS = import.meta.env.BASE_URL + "assets/world/grass-tile";

const SOCIALS = [
  { name: "LinkedIn", image: "social-linkedin", href: "https://www.linkedin.com/in/ayushig29" },
  { name: "Behance", image: "social-behance", href: "https://www.behance.net/ayushiguptaa29" },
  { name: "Email", image: "social-gmail", href: "mailto:ayushiguptaa29@gmail.com" },
];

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

/** Artwork in a layer box, with its shadow. */
function Artwork({ name, box, shadow, priority }: { name: string; box: Box; shadow: ShadowSpec; priority?: boolean }) {
  return (
    <ShadowLayer spec={shadow}>
      <Img src={A + name} alt="" className={styles.object} style={boxStyle(box)} priority={priority} />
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
  const { layout, scale, isMobile, left, top, view } = useStage();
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
  // ...then the last two stages: the tickets gather back and the view slides
  // down the world to "Get your hands dirty".
  // Last three stages: the tickets drop onto the grass while the view follows them
  // down, the view rests there a while, then slides on to "Get your hands dirty".
  const stages = 6;
  const HELLO_STAGES = 3;
  /** Stage in which the project cards spread out. */
  const SPREAD_STAGE = 2;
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
  // Pieces are out by just over half of their scroll; the rest is a short pause
  // where the resume can be clicked, then the tickets spread.
  const dragP = useTransform(scrollYProgress, (p) => Math.min(1, stageP(p, 1) / 0.55));
  const contactRaw = useTransform(scrollYProgress, (p) => Math.max(0, Math.min(1, (p * stages - (stages - HELLO_STAGES)) / (HELLO_STAGES * SLACK))));
  // Last stage: first the spread cards gather back into their bundle, then the view slides down.
  // The tickets settle onto the grass while the view is already sliding down, so
  // they're followed all the way.
  /** Share of the last three stages: tickets dropping, then resting on the grass. */
  const GATHER = 1 / 3;
  const GROUND_HOLD = 0.5;
  // Tickets: out across the screen in the spread stage; at the start of the slide down
  // they're dropped on the grass below the picnic (not back under the postcard).
  // The spread finishes in the first half of its scroll; the second half is a short look.
  const spreadIn = useTransform(scrollYProgress, (p) => Math.min(1, stageP(p, SPREAD_STAGE) / 0.5));
  const gatherRaw = useTransform(contactRaw, (v) => Math.min(1, v / GATHER));
  const spreadRaw = useTransform(scrollYProgress, () => spreadIn.get() * (1 - gatherRaw.get()));
  const spreadP = useSpring(spreadIn, { stiffness: 160, damping: 30, mass: 0.6, restDelta: 0.0005 });
  const groundP = useSpring(gatherRaw, { stiffness: 160, damping: 30, mass: 0.6, restDelta: 0.0005 });
  // Camera: drifts down during the spread, follows the tickets to the grass (so they
  // land mid-screen), rests there, then slides to the bottom of the world.
  const SPREAD_DRIFT = layout.dragOut.spreadDrift;
  const GROUND_VIEW = layout.dragOut.groundView;
  const END = layout.worldHeight - view.bottom;
  const cameraTarget = useTransform(scrollYProgress, () => {
    const u = contactRaw.get();
    const drift = SPREAD_DRIFT * spreadIn.get();
    if (u <= 0) return drift;
    if (u < GATHER) {
      const t = u / GATHER;
      return drift + (GROUND_VIEW - drift) * t * t * (3 - 2 * t);
    }
    if (u < GROUND_HOLD) return GROUND_VIEW;
    // On wide windows less height shows, so "Get your hands dirty" gets its own
    // stop (headline just under the header) before the footer.
    const hello = Math.min(END, layout.hello.headline.cy - layout.hello.headline.h / 2 - (view.top + 110));
    const ease = (t: number) => t * t * (3 - 2 * t);
    if (u < 0.78) return GROUND_VIEW + (hello - GROUND_VIEW) * ease((u - GROUND_HOLD) / (0.78 - GROUND_HOLD));
    if (u < 0.88) return hello;
    return hello + (END - hello) * ease((u - 0.88) / 0.12);
  });
  const cameraSmooth = useSpring(cameraTarget, { stiffness: 140, damping: 30, mass: 0.7, restDelta: 0.05 });
  const cameraY = useTransform(cameraSmooth, (c) => -c);
  // The photo stamp lifts off the postcard as it starts turning and settles top left.
  const stampT = useTransform(flipSmooth, (v) => {
    const t = Math.max(0, Math.min(1, v / 0.55));
    return t * t * (3 - 2 * t);
  });
  // Stamp and Resume button keep their Figma distances from the window's corners.
  const st = {
    from: layout.stamp.from,
    to: { ...layout.stamp.to, cx: view.left + layout.stamp.to.cx, cy: view.top + layout.stamp.to.cy },
  };
  const resumeBox = { ...layout.resumeButton, cx: view.right - (layout.width - layout.resumeButton.cx), cy: view.top + layout.resumeButton.cy };
  // Under Resume on desktop; beside it (to its left) in the phone's top strip.
  const exploreBox = isMobile
    ? { cx: resumeBox.cx - resumeBox.w / 2 - 8 - 68, cy: resumeBox.cy, w: 136, h: resumeBox.h, rotate: 0 }
    : { cx: resumeBox.cx + resumeBox.w / 2 - 172 / 2, cy: resumeBox.cy + resumeBox.h / 2 + 14 + 21, w: 172, h: 42, rotate: 0 };
  const stampX = useTransform(stampT, (t) => st.from.cx + (st.to.cx - st.from.cx) * t - st.from.w / 2);
  const stampY = useTransform(stampT, (t) => st.from.cy + (st.to.cy - st.from.cy) * t - 120 * Math.sin(Math.PI * t) - st.from.h / 2);
  const stampScale = useTransform(stampT, (t) => 1 + (st.to.w / st.from.w - 1) * t);
  const stampRotate = useTransform(stampT, (t) => -8 * Math.sin(Math.PI * t));
  const stampShadow = useTransform(stampT, (t) =>
    t <= 0 ? "none" : `drop-shadow(${(2 + 10 * Math.sin(Math.PI * t)).toFixed(1)}px ${(3 + 14 * Math.sin(Math.PI * t)).toFixed(1)}px ${(3 + 14 * Math.sin(Math.PI * t)).toFixed(1)}px rgba(28,24,8,${(0.2 + 0.15 * Math.sin(Math.PI * t)).toFixed(2)}))`,
  );
  const [docked, setDocked] = useState(false);
  useMotionValueEvent(stampT, "change", (t) => setDocked(t > 0.98));
  // Artwork that isn't on the first screen (tickets, resume sheet, sandpit, chalkboard)
  // and the music load once the first screen is up: on the first scroll or touch,
  // or after a short idle moment, so the opening screen appears faster.
  const [deferred, setDeferred] = useState(false);
  useEffect(() => {
    if (deferred) return;
    const go = () => setDeferred(true);
    const t = window.setTimeout(go, 1800);
    window.addEventListener("scroll", go, { once: true, passive: true });
    window.addEventListener("pointerdown", go, { once: true });
    return () => {
      clearTimeout(t);
      window.removeEventListener("scroll", go);
      window.removeEventListener("pointerdown", go);
    };
  }, [deferred]);
  const music = useMusic(deferred);
  // Pointer position → world units (the stage is scaled; the world slides under the camera).
  const toWorld = (clientX: number, clientY: number) => ({
    x: (clientX - left) / scale,
    y: (clientY - top) / scale - cameraY.get(),
  });
  // Back from a case study (?return=work): jump straight to the open project spread.
  useLayoutEffect(() => {
    const q = new URLSearchParams(window.location.search);
    // Also when the page is opened at a case study's address: the spread waits behind it.
    if (q.get("return") !== "work" && !studyHere()) return;
    if (!studyHere()) history.replaceState(null, "", window.location.pathname);
    const el = sectionRef.current;
    if (!el) return;
    const total = el.offsetHeight - window.innerHeight;
    window.scrollTo(0, total * ((SPREAD_STAGE + 0.55 * SLACK) / stages));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // One gesture per step: postcard turned with the resume and tickets out → tickets
  // spread → tickets on the grass → "Get your hands dirty" (phones: then the board and
  // footer). Values are points in the scroll timeline above.
  const atU = (u: number) => (stages - HELLO_STAGES + u * HELLO_STAGES * SLACK) / stages;
  const STOP_OUT = (1 + 0.55 * SLACK) / stages;
  const STOP_SPREAD = (SPREAD_STAGE + 0.55 * SLACK) / stages;
  const STOP_GROUND = atU(0.42);
  const stops = isMobile ? [0, STOP_OUT, STOP_SPREAD, STOP_GROUND, atU(0.83), 1] : [0, STOP_OUT, STOP_SPREAD, STOP_GROUND, 1];
  const GROUND_INDEX = 3;
  const { goTo } = useStepScroll({ sectionRef, stops, enabled: panel === null, reducedMotion });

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
          key={isMobile ? "mobile" : "desktop"}
          style={{
            width: layout.width,
            height: layout.height,
            transform: `translate(${left}px, ${top}px) scale(${scale})`,
          }}
        >
          {/* Grass that stays put: shows in the band under the photo stamp and Resume
              button, where the scrolling world slips out of sight. */}
          <div
            className={styles.worldGrass}
            aria-hidden="true"
            style={{ backgroundImage: `image-set(url("${GRASS}@1x.webp") 1x, url("${GRASS}@2x.webp") 2x)` }}
          />
          <motion.div className={home.scrollClip}>
          <div className={home.scrollClipInner} style={{ width: layout.width, height: layout.height }}>
          <motion.div className={styles.camera} style={{ y: cameraY }}>
          {/* Seamless grass that moves with the world, so the screens join without a seam. */}
          <div
            className={styles.worldGrass}
            aria-hidden="true"
            style={{ backgroundImage: `image-set(url("${GRASS}@1x.webp") 1x, url("${GRASS}@2x.webp") 2x)` }}
          />
          <Artwork name="placemat" box={layout.placemat} shadow={SHADOWS.placemat} priority />
          <ShadowLayer spec={SHADOWS.paperSmall}>
            <Img src={H + "ukulele-cue"} alt="" className={home.art} style={boxStyle(layout.ukuleleCue)} priority />
          </ShadowLayer>
          <ShadowLayer spec={SHADOWS.ipod}>
            <Ukulele box={layout.ukulele} toWorld={toWorld} onStrum={music.start} locked={music.playing || spreading || atContact || panel !== null} reducedMotion={reducedMotion} />
          </ShadowLayer>

          <DragOut
            spec={layout.dragOut}
            card={{ cx: pc.cx, cy: pc.cy }}
            progress={dragP}
            reducedMotion={reducedMotion}
            onOpenResume={() => openPanel("resume")}
            onOpenProject={openCaseStudy}
            spread={spreadP}
            ground={groundP}
            loadImages={deferred}
            hinted={hinted}
            onReadyChange={setLanded}
          />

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

          {layout.rustlers.map((r, i) => (
            <Rustler key={i} spec={r} reducedMotion={reducedMotion} />
          ))}

          {/* Get your hands dirty */}
          <section aria-labelledby="hello-title">
            <h2 id="hello-title" className={home.headline} style={{ left: layout.hello.headline.cx - layout.hello.headline.w / 2, top: layout.hello.headline.cy - layout.hello.headline.h / 2, width: layout.hello.headline.w, fontSize: layout.type.headline }}>
              Get Your Hands Dirty!
            </h2>
            {deferred && (
              <ShadowLayer spec={SHADOWS.ipod}>
                <Img src={H + "sandbox"} alt="" className={home.art} style={boxStyle(layout.hello.sandbox)} />
              </ShadowLayer>
            )}
            <Sandpit rect={layout.hello.sand} button={layout.hello.smooth} items={layout.hello.sandItems} actions={layout.hello.sandActions} sandbox={layout.hello.sandbox} />
            <span className={home.drawHere} style={{ left: layout.hello.drawHereAt?.x ?? layout.hello.sand.x + layout.type.drawHere * 0.5, top: layout.hello.drawHereAt?.y ?? layout.hello.sand.y + layout.type.drawHere * 0.4, fontSize: layout.type.drawHere }} aria-hidden="true">
              Draw here
            </span>
            {deferred && (
              <ShadowLayer spec={SHADOWS.placemat}>
                <Img src={H + "wooden-note"} alt="" className={home.art} style={boxStyle(layout.hello.board)} />
              </ShadowLayer>
            )}
            <ChalkNote oval={layout.hello.boardOval} send={layout.hello.send} scale={layout.type.chalkScale} compose={isMobile} />
          </section>
          {layout.rustlersBelow.map((r, i) => (
            <Rustler key={`b${i}`} spec={r} reducedMotion={reducedMotion} />
          ))}
          <footer className={home.footerBand} style={{ top: layout.hello.footerBand.y, height: layout.hello.footerBand.h }}>
            <div className={home.socials}>
              {SOCIALS.map((s) => (
                <a key={s.name} className={home.social} href={s.href} target={s.href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener" aria-label={s.name}>
                  <img src={`${H}${s.image}@2x.webp`} srcSet={`${H}${s.image}@1x.webp 1x, ${H}${s.image}@2x.webp 2x`} alt="" draggable={false} />
                </a>
              ))}
            </div>
            <p className={home.footer}>Co-powered by cups of chai and immaculate music playlists.</p>
            <p className={home.madeWith}>Made with Figma, Claude Code and GitHub</p>
          </footer>
          </motion.div>
          </div>
          </motion.div>

          {/* Always on screen: the photo stamp (back to the start) and the resume button. */}
          <div className={home.fixedLayer}>
            {/* Phones: a frosted strip holds the stamp and Resume, so the world scrolls under it. */}
            {isMobile && (
              <motion.div
                className={home.topStrip}
                aria-hidden="true"
                style={{ left: view.left, width: view.right - view.left, top: view.top - 200, height: 200 + STRIP_H, opacity: stampT }}
              />
            )}
            <motion.button
              className={home.stampButton}
              data-docked={docked}
              tabIndex={docked ? 0 : -1}
              aria-hidden={!docked}
              aria-label="Back to the start"
              onClick={() => goTo(0)}
              style={{ left: 0, top: 0, width: st.from.w, height: st.from.h, x: stampX, y: stampY, scale: stampScale, rotate: stampRotate, filter: stampShadow, transformOrigin: "50% 50%" }}
            >
              <img src={`${H}stamp-photo@2x.webp`} srcSet={`${H}stamp-photo@1x.webp 1x, ${H}stamp-photo@2x.webp 2x`} alt="" draggable={false} />
            </motion.button>
            <button className={home.resumeButton} style={boxStyle(resumeBox)} onClick={() => openPanel("resume")}>
              Resume <span aria-hidden="true">→</span>
            </button>
            <button className={home.exploreButton} style={boxStyle(exploreBox)} onClick={() => goTo(GROUND_INDEX)}>
              Explore My Work
            </button>
          </div>
        </div>

        {!atContact && <ScrollHint progress={flipP} centerX={left + (layout.width * scale) / 2} />}
        <EndHint visible={landed && panel === null && !atContact && !spreading} centerX={left + (layout.width * scale) / 2} />
      </div>

      {isMobile && <DesktopHint />}
      {music.started && (
        <button className={home.musicButton} onClick={music.playing ? music.stop : music.start} data-playing={music.playing}>
          {music.playing ? (
            <span className={home.bars} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          ) : (
            <span className={home.note} aria-hidden="true">♪</span>
          )}
          {music.playing ? "Stop music" : "Strum again"}
        </button>
      )}

      {/* Chalk texture for the note board. */}
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <filter id="chalk" x="-5%" y="-20%" width="110%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.8 1.4" result="speckle" />
          <feComposite in="SourceGraphic" in2="speckle" operator="in" result="grainy" />
          <feDisplacementMap in="grainy" in2="noise" scale="1.4" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>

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

import { useCallback, useEffect, useRef, useState } from "react";

const SRC = import.meta.env.BASE_URL + "audio/stack-1.mp3";
/** Quiet background level. */
const VOLUME = 0.3;

/**
 * Background music, started by strumming the ukulele.
 * Fades in over ~3 s, loops, and fades out when stopped.
 */
export function useMusic() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRef = useRef(0);
  const [playing, setPlaying] = useState(false);

  const fade = (to: number, ms: number, done?: () => void) => {
    const a = audioRef.current;
    if (!a) return;
    cancelAnimationFrame(fadeRef.current);
    const from = a.volume;
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / ms);
      a.volume = from + (to - from) * k;
      if (k < 1) fadeRef.current = requestAnimationFrame(tick);
      else done?.();
    };
    fadeRef.current = requestAnimationFrame(tick);
  };

  const start = useCallback(() => {
    if (!audioRef.current) {
      const a = new Audio(SRC);
      a.loop = true;
      a.preload = "auto";
      a.volume = 0;
      audioRef.current = a;
    }
    const a = audioRef.current;
    if (!a.paused) return;
    // Starts right on the strum and already audible, so the track's opening chord
    // follows the strummed one; then settles to the background level.
    a.currentTime = 0;
    a.volume = 0.18;
    a.play()
      .then(() => {
        setPlaying(true);
        fade(VOLUME, 1500);
      })
      .catch(() => {
        // The browser blocked sound (no click on the page yet): stay silent.
      });
  }, []);

  const stop = useCallback(() => {
    setPlaying(false);
    fade(0, 800, () => audioRef.current?.pause());
  }, []);

  useEffect(() => () => {
    cancelAnimationFrame(fadeRef.current);
    audioRef.current?.pause();
  }, []);

  return { playing, start, stop };
}

import { useCallback, useEffect, useRef, useState } from "react";

const SRC = import.meta.env.BASE_URL + "audio/stack-1.mp3";
/** Background level: full from the first note, no fade-in, so it joins the strum. */
const VOLUME = 0.5;

/**
 * Background music, started by strumming the ukulele (or "Strum again").
 * The file is loaded with the page so it can start the instant the strum lands.
 */
/** `load`: fetch the file now (after the first screen is up). */
export function useMusic(load = true) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRef = useRef(0);
  const [playing, setPlaying] = useState(false);
  /** True once the music has played at least once: the button stays from then on. */
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!load || audioRef.current) return;
    const a = new Audio(SRC);
    a.loop = true;
    a.preload = "auto";
    a.load();
    audioRef.current = a;
  }, [load]);
  useEffect(
    () => () => {
      cancelAnimationFrame(fadeRef.current);
      audioRef.current?.pause();
    },
    [],
  );

  const start = useCallback(() => {
    const a = audioRef.current;
    if (!a || !a.paused) return;
    cancelAnimationFrame(fadeRef.current);
    a.currentTime = 0;
    a.volume = VOLUME;
    a.play()
      .then(() => {
        setPlaying(true);
        setStarted(true);
      })
      .catch(() => {
        // The browser blocked sound: stay silent.
      });
  }, []);

  const stop = useCallback(() => {
    const a = audioRef.current;
    setPlaying(false);
    if (!a) return;
    cancelAnimationFrame(fadeRef.current);
    const from = a.volume;
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 600);
      a.volume = from * (1 - k);
      if (k < 1) fadeRef.current = requestAnimationFrame(tick);
      else a.pause();
    };
    fadeRef.current = requestAnimationFrame(tick);
  }, []);

  return { playing, started, start, stop };
}

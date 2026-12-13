"use client";

import { useEffect, useRef, useState } from "react";

// A number counting up to `to`, starting after `delay` seconds. Scenes are
// remounted each time they come into view, so it always starts from zero.
export function useCountUp(to: number, { delay = 0, duration = 1.4, decimals = 0 } = {}): string {
  const [value, setValue] = useState(0);
  useEffect(() => {
    // With reduced motion, the first frame already shows the final number.
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const start = performance.now() + delay * 1000;
    const tick = (now: number) => {
      const t = reduced ? 1 : Math.min(Math.max((now - start) / (duration * 1000), 0), 1);
      setValue(to * (1 - Math.pow(1 - t, 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [to, delay, duration]);
  return value.toFixed(decimals);
}

// A three.js stage in a div: `build` gets the element and returns a frame
// function and a cleanup. Frames run only while the slide is active; off
// screen the last frame stays.
export type StageBuild = (el: HTMLDivElement) => { frame: (t: number) => void; dispose: () => void };

export function useStage(build: StageBuild, active: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const stage = useRef<ReturnType<StageBuild> | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const built = build(el);
    stage.current = built;
    built.frame(0);
    return () => {
      stage.current = null;
      built.dispose();
    };
  }, [build]);

  useEffect(() => {
    if (!active) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      stage.current?.frame(reduced ? 1.5 : (now - start) / 1000);
      if (!reduced) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active]);

  return ref;
}

// Delay as an inline style, for the CSS animations in scenes.css.
export const at = (seconds: number) => ({ animationDelay: `${seconds}s` });

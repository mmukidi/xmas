"use client";

import { useEffect, type RefObject } from "react";

/**
 * Apple-style "stay in one place" storytelling using NATIVE scroll.
 * A tall [data-story] wrapper holds a position:sticky stage. One passive
 * scroll listener converts scroll progress into a continuous scene position
 * and writes CSS variables; no scroll hijacking, no preventDefault.
 *
 *  scenes [data-scene]: --d (signed distance), --w (visibility weight),
 *                       --a (approaching), --b (leaving)
 *  backgrounds [data-bg]: --bw (crossfade weight), --d
 *  dots [data-dot]: data-active
 *  stage: --t (0..1 overall progress)
 */
const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const smooth = (t: number) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};
const r3 = (n: number) => Math.round(n * 1000) / 1000;

export function useStoryScroll(
  rootRef: RefObject<HTMLElement | null>,
  onStart: () => void
) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.setAttribute("data-reduce", "1");
      return;
    }

    const story = root.querySelector<HTMLElement>("[data-story]");
    const stage = story?.firstElementChild as HTMLElement | null;
    if (!story || !stage) return;
    const scenes = Array.from(root.querySelectorAll<HTMLElement>("[data-scene]"));
    const bgs = Array.from(root.querySelectorAll<HTMLElement>("[data-bg]"));
    const dots = Array.from(root.querySelectorAll<HTMLElement>("[data-dot]"));
    const n = scenes.length;

    let raf = 0;
    let started = false;
    let last = "";

    const frame = () => {
      raf = 0;
      const vh = window.innerHeight;
      const r = story.getBoundingClientRect();
      const span = Math.max(1, r.height - vh);
      const t = clamp(-r.top / span);
      const pos = t * (n - 1);

      const key = String(r3(pos)) + "|" + vh;
      if (key === last) return;
      last = key;

      stage.style.setProperty("--t", String(r3(t)));
      scenes.forEach((el, i) => {
        const d = pos - i;
        const ad = Math.abs(d);
        const w = smooth((0.5 - ad) / 0.24);
        el.style.setProperty("--d", String(r3(d)));
        el.style.setProperty("--w", String(r3(w)));
        el.style.setProperty("--a", String(r3(Math.max(-d, 0))));
        el.style.setProperty("--b", String(r3(Math.max(d, 0))));
        el.style.visibility = w < 0.01 ? "hidden" : "visible";
        el.style.pointerEvents = w > 0.6 ? "auto" : "none";
      });
      bgs.forEach((el, i) => {
        const d = pos - i;
        el.style.setProperty("--bw", String(r3(clamp(1 - Math.abs(d)))));
        el.style.setProperty("--d", String(r3(d)));
      });
      dots.forEach((el, i) => {
        el.dataset.active = Math.abs(pos - i) < 0.5 ? "1" : "0";
      });
      if (!started && t > 0.012) {
        started = true;
        onStart();
      }
    };

    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(frame);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", () => {
      last = "";
      schedule();
    }, { passive: true });
    window.addEventListener("load", schedule, { passive: true });
    schedule();

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("load", schedule);
    };
  }, [rootRef, onStart]);
}

"use client";

import { useEffect, type RefObject } from "react";

/**
 * One passive scroll listener drives every 3D / zoom effect through CSS
 * variables. It never calls preventDefault, never hijacks the wheel or touch
 * gestures and never pins the page for long, so scrolling stays native.
 *
 *  - [data-zs] wrappers (un-transformed) are measured; their first child
 *    receives --e (entering), --l (leaving), --o (opacity) and --p (signed).
 *  - [data-hero] gets --hd (doors), --hz (zoom), --ht (title), --hc (cover),
 *    --hf (door fade) on its sticky child.
 *  - the root receives --g (overall page progress, 0..1).
 */

interface Hooks {
  onDoorsOpening?: () => void;
  onPastHero?: (past: boolean) => void;
}

const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const smooth = (t: number) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};
const r3 = (n: number) => Math.round(n * 1000) / 1000;

export function useScrollEngine(
  rootRef: RefObject<HTMLElement | null>,
  hooks: Hooks
) {
  const { onDoorsOpening, onPastHero } = hooks;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.setAttribute("data-reduce", "1");
      onDoorsOpening?.();
      onPastHero?.(true);
      return;
    }

    const items = Array.from(
      root.querySelectorAll<HTMLElement>("[data-zs]")
    ).map((wrap) => ({
      wrap,
      target: wrap.firstElementChild as HTMLElement | null,
      last: "",
    }));
    const hero = root.querySelector<HTMLElement>("[data-hero]");
    const heroStage = hero?.firstElementChild as HTMLElement | null;

    let raf = 0;
    let doorsFired = false;
    let pastHero = false;
    let lastHero = "";
    let lastG = "";

    const frame = () => {
      raf = 0;
      const vh = window.innerHeight;

      // ---- reads
      const rects = items.map((it) => it.wrap.getBoundingClientRect());
      const heroRect = hero?.getBoundingClientRect();
      const doc = document.documentElement;
      const g = clamp(window.scrollY / Math.max(1, doc.scrollHeight - vh));

      // ---- writes
      items.forEach((it, i) => {
        const t = it.target;
        if (!t) return;
        const r = rects[i];
        const soft = it.wrap.dataset.zs === "soft";
        const e = clamp((r.top - vh * 0.58) / (vh * 0.42));
        const l = clamp((vh * 0.4 - r.bottom) / (vh * 0.4));
        const o = Math.min(1 - Math.pow(e, 1.4), 1 - Math.pow(l, 1.1));
        const p = e - l;
        const key = `${r3(e)}|${r3(l)}|${r3(o)}`;
        if (key === it.last) return;
        it.last = key;
        t.style.setProperty("--e", String(soft ? r3(e * 0.8) : r3(e)));
        t.style.setProperty("--l", String(soft ? r3(l * 0.6) : r3(l)));
        t.style.setProperty("--o", String(soft ? r3(Math.max(o, 0.0)) : r3(o)));
        t.style.setProperty("--p", String(r3(p)));
      });

      if (heroRect && heroStage) {
        const span = Math.max(1, heroRect.height - vh);
        const h = clamp(-heroRect.top / span);
        const hd = smooth(h / 0.5);
        const hz = smooth((h - 0.12) / 0.88);
        const ht = smooth((h - 0.42) / 0.3);
        const hc = 1 - smooth(h / 0.14);
        const hf = smooth((h - 0.55) / 0.3);
        const key = `${r3(hd)}|${r3(hz)}|${r3(ht)}|${r3(hc)}|${r3(hf)}`;
        if (key !== lastHero) {
          lastHero = key;
          heroStage.style.setProperty("--hd", String(r3(hd)));
          heroStage.style.setProperty("--hz", String(r3(hz)));
          heroStage.style.setProperty("--ht", String(r3(ht)));
          heroStage.style.setProperty("--hc", String(r3(hc)));
          heroStage.style.setProperty("--hf", String(r3(hf)));
        }
        const cover = heroStage.querySelector<HTMLElement>(".hero-cover");
        if (cover) cover.dataset.hidden = hc < 0.2 ? "1" : "0";
        if (!doorsFired && h > 0.2) {
          doorsFired = true;
          onDoorsOpening?.();
        }
        const past = h > 0.97;
        if (past !== pastHero) {
          pastHero = past;
          onPastHero?.(past);
        }
      }

      const gk = String(r3(g));
      if (gk !== lastG) {
        lastG = gk;
        root.style.setProperty("--g", gk);
      }
    };

    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(frame);
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    window.addEventListener("orientationchange", schedule, { passive: true });
    window.addEventListener("load", schedule, { passive: true });
    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            items.forEach((it) => (it.last = ""));
            schedule();
          })
        : null;
    ro?.observe(root);
    schedule();

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("orientationchange", schedule);
      window.removeEventListener("load", schedule);
      ro?.disconnect();
    };
  }, [rootRef, onDoorsOpening, onPastHero]);
}

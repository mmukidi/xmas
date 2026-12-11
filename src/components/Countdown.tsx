"use client";

import { useEffect, useState } from "react";
import { EVENT_CONFIG } from "@/config/event";

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return {
    d: Math.floor(s / 86400),
    h: Math.floor((s % 86400) / 3600),
    m: Math.floor((s % 3600) / 60),
    s: s % 60,
  };
}

export function Countdown() {
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const target = new Date(EVENT_CONFIG.dateIso).getTime();
    const tick = () => setLeft(target - Date.now());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  if (left !== null && left <= 0) {
    return (
      <p className="t-display text-center text-4xl text-[#ffd978]">
        It&apos;s Christmas time — see you there!
      </p>
    );
  }

  const p = left === null ? null : parts(left);
  const cells: [string, number | null][] = [
    ["Days", p ? p.d : null],
    ["Hours", p ? p.h : null],
    ["Mins", p ? p.m : null],
    ["Secs", p ? p.s : null],
  ];

  return (
    <div role="timer" aria-label="Time until the party" className="w-full">
      <p className="t-label mb-3 text-center">Counting down to 3:00 PM</p>
      <div className="grid grid-cols-4 gap-2.5 sm:gap-4">
        {cells.map(([label, value]) => (
          <div
            key={label}
            className="card-green flex flex-col items-center rounded-2xl px-1 py-3 sm:py-4"
            style={{ borderRadius: 20 }}
          >
            <span className="t-display text-4xl tabular-nums sm:text-6xl">
              {value === null ? "00" : String(value).padStart(2, "0")}
            </span>
            <span className="mt-1 text-[0.72rem] font-extrabold tracking-[0.16em] text-[#ffd978] uppercase sm:text-sm">
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

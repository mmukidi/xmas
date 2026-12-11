"use client";

import { useEffect, useState } from "react";
import { EVENT_CONFIG } from "@/config/event";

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
    return <p className="cd-done">It&apos;s Christmas time!</p>;
  }
  const s = Math.max(0, Math.floor((left ?? 0) / 1000));
  const cells: [string, string][] = [
    ["days", left === null ? "--" : String(Math.floor(s / 86400))],
    ["hrs", left === null ? "--" : String(Math.floor((s % 86400) / 3600)).padStart(2, "0")],
    ["min", left === null ? "--" : String(Math.floor((s % 3600) / 60)).padStart(2, "0")],
    ["sec", left === null ? "--" : String(s % 60).padStart(2, "0")],
  ];
  return (
    <div role="timer" aria-label="Time until the party" className="cd">
      {cells.map(([label, v]) => (
        <div key={label} className="cd-cell">
          <span className="cd-num">{v}</span>
          <span className="cd-lab">{label}</span>
        </div>
      ))}
    </div>
  );
}

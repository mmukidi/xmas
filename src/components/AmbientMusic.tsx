"use client";

import { useEffect, useRef } from "react";

interface AmbientMusicProps {
  playing: boolean;
}

// Gentle music-box notes for "Silent Night" opening phrase (Hz, beat duration)
const MELODY: Array<[number, number]> = [
  [392.0, 1.5], // G4
  [440.0, 0.5], // A4
  [392.0, 1.0], // G4
  [329.63, 3.0], // E4
  [392.0, 1.5], // G4
  [440.0, 0.5], // A4
  [392.0, 1.0], // G4
  [329.63, 3.0], // E4
  [587.33, 2.0], // D5
  [587.33, 1.0], // D5
  [493.88, 3.0], // B4
  [523.25, 2.0], // C5
  [523.25, 1.0], // C5
  [392.0, 3.0], // G4
  [440.0, 2.0], // A4
  [440.0, 1.0], // A4
  [523.25, 1.5], // C5
  [493.88, 0.5], // B4
  [440.0, 1.0], // A4
  [392.0, 1.5], // G4
  [440.0, 0.5], // A4
  [392.0, 1.0], // G4
  [329.63, 3.5], // E4
];

export function AmbientMusic({ playing }: AmbientMusicProps) {
  const ctxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!playing) {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const audioCtx = new AudioCtx();
    ctxRef.current = audioCtx;
    let index = 0;
    let active = true;

    const playNote = () => {
      if (!active || !ctxRef.current) return;
      const [freq, beats] = MELODY[index % MELODY.length];
      index += 1;

      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const overtone = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const overtoneGain = audioCtx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      overtone.type = "triangle";
      overtone.frequency.setValueAtTime(freq * 2, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.055, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + beats * 0.55 + 0.6);

      overtoneGain.gain.setValueAtTime(0.0001, now);
      overtoneGain.gain.exponentialRampToValueAtTime(0.015, now + 0.02);
      overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

      osc.connect(gain);
      overtone.connect(overtoneGain);
      overtoneGain.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + beats * 0.55 + 0.7);
      overtone.stop(now + 0.45);

      timerRef.current = window.setTimeout(playNote, beats * 480);
    };

    playNote();

    return () => {
      active = false;
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      audioCtx.close().catch(() => {});
      ctxRef.current = null;
    };
  }, [playing]);

  return null;
}

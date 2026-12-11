"use client";

import { useEffect, useRef } from "react";

interface AmbientMusicProps {
  playing: boolean;
}

// Note frequencies (Hz)
const N: Record<string, number> = {
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
};

interface PianoStep {
  melody: number | null;
  chord?: number[];
  beats: number;
  bell?: boolean;
}

// Upbeat, catchy piano arrangement of "Jingle Bells" (C Major, ~136 BPM)
const JINGLE_BELLS_SCORE: PianoStep[] = [
  // "Jin-gle bells, jin-gle bells,"
  { melody: N.E5, chord: [N.C3, N.G3, N.C4], beats: 1, bell: true },
  { melody: N.E5, beats: 1 },
  { melody: N.E5, chord: [N.G3, N.C4], beats: 2, bell: true },
  { melody: N.E5, chord: [N.C3, N.G3, N.C4], beats: 1, bell: true },
  { melody: N.E5, beats: 1 },
  { melody: N.E5, chord: [N.G3, N.C4], beats: 2, bell: true },
  // "Jin-gle all the way!"
  { melody: N.E5, chord: [N.C3, N.G3, N.C4], beats: 1, bell: true },
  { melody: N.G5, beats: 1 },
  { melody: N.C5, chord: [N.E3, N.G3], beats: 1.5, bell: true },
  { melody: N.D5, beats: 0.5 },
  { melody: N.E5, chord: [N.C3, N.G3, N.C4], beats: 4, bell: true },

  // "Oh what fun it is to ride"
  { melody: N.F5, chord: [N.F3, N.A3, N.C4], beats: 1, bell: true },
  { melody: N.F5, beats: 1 },
  { melody: N.F5, chord: [N.F3, N.A3], beats: 1.5, bell: true },
  { melody: N.F5, beats: 0.5 },
  { melody: N.F5, chord: [N.C3, N.G3, N.C4], beats: 1, bell: true },
  { melody: N.E5, beats: 1 },
  { melody: N.E5, chord: [N.G3, N.C4], beats: 1, bell: true },
  { melody: N.E5, beats: 0.5 },
  { melody: N.E5, beats: 0.5 },

  // "In a one-horse o-pen sleigh, hey!"
  { melody: N.E5, chord: [N.D3, N.A3, N.D4], beats: 1, bell: true },
  { melody: N.D5, beats: 1 },
  { melody: N.D5, chord: [N.D3, N.A3], beats: 1, bell: true },
  { melody: N.E5, beats: 1 },
  { melody: N.D5, chord: [N.G3, N.B3, N.D4], beats: 2, bell: true },
  { melody: N.G5, chord: [N.G3, N.B3, N.F4], beats: 2, bell: true },

  // Second half: "Jin-gle bells, jin-gle bells, jin-gle all the way!"
  { melody: N.E5, chord: [N.C3, N.G3, N.C4], beats: 1, bell: true },
  { melody: N.E5, beats: 1 },
  { melody: N.E5, chord: [N.G3, N.C4], beats: 2, bell: true },
  { melody: N.E5, chord: [N.C3, N.G3, N.C4], beats: 1, bell: true },
  { melody: N.E5, beats: 1 },
  { melody: N.E5, chord: [N.G3, N.C4], beats: 2, bell: true },
  { melody: N.E5, chord: [N.C3, N.G3, N.C4], beats: 1, bell: true },
  { melody: N.G5, beats: 1 },
  { melody: N.C5, chord: [N.E3, N.G3], beats: 1.5, bell: true },
  { melody: N.D5, beats: 0.5 },
  { melody: N.E5, chord: [N.C3, N.G3, N.C4], beats: 4, bell: true },

  // "Oh what fun it is to ride in a one-horse o-pen sleigh!"
  { melody: N.F5, chord: [N.F3, N.A3, N.C4], beats: 1, bell: true },
  { melody: N.F5, beats: 1 },
  { melody: N.F5, chord: [N.F3, N.A3], beats: 1.5, bell: true },
  { melody: N.F5, beats: 0.5 },
  { melody: N.F5, chord: [N.C3, N.G3, N.C4], beats: 1, bell: true },
  { melody: N.E5, beats: 1 },
  { melody: N.E5, chord: [N.G3, N.C4], beats: 1, bell: true },
  { melody: N.E5, beats: 0.5 },
  { melody: N.E5, beats: 0.5 },
  { melody: N.G5, chord: [N.G3, N.B3, N.D4], beats: 1, bell: true },
  { melody: N.G5, beats: 1 },
  { melody: N.F5, chord: [N.G3, N.B3, N.F4], beats: 1, bell: true },
  { melody: N.D5, beats: 1 },
  { melody: N.C5, chord: [N.C3, N.G3, N.C4, N.E4], beats: 4, bell: true },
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
    let stepIndex = 0;
    let active = true;
    const beatMs = 265; // Catchy upbeat festive tempo

    // Warm acoustic-style piano voice with subtle hammer harmonic shimmer
    const playPianoNote = (freq: number, durationSec: number, volume: number) => {
      const now = audioCtx.currentTime;

      const filter = audioCtx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(Math.min(4200, freq * 6.5), now);
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(700, freq * 2.1),
        now + durationSec
      );

      const env = audioCtx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(volume, now + 0.012);
      env.gain.exponentialRampToValueAtTime(volume * 0.42, now + 0.14);
      env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.22);

      const osc1 = audioCtx.createOscillator();
      osc1.type = "triangle";
      osc1.frequency.setValueAtTime(freq, now);

      const osc2 = audioCtx.createOscillator();
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(freq * 2, now);

      const osc3 = audioCtx.createOscillator();
      osc3.type = "sine";
      osc3.frequency.setValueAtTime(freq * 3, now);

      const g2 = audioCtx.createGain();
      g2.gain.value = 0.24;
      const g3 = audioCtx.createGain();
      g3.gain.value = 0.08;

      osc1.connect(filter);
      osc2.connect(g2);
      g2.connect(filter);
      osc3.connect(g3);
      g3.connect(filter);

      filter.connect(env);
      env.connect(audioCtx.destination);

      const stopAt = now + durationSec + 0.26;
      osc1.start(now);
      osc2.start(now);
      osc3.start(now);
      osc1.stop(stopAt);
      osc2.stop(stopAt);
      osc3.stop(stopAt);
    };

    // Subtle crisp sleigh-bell sparkle on accented beats
    const playSleighBell = () => {
      const now = audioCtx.currentTime;
      const bellFreqs = [2637, 3520, 4186];
      for (const f of bellFreqs) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f + Math.random() * 18, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.008, now + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.16);
      }
    };

    const playStep = () => {
      if (!active || !ctxRef.current) return;
      const step = JINGLE_BELLS_SCORE[stepIndex % JINGLE_BELLS_SCORE.length];
      stepIndex += 1;

      const durSec = (step.beats * beatMs) / 1000;
      if (step.melody) {
        playPianoNote(step.melody, durSec * 1.15, 0.095);
      }
      if (step.chord) {
        for (const note of step.chord) {
          playPianoNote(note, Math.max(0.45, durSec * 1.3), 0.032);
        }
      }
      if (step.bell) {
        playSleighBell();
      }

      timerRef.current = window.setTimeout(playStep, step.beats * beatMs);
    };

    playStep();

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

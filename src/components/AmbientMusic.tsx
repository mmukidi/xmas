"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import { assetPath } from "@/lib/assets";

export interface AmbientMusicHandle {
  play: () => void;
  startIfNotMuted: () => void;
  pause: () => void;
  toggle: () => void;
}

interface AmbientMusicProps {
  onPlayingChange: (playing: boolean) => void;
  onAutoplayBlockedChange?: (blocked: boolean) => void;
}

// Soft, gentle background level (~3/10 volume)
const TARGET_VOLUME = 0.3;
const FADE_START_VOLUME = 0.03;
const FADE_DURATION_MS = 700;
const FADE_STEP_MS = 40;

export const AmbientMusic = forwardRef<AmbientMusicHandle, AmbientMusicProps>(
  function AmbientMusic({ onPlayingChange, onAutoplayBlockedChange }, ref) {
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const fadeTimerRef = useRef<number | null>(null);
    const userMutedRef = useRef(false);
    const doorOpenedRef = useRef(false);
    const iosGainRef = useRef<{ ctx: AudioContext; gain: GainNode } | null>(
      null
    );

    const clearFade = useCallback(() => {
      if (fadeTimerRef.current !== null) {
        window.clearInterval(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }
    }, []);

    const ensureVolumeControl = useCallback(
      (audio: HTMLAudioElement, allowIosGainGraph: boolean) => {
        try {
          audio.volume = TARGET_VOLUME;
        } catch {
          // ignore
        }

        // On iOS Safari, audio.volume is read-only (stays 1.0). Route through a Web Audio GainNode
        // on user gesture so iPhones also play softly at 3/10 volume.
        const nativeVolumeWorks =
          Math.abs(audio.volume - TARGET_VOLUME) <= 0.05;

        if (!nativeVolumeWorks && allowIosGainGraph) {
          try {
            if (!iosGainRef.current) {
              const AudioCtx =
                window.AudioContext ||
                (
                  window as unknown as {
                    webkitAudioContext: typeof AudioContext;
                  }
                ).webkitAudioContext;
              if (AudioCtx) {
                const ctx = new AudioCtx();
                const source = ctx.createMediaElementSource(audio);
                const gain = ctx.createGain();
                gain.gain.setValueAtTime(FADE_START_VOLUME, ctx.currentTime);
                source.connect(gain);
                gain.connect(ctx.destination);
                iosGainRef.current = { ctx, gain };
              }
            }
            if (iosGainRef.current) {
              const { ctx, gain } = iosGainRef.current;
              if (ctx.state === "suspended") {
                ctx.resume().catch(() => {});
              }
              const now = ctx.currentTime;
              gain.gain.cancelScheduledValues(now);
              gain.gain.setValueAtTime(FADE_START_VOLUME, now);
              gain.gain.linearRampToValueAtTime(
                TARGET_VOLUME,
                now + FADE_DURATION_MS / 1000
              );
            }
          } catch {
            // Fall back cleanly to native playback
          }
          return false;
        }

        return nativeVolumeWorks;
      },
      []
    );

    const startNativeFadeIn = useCallback(
      (audio: HTMLAudioElement) => {
        clearFade();
        try {
          audio.volume = FADE_START_VOLUME;
        } catch {
          return;
        }
        const steps = Math.max(1, Math.round(FADE_DURATION_MS / FADE_STEP_MS));
        let currentStep = 0;
        fadeTimerRef.current = window.setInterval(() => {
          currentStep += 1;
          const progress = Math.min(1, currentStep / steps);
          try {
            audio.volume = Math.min(
              TARGET_VOLUME,
              FADE_START_VOLUME +
                progress * (TARGET_VOLUME - FADE_START_VOLUME)
            );
          } catch {
            clearFade();
            return;
          }
          if (progress >= 1) {
            clearFade();
          }
        }, FADE_STEP_MS);
      },
      [clearFade]
    );

    const attemptPlay = useCallback(
      (fromUserGesture: boolean) => {
        const audio = audioRef.current;
        if (!audio) return;

        const nativeVolumeWorks = ensureVolumeControl(audio, fromUserGesture);
        if (nativeVolumeWorks) {
          startNativeFadeIn(audio);
        }

        const promise = audio.play();
        if (promise !== undefined) {
          promise
            .then(() => {
              onPlayingChange(true);
              onAutoplayBlockedChange?.(false);
            })
            .catch(() => {
              clearFade();
              onPlayingChange(false);
              if (doorOpenedRef.current && !userMutedRef.current) {
                onAutoplayBlockedChange?.(true);
              }
            });
        } else {
          onPlayingChange(true);
          onAutoplayBlockedChange?.(false);
        }
      },
      [
        clearFade,
        ensureVolumeControl,
        onAutoplayBlockedChange,
        onPlayingChange,
        startNativeFadeIn,
      ]
    );

    const play = useCallback(() => {
      userMutedRef.current = false;
      doorOpenedRef.current = true;
      attemptPlay(true);
    }, [attemptPlay]);

    // Triggered ONLY when the guest clicks Open Door / Skip Intro OR scrolls the doors open
    const startIfNotMuted = useCallback(() => {
      doorOpenedRef.current = true;
      if (userMutedRef.current) return;
      const audio = audioRef.current;
      if (audio && audio.paused) {
        attemptPlay(true);
      }
    }, [attemptPlay]);

    const pause = useCallback(() => {
      userMutedRef.current = true;
      clearFade();
      const audio = audioRef.current;
      if (!audio) return;
      audio.pause();
      onPlayingChange(false);
      onAutoplayBlockedChange?.(false);
    }, [clearFade, onAutoplayBlockedChange, onPlayingChange]);

    const toggle = useCallback(() => {
      const audio = audioRef.current;
      if (!audio) return;
      if (audio.paused) {
        play();
      } else {
        pause();
      }
    }, [pause, play]);

    useImperativeHandle(
      ref,
      () => ({
        play,
        startIfNotMuted,
        pause,
        toggle,
      }),
      [pause, play, startIfNotMuted, toggle]
    );

    // Stay SILENT on initial page load! Only if the user already scrolled the doors open
    // and the browser blocked scroll-triggered play(), unlock cleanly on their next tap.
    useEffect(() => {
      const handlePostDoorTap = (event: Event) => {
        if (!doorOpenedRef.current || userMutedRef.current) return;
        const target = event.target as HTMLElement | null;
        if (target?.closest?.("[data-music-toggle='true']")) return;
        const audio = audioRef.current;
        if (audio && audio.paused) {
          attemptPlay(true);
        }
      };

      window.addEventListener("pointerdown", handlePostDoorTap, {
        capture: true,
        passive: true,
      });
      window.addEventListener("touchstart", handlePostDoorTap, {
        capture: true,
        passive: true,
      });

      return () => {
        window.removeEventListener("pointerdown", handlePostDoorTap, true);
        window.removeEventListener("touchstart", handlePostDoorTap, true);
        clearFade();
        if (iosGainRef.current) {
          iosGainRef.current.ctx.close().catch(() => {});
          iosGainRef.current = null;
        }
      };
    }, [attemptPlay, clearFade]);

    return (
      <audio
        ref={audioRef}
        src={assetPath("/audio/christmas-bg.mp3")}
        loop
        preload="auto"
        playsInline
        aria-hidden="true"
        onPlay={() => {
          onPlayingChange(true);
          onAutoplayBlockedChange?.(false);
        }}
        onPause={() => onPlayingChange(false)}
        className="hidden"
      />
    );
  }
);

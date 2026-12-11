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
  pause: () => void;
  toggle: () => void;
}

interface AmbientMusicProps {
  onPlayingChange: (playing: boolean) => void;
}

const TARGET_VOLUME = 0.65;
const FADE_DURATION_MS = 600;
const FADE_STEP_MS = 40;

export const AmbientMusic = forwardRef<AmbientMusicHandle, AmbientMusicProps>(
  function AmbientMusic({ onPlayingChange }, ref) {
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const fadeTimerRef = useRef<number | null>(null);

    const clearFade = useCallback(() => {
      if (fadeTimerRef.current !== null) {
        window.clearInterval(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }
    }, []);

    const startFadeIn = useCallback(
      (audio: HTMLAudioElement) => {
        clearFade();
        try {
          audio.volume = 0.05;
        } catch {
          // iOS Safari treats audio.volume as read-only; ignore gracefully
          return;
        }
        const steps = Math.max(1, Math.round(FADE_DURATION_MS / FADE_STEP_MS));
        let currentStep = 0;
        fadeTimerRef.current = window.setInterval(() => {
          currentStep += 1;
          const progress = Math.min(1, currentStep / steps);
          try {
            audio.volume = Math.min(TARGET_VOLUME, 0.05 + progress * (TARGET_VOLUME - 0.05));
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

    const play = useCallback(() => {
      const audio = audioRef.current;
      if (!audio) return;
      startFadeIn(audio);
      const promise = audio.play();
      if (promise !== undefined) {
        promise
          .then(() => {
            onPlayingChange(true);
          })
          .catch(() => {
            clearFade();
            onPlayingChange(false);
          });
      } else {
        onPlayingChange(true);
      }
    }, [clearFade, onPlayingChange, startFadeIn]);

    const pause = useCallback(() => {
      clearFade();
      const audio = audioRef.current;
      if (!audio) return;
      audio.pause();
      onPlayingChange(false);
    }, [clearFade, onPlayingChange]);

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
        pause,
        toggle,
      }),
      [pause, play, toggle]
    );

    useEffect(() => {
      return () => {
        clearFade();
      };
    }, [clearFade]);

    return (
      <audio
        ref={audioRef}
        src={assetPath("/audio/christmas-bg.mp3")}
        loop
        preload="metadata"
        playsInline
        aria-hidden="true"
        onPlay={() => onPlayingChange(true)}
        onPause={() => onPlayingChange(false)}
        className="hidden"
      />
    );
  }
);

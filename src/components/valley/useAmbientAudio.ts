"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useAmbientAudio(isHoveringCTA: boolean) {
  const [isPlaying, setIsPlaying] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const filterRef = useRef<BiquadFilterNode | null>(null);

  const initAudio = useCallback(() => {
    if (ctxRef.current) return ctxRef.current;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 2200;
    filter.Q.value = 0.7;

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0;

    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    // Warm nocturnal chord drone (D2, A2, F#3, E3)
    const freqs = [73.42, 110.0, 164.81, 220.0];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = idx % 2 === 0 ? "sine" : "triangle";
      osc.frequency.value = freq;
      osc.detune.value = (idx - 1.5) * 4;
      oscGain.gain.value = idx === 0 ? 0.25 : 0.12;
      osc.connect(oscGain);
      oscGain.connect(filter);
      osc.start();
    });

    ctxRef.current = ctx;
    filterRef.current = filter;
    masterGainRef.current = masterGain;
    return ctx;
  }, []);

  const toggle = useCallback(() => {
    const ctx = initAudio();
    if (!ctx || !masterGainRef.current) return;

    if (ctx.state === "suspended") {
      void ctx.resume();
    }

    const now = ctx.currentTime;
    const next = !isPlaying;
    masterGainRef.current.gain.cancelScheduledValues(now);
    masterGainRef.current.gain.setValueAtTime(
      masterGainRef.current.gain.value,
      now
    );
    masterGainRef.current.gain.linearRampToValueAtTime(
      next ? 0.14 : 0,
      now + 0.65
    );
    setIsPlaying(next);
  }, [initAudio, isPlaying]);

  useEffect(() => {
    const ctx = ctxRef.current;
    const filter = filterRef.current;
    if (!ctx || !filter) return;

    const now = ctx.currentTime;
    filter.frequency.cancelScheduledValues(now);
    filter.frequency.setValueAtTime(filter.frequency.value, now);
    filter.frequency.exponentialRampToValueAtTime(
      isHoveringCTA ? 360 : 2200,
      now + 0.45
    );
  }, [isHoveringCTA]);

  useEffect(() => {
    return () => {
      if (ctxRef.current) {
        void ctxRef.current.close();
      }
    };
  }, []);

  return { isPlaying, toggle };
}

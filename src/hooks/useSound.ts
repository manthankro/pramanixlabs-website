"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MutableRefObject } from "react";

type SoundContext = AudioContext & { clickBuffer?: AudioBuffer };

function getContext(contextRef: MutableRefObject<SoundContext | null>) {
  if (!contextRef.current) {
    const AudioContextConstructor = window.AudioContext;
    if (!AudioContextConstructor) return null;
    contextRef.current = new AudioContextConstructor() as SoundContext;
  }
  return contextRef.current;
}

function playClick(context: SoundContext) {
  const now = context.currentTime;
  if (!context.clickBuffer) {
    const length = Math.ceil(context.sampleRate * 0.018);
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let index = 0; index < length; index += 1) {
      data[index] = (Math.random() * 2 - 1) * (1 - index / length);
    }
    context.clickBuffer = buffer;
  }

  const noise = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const noiseGain = context.createGain();
  noise.buffer = context.clickBuffer;
  filter.type = "highpass";
  filter.frequency.setValueAtTime(2400, now);
  noiseGain.gain.setValueAtTime(0.018, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);
  noise.connect(filter).connect(noiseGain).connect(context.destination);
  noise.start(now);
  noise.stop(now + 0.02);

  const tone = context.createOscillator();
  const toneGain = context.createGain();
  tone.type = "sine";
  tone.frequency.setValueAtTime(720, now);
  tone.frequency.exponentialRampToValueAtTime(510, now + 0.022);
  toneGain.gain.setValueAtTime(0.025, now);
  toneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.024);
  tone.connect(toneGain).connect(context.destination);
  tone.start(now);
  tone.stop(now + 0.026);
}

export function useSound() {
  const [enabled, setEnabled] = useState(false);
  const enabledRef = useRef(false);
  const contextRef = useRef<SoundContext | null>(null);

  const toggle = useCallback(() => {
    if (enabledRef.current) {
      enabledRef.current = false;
      setEnabled(false);
      return;
    }

    const context = getContext(contextRef);
    if (!context) return;
    void context.resume().then(() => {
      enabledRef.current = true;
      setEnabled(true);
      playClick(context);
    }).catch(() => {
      enabledRef.current = false;
      setEnabled(false);
    });
  }, []);

  useEffect(() => {
    const playForTarget = (target: EventTarget | null) => {
      if (!enabledRef.current || !(target instanceof Element)) return;
      const control = target.closest<HTMLElement>("a[href], button:not(:disabled), summary, [role='button']");
      if (!control || control.dataset.sound === "off") return;
      const context = contextRef.current;
      if (context?.state === "running") playClick(context);
    };
    const onPointerDown = (event: PointerEvent) => playForTarget(event.target);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || (event.key !== "Enter" && event.key !== " ")) return;
      playForTarget(document.activeElement);
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown, true);
      const context = contextRef.current;
      contextRef.current = null;
      if (context && context.state !== "closed") void context.close();
    };
  }, []);

  return { enabled, toggle };
}

"use client";

import { View } from "@react-three/drei";
import { LiquidShader, type LiquidPointer } from "@/components/sections/LiquidShader";

export type HeroWebGLViewProps = { track: React.RefObject<HTMLElement>; pointer: React.MutableRefObject<LiquidPointer> };

export function HeroWebGLView({ track, pointer }: HeroWebGLViewProps) {
  return (
    <View track={track} className="hero-webgl-view">
      <LiquidShader pointer={pointer} />
    </View>
  );
}

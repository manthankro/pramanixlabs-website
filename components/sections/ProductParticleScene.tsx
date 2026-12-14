"use client";

import { View } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type MutableRefObject, type RefObject } from "react";
import * as THREE from "three";
import type { Tier } from "@/components/webgl/utils/useGPUTier";

type Sample = { positions: Float32Array; colors: Float32Array };

function seeded(seed: number) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function srgbToLinear(value: number) {
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function drawShape(ctx: CanvasRenderingContext2D, shape: number) {
  const cyan = "#19C3E6";
  const paper = "#F2F1ED";
  if (shape === 0) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = paper;
    ctx.fillRect(112, 148, 288, 52);
    ctx.fillRect(112, 230, 230, 52);
    ctx.fillRect(112, 312, 172, 52);
    ctx.fillStyle = cyan;
    ctx.fillRect(352, 230, 24, 134);
    return;
  }

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = paper;
  ctx.strokeStyle = paper;
  ctx.lineWidth = 26;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  if (shape === 1) {
    // Abstract layered frame; intentionally not presented as an official product mark.
    [132, 204, 276, 348].forEach((y, index) => {
      ctx.beginPath();
      ctx.roundRect(122 + (index % 2) * 38, y, 270 - (index % 2) * 38, 42, 4);
      ctx.fill();
    });
    ctx.fillStyle = cyan;
    ctx.fillRect(122, 132, 16, 258);
  } else if (shape === 2) {
    // Abstract shield contour for the cybersecurity project, not a product logo.
    const shield = new Path2D("M256 94 398 148v115c0 94-60 151-142 195-82-44-142-101-142-195V148z");
    ctx.stroke(shield);
    ctx.fillStyle = cyan;
    ctx.beginPath();
    ctx.arc(256, 240, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(256, 258);
    ctx.lineTo(256, 344);
    ctx.strokeStyle = cyan;
    ctx.stroke();
  } else {
    // Abstract connected nodes for the learning project, not a product logo.
    ctx.beginPath();
    ctx.moveTo(166, 168);
    ctx.lineTo(346, 168);
    ctx.lineTo(256, 256);
    ctx.lineTo(166, 344);
    ctx.lineTo(346, 344);
    ctx.moveTo(166, 168);
    ctx.lineTo(166, 344);
    ctx.moveTo(346, 168);
    ctx.lineTo(346, 344);
    ctx.stroke();
    ctx.fillStyle = cyan;
    [[166, 168], [346, 168], [256, 256], [166, 344], [346, 344]].forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, 29, 0, Math.PI * 2);
      ctx.fill();
    });
  }
}

function sampleShape(shape: number, count: number): Sample {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("2D canvas is unavailable");
  ctx.clearRect(0, 0, 512, 512);
  drawShape(ctx, shape);
  const pixels = ctx.getImageData(0, 0, 512, 512).data;
  const occupied: number[] = [];
  for (let pixel = 3; pixel < pixels.length; pixel += 4) {
    if (pixels[pixel] > 16) occupied.push((pixel - 3) / 4);
  }
  if (!occupied.length) throw new Error(`Shape ${shape} has no sampleable pixels`);

  const random = seeded(1021 + shape * 1879);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  for (let index = 0; index < count; index += 1) {
    const pixel = occupied[Math.floor(random() * occupied.length)];
    const x = pixel % 512;
    const y = Math.floor(pixel / 512);
    const offset = index * 3;
    positions[offset] = (x / 511 - 0.5) * 2.3;
    positions[offset + 1] = (0.5 - y / 511) * 2.3;
    positions[offset + 2] = (random() - 0.5) * 0.12;
    colors[offset] = srgbToLinear(pixels[pixel * 4] / 255);
    colors[offset + 1] = srgbToLinear(pixels[pixel * 4 + 1] / 255);
    colors[offset + 2] = srgbToLinear(pixels[pixel * 4 + 2] / 255);
  }
  return { positions, colors };
}

const particleVertexShader = `
  uniform float uProgress;
  uniform float uTime;
  attribute vec3 aShape1;
  attribute vec3 aShape2;
  attribute vec3 aShape3;
  attribute vec3 aColor1;
  attribute vec3 aColor2;
  attribute vec3 aColor3;
  attribute float aSize;
  varying vec3 vColor;
  varying float vFade;
  void main() {
    float stage = min(floor(uProgress), 2.0);
    float blend = smoothstep(0.03, 0.97, fract(uProgress));
    vec3 fromPosition = position;
    vec3 toPosition = aShape1;
    vec3 fromColor = color;
    vec3 toColor = aColor1;
    if (stage > 0.5) {
      fromPosition = aShape1; toPosition = aShape2;
      fromColor = aColor1; toColor = aColor2;
    }
    if (stage > 1.5) {
      fromPosition = aShape2; toPosition = aShape3;
      fromColor = aColor2; toColor = aColor3;
    }
    vec3 point = mix(fromPosition, toPosition, blend);
    point.z += sin(uTime * 0.42 + position.x * 2.0 + position.y) * 0.018;
    vec4 viewPosition = modelViewMatrix * vec4(point, 1.0);
    gl_Position = projectionMatrix * viewPosition;
    gl_PointSize = aSize * (18.0 / max(1.0, -viewPosition.z));
    vColor = mix(fromColor, toColor, blend);
    vFade = 0.72 + 0.16 * sin(uTime * 0.7 + position.x * 3.0);
  }
`;

const particleFragmentShader = `
  varying vec3 vColor;
  varying float vFade;
  void main() {
    vec2 point = gl_PointCoord - 0.5;
    float distanceToCenter = length(point);
    if (distanceToCenter > 0.48) discard;
    float edge = 1.0 - smoothstep(0.28, 0.49, distanceToCenter);
    gl_FragColor = vec4(vColor, edge * vFade);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function ParticleMorph({ progress, tier, count }: { progress: React.MutableRefObject<{ value: number }>; tier: Tier; count: number }) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const resources = useMemo(() => {
    const samples = [0, 1, 2, 3].map((shape) => sampleShape(shape, count));
    const geometry = new THREE.BufferGeometry();
    const random = seeded(929);
    geometry.setAttribute("position", new THREE.BufferAttribute(samples[0].positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(samples[0].colors, 3));
    geometry.setAttribute("aShape1", new THREE.BufferAttribute(samples[1].positions, 3));
    geometry.setAttribute("aShape2", new THREE.BufferAttribute(samples[2].positions, 3));
    geometry.setAttribute("aShape3", new THREE.BufferAttribute(samples[3].positions, 3));
    geometry.setAttribute("aColor1", new THREE.BufferAttribute(samples[1].colors, 3));
    geometry.setAttribute("aColor2", new THREE.BufferAttribute(samples[2].colors, 3));
    geometry.setAttribute("aColor3", new THREE.BufferAttribute(samples[3].colors, 3));
    const sizes = new Float32Array(count);
    for (let index = 0; index < count; index += 1) sizes[index] = 0.8 + random() * (tier === "high" ? 1.2 : 0.9);
    geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geometry.computeBoundingSphere();

    const material = new THREE.ShaderMaterial({
      uniforms: { uProgress: { value: 0 }, uTime: { value: 0 } },
      vertexShader: particleVertexShader,
      fragmentShader: particleFragmentShader,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    });
    return { geometry, material };
  }, [count, tier]);

  useEffect(() => {
    const material = resources.material;
    materialRef.current = material;
    return () => {
      materialRef.current = null;
      resources.geometry.dispose();
      material.dispose();
    };
  }, [resources]);

  useFrame((state) => {
    const material = materialRef.current;
    if (!material) return;
    material.uniforms.uProgress.value = THREE.MathUtils.clamp(progress.current.value, 0, 2.999);
    material.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return <points geometry={resources.geometry} material={resources.material} frustumCulled={false} />;
}

export type ProductParticleSceneProps = { track: RefObject<HTMLElement>; progress: MutableRefObject<{ value: number }>; tier: Tier; count: number };

export function ProductParticleScene({ track, progress, tier, count }: ProductParticleSceneProps) {
  return <View track={track} className="product-particle-view"><ParticleMorph progress={progress} tier={tier} count={count} /></View>;
}

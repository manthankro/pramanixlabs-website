"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { View } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Logo } from "@/components/brand/Logo";
import type { Tier } from "@/components/webgl/utils/useGPUTier";

type Project = { code: string; name: string; category: string; status: string; description: string; tags: string[]; href?: string };
type Sample = { positions: Float32Array; colors: Float32Array };

const markPaths = [
  "M148 108H248V404H148V348H196V284H148V228H196V164H148Z",
  "M264 108H364V164H316V228H364V284H316V348H364V404H264Z",
];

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
    const scale = 1.6;
    ctx.setTransform(scale, 0, 0, scale, 83 - 148 * scale, -96 * scale);
    ctx.fillStyle = paper;
    markPaths.forEach((path) => ctx.fill(new Path2D(path)));
    ctx.fillStyle = cyan;
    ctx.fillRect(252, 96, 8, 320);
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

function ProjectSymbol({ index }: { index: number }) {
  if (index === 0) return <div className="product-static-mark"><Logo className="stage-logo" /></div>;
  return (
    <svg className="product-static-symbol" viewBox="0 0 512 512" aria-hidden="true">
      {index === 1 && <g fill="none" stroke="currentColor" strokeWidth="24"><rect x="112" y="112" width="288" height="58" rx="3"/><rect x="146" y="220" width="254" height="58" rx="3"/><rect x="112" y="328" width="288" height="58" rx="3"/><path d="M112 112v274" stroke="#19C3E6"/></g>}
      {index === 2 && <g fill="none" stroke="currentColor" strokeWidth="24" strokeLinejoin="round"><path d="m256 92 142 56v115c0 94-60 151-142 195-82-44-142-101-142-195V148z"/><path d="M256 242v100" stroke="#19C3E6"/><circle cx="256" cy="224" r="18" fill="#19C3E6" stroke="none"/></g>}
      {index === 3 && <g fill="none" stroke="currentColor" strokeWidth="22" strokeLinecap="round"><path d="M166 168h180l-90 88-90 88h180M166 168v176m180-176v176"/><g fill="#19C3E6" stroke="none"><circle cx="166" cy="168" r="28"/><circle cx="346" cy="168" r="28"/><circle cx="256" cy="256" r="28"/><circle cx="166" cy="344" r="28"/><circle cx="346" cy="344" r="28"/></g></g>}
    </svg>
  );
}

function useProductMode() {
  const [mode, setMode] = useState<"pinned" | "static">("static");
  const [tier, setTier] = useState<Tier>("none");
  useEffect(() => {
    const update = () => {
      const nextTier = document.documentElement.dataset.webglTier as Tier | undefined;
      setTier(nextTier ?? "none");
      const narrow = window.matchMedia("(max-width: 900px)").matches;
      const coarse = window.matchMedia("(pointer: coarse)").matches;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setMode(!narrow && !coarse && !reduced && (nextTier === "high" || nextTier === "mid") ? "pinned" : "static");
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-webgl-tier"] });
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const width = window.matchMedia("(max-width: 900px)");
    const pointer = window.matchMedia("(pointer: coarse)");
    motion.addEventListener("change", update);
    width.addEventListener("change", update);
    pointer.addEventListener("change", update);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", update);
      width.removeEventListener("change", update);
      pointer.removeEventListener("change", update);
    };
  }, []);
  return { mode, tier };
}

export function ProductStory({ items }: { items: Project[] }) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null!);
  const progress = useRef({ value: 0 });
  const [active, setActive] = useState(0);
  const { mode, tier } = useProductMode();
  const count = tier === "high" ? 20_000 : 8_000;

  useEffect(() => {
    if (mode !== "pinned" || !sectionRef.current || !stageRef.current) return;
    const progressState = progress.current;
    gsap.registerPlugin(ScrollTrigger);
    const updateActive = () => setActive(Math.min(items.length - 1, Math.floor(progressState.value)));
    const tween = gsap.to(progressState, {
      value: items.length,
      ease: "none",
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.45,
        onUpdate: updateActive,
      },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      progressState.value = 0;
    };
  }, [items.length, mode]);

  return (
    <div
      ref={sectionRef}
      className={`product-story product-story-${mode}`}
      data-testid="product-morph"
      data-mode={mode}
      data-active-index={active}
    >
      <div className="product-story-pin">
        <div className="product-story-copy">
          {items.map((project, index) => {
            const selected = active === index;
            return (
              <article
                className={`product-story-step${selected ? " is-active" : ""}`}
                aria-hidden={mode === "pinned" ? !selected : undefined}
                inert={mode === "pinned" ? !selected : undefined}
                key={project.code}
              >
                <span className="mono-label">{project.code} / {project.category.toUpperCase()}</span>
                <h3>{project.name}</h3>
                <p>{project.description}</p>
                <div className="product-tags">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
                <div className="product-story-actions">
                  <span className="status-label">{project.status.toUpperCase()}</span>
                  {project.href && <a href={project.href} target="_blank" rel="noreferrer">View repository ↗</a>}
                </div>
                <div className="product-mobile-art" aria-hidden="true"><ProjectSymbol index={index + 1} /></div>
              </article>
            );
          })}
        </div>
        <div ref={stageRef} className="product-story-stage" data-webgl-active data-particle-budget={mode === "pinned" ? count : 0}>
          <div className="product-stage-art" role="img" aria-label="Abstract particles transition from the Pramanix mark into three project studies">
            {mode === "pinned" ? (
              <View track={stageRef} className="product-particle-view">
                <ParticleMorph progress={progress} tier={tier} count={count} />
              </View>
            ) : (
              <ProjectSymbol index={active + 1} />
            )}
            <span className="stage-caption">PRAMANIX / PRODUCT STUDY 0{active + 1}</span>
          </div>
          <div className="product-progress" role="group" aria-label={`Product progress: ${active + 1} of ${items.length}`}>
            {items.map((project, index) => <span key={project.code} className={active === index ? "active" : ""} />)}
          </div>
        </div>
      </div>
    </div>
  );
}

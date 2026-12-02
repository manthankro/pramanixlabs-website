"use client";

import { useContext, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useFBO, useTexture } from "@react-three/drei";
import {
  ClampToEdgeWrapping,
  LinearFilter,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  UnsignedByteType,
  Vector2,
  type Texture,
  type WebGLRenderTarget,
  type WebGLRenderer,
} from "three";
import { TierContext } from "@/components/webgl/TierContext";

export type LiquidPointer = {
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  active: boolean;
  time?: number;
};

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const trailFragmentShader = /* glsl */ `
  precision highp float;
  uniform sampler2D uPrevious;
  uniform vec2 uPointer;
  uniform vec2 uVelocity;
  uniform vec2 uResolution;
  uniform float uTime;
  uniform float uDecay;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }

  void main() {
    vec2 pixel = (vUv - uPointer) * uResolution;
    vec2 direction = normalize(uVelocity + vec2(0.0001, 0.0));
    float speed = min(length(uVelocity), 7.0);
    float stretch = 18.0 + speed * 16.0;
    float along = clamp(dot(pixel, direction), -stretch, 0.0);
    float across = length(pixel - direction * along);
    float grain = noise(vUv * 31.0 + uTime * 0.035);
    float edgeNoise = (grain - 0.5) * 8.0;
    float radius = 29.0 + edgeNoise;
    float brush = 1.0 - smoothstep(radius * 0.64, radius, across);
    brush *= 1.0 - smoothstep(stretch - 8.0, stretch + 4.0, -along);

    float previous = texture2D(uPrevious, vUv).r * uDecay;
    float trail = previous + brush * (1.0 - previous);
    gl_FragColor = vec4(vec3(trail), 1.0);
  }
`;

const displayFragmentShader = /* glsl */ `
  precision highp float;
  uniform sampler2D uTrail;
  uniform sampler2D uArchitecture;
  uniform sampler2D uBlueprint;
  uniform float uTime;
  uniform float uImageAspect;
  uniform float uViewportAspect;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  vec2 coverUv(vec2 uv, float imageAspect, float viewportAspect) {
    if (imageAspect > viewportAspect) {
      uv.x = (uv.x - 0.5) * (viewportAspect / imageAspect) + 0.5;
    } else {
      uv.y = (uv.y - 0.5) * (imageAspect / viewportAspect) + 0.5;
    }
    return uv;
  }

  void main() {
    vec2 uv = coverUv(vUv, uImageAspect, uViewportAspect);
    float n1 = noise(vUv * 6.5 + vec2(uTime * 0.018, -uTime * 0.012));
    float n2 = noise(vUv * 15.0 - uTime * 0.009);
    vec2 flow = vec2(n1 - 0.5, n2 - 0.5);
    float trail = texture2D(uTrail, vUv).r;
    float warpedTrail = texture2D(uTrail, clamp(vUv + flow * 0.018, 0.0, 1.0)).r;
    float field = mix(trail, warpedTrail, 0.42) + (n1 - 0.5) * 0.13;
    float reveal = smoothstep(0.17, 0.76, field);
    float edge = smoothstep(0.09, 0.28, field) - smoothstep(0.68, 0.93, field);

    vec2 refractedUv = clamp(uv + flow * (0.006 + reveal * 0.026), 0.001, 0.999);
    vec3 photo = texture2D(uArchitecture, refractedUv).rgb;
    vec3 blueprint = texture2D(uBlueprint, uv).rgb;
    vec3 color = mix(photo, blueprint, reveal);
    color += vec3(0.015, 0.53, 0.66) * edge * 0.42;
    color += vec3(0.0, 0.12, 0.17) * (n2 - 0.5) * reveal * 0.14;
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

class LiquidPipeline {
  readonly displayScene = new Scene();
  private readonly trailScene = new Scene();
  private readonly camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly trailGeometry = new PlaneGeometry(2, 2);
  private readonly displayGeometry = new PlaneGeometry(2, 2);
  private readonly trailMaterial: ShaderMaterial;
  private readonly displayMaterial: ShaderMaterial;
  private frame = 0;

  constructor(
    private readonly architecture: Texture,
    private readonly blueprint: Texture,
    private readonly resolution: Vector2,
  ) {
    architecture.colorSpace = SRGBColorSpace;
    blueprint.colorSpace = SRGBColorSpace;
    architecture.needsUpdate = true;
    blueprint.needsUpdate = true;

    this.trailMaterial = new ShaderMaterial({
      vertexShader,
      fragmentShader: trailFragmentShader,
      uniforms: {
        uPrevious: { value: null },
        uPointer: { value: new Vector2(0.5, 0.5) },
        uVelocity: { value: new Vector2() },
        uResolution: { value: resolution },
        uTime: { value: 0 },
        uDecay: { value: 0.96 },
      },
      depthTest: false,
      depthWrite: false,
    });
    this.displayMaterial = new ShaderMaterial({
      vertexShader,
      fragmentShader: displayFragmentShader,
      uniforms: {
        uTrail: { value: null },
        uArchitecture: { value: architecture },
        uBlueprint: { value: blueprint },
        uTime: { value: 0 },
        uImageAspect: { value: 1200 / 1300 },
        uViewportAspect: { value: 1 },
      },
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    });
    this.trailScene.add(new Mesh(this.trailGeometry, this.trailMaterial));
    this.displayScene.add(new Mesh(this.displayGeometry, this.displayMaterial));
  }

  render(
    renderer: WebGLRenderer,
    firstTarget: WebGLRenderTarget,
    secondTarget: WebGLRenderTarget,
    pointer: LiquidPointer,
    size: { width: number; height: number },
    pixelRatio: number,
    time: number,
    coarsePointer: boolean,
  ) {
    const { trailMaterial, displayMaterial } = this;
    this.resolution.set(firstTarget.width, firstTarget.height);
    const idleX = 0.5 + Math.sin(time * 0.53) * 0.27;
    const idleY = 0.5 + Math.sin(time * 0.71 + 1.2) * 0.2;
    const pointX = coarsePointer ? idleX : pointer.active ? pointer.x : 0.5;
    const pointY = coarsePointer ? idleY : pointer.active ? pointer.y : 0.5;
    const speedScale = coarsePointer ? 0.7 : 1;
    const velocity = trailMaterial.uniforms.uVelocity.value as Vector2;
    trailMaterial.uniforms.uPointer.value.set(pointX, pointY);
    velocity.set(
      pointer.velocityX * size.width * pixelRatio * 0.5 * speedScale,
      pointer.velocityY * size.height * pixelRatio * 0.5 * speedScale,
    );
    trailMaterial.uniforms.uTime.value = time;
    trailMaterial.uniforms.uResolution.value.copy(this.resolution);

    const read = this.frame % 2 === 0 ? firstTarget : secondTarget;
    const write = this.frame % 2 === 0 ? secondTarget : firstTarget;
    trailMaterial.uniforms.uPrevious.value = read.texture;
    const previousTarget = renderer.getRenderTarget();
    const previousAutoClear = renderer.autoClear;
    renderer.autoClear = false;
    try {
      if (this.frame === 0) {
        renderer.setRenderTarget(firstTarget);
        renderer.clear(true, true, true);
        renderer.setRenderTarget(secondTarget);
        renderer.clear(true, true, true);
      }
      renderer.setRenderTarget(write);
      renderer.clear(true, false, false);
      renderer.render(this.trailScene, this.camera);
    } finally {
      renderer.setRenderTarget(previousTarget);
      renderer.autoClear = previousAutoClear;
    }

    displayMaterial.uniforms.uTrail.value = write.texture;
    displayMaterial.uniforms.uTime.value = time;
    displayMaterial.uniforms.uViewportAspect.value = size.width / Math.max(1, size.height);
    this.frame += 1;
  }

  dispose() {
    this.trailGeometry.dispose();
    this.displayGeometry.dispose();
    this.trailMaterial.dispose();
    this.displayMaterial.dispose();
    this.architecture.dispose();
    this.blueprint.dispose();
  }
}

export function LiquidShader({ pointer }: { pointer: RefObject<LiquidPointer> }) {
  const tier = useContext(TierContext);
  if (tier !== "high" && tier !== "mid") return null;
  return <LiquidShaderEffect pointer={pointer} />;
}

function LiquidShaderEffect({ pointer }: { pointer: RefObject<LiquidPointer> }) {
  const [isCoarsePointer, setIsCoarsePointer] = useState(false);
  const [displayScene, setDisplayScene] = useState<Scene | null>(null);
  const { gl, size } = useThree();
  const pixelRatio = gl.getPixelRatio();
  const firstTarget = useFBO(
    Math.max(1, Math.floor(size.width * pixelRatio / 2)),
    Math.max(1, Math.floor(size.height * pixelRatio / 2)),
    {
      depthBuffer: false,
      stencilBuffer: false,
      format: RGBAFormat,
      type: UnsignedByteType,
      minFilter: LinearFilter,
      magFilter: LinearFilter,
      wrapS: ClampToEdgeWrapping,
      wrapT: ClampToEdgeWrapping,
      generateMipmaps: false,
    },
  );
  const secondTarget = useFBO(
    Math.max(1, Math.floor(size.width * pixelRatio / 2)),
    Math.max(1, Math.floor(size.height * pixelRatio / 2)),
    {
      depthBuffer: false,
      stencilBuffer: false,
      format: RGBAFormat,
      type: UnsignedByteType,
      minFilter: LinearFilter,
      magFilter: LinearFilter,
      wrapS: ClampToEdgeWrapping,
      wrapT: ClampToEdgeWrapping,
      generateMipmaps: false,
    },
  );
  const [loadedArchitecture, loadedBlueprint] = useTexture(["/hero-architecture.svg", "/hero-blueprint.svg"]);
  const pipelineRef = useRef<LiquidPipeline | null>(null);

  useEffect(() => {
    const pipeline = new LiquidPipeline(loadedArchitecture.clone(), loadedBlueprint.clone(), new Vector2(1, 1));
    pipelineRef.current = pipeline;
    const frame = window.requestAnimationFrame(() => setDisplayScene(pipeline.displayScene));
    return () => {
      window.cancelAnimationFrame(frame);
      if (pipelineRef.current === pipeline) pipelineRef.current = null;
      pipeline.dispose();
    };
  }, [loadedArchitecture, loadedBlueprint]);

  useEffect(() => {
    const query = window.matchMedia("(pointer: coarse)");
    const update = () => setIsCoarsePointer(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useFrame((state) => {
    pipelineRef.current?.render(gl, firstTarget, secondTarget, pointer.current, size, pixelRatio, state.clock.elapsedTime, isCoarsePointer);
  });

  return displayScene ? <primitive object={displayScene} dispose={null} /> : null;
}

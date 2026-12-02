"use client";

import { View } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { MutableRefObject, PointerEvent as ReactPointerEvent, RefObject } from "react";
import * as THREE from "three";

const scenarios = [
  {
    name: "Research assistant",
    target: "SOURCES",
    color: "#19C3E6",
    log: ["Collecting sources", "Comparing evidence", "Checking references", "Preparing a concise brief"],
  },
  {
    name: "Customer support",
    target: "HUMAN REVIEW",
    color: "#80D8E8",
    log: ["Reading the incoming request", "Finding the relevant policy", "Preparing a suggested response", "Flagging for human review"],
  },
  {
    name: "Operations workflow",
    target: "CONNECTED TOOLS",
    color: "#76B7C4",
    log: ["Receiving a workflow trigger", "Validating required fields", "Updating connected systems", "Confirming the hand-off"],
  },
] as const;

const AGENT_COUNT = 180;
const TARGETS = [
  [-0.7, 0.18],
  [0.72, 0.3],
  [0.05, -0.58],
] as const;

type ScenarioIndex = 0 | 1 | 2;
type RendererTier = "high" | "mid" | "low" | "none";
type Agent = { x: number; y: number; vx: number; vy: number; target: number; phase: number; handoff: number };
type RenderModel = { agents: Agent[]; pointer: { x: number; y: number }; scenario: ScenarioIndex };

function useRendererTier(): RendererTier {
  const [tier, setTier] = useState<RendererTier>("none");
  useEffect(() => {
    const readTier = () => {
      const detected = document.documentElement.dataset.webglTier as RendererTier | undefined;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const touch = window.matchMedia("(pointer: coarse)").matches;
      setTier(reduced || touch ? "none" : detected ?? "none");
    };
    const initialFrame = window.requestAnimationFrame(readTier);
    const observer = new MutationObserver(readTier);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-webgl-tier"] });
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = window.matchMedia("(pointer: coarse)");
    motion.addEventListener("change", readTier);
    pointer.addEventListener("change", readTier);
    return () => {
      window.cancelAnimationFrame(initialFrame);
      observer.disconnect();
      motion.removeEventListener("change", readTier);
      pointer.removeEventListener("change", readTier);
    };
  }, []);
  return tier;
}

function makeAgents(scenario: ScenarioIndex): Agent[] {
  return Array.from({ length: AGENT_COUNT }, (_, index) => {
    const target = index % TARGETS.length;
    const phase = index * 2.399963;
    const [tx, ty] = TARGETS[target];
    return {
      x: tx * 0.35 + Math.cos(phase) * 0.9,
      y: ty * 0.35 + Math.sin(phase) * 0.72,
      vx: Math.cos(phase + 1) * 0.08,
      vy: Math.sin(phase + 1) * 0.08,
      target: (target + scenario) % TARGETS.length,
      phase,
      handoff: index % 23 === 0 ? (index / 23) % 1 : 0,
    };
  });
}

function moveAgents(model: RenderModel, delta: number, time: number) {
  const step = Math.min(delta, 0.04);
  for (let index = 0; index < model.agents.length; index += 1) {
    const agent = model.agents[index];
    const target = TARGETS[agent.target];
    const orbit = time * 0.12 + agent.phase;
    const targetX = target[0] + Math.cos(orbit) * 0.12;
    const targetY = target[1] + Math.sin(orbit * 1.3) * 0.1;
    let ax = (targetX - agent.x) * 1.8;
    let ay = (targetY - agent.y) * 1.8;

    const px = model.pointer.x;
    const py = model.pointer.y;
    if (px > -2 && py > -2) {
      const dx = agent.x - px;
      const dy = agent.y - py;
      const distance = Math.hypot(dx, dy);
      if (distance < 0.48 && distance > 0.001) {
        const force = ((0.48 - distance) / 0.48) * 2.5;
        ax += (dx / distance) * force;
        ay += (dy / distance) * force;
      }
    }

    // A small deterministic flow keeps the groups legible without an all-pairs boid loop.
    ax += Math.sin(agent.phase + time * 0.25) * 0.035;
    ay += Math.cos(agent.phase * 0.7 + time * 0.2) * 0.035;
    agent.vx = (agent.vx + ax * step) * 0.986;
    agent.vy = (agent.vy + ay * step) * 0.986;
    const speed = Math.hypot(agent.vx, agent.vy);
    if (speed > 0.42) {
      agent.vx = (agent.vx / speed) * 0.42;
      agent.vy = (agent.vy / speed) * 0.42;
    }
    agent.x += agent.vx * step;
    agent.y += agent.vy * step;
    if (Math.abs(agent.x) > 1.55) agent.vx *= -0.7;
    if (Math.abs(agent.y) > 1.1) agent.vy *= -0.7;
    agent.handoff = (agent.handoff + step * (index % 23 === 0 ? 0.2 : 0.08)) % 1;
  }
}

function StaticSwarm({ scenario }: { scenario: ScenarioIndex }) {
  const points = useMemo(() => Array.from({ length: AGENT_COUNT }, (_, index) => {
    const angle = index * 2.399963;
    const targetIndex = index % TARGETS.length;
    return {
      x: (180 + Math.cos(angle) * 72 + TARGETS[targetIndex][0] * 42).toFixed(3),
      y: (120 + Math.sin(angle) * 55 + TARGETS[targetIndex][1] * 24).toFixed(3),
      targetIndex,
      radius: index % 9 === 0 ? 2.5 : 1.5,
    };
  }), []);
  return (
    <svg className="agent-static-scene" viewBox="0 0 360 240" aria-hidden="true">
      <defs>
        <radialGradient id="agent-halo"><stop stopColor="#19C3E6" stopOpacity=".12"/><stop offset="1" stopColor="#19C3E6" stopOpacity="0"/></radialGradient>
      </defs>
      <circle cx="180" cy="120" r="88" fill="url(#agent-halo)" />
      {TARGETS.map(([x, y], index) => {
        const tx = (180 + x * 104).toFixed(3);
        const ty = (120 + y * 84).toFixed(3);
        return <g key={`${scenario}-${index}`}><circle cx={tx} cy={ty} r="22" fill="#0b1216" stroke="#28424a"/><circle cx={tx} cy={ty} r="3" fill={scenarios[scenario].color}/><text x={tx} y={ty + 34} textAnchor="middle">{index === 0 ? "PLAN" : index === 1 ? "TOOLS" : "REVIEW"}</text></g>;
      })}
      {points.map((point, index) => {
        const [targetX, targetY] = TARGETS[point.targetIndex];
        const tx = (180 + targetX * 104).toFixed(3);
        const ty = (120 + targetY * 84).toFixed(3);
        return <g key={index}><path d={`M180 120 L${tx} ${ty}`} className="agent-static-link"/><circle cx={point.x} cy={point.y} r={point.radius} className={index % 9 === 0 ? "agent-static-agent is-accent" : "agent-static-agent"}/></g>;
      })}
      <circle cx="180" cy="120" r="19" className="agent-static-core"/><text x="180" y="123" textAnchor="middle" className="agent-static-core-label">ROUTER</text>
      <text x="18" y="222" className="agent-static-caption">{String(AGENT_COUNT).padStart(3, "0")} AGENTS / SIMULATED</text>
    </svg>
  );
}

function Canvas2DSwarm({ modelRef, hostRef }: { modelRef: MutableRefObject<RenderModel>; hostRef: RefObject<HTMLDivElement | null> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    const ctx = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !host || !ctx) return;
    let width = 0;
    let height = 0;
    let raf = 0;
    let visible = false;
    let last = 0;
    let time = 0;
    const resize = () => {
      const bounds = host.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const draw = (now: number) => {
      raf = 0;
      if (!visible) return;
      const delta = last ? Math.min((now - last) / 1000, 0.04) : 1 / 60;
      last = now;
      time += delta;
      moveAgents(modelRef.current, delta, time);
      ctx.clearRect(0, 0, width, height);
      const targetPoints = TARGETS.map(([x, y]) => ({ x: width * (0.5 + x * 0.34), y: height * (0.5 - y * 0.34) }));
      const sx = width * 0.5;
      const sy = height * 0.5;
      ctx.lineWidth = 0.8;
      modelRef.current.agents.forEach((agent, index) => {
        const x = sx + agent.x * width * 0.34;
        const y = sy - agent.y * height * 0.34;
        const target = targetPoints[agent.target];
        if (index % 5 === 0) {
          ctx.strokeStyle = `rgba(25,195,230,${index % 23 === 0 ? 0.18 : 0.065})`;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(target.x, target.y);
          ctx.stroke();
        }
        ctx.fillStyle = index % 9 === 0 ? "rgba(25,195,230,.95)" : "rgba(190,218,224,.75)";
        ctx.beginPath();
        ctx.arc(x, y, index % 9 === 0 ? 2 : 1.25, 0, Math.PI * 2);
        ctx.fill();
      });
      targetPoints.forEach((target, index) => {
        const phase = (time * (index === modelRef.current.scenario ? 0.38 : 0.15) + index * 0.27) % 1;
        ctx.strokeStyle = `rgba(25,195,230,${index === modelRef.current.scenario ? 0.55 * (1 - phase) : 0.16})`;
        ctx.beginPath();
        ctx.arc(target.x, target.y, 9 + phase * 28, 0, Math.PI * 2);
        ctx.stroke();
      });
      raf = requestAnimationFrame(draw);
    };
    resize();
    const observer = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible && !raf) raf = requestAnimationFrame(draw);
      if (!visible && raf) { cancelAnimationFrame(raf); raf = 0; last = 0; }
    }, { rootMargin: "80px" });
    observer.observe(host);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    return () => { cancelAnimationFrame(raf); observer.disconnect(); resizeObserver.disconnect(); };
  }, [hostRef, modelRef]);
  return <canvas ref={canvasRef} className="agent-canvas" aria-hidden="true" />;
}

function WebGLSwarm({ modelRef }: { modelRef: MutableRefObject<RenderModel> }) {
  const pointsRef = useRef<THREE.Points>(null);
  const linkRef = useRef<THREE.LineSegments>(null);
  const pulseRef = useRef<THREE.Points>(null);
  const { geometry, links, pulseGeometry } = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    const position = new Float32Array(AGENT_COUNT * 3);
    const colors = new Float32Array(AGENT_COUNT * 3);
    const sizes = new Float32Array(AGENT_COUNT);
    for (let index = 0; index < AGENT_COUNT; index += 1) {
      colors.set(index % 9 === 0 ? [0.02, 0.6, 0.76] : [0.45, 0.67, 0.72], index * 3);
      sizes[index] = index % 9 === 0 ? 5.5 : 3.2;
    }
    geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute("size", new THREE.BufferAttribute(sizes, 1));
    const links = new THREE.BufferGeometry();
    links.setAttribute("position", new THREE.BufferAttribute(new Float32Array(AGENT_COUNT * 2 * 3), 3));
    const pulseGeometry = new THREE.BufferGeometry();
    pulseGeometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(TARGETS.length * 3), 3));
    pulseGeometry.setAttribute("size", new THREE.BufferAttribute(new Float32Array(TARGETS.length), 1));
    return { geometry, links, pulseGeometry };
  }, []);
  const pointMaterial = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: "attribute float size; varying vec3 vColor; void main(){vColor=color; vec4 mv=modelViewMatrix*vec4(position,1.0); gl_Position=projectionMatrix*mv; gl_PointSize=size*(3.0/max(1.0,-mv.z));}",
    fragmentShader: "varying vec3 vColor; void main(){float d=length(gl_PointCoord-.5); if(d>.5) discard; float a=1.0-smoothstep(.2,.5,d); gl_FragColor=vec4(vColor,a);}",
    vertexColors: true, transparent: true, depthWrite: false,
  }), []);
  const linkMaterial = useMemo(() => new THREE.LineBasicMaterial({ color: "#19C3E6", transparent: true, opacity: 0.13, depthWrite: false }), []);
  const pulseMaterial = useMemo(() => new THREE.PointsMaterial({ color: "#19C3E6", size: 8, transparent: true, opacity: 0.5, sizeAttenuation: false, depthWrite: false }), []);
  const time = useRef(0);

  useFrame((_, delta) => {
    time.current += Math.min(delta, 0.04);
    const model = modelRef.current;
    moveAgents(model, delta, time.current);
    const position = geometry.getAttribute("position") as THREE.BufferAttribute;
    const linkPosition = links.getAttribute("position") as THREE.BufferAttribute;
    for (let index = 0; index < AGENT_COUNT; index += 1) {
      const agent = model.agents[index];
      position.setXYZ(index, agent.x * 1.3, agent.y * 1.3, 0);
      const target = TARGETS[agent.target];
      linkPosition.setXYZ(index * 2, agent.x * 1.3, agent.y * 1.3, -0.01);
      linkPosition.setXYZ(index * 2 + 1, target[0] * 1.3, target[1] * 1.3, -0.01);
    }
    position.needsUpdate = true;
    linkPosition.needsUpdate = true;
    const pulsePosition = pulseGeometry.getAttribute("position") as THREE.BufferAttribute;
    const pulseSize = pulseGeometry.getAttribute("size") as THREE.BufferAttribute;
    TARGETS.forEach(([x, y], index) => {
      pulsePosition.setXYZ(index, x * 1.3, y * 1.3, 0.02);
      pulseSize.setX(index, 7 + (Math.sin(time.current * (index === model.scenario ? 4 : 1.2)) + 1) * 4);
    });
    pulsePosition.needsUpdate = true;
    pulseSize.needsUpdate = true;
  });

  return <>
    <lineSegments ref={linkRef} geometry={links} material={linkMaterial} />
    <points ref={pointsRef} geometry={geometry} material={pointMaterial} />
    <points ref={pulseRef} geometry={pulseGeometry} material={pulseMaterial} />
  </>;
}

function scenarioIndex(value: number): ScenarioIndex {
  return Math.max(0, Math.min(2, value)) as ScenarioIndex;
}

export function AgentSwarm() {
  const host = useRef<HTMLDivElement>(null);
  const viewTrack = useRef<HTMLElement>(null!);
  const pointer = useRef({ x: -10, y: -10 });
  const [scenario, setScenario] = useState<ScenarioIndex>(0);
  const modelRef = useRef<RenderModel>({ agents: makeAgents(0), pointer: { x: -10, y: -10 }, scenario: 0 });
  const tier = useRendererTier();
  const [inView, setInView] = useState(false);
  const setHost = useCallback((element: HTMLDivElement | null) => {
    host.current = element;
    viewTrack.current = element!;
  }, []);

  useEffect(() => {
    const element = host.current;
    if (!element || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      setInView(entries.some((entry) => entry.isIntersecting));
    }, { rootMargin: "80px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const selectScenario = useCallback((value: number) => {
    const next = scenarioIndex(value);
    setScenario(next);
    modelRef.current = { agents: makeAgents(next), pointer: pointer.current, scenario: next };
  }, []);
  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || !host.current) return;
    const bounds = host.current.getBoundingClientRect();
    pointer.current = {
      x: ((event.clientX - bounds.left) / bounds.width - 0.5) * 2.8,
      y: (0.5 - (event.clientY - bounds.top) / bounds.height) * 2.4,
    };
    modelRef.current.pointer = pointer.current;
  };
  const onPointerLeave = () => { pointer.current = { x: -10, y: -10 }; modelRef.current.pointer = pointer.current; };
  const activeRenderer = tier === "high" ? "webgl" : tier === "mid" || tier === "low" ? "canvas" : "static";

  return <div className="agent-demo" data-testid="agent-swarm" data-renderer={activeRenderer} data-agent-count={AGENT_COUNT} data-in-view={inView ? "true" : "false"}>
    <div className="agent-visual" ref={setHost} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave} data-webgl-active="" role="img" aria-label={`${AGENT_COUNT} simulated agents routing work through three task targets for the ${scenarios[scenario].name} workflow`}>
      {tier === "high" && inView && <View className="agent-webgl-view" track={viewTrack}><WebGLSwarm modelRef={modelRef}/></View>}
      {(tier === "mid" || tier === "low") && <Canvas2DSwarm modelRef={modelRef} hostRef={host}/>}
      {tier === "none" && <StaticSwarm scenario={scenario}/>}
      {tier !== "none" && <div className="agent-core" aria-hidden="true">TASK<br/>ROUTER</div>}
      <div className="agent-target-labels" aria-hidden="true">
        <span>PLAN</span><span>TOOLS</span><span>REVIEW</span>
      </div>
      <span className="agent-caption">180 AGENTS / TASK TARGETS / SIMULATED</span>
    </div>
    <div className="agent-terminal">
      <div className="terminal-top"><span>WORKFLOW / INTERACTION STUDY</span><span className="terminal-live">SIMULATED</span></div>
      <p className="terminal-intro">Choose a task to see agents route work between a plan, connected tools and a human review point.</p>
      <div className="agent-scenario-chips" role="group" aria-label="Choose an illustrative agent scenario">
        {scenarios.map((item, index) => <button key={item.name} type="button" className={scenario === index ? "active" : ""} aria-pressed={scenario === index} onClick={() => selectScenario(index)}>{item.name}</button>)}
      </div>
      <div className="terminal-log" aria-live="polite" aria-atomic="true" aria-label={`${scenarios[scenario].name} scenario steps`}>
        <div className="terminal-handoff"><span className="handoff-pulse" aria-hidden="true"/>ACTIVE HAND-OFF <b>{scenarios[scenario].target}</b></div>
        {scenarios[scenario].log.map((line, index) => <div className="terminal-row" key={`${scenario}-${line}`}><span>0{index + 1}</span><p>{line}</p><b>{index === scenarios[scenario].log.length - 1 ? "✓" : "—"}</b></div>)}
      </div>
      <p className="terminal-note">Illustrative simulation only · Not a live agent execution</p>
    </div>
  </div>;
}

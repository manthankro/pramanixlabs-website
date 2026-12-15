"use client";

import { View } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { AGENT_COUNT, TARGETS, moveAgents, type RenderModel } from "./AgentSwarm";
import type { MutableRefObject, RefObject } from "react";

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


export type AgentWebGLSceneProps = { modelRef: MutableRefObject<RenderModel>; track: RefObject<HTMLElement> };

export function AgentWebGLScene({ modelRef, track }: AgentWebGLSceneProps) {
  return <View className="agent-webgl-view" track={track}><WebGLSwarm modelRef={modelRef} /></View>;
}

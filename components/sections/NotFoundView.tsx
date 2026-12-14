"use client";

import { View } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

const COUNT = 12;

function FallingMarks() {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const scratch = useRef(new THREE.Object3D());
  const velocity = useRef(Array.from({ length: COUNT }, (_, index) => ({
    x: Math.sin(index * 3.1) * 0.17,
    y: 0.45 + (index % 4) * 0.08,
    spin: (index % 2 ? 1 : -1) * 0.5,
  })));
  const positions = useRef(Array.from({ length: COUNT }, (_, index) => ({
    x: Math.sin(index * 7.3) * 1.8,
    y: -1.4 + index * 0.25,
    rotation: index * 0.7,
  })));

  useFrame((_, delta) => {
    if (!mesh.current) return;
    const step = Math.min(delta, 0.04);
    for (let index = 0; index < COUNT; index += 1) {
      const item = velocity.current[index];
      const position = positions.current[index];
      position.x += item.x * step;
      position.y -= item.y * step;
      if (position.y < -1.6) position.y = 1.6;
      position.rotation += item.spin * step;
      scratch.current.position.set(position.x, position.y, 0);
      scratch.current.rotation.z = position.rotation;
      scratch.current.updateMatrix();
      mesh.current.setMatrixAt(index, scratch.current.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={mesh} args={[undefined, undefined, COUNT]}>
    <boxGeometry args={[0.15, 0.035, 0.025]} />
    <meshBasicMaterial color="#19C3E6" transparent opacity={0.58} />
  </instancedMesh>;
}


export type NotFoundViewProps = { track: React.RefObject<HTMLElement> };

export function NotFoundView({ track }: NotFoundViewProps) {
  return <View track={track} className="not-found-view"><FallingMarks /></View>;
}

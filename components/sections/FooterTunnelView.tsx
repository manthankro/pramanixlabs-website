"use client";

import { View } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

function TunnelRings() {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useRef(new THREE.Object3D());
  const rings = 28;

  useFrame(({ clock }) => {
    if (!mesh.current) return;
    const time = clock.elapsedTime;
    for (let index = 0; index < rings; index += 1) {
      const progress = (index / rings + (time * 0.075) % 1) % 1;
      const radius = 0.18 + progress * 2.6;
      dummy.current.position.set(0, 0, -progress * 4.6);
      dummy.current.rotation.z = progress * 0.18;
      dummy.current.scale.set(radius, radius * 0.45, 1);
      dummy.current.updateMatrix();
      mesh.current.setMatrixAt(index, dummy.current.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, rings]} frustumCulled={false}>
      <ringGeometry args={[0.985, 1, 4]} />
      <meshBasicMaterial color="#19C3E6" transparent opacity={0.36} side={THREE.DoubleSide} />
    </instancedMesh>
  );
}


export type FooterTunnelViewProps = { track: React.RefObject<HTMLElement> };

export function FooterTunnelView({ track }: FooterTunnelViewProps) {
  return <View track={track} className="footer-tunnel-view"><TunnelRings /></View>;
}

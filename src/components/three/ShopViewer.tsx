"use client";

import { Suspense, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, PresentationControls } from "@react-three/drei";
import InhaleJar from "./InhaleJar";
import Studio from "./Studio";

function Spinner({ cap, body, spinKey }: { cap: string; body: string; spinKey: string }) {
  const g = useRef<THREE.Group>(null!);
  const last = useRef(spinKey);
  const boost = useRef(0);
  useFrame((st, dt) => {
    if (last.current !== spinKey) {
      last.current = spinKey;
      boost.current = Math.PI * 2; // full turn when the scent changes
    }
    const step = boost.current * Math.min(1, dt * 4);
    boost.current -= step;
    g.current.rotation.y += step;
    g.current.position.y = Math.sin(st.clock.elapsedTime * 1.2) * 0.06;
  });
  return (
    <group ref={g}>
      <InhaleJar cap={cap} body={body} />
    </group>
  );
}

/** Drag-to-turn product viewer; the jar re-colours and spins on scent change. */
export default function ShopViewer({ cap, body, spinKey }: { cap: string; body: string; spinKey: string }) {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0.3, 7.5], fov: 32 }} gl={{ alpha: true, antialias: true }}>
      <Studio />
      <Suspense fallback={null}>
        <PresentationControls global snap polar={[-0.3, 0.3]} azimuth={[-Infinity, Infinity]} speed={1.4}>
          <group rotation={[0.12, -0.3, 0]} scale={0.78} position={[0, -0.15, 0]}>
            <Spinner cap={cap} body={body} spinKey={spinKey} />
          </group>
        </PresentationControls>
        <ContactShadows position={[0, -1.6, 0]} opacity={0.35} scale={6} blur={2.6} far={3} color="#10301c" />
      </Suspense>
    </Canvas>
  );
}

"use client";

import { Suspense, useEffect, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import InhaleJar from "./InhaleJar";
import Studio from "./Studio";

/** Animated by GSAP ScrollTrigger; read every frame and eased toward. */
export type JarState = {
  x: number; // fraction of viewport width from centre
  y: number; // fraction of viewport height from centre
  scale: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  lid: number; // lid lift above the jar, in jar units (0 = closed)
  lidTilt: number;
  bobPx?: number; // written by the scene: the jar's idle float in CSS pixels, so the hand can follow
};

// Body starts below the screen, lid far above it: they meet in the middle.
export const initialJarState = (): JarState => ({
  x: 0, y: -1.05, scale: 0.95, rotX: 0.26, rotY: 0, rotZ: 0, lid: 8.5, lidTilt: 0.18,
});

function Rig({ state, mouse }: { state: React.RefObject<JarState>; mouse: React.RefObject<{ x: number; y: number }> }) {
  const outer = useRef<THREE.Group>(null!);
  const inner = useRef<THREE.Group>(null!);
  const lid = useRef<THREE.Group>(null!);
  const { viewport, size } = useThree();
  const first = useRef(true);

  useFrame((st, dt) => {
    const s = state.current;
    const m = mouse.current;
    const t = st.clock.elapsedTime;
    const k = first.current ? 1 : 1 - Math.exp(-dt * 7);
    first.current = false;
    const L = THREE.MathUtils.lerp;
    const resp = Math.min(1, viewport.width / 2.4);

    const o = outer.current;
    o.position.x = L(o.position.x, s.x * viewport.width, k);
    const bob = Math.sin(t * 1.2) * 0.045;
    o.position.y = L(o.position.y, s.y * viewport.height + bob, k);
    s.bobPx = (bob * size.height) / viewport.height;
    o.scale.setScalar(L(o.scale.x, s.scale * resp, k));

    const r = inner.current.rotation;
    r.x = L(r.x, s.rotX - m.y * 0.06, k);
    r.y = L(r.y, s.rotY + m.x * 0.16, k);
    r.z = L(r.z, s.rotZ, k);

    const l = lid.current;
    l.position.y = L(l.position.y, s.lid, k);
    l.rotation.z = L(l.rotation.z, s.lidTilt * Math.min(1, s.lid), k);
  });

  return (
    <group ref={outer} position={[0, -6, 0]}>
      <group ref={inner}>
        <InhaleJar capRef={lid} />
      </group>
    </group>
  );
}

export default function HomeScene({ state }: { state: React.RefObject<JarState> }) {
  const mouse = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0, 8], fov: 35 }} gl={{ antialias: true, alpha: true }}>
      <Studio />
      <Suspense fallback={null}>
        <Rig state={state} mouse={mouse} />
      </Suspense>
    </Canvas>
  );
}

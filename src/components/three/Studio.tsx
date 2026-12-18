"use client";

import { Environment, Lightformer } from "@react-three/drei";

/** Soft studio lighting built from light panels: no HDR file to download. */
export default function Studio() {
  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 5, 5]} intensity={2.1} />
      <directionalLight position={[-5, 1, -2]} intensity={0.9} color="#d6f3ea" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 3, 6]} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={2.2} position={[-6, 0.5, 2]} rotation-y={Math.PI / 2} scale={[6, 8, 1]} color="#f4fff8" />
        <Lightformer form="rect" intensity={1.6} position={[6, 1, 0]} rotation-y={-Math.PI / 2} scale={[4, 8, 1]} color="#dff4ff" />
        <Lightformer form="ring" intensity={1.2} position={[0, -4, 3]} scale={3} color="#fff6c8" />
      </Environment>
    </>
  );
}

"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";

const v = (pts: [number, number][]) => pts.map(([x, y]) => new THREE.Vector2(x, y));

// Profiles revolved around the Y axis. Units: jar is ~3 tall, 1.8 wide.
const BODY = v([
  [0, -1.3], [0.78, -1.3], [0.87, -1.27], [0.9, -1.18], [0.9, 1.0], [0.88, 1.07], [0.82, 1.12],
]);
const CAP = v([
  [0, 1.1], [0.86, 1.1], [0.93, 1.14], [0.945, 1.22], [0.945, 1.6], [0.93, 1.69], [0.86, 1.74], [0, 1.75],
]);

export const LABEL_ARC = 1.9; // radians of the front label

/** Leaf shape shared by every 3D leaf in the site. */
export function makeLeafGeometry() {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0.42, 0.22, 0.4, 0.82, 0, 1.2);
  s.bezierCurveTo(-0.4, 0.82, -0.42, 0.22, 0, 0);
  const g = new THREE.ShapeGeometry(s, 24);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setZ(i, -x * x * 0.9 + Math.sin(y * 2.4) * 0.08); // cup + gentle wave
  }
  g.computeVertexNormals();
  return g;
}

export default function InhaleJar({
  cap = "#3aa82a",
  body = "#57c335",
  capRef,
}: {
  cap?: string;
  body?: string;
  /** lets a parent lift the lid off the jar */
  capRef?: React.Ref<THREE.Group>;
}) {
  const label = useTexture("/label.jpg");
  label.colorSpace = THREE.SRGBColorSpace;
  label.anisotropy = 8;

  const geo = useMemo(
    () => ({
      body: new THREE.LatheGeometry(BODY, 96),
      cap: new THREE.LatheGeometry(CAP, 96),
    }),
    [],
  );

  const mats = useMemo(
    () => ({
      body: new THREE.MeshPhysicalMaterial({ color: body, roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.12, side: THREE.DoubleSide }),
      cap: new THREE.MeshPhysicalMaterial({ color: cap, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.18, side: THREE.DoubleSide }),
    }),
    // initial colours only; changes are eased in useFrame
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const target = useMemo(() => ({ cap: new THREE.Color(cap), body: new THREE.Color(body) }), [cap, body]);

  useFrame((_, dt) => {
    const k = 1 - Math.exp(-dt * 5);
    mats.cap.color.lerp(target.cap, k);
    mats.body.color.lerp(target.body, k);
  });

  return (
    <group>
      <mesh geometry={geo.body} material={mats.body} />
      <group ref={capRef}>
        <mesh geometry={geo.cap} material={mats.cap} />
        {/* cap ridge */}
        <mesh position={[0, 1.2, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.948, 0.014, 8, 96]} />
          <meshStandardMaterial color="#1f6e22" roughness={0.4} />
        </mesh>
      </group>
      {/* screw threads, visible while the lid is off */}
      {[1.02, 1.07].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.835, 0.018, 8, 96]} />
          <meshStandardMaterial color="#2d7d27" roughness={0.35} />
        </mesh>
      ))}

      {/* wrap bands behind the printed label */}
      <mesh position={[0, 0.1625, 0]}>
        <cylinderGeometry args={[0.903, 0.903, 1.575, 96, 1, true]} />
        <meshPhysicalMaterial color="#f3da1d" roughness={0.42} clearcoat={0.5} />
      </mesh>
      <mesh position={[0, -0.8875, 0]}>
        <cylinderGeometry args={[0.903, 0.903, 0.525, 96, 1, true]} />
        <meshPhysicalMaterial color="#2c7d2b" roughness={0.42} clearcoat={0.5} />
      </mesh>

      {/* printed front label from the real packaging */}
      <mesh position={[0, -0.1, 0]}>
        <cylinderGeometry args={[0.908, 0.908, 2.1, 96, 1, true, -LABEL_ARC / 2, LABEL_ARC]} />
        <meshPhysicalMaterial map={label} roughness={0.34} clearcoat={0.7} clearcoatRoughness={0.2} />
      </mesh>
    </group>
  );
}

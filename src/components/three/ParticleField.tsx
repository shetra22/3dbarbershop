"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface ParticleFieldProps {
  count?: number;
  reducedMotion?: boolean;
}

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function ParticleField({
  count = 130,
  reducedMotion = false,
}: ParticleFieldProps) {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, baseX, colors, speeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const bx = new Float32Array(count);
    const col = new Float32Array(count * 3);
    const spd = new Float32Array(count);

    const goldColor = new THREE.Color("#C9A45C");
    const emeraldColor = new THREE.Color("#315A43");
    const ivoryColor = new THREE.Color("#E8E1D5");

    for (let i = 0; i < count; i++) {
      const r1 = pseudoRandom(i * 3 + 1);
      const r2 = pseudoRandom(i * 3 + 2);
      const r3 = pseudoRandom(i * 3 + 3);

      const angle = r1 * Math.PI * 2;
      const radius = 1.4 + r2 * 4.2;
      const xVal = Math.cos(angle) * radius;
      bx[i] = xVal;
      pos[i * 3] = xVal;
      pos[i * 3 + 1] = (r3 - 0.35) * 4.4;
      pos[i * 3 + 2] = Math.sin(angle) * radius - 0.4;

      spd[i] = 0.25 + pseudoRandom(i * 7 + 5) * 0.65;

      const mix = pseudoRandom(i * 11 + 9);
      const chosen =
        mix < 0.52 ? goldColor : mix < 0.84 ? emeraldColor : ivoryColor;
      col[i * 3] = chosen.r;
      col[i * 3 + 1] = chosen.g;
      col[i * 3 + 2] = chosen.b;
    }

    return { positions: pos, baseX: bx, colors: col, speeds: spd };
  }, [count]);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [positions, colors]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state, delta) => {
    if (reducedMotion || !pointsRef.current) return;
    const clampedDelta = Math.min(delta, 0.05);
    const posAttr = pointsRef.current.geometry.getAttribute(
      "position"
    ) as THREE.BufferAttribute;

    const elapsed = state.clock.elapsedTime;
    for (let i = 0; i < count; i++) {
      let y = posAttr.getY(i) + speeds[i] * 0.08 * clampedDelta;
      if (y > 2.8) y = -1.6;
      posAttr.setY(i, y);

      const xShift = Math.sin(elapsed * 0.35 + i * 0.7) * 0.035;
      posAttr.setX(i, baseX[i] + xShift);
    }
    posAttr.needsUpdate = true;
    pointsRef.current.rotation.y += clampedDelta * 0.025;
  });

  return (
    <points ref={pointsRef} geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        size={0.036}
        vertexColors
        transparent
        opacity={0.72}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}

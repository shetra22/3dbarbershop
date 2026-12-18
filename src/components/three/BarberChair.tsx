"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox, useGLTF } from "@react-three/drei";
import * as THREE from "three";

interface BarberChairProps {
  modelUrl?: string | null;
  reducedMotion?: boolean;
  isRotating?: boolean;
  pointerRef?: React.MutableRefObject<{ x: number; y: number }>;
  scrollProgressRef?: React.MutableRefObject<number>;
}

function GLBChair({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => scene.clone(), [scene]);
  return <primitive object={cloned} position={[0, -1.05, 0]} />;
}

/**
 * Generates a subtle procedural pebble-grain texture for luxury black leather.
 */
function createLeatherBumpTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);

  let seed = 42;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < 4200; i++) {
    const x = nextRand() * size;
    const y = nextRand() * size;
    const r = 0.8 + nextRand() * 1.8;
    const shade = Math.floor(105 + nextRand() * 50);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 4);
  return texture;
}

export function BarberChair({
  modelUrl = null,
  reducedMotion = false,
  isRotating = true,
  pointerRef,
  scrollProgressRef,
}: BarberChairProps) {
  const chairGroupRef = useRef<THREE.Group>(null);
  const entranceProgressRef = useRef(0);
  const turntableAngleRef = useRef(-0.48);

  const { materials, bumpTexture } = useMemo(() => {
    const leatherBump = createLeatherBumpTexture();

    const leather = new THREE.MeshStandardMaterial({
      color: "#121514",
      roughness: 0.42,
      metalness: 0.14,
      bumpMap: leatherBump ?? undefined,
      bumpScale: 0.0085,
    });

    const leatherAccent = new THREE.MeshStandardMaterial({
      color: "#1b201d",
      roughness: 0.36,
      metalness: 0.16,
      bumpMap: leatherBump ?? undefined,
      bumpScale: 0.006,
    });

    const chrome = new THREE.MeshStandardMaterial({
      color: "#e2e6e9",
      metalness: 0.97,
      roughness: 0.1,
    });

    const brushedSteel = new THREE.MeshStandardMaterial({
      color: "#adb6bb",
      metalness: 0.92,
      roughness: 0.24,
    });

    const gold = new THREE.MeshStandardMaterial({
      color: "#c9a45c",
      metalness: 0.94,
      roughness: 0.2,
    });

    const rubber = new THREE.MeshStandardMaterial({
      color: "#0b0d0c",
      roughness: 0.85,
      metalness: 0.05,
    });

    return {
      materials: { leather, leatherAccent, chrome, brushedSteel, gold, rubber },
      bumpTexture: leatherBump,
    };
  }, []);

  // Spun pedestal base profile
  const baseGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.62, 0),
      new THREE.Vector2(0.61, 0.03),
      new THREE.Vector2(0.54, 0.065),
      new THREE.Vector2(0.41, 0.095),
      new THREE.Vector2(0.24, 0.135),
      new THREE.Vector2(0.16, 0.19),
      new THREE.Vector2(0.145, 0.42),
      new THREE.Vector2(0.115, 0.44),
      new THREE.Vector2(0.01, 0.44),
    ];
    return new THREE.LatheGeometry(pts, 48);
  }, []);

  // Curved S-profile chrome armrests
  const armCurveGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.12, -0.34),
      new THREE.Vector3(0, 0.34, -0.26),
      new THREE.Vector3(0, 0.42, -0.02),
      new THREE.Vector3(0, 0.42, 0.36),
      new THREE.Vector3(0, 0.25, 0.43),
      new THREE.Vector3(0, 0.02, 0.36),
    ]);
    return new THREE.TubeGeometry(curve, 36, 0.032, 16, false);
  }, []);

  // Hydraulic pump pedal U-tube
  const pumpTubeGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.12, 0.18, -0.06),
      new THREE.Vector3(-0.24, 0.14, -0.32),
      new THREE.Vector3(0, 0.12, -0.39),
      new THREE.Vector3(0.24, 0.14, -0.32),
      new THREE.Vector3(0.12, 0.18, -0.06),
    ]);
    return new THREE.TubeGeometry(curve, 32, 0.017, 12, false);
  }, []);

  // Footrest support arms
  const footrestArmGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, -0.34, 0.06),
      new THREE.Vector3(0, -0.45, 0.26),
      new THREE.Vector3(0, -0.42, 0.46),
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.024, 12, false);
  }, []);

  useEffect(() => {
    return () => {
      baseGeo.dispose();
      armCurveGeo.dispose();
      pumpTubeGeo.dispose();
      footrestArmGeo.dispose();
      bumpTexture?.dispose();
      Object.values(materials).forEach((mat) => mat.dispose());
    };
  }, [baseGeo, armCurveGeo, pumpTubeGeo, footrestArmGeo, bumpTexture, materials]);

  useFrame((state, delta) => {
    if (!chairGroupRef.current) return;
    const clampedDelta = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    // Smooth floating entrance (0 -> 1 over ~1.45s)
    if (entranceProgressRef.current < 1) {
      entranceProgressRef.current = Math.min(1, entranceProgressRef.current + clampedDelta * 0.72);
    }
    const raw = entranceProgressRef.current;
    const easedEntrance = 1 - Math.pow(1 - raw, 3);

    // Continuous slow 360-degree turntable rotation (gentle even under reducedMotion unless paused)
    if (isRotating) {
      const rotSpeed = reducedMotion ? 0.07 : 0.22;
      turntableAngleRef.current += clampedDelta * rotSpeed;
    }

    const scrollVal = scrollProgressRef ? scrollProgressRef.current : 0;
    const pointerX = pointerRef ? pointerRef.current.x : 0;
    const pointerY = pointerRef ? pointerRef.current.y : 0;

    // Combine continuous 360° spin + scroll turn + subtle pointer parallax
    const targetRotY =
      turntableAngleRef.current +
      scrollVal * Math.PI * 0.55 +
      pointerX * 0.22;
    const targetRotX = pointerY * 0.045;

    chairGroupRef.current.rotation.y = THREE.MathUtils.lerp(
      chairGroupRef.current.rotation.y,
      targetRotY,
      clampedDelta * 4.2
    );
    chairGroupRef.current.rotation.x = THREE.MathUtils.lerp(
      chairGroupRef.current.rotation.x,
      targetRotX,
      clampedDelta * 3.5
    );

    // Floating entrance + gentle continuous levitation
    const floatOffset = reducedMotion ? 0 : Math.sin(t * 0.85) * 0.028 * easedEntrance;
    const entranceOffset = (1 - easedEntrance) * -0.45;
    chairGroupRef.current.position.y = -0.92 + entranceOffset + floatOffset;

    const s = 0.92 + easedEntrance * 0.08;
    chairGroupRef.current.scale.setScalar(s);
  });

  if (modelUrl) {
    return (
      <group ref={chairGroupRef} position={[0, -0.92, 0]} rotation={[0, -0.48, 0]}>
        <Suspense fallback={null}>
          <GLBChair url={modelUrl} />
        </Suspense>
      </group>
    );
  }

  const tuftPositions: Array<[number, number, number]> = [
    [-0.17, 1.32, -0.255],
    [0.17, 1.32, -0.255],
    [-0.17, 1.13, -0.255],
    [0.17, 1.13, -0.255],
    [0, 1.225, -0.252],
    [0, 1.41, -0.258],
  ];

  return (
    <group
      ref={chairGroupRef}
      position={[0, -0.92, 0]}
      rotation={[0, -0.48, 0]}
      name="procedural-barber-chair"
    >
      {/* 1. Heavy Spun-Chrome Hydraulic Base */}
      <mesh geometry={baseGeo} material={materials.chrome} castShadow receiveShadow />
      {/* Base champagne-gold trim ring */}
      <mesh material={materials.gold} position={[0, 0.036, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.585, 0.008, 12, 48]} />
      </mesh>

      {/* Inner chrome hydraulic piston */}
      <mesh material={materials.brushedSteel} position={[0, 0.56, 0]} castShadow>
        <cylinderGeometry args={[0.095, 0.11, 0.34, 32]} />
      </mesh>
      <mesh material={materials.chrome} position={[0, 0.72, 0]}>
        <cylinderGeometry args={[0.135, 0.135, 0.045, 32]} />
      </mesh>

      {/* Hydraulic foot pump pedal */}
      <mesh geometry={pumpTubeGeo} material={materials.chrome} />

      {/* 2. Seat Chassis & Brushed Steel Skirt */}
      <mesh material={materials.brushedSteel} position={[0, 0.78, 0.04]} castShadow>
        <boxGeometry args={[0.88, 0.11, 0.84]} />
      </mesh>
      {/* Brushed chrome side bands */}
      <RoundedBox
        args={[0.92, 0.12, 0.88]}
        radius={0.045}
        smoothness={4}
        material={materials.brushedSteel}
        position={[0, 0.77, 0.04]}
        castShadow
      />
      {/* Gold accent pinstripe around chassis */}
      <RoundedBox
        args={[0.93, 0.018, 0.89]}
        radius={0.008}
        smoothness={2}
        material={materials.gold}
        position={[0, 0.825, 0.04]}
      />

      {/* Side recline lever with champagne-gold knob */}
      <group position={[0.48, 0.84, -0.05]} rotation={[0.35, 0, -0.35]}>
        <mesh material={materials.chrome} position={[0, 0.14, 0]}>
          <cylinderGeometry args={[0.014, 0.018, 0.28, 14]} />
        </mesh>
        <mesh material={materials.gold} position={[0, 0.29, 0]}>
          <sphereGeometry args={[0.032, 18, 18]} />
        </mesh>
      </group>

      {/* 3. Main Upholstered Black Leather Seat Cushion */}
      <RoundedBox
        args={[0.86, 0.16, 0.82]}
        radius={0.065}
        smoothness={5}
        material={materials.leather}
        position={[0, 0.91, 0.05]}
        castShadow
        receiveShadow
      />
      {/* Seat front thigh bolster */}
      <mesh
        material={materials.leatherAccent}
        position={[0, 0.9, 0.42]}
        rotation={[0, 0, Math.PI / 2]}
        castShadow
      >
        <capsuleGeometry args={[0.078, 0.72, 10, 20]} />
      </mesh>
      {/* Seat channel stitching grooves */}
      {[-0.22, 0, 0.22].map((x) => (
        <mesh key={x} material={materials.rubber} position={[x, 0.992, 0.04]}>
          <boxGeometry args={[0.012, 0.008, 0.68]} />
        </mesh>
      ))}

      {/* 4. Reclined Tufted Backrest & Chrome Spine */}
      <group position={[0, 0.1, -0.04]} rotation={[-0.14, 0, 0]}>
        {/* Rear brushed chrome shell */}
        <RoundedBox
          args={[0.82, 0.78, 0.12]}
          radius={0.055}
          smoothness={4}
          material={materials.chrome}
          position={[0, 1.24, -0.37]}
          castShadow
        />
        {/* Primary tufted black leather backrest */}
        <RoundedBox
          args={[0.8, 0.74, 0.16]}
          radius={0.07}
          smoothness={5}
          material={materials.leather}
          position={[0, 1.24, -0.32]}
          castShadow
          receiveShadow
        />
        {/* Side leather wings */}
        {[-0.37, 0.37].map((x) => (
          <RoundedBox
            key={x}
            args={[0.13, 0.68, 0.18]}
            radius={0.055}
            smoothness={4}
            material={materials.leatherAccent}
            position={[x, 1.24, -0.28]}
            castShadow
          />
        ))}
        {/* Tuft buttons */}
        {tuftPositions.map((pos, idx) => (
          <mesh key={idx} material={materials.leatherAccent} position={pos}>
            <sphereGeometry args={[0.022, 12, 12]} />
          </mesh>
        ))}

        {/* Articulated Headrest Chrome Posts */}
        {[-0.11, 0.11].map((x) => (
          <mesh key={x} material={materials.chrome} position={[x, 1.69, -0.34]} castShadow>
            <cylinderGeometry args={[0.018, 0.018, 0.26, 16]} />
          </mesh>
        ))}
        {/* Contoured Leather Headrest Pillow */}
        <RoundedBox
          args={[0.38, 0.19, 0.14]}
          radius={0.065}
          smoothness={5}
          material={materials.leather}
          position={[0, 1.85, -0.32]}
          castShadow
        />
        <mesh material={materials.gold} position={[0, 1.755, -0.32]}>
          <boxGeometry args={[0.24, 0.012, 0.145]} />
        </mesh>
      </group>

      {/* 5. Sculpted Chrome Armrests & Padded Leather Caps */}
      {[-0.47, 0.47].map((x) => (
        <group key={x} position={[x, 0.78, 0.02]}>
          <mesh geometry={armCurveGeo} material={materials.chrome} castShadow />
          <RoundedBox
            args={[0.13, 0.068, 0.56]}
            radius={0.03}
            smoothness={4}
            material={materials.leather}
            position={[0, 0.455, 0.13]}
            castShadow
          />
          {/* Rear towel/bracket bar on arm */}
          <mesh material={materials.gold} position={[x > 0 ? 0.038 : -0.038, 0.26, 0.12]}>
            <cylinderGeometry args={[0.008, 0.008, 0.34, 10]} />
          </mesh>
        </group>
      ))}

      {/* 6. Cast-Chrome Apron, Calf Rest & Articulated Footrest */}
      <group position={[0, 0.72, 0.46]}>
        {/* Calf pad frame */}
        <RoundedBox
          args={[0.66, 0.28, 0.08]}
          radius={0.025}
          smoothness={3}
          material={materials.chrome}
          position={[0, -0.18, 0.02]}
          rotation={[0.08, 0, 0]}
          castShadow
        />
        {/* Leather calf pad */}
        <RoundedBox
          args={[0.52, 0.21, 0.075]}
          radius={0.03}
          smoothness={4}
          material={materials.leather}
          position={[0, -0.18, 0.045]}
          rotation={[0.08, 0, 0]}
          castShadow
        />
        {/* Filigree gold crossbar detail */}
        <mesh material={materials.gold} position={[0, -0.055, 0.035]}>
          <boxGeometry args={[0.58, 0.018, 0.04]} />
        </mesh>
        <mesh material={materials.gold} position={[0, -0.305, 0.01]}>
          <boxGeometry args={[0.58, 0.018, 0.04]} />
        </mesh>

        {/* Left & Right Footrest Support Arms */}
        {[-0.31, 0.31].map((x) => (
          <mesh
            key={x}
            geometry={footrestArmGeo}
            material={materials.chrome}
            position={[x, 0, 0]}
            castShadow
          />
        ))}

        {/* Angled Cast Footrest Plate */}
        <group position={[0, -0.43, 0.38]} rotation={[0.16, 0, 0]}>
          <RoundedBox
            args={[0.7, 0.045, 0.32]}
            radius={0.018}
            smoothness={3}
            material={materials.chrome}
            castShadow
          />
          <RoundedBox
            args={[0.62, 0.048, 0.24]}
            radius={0.012}
            smoothness={2}
            material={materials.rubber}
            position={[0, 0.01, 0]}
          />
        </group>

        {/* Tilted Toe Rest Bar */}
        <group position={[0, -0.35, 0.56]} rotation={[0.58, 0, 0]}>
          <RoundedBox
            args={[0.66, 0.14, 0.055]}
            radius={0.022}
            smoothness={4}
            material={materials.chrome}
            castShadow
          />
          <RoundedBox
            args={[0.58, 0.11, 0.058]}
            radius={0.02}
            smoothness={4}
            material={materials.leather}
            position={[0, 0, 0.012]}
          />
        </group>

        {/* Front rubber floor stabilizer pegs */}
        {[-0.24, 0.24].map((x) => (
          <group key={x} position={[x, -0.56, 0.32]}>
            <mesh material={materials.brushedSteel} position={[0, 0.06, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 0.12, 10]} />
            </mesh>
            <mesh material={materials.rubber} position={[0, 0, 0]}>
              <cylinderGeometry args={[0.032, 0.036, 0.025, 16]} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

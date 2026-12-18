"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

export type BarberToolId = "scissors" | "clippers" | "comb" | "razor";

interface BarberToolsProps {
  modelUrl?: string | null;
  reducedMotion?: boolean;
  visible?: boolean;
  scrollProgressRef?: React.MutableRefObject<number>;
  hoveredTool?: BarberToolId | null;
  onHoverTool?: (tool: BarberToolId | null) => void;
}

function GLBTools({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => scene.clone(), [scene]);
  return <primitive object={cloned} />;
}

interface ToolPoseConfig {
  entryOffset: [number, number, number];
  targetPos: [number, number, number];
  targetRot: [number, number, number];
  floatPhase: number;
  floatAmp: number;
}

const TOOL_POSES: Record<BarberToolId, ToolPoseConfig> = {
  scissors: {
    entryOffset: [-2.4, 1.4, -0.9],
    targetPos: [-0.72, 0.44, 0.16],
    targetRot: [0.14, 0.28, 0.42],
    floatPhase: 0.2,
    floatAmp: 0.045,
  },
  clippers: {
    entryOffset: [2.6, 0.85, -0.7],
    targetPos: [0.88, 0.12, 0.08],
    targetRot: [0.12, -0.45, -0.14],
    floatPhase: 1.5,
    floatAmp: 0.04,
  },
  comb: {
    entryOffset: [-2.2, -1.35, 0.8],
    targetPos: [-0.32, -0.18, 0.36],
    targetRot: [0.08, 0.22, 0.52],
    floatPhase: 2.7,
    floatAmp: 0.038,
  },
  razor: {
    entryOffset: [2.3, -1.45, 0.95],
    targetPos: [0.14, -0.56, 0.44],
    targetRot: [-0.1, -0.18, -0.08],
    floatPhase: 3.9,
    floatAmp: 0.036,
  },
};

function updateToolTransform(
  group: THREE.Group,
  pose: ToolPoseConfig,
  assembly: number,
  t: number,
  delta: number,
  isHovered: boolean,
  reducedMotion: boolean,
  hoverSpinRef: React.MutableRefObject<number>,
  baseScale: number
) {
  const eased = 1 - Math.pow(1 - Math.max(0, Math.min(1, assembly)), 3);
  const inv = 1 - eased;

  const floatY = reducedMotion
    ? 0
    : Math.sin(t * 1.05 + pose.floatPhase) * pose.floatAmp * eased;
  const floatX = reducedMotion
    ? 0
    : Math.cos(t * 0.72 + pose.floatPhase) * 0.025 * eased;

  const targetX = pose.targetPos[0] + pose.entryOffset[0] * inv + floatX;
  const targetY = pose.targetPos[1] + pose.entryOffset[1] * inv + floatY;
  const targetZ = pose.targetPos[2] + pose.entryOffset[2] * inv;

  group.position.x = THREE.MathUtils.lerp(group.position.x, targetX, delta * 5.2);
  group.position.y = THREE.MathUtils.lerp(group.position.y, targetY, delta * 5.2);
  group.position.z = THREE.MathUtils.lerp(group.position.z, targetZ, delta * 5.2);

  if (isHovered) {
    hoverSpinRef.current += delta * 1.65;
  } else {
    hoverSpinRef.current = THREE.MathUtils.lerp(hoverSpinRef.current, 0, delta * 3.5);
  }

  const slowSpinY = reducedMotion ? 0 : Math.sin(t * 0.48 + pose.floatPhase) * 0.24;
  const slowTiltZ = reducedMotion ? 0 : Math.cos(t * 0.55 + pose.floatPhase) * 0.06;

  group.rotation.x = THREE.MathUtils.lerp(
    group.rotation.x,
    pose.targetRot[0] + inv * 0.45 + (isHovered ? 0.14 : 0),
    delta * 4.5
  );
  group.rotation.y = THREE.MathUtils.lerp(
    group.rotation.y,
    pose.targetRot[1] + slowSpinY + hoverSpinRef.current + inv * 0.85,
    delta * 4.5
  );
  group.rotation.z = THREE.MathUtils.lerp(
    group.rotation.z,
    pose.targetRot[2] + slowTiltZ + inv * -0.45,
    delta * 4.5
  );

  const targetScale = baseScale * (isHovered ? 1.09 : 1.0);
  group.scale.setScalar(THREE.MathUtils.lerp(group.scale.x, targetScale, delta * 6));
}

/**
 * 1. Sculpted Japanese Cobalt-Steel Barber Scissors
 */
function SculptedScissors({
  reducedMotion,
  assemblyRef,
  hoveredTool,
  onHoverTool,
}: {
  reducedMotion: boolean;
  assemblyRef: React.MutableRefObject<number>;
  hoveredTool: BarberToolId | null;
  onHoverTool?: (tool: BarberToolId | null) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const bladeARef = useRef<THREE.Group>(null);
  const bladeBRef = useRef<THREE.Group>(null);
  const hoverSpinRef = useRef(0);

  const { steelMat, satinSteelMat, goldMat } = useMemo(() => {
    return {
      steelMat: new THREE.MeshStandardMaterial({
        color: "#e2e6ea",
        metalness: 0.97,
        roughness: 0.11,
      }),
      satinSteelMat: new THREE.MeshStandardMaterial({
        color: "#b4bcc2",
        metalness: 0.92,
        roughness: 0.24,
      }),
      goldMat: new THREE.MeshStandardMaterial({
        color: "#c9a45c",
        metalness: 0.94,
        roughness: 0.18,
      }),
    };
  }, []);

  const bladeGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.04, 0.018);
    shape.quadraticCurveTo(0.18, 0.024, 0.46, 0.008);
    shape.lineTo(0.54, 0.002);
    shape.lineTo(0.49, -0.011);
    shape.quadraticCurveTo(0.2, -0.016, -0.04, -0.018);
    shape.closePath();

    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.009,
      bevelEnabled: true,
      bevelThickness: 0.0025,
      bevelSize: 0.002,
      bevelSegments: 3,
    });
  }, []);

  const shankAGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.03, 0.0, 0.004),
      new THREE.Vector3(-0.14, 0.018, 0.004),
      new THREE.Vector3(-0.22, 0.048, 0.004),
    ]);
    return new THREE.TubeGeometry(curve, 20, 0.011, 12, false);
  }, []);

  const shankBGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.03, 0.0, 0.014),
      new THREE.Vector3(-0.14, -0.018, 0.014),
      new THREE.Vector3(-0.23, -0.048, 0.014),
    ]);
    return new THREE.TubeGeometry(curve, 20, 0.011, 12, false);
  }, []);

  const tangGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.295, -0.068, 0.014),
      new THREE.Vector3(-0.34, -0.09, 0.014),
      new THREE.Vector3(-0.37, -0.078, 0.014),
    ]);
    return new THREE.TubeGeometry(curve, 14, 0.007, 10, false);
  }, []);

  useEffect(() => {
    return () => {
      bladeGeo.dispose();
      shankAGeo.dispose();
      shankBGeo.dispose();
      tangGeo.dispose();
      steelMat.dispose();
      satinSteelMat.dispose();
      goldMat.dispose();
    };
  }, [bladeGeo, shankAGeo, shankBGeo, tangGeo, steelMat, satinSteelMat, goldMat]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const clamped = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const isHovered = hoveredTool === "scissors";

    updateToolTransform(
      groupRef.current,
      TOOL_POSES.scissors,
      assemblyRef.current,
      t,
      clamped,
      isHovered,
      reducedMotion,
      hoverSpinRef,
      1.32
    );

    const snipSpeed = isHovered ? 2.8 : 1.35;
    const openAngle = reducedMotion
      ? 0.18
      : 0.14 + (Math.sin(t * snipSpeed) * 0.5 + 0.5) * 0.16;
    if (bladeARef.current) bladeARef.current.rotation.z = openAngle;
    if (bladeBRef.current) bladeBRef.current.rotation.z = -openAngle;
  });

  return (
    <group
      ref={groupRef}
      position={[-2.2, 1.4, -0.5]}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHoverTool?.("scissors");
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        onHoverTool?.(null);
      }}
    >
      {/* Upper blade & finger ring */}
      <group ref={bladeARef} rotation={[0, 0, 0.18]}>
        <mesh geometry={bladeGeo} material={steelMat} castShadow />
        <mesh geometry={shankAGeo} material={satinSteelMat} castShadow />
        <mesh material={steelMat} position={[-0.265, 0.06, 0.004]} castShadow>
          <torusGeometry args={[0.048, 0.011, 16, 32]} />
        </mesh>
        <mesh material={goldMat} position={[-0.265, 0.06, 0.004]}>
          <torusGeometry args={[0.039, 0.0035, 10, 28]} />
        </mesh>
      </group>

      {/* Lower blade, thumb ring & pinky tang */}
      <group ref={bladeBRef} rotation={[0, 0, -0.18]}>
        <mesh
          geometry={bladeGeo}
          material={steelMat}
          position={[0, 0, 0.01]}
          scale={[1, -1, 1]}
          castShadow
        />
        <mesh geometry={shankBGeo} material={satinSteelMat} castShadow />
        <mesh material={steelMat} position={[-0.27, -0.062, 0.014]} castShadow>
          <torusGeometry args={[0.048, 0.011, 16, 32]} />
        </mesh>
        <mesh material={goldMat} position={[-0.27, -0.062, 0.014]}>
          <torusGeometry args={[0.039, 0.0035, 10, 28]} />
        </mesh>
        <mesh geometry={tangGeo} material={satinSteelMat} castShadow />
      </group>

      {/* Champagne-gold jewel tension screw */}
      <mesh material={goldMat} position={[0, 0, 0.009]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.026, 24]} />
      </mesh>
      <mesh material={steelMat} position={[0, 0, 0.01]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.029, 16]} />
      </mesh>
    </group>
  );
}

/**
 * 2. Sculpted Cordless Electric Hair Clippers (Lathe body + extruded faceplate + toothed blade)
 */
function SculptedClipper({
  reducedMotion,
  assemblyRef,
  hoveredTool,
  onHoverTool,
}: {
  reducedMotion: boolean;
  assemblyRef: React.MutableRefObject<number>;
  hoveredTool: BarberToolId | null;
  onHoverTool?: (tool: BarberToolId | null) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const teethRef = useRef<THREE.InstancedMesh>(null);
  const hoverSpinRef = useRef(0);
  const toothCount = 19;

  const { matteBodyMat, goldMat, chromeMat, darkRubberMat } = useMemo(() => {
    return {
      matteBodyMat: new THREE.MeshStandardMaterial({
        color: "#141816",
        metalness: 0.42,
        roughness: 0.46,
      }),
      goldMat: new THREE.MeshStandardMaterial({
        color: "#c9a45c",
        metalness: 0.94,
        roughness: 0.2,
      }),
      chromeMat: new THREE.MeshStandardMaterial({
        color: "#dde2e6",
        metalness: 0.96,
        roughness: 0.14,
      }),
      darkRubberMat: new THREE.MeshStandardMaterial({
        color: "#090b0a",
        metalness: 0.1,
        roughness: 0.78,
      }),
    };
  }, []);

  // Ergonomic lathed clipper chassis (tapered grip waist + flared neck + rounded base)
  const bodyGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.001, -0.24),
      new THREE.Vector2(0.056, -0.238),
      new THREE.Vector2(0.068, -0.21),
      new THREE.Vector2(0.062, -0.11),
      new THREE.Vector2(0.058, -0.01),
      new THREE.Vector2(0.067, 0.09),
      new THREE.Vector2(0.076, 0.18),
      new THREE.Vector2(0.072, 0.22),
      new THREE.Vector2(0.001, 0.225),
    ];
    return new THREE.LatheGeometry(pts, 36);
  }, []);

  // Contoured front gold faceplate
  const faceplateGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.042, -0.05);
    shape.quadraticCurveTo(-0.048, 0.05, -0.038, 0.14);
    shape.quadraticCurveTo(0, 0.165, 0.038, 0.14);
    shape.quadraticCurveTo(0.048, 0.05, 0.042, -0.05);
    shape.quadraticCurveTo(0, -0.07, -0.042, -0.05);

    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.018,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.005,
      bevelSegments: 3,
    });
  }, []);

  // Side taper lever paddle
  const leverGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(-0.016, 0.06, -0.022, 0.115);
    shape.quadraticCurveTo(-0.008, 0.125, 0.008, 0.11);
    shape.quadraticCurveTo(0.012, 0.05, 0.01, 0);
    shape.closePath();

    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.014,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 2,
    });
  }, []);

  // Blade housing wedge
  const bladeBaseGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.078, 0);
    shape.lineTo(0.078, 0);
    shape.lineTo(0.074, 0.055);
    shape.lineTo(-0.074, 0.055);
    shape.closePath();

    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.024,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 2,
    });
  }, []);

  useEffect(() => {
    if (!teethRef.current) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < toothCount; i++) {
      const x = -0.068 + (i / (toothCount - 1)) * 0.136;
      dummy.position.set(x, 0.278, 0.012);
      dummy.rotation.set(0.22, 0, 0);
      dummy.updateMatrix();
      teethRef.current.setMatrixAt(i, dummy.matrix);
    }
    teethRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  useEffect(() => {
    return () => {
      bodyGeo.dispose();
      faceplateGeo.dispose();
      leverGeo.dispose();
      bladeBaseGeo.dispose();
      matteBodyMat.dispose();
      goldMat.dispose();
      chromeMat.dispose();
      darkRubberMat.dispose();
    };
  }, [bodyGeo, faceplateGeo, leverGeo, bladeBaseGeo, matteBodyMat, goldMat, chromeMat, darkRubberMat]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const clamped = Math.min(delta, 0.05);
    updateToolTransform(
      groupRef.current,
      TOOL_POSES.clippers,
      assemblyRef.current,
      state.clock.elapsedTime,
      clamped,
      hoveredTool === "clippers",
      reducedMotion,
      hoverSpinRef,
      1.38
    );
  });

  return (
    <group
      ref={groupRef}
      position={[2.4, 0.9, -0.5]}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHoverTool?.("clippers");
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        onHoverTool?.(null);
      }}
    >
      {/* Ergonomic lathed body */}
      <mesh geometry={bodyGeo} material={matteBodyMat} castShadow />

      {/* Champagne-gold base trim collar & hanging loop */}
      <mesh material={goldMat} position={[0, -0.228, 0]}>
        <cylinderGeometry args={[0.066, 0.06, 0.026, 32]} />
      </mesh>
      <mesh material={goldMat} position={[0, -0.255, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.016, 0.004, 10, 20]} />
      </mesh>

      {/* Ribbed grip rings */}
      {[-0.14, -0.105, -0.07].map((y) => (
        <mesh key={y} material={darkRubberMat} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.062, 0.004, 8, 28]} />
        </mesh>
      ))}

      {/* Sculpted gold faceplate & power switch */}
      <mesh geometry={faceplateGeo} material={goldMat} position={[0, 0.04, 0.054]} castShadow />
      <mesh material={darkRubberMat} position={[0, 0.045, 0.075]}>
        <capsuleGeometry args={[0.013, 0.024, 6, 14]} />
      </mesh>

      {/* Gold side taper lever */}
      <mesh
        geometry={leverGeo}
        material={goldMat}
        position={[-0.078, 0.06, 0.01]}
        rotation={[0, 0, 0.16]}
      />
      <mesh material={goldMat} position={[-0.072, 0.065, 0.016]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.012, 0.012, 0.02, 16]} />
      </mesh>

      {/* Precision steel fade blade assembly */}
      <mesh
        geometry={bladeBaseGeo}
        material={chromeMat}
        position={[0, 0.215, 0.002]}
        rotation={[0.22, 0, 0]}
        castShadow
      />
      <instancedMesh
        ref={teethRef}
        args={[undefined, undefined, toothCount]}
        material={chromeMat}
      >
        <capsuleGeometry args={[0.0024, 0.018, 4, 8]} />
      </instancedMesh>
    </group>
  );
}

/**
 * 3. Sculpted Black Carbon Barber Comb (with perforated grip spine & dual-pitch tapered teeth)
 */
function SculptedComb({
  reducedMotion,
  assemblyRef,
  hoveredTool,
  onHoverTool,
}: {
  reducedMotion: boolean;
  assemblyRef: React.MutableRefObject<number>;
  hoveredTool: BarberToolId | null;
  onHoverTool?: (tool: BarberToolId | null) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const teethRef = useRef<THREE.InstancedMesh>(null);
  const hoverSpinRef = useRef(0);
  const toothCount = 40;

  const { carbonMat, goldMat } = useMemo(() => {
    return {
      carbonMat: new THREE.MeshStandardMaterial({
        color: "#2b322f",
        metalness: 0.58,
        roughness: 0.24,
      }),
      goldMat: new THREE.MeshStandardMaterial({
        color: "#c9a45c",
        metalness: 0.94,
        roughness: 0.2,
      }),
    };
  }, []);

  // Perforated barber comb spine with circular Y.S. Park-inspired cutouts
  const spineGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.44, 0.006);
    shape.quadraticCurveTo(-0.45, 0.036, -0.41, 0.038);
    shape.lineTo(0.41, 0.031);
    shape.quadraticCurveTo(0.445, 0.028, 0.44, 0.006);
    shape.closePath();

    for (let i = 0; i < 9; i++) {
      const cx = -0.34 + i * 0.082;
      const hole = new THREE.Path();
      hole.absarc(cx, 0.021, 0.0068, 0, Math.PI * 2, true);
      shape.holes.push(hole);
    }

    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.002,
      bevelSegments: 2,
    });
  }, []);

  useEffect(() => {
    if (!teethRef.current) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < toothCount; i++) {
      const ratio = i / (toothCount - 1);
      const x = -0.4 + ratio * 0.8;
      // Shorter parting tooth at the start + gentle taper across length
      const heightScale = i === 1 ? 0.65 : 1 - ratio * 0.22;
      dummy.position.set(x, -0.048 * heightScale + 0.006, 0.006);
      dummy.scale.set(1, heightScale, 1);
      dummy.updateMatrix();
      teethRef.current.setMatrixAt(i, dummy.matrix);
    }
    teethRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  useEffect(() => {
    return () => {
      spineGeo.dispose();
      carbonMat.dispose();
      goldMat.dispose();
    };
  }, [spineGeo, carbonMat, goldMat]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const clamped = Math.min(delta, 0.05);
    updateToolTransform(
      groupRef.current,
      TOOL_POSES.comb,
      assemblyRef.current,
      state.clock.elapsedTime,
      clamped,
      hoveredTool === "comb",
      reducedMotion,
      hoverSpinRef,
      1.26
    );
  });

  return (
    <group
      ref={groupRef}
      position={[-2.2, -1.2, 0.6]}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHoverTool?.("comb");
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        onHoverTool?.(null);
      }}
    >
      <mesh geometry={spineGeo} material={carbonMat} castShadow />
      {/* End guard teeth */}
      <mesh material={carbonMat} position={[-0.422, -0.048, 0.006]}>
        <capsuleGeometry args={[0.008, 0.09, 6, 12]} />
      </mesh>
      <mesh material={carbonMat} position={[0.422, -0.037, 0.006]}>
        <capsuleGeometry args={[0.007, 0.072, 6, 12]} />
      </mesh>
      {/* Subtle champagne-gold craftsmanship inlay */}
      <mesh material={goldMat} position={[-0.39, 0.021, 0.014]}>
        <cylinderGeometry args={[0.005, 0.005, 0.004, 14]} />
      </mesh>
      <mesh material={goldMat} position={[0.02, 0.036, 0.006]}>
        <boxGeometry args={[0.74, 0.003, 0.004]} />
      </mesh>
      {/* Instanced tapered teeth */}
      <instancedMesh
        ref={teethRef}
        args={[undefined, undefined, toothCount]}
        material={carbonMat}
      >
        <capsuleGeometry args={[0.0034, 0.092, 4, 8]} />
      </instancedMesh>
    </group>
  );
}

/**
 * 4. Sculpted Heritage Straight Razor (curved ebony scales, brass pins, hollow-ground steel blade)
 */
function SculptedStraightRazor({
  reducedMotion,
  assemblyRef,
  hoveredTool,
  onHoverTool,
}: {
  reducedMotion: boolean;
  assemblyRef: React.MutableRefObject<number>;
  hoveredTool: BarberToolId | null;
  onHoverTool?: (tool: BarberToolId | null) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const bladePivotRef = useRef<THREE.Group>(null);
  const hoverSpinRef = useRef(0);

  const { ebonyMat, bladeSteelMat, brassMat } = useMemo(() => {
    return {
      ebonyMat: new THREE.MeshStandardMaterial({
        color: "#3a291c",
        metalness: 0.24,
        roughness: 0.34,
      }),
      bladeSteelMat: new THREE.MeshStandardMaterial({
        color: "#eef2f5",
        metalness: 0.98,
        roughness: 0.08,
      }),
      brassMat: new THREE.MeshStandardMaterial({
        color: "#c9a45c",
        metalness: 0.94,
        roughness: 0.2,
      }),
    };
  }, []);

  // Curved ebony scales silhouette
  const scaleGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.34, -0.008);
    shape.quadraticCurveTo(-0.14, -0.042, 0.14, -0.026);
    shape.quadraticCurveTo(0.28, -0.015, 0.34, 0.0);
    shape.quadraticCurveTo(0.35, 0.022, 0.32, 0.032);
    shape.quadraticCurveTo(0.12, 0.018, -0.14, 0.006);
    shape.quadraticCurveTo(-0.32, 0.026, -0.35, 0.014);
    shape.closePath();

    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.008,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 3,
    });
  }, []);

  // Hollow-ground steel razor blade + tang
  const bladeGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.012);
    shape.lineTo(0.13, -0.008);
    shape.quadraticCurveTo(0.15, -0.028, 0.175, -0.032);
    shape.lineTo(0.52, -0.032);
    shape.quadraticCurveTo(0.545, -0.012, 0.525, 0.028);
    shape.lineTo(0.14, 0.024);
    shape.quadraticCurveTo(0.08, 0.018, 0, 0.012);
    shape.quadraticCurveTo(-0.075, 0.022, -0.11, 0.038);
    shape.quadraticCurveTo(-0.09, 0.012, -0.04, 0.004);
    shape.closePath();

    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.007,
      bevelEnabled: true,
      bevelThickness: 0.002,
      bevelSize: 0.002,
      bevelSegments: 2,
    });
  }, []);

  useEffect(() => {
    return () => {
      scaleGeo.dispose();
      bladeGeo.dispose();
      ebonyMat.dispose();
      bladeSteelMat.dispose();
      brassMat.dispose();
    };
  }, [scaleGeo, bladeGeo, ebonyMat, bladeSteelMat, brassMat]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const clamped = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const isHovered = hoveredTool === "razor";

    updateToolTransform(
      groupRef.current,
      TOOL_POSES.razor,
      assemblyRef.current,
      t,
      clamped,
      isHovered,
      reducedMotion,
      hoverSpinRef,
      1.28
    );

    if (bladePivotRef.current) {
      const targetOpen = reducedMotion
        ? 2.42
        : 2.38 + Math.sin(t * 0.9) * 0.14 + (isHovered ? 0.25 : 0);
      bladePivotRef.current.rotation.z = THREE.MathUtils.lerp(
        bladePivotRef.current.rotation.z,
        targetOpen,
        clamped * 4
      );
    }
  });

  return (
    <group
      ref={groupRef}
      position={[2.2, -1.3, 0.7]}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHoverTool?.("razor");
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        onHoverTool?.(null);
      }}
    >
      {/* Front & back curved ebony scales */}
      <mesh geometry={scaleGeo} material={ebonyMat} position={[0, 0, -0.014]} castShadow />
      <mesh geometry={scaleGeo} material={ebonyMat} position={[0, 0, 0.014]} castShadow />

      {/* Brass tail spacer & rivet pins */}
      <mesh material={brassMat} position={[-0.31, 0.005, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.007, 0.007, 0.04, 16]} />
      </mesh>
      <mesh material={brassMat} position={[0.31, 0.012, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.042, 16]} />
      </mesh>

      {/* Articulated steel razor blade */}
      <group ref={bladePivotRef} position={[0.31, 0.012, -0.003]} rotation={[0, 0, 2.38]}>
        <mesh geometry={bladeGeo} material={bladeSteelMat} castShadow />
      </group>
    </group>
  );
}

export function BarberTools({
  modelUrl = null,
  reducedMotion = false,
  visible = true,
  scrollProgressRef,
  hoveredTool = null,
  onHoverTool,
}: BarberToolsProps) {
  const clusterRef = useRef<THREE.Group>(null);
  const assemblyRef = useRef(0);
  const fallbackScrollRef = useRef(0.75);
  const activeScrollRef = scrollProgressRef ?? fallbackScrollRef;

  useFrame((state, delta) => {
    const clamped = Math.min(delta, 0.05);
    // Combine mount reveal and scroll progress so tools assemble cleanly into view
    const targetAssembly = Math.max(0.15, Math.min(1, activeScrollRef.current * 1.45));
    assemblyRef.current = THREE.MathUtils.lerp(assemblyRef.current, targetAssembly, clamped * 3.8);

    if (clusterRef.current && !reducedMotion) {
      const scrollTurn = (activeScrollRef.current - 0.5) * 0.48;
      clusterRef.current.rotation.y = THREE.MathUtils.lerp(
        clusterRef.current.rotation.y,
        scrollTurn + Math.sin(state.clock.elapsedTime * 0.25) * 0.08,
        clamped * 3
      );
    }
  });

  if (!visible) return null;

  if (modelUrl) {
    return (
      <Suspense fallback={null}>
        <GLBTools url={modelUrl} />
      </Suspense>
    );
  }

  return (
    <group ref={clusterRef} name="barber-tools-cluster">
      <SculptedScissors
        reducedMotion={reducedMotion}
        assemblyRef={assemblyRef}
        hoveredTool={hoveredTool}
        onHoverTool={onHoverTool}
      />
      <SculptedClipper
        reducedMotion={reducedMotion}
        assemblyRef={assemblyRef}
        hoveredTool={hoveredTool}
        onHoverTool={onHoverTool}
      />
      <SculptedComb
        reducedMotion={reducedMotion}
        assemblyRef={assemblyRef}
        hoveredTool={hoveredTool}
        onHoverTool={onHoverTool}
      />
      <SculptedStraightRazor
        reducedMotion={reducedMotion}
        assemblyRef={assemblyRef}
        hoveredTool={hoveredTool}
        onHoverTool={onHoverTool}
      />
    </group>
  );
}

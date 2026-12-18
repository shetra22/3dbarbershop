"use client";

import React, { Component, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";
import { BarberChair } from "@/components/three/BarberChair";
import { ParticleField } from "@/components/three/ParticleField";
import { useSafeReducedMotion } from "@/lib/use-safe-reduced-motion";
import {
  useIsClient,
  useIsMobileViewport,
  useWebGLSupport,
} from "@/lib/use-client-env";

gsap.registerPlugin(ScrollTrigger);

export type CameraPreset = "studio" | "profile" | "detail";

interface ModelManifest {
  chair: string | null;
  tools: string | null;
}

interface BarberSceneProps {
  cameraPreset?: CameraPreset;
  isRotating?: boolean;
}

class SceneErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function CinematicCameraRig({
  preset,
  reducedMotion,
  pointerRef,
  scrollProgressRef,
}: {
  preset: CameraPreset;
  reducedMotion: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  scrollProgressRef: React.MutableRefObject<number>;
}) {
  const lookAtTarget = useRef(new THREE.Vector3(-0.35, 0.24, 0));

  useFrame((state, delta) => {
    const clampedDelta = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const scrollP = scrollProgressRef.current;

    let baseX = 0.92;
    let baseY = 0.72;
    let baseZ = 3.55;
    let targetX = -0.38;
    let targetY = 0.22;

    if (preset === "profile") {
      baseX = 2.45;
      baseY = 0.65;
      baseZ = 2.65;
      targetX = -0.18;
      targetY = 0.28;
    } else if (preset === "detail") {
      baseX = 0.45;
      baseY = 1.05;
      baseZ = 2.35;
      targetX = 0.05;
      targetY = 0.56;
    }

    // Subtle continuous orbital camera sway + scroll-controlled elevation/zoom
    const orbitAngle = reducedMotion ? 0 : t * 0.24;
    const orbitX = reducedMotion ? 0 : Math.sin(orbitAngle) * 0.22;
    const orbitY = reducedMotion ? 0 : Math.cos(t * 0.18) * 0.06;
    const orbitZ = reducedMotion ? 0 : Math.cos(orbitAngle) * 0.14;

    const scrollOrbitX = scrollP * -1.15;
    const scrollLiftY = scrollP * 0.68;
    const scrollZoomZ = scrollP * -0.65;

    const ptrX = pointerRef.current.x * 0.26;
    const ptrY = pointerRef.current.y * 0.13;

    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      baseX + orbitX + scrollOrbitX + ptrX,
      clampedDelta * 2.8
    );
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      baseY + orbitY + scrollLiftY + ptrY,
      clampedDelta * 2.8
    );
    state.camera.position.z = THREE.MathUtils.lerp(
      state.camera.position.z,
      baseZ + orbitZ + scrollZoomZ,
      clampedDelta * 2.8
    );

    lookAtTarget.current.x = THREE.MathUtils.lerp(
      lookAtTarget.current.x,
      targetX + scrollP * 0.25,
      clampedDelta * 2.8
    );
    lookAtTarget.current.y = THREE.MathUtils.lerp(
      lookAtTarget.current.y,
      targetY + scrollP * 0.15,
      clampedDelta * 2.8
    );
    state.camera.lookAt(lookAtTarget.current);
  });

  return null;
}

function WebGLFallback() {
  return (
    <div className="relative h-full w-full overflow-hidden bg-obsidian">
      <Image
        src="/media/barber-chair.jpeg"
        alt="Luxury black leather barber chair in dark studio lighting"
        fill
        sizes="100vw"
        priority
        className="object-cover object-center opacity-75"
      />
      <div className="studio-vignette absolute inset-0" />
    </div>
  );
}

export function BarberScene({
  cameraPreset = "studio",
  isRotating = true,
}: BarberSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollProgressRef = useRef(0);
  const reducedMotion = useSafeReducedMotion();

  const mounted = useIsClient();
  const webglReady = useWebGLSupport();
  const isMobile = useIsMobileViewport();
  const [contextLost, setContextLost] = useState(false);
  const [inView, setInView] = useState(true);
  const [manifest, setManifest] = useState<ModelManifest>({
    chair: null,
    tools: null,
  });

  useEffect(() => {
    fetch("/models/models.json")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Partial<ModelManifest> | null) => {
        if (data) {
          setManifest({
            chair: typeof data.chair === "string" ? data.chair : null,
            tools: typeof data.tools === "string" ? data.tools : null,
          });
        }
      })
      .catch(() => {
        // Keep procedural chair cleanly
      });
  }, []);

  // GSAP ScrollTrigger for scroll-controlled camera movement
  useEffect(() => {
    if (!mounted || isMobile || reducedMotion) return;
    const heroEl = document.querySelector("#home") ?? containerRef.current;
    if (!heroEl) return;

    const st = ScrollTrigger.create({
      trigger: heroEl,
      start: "top top",
      end: "bottom top",
      scrub: 0.7,
      onUpdate: (self) => {
        scrollProgressRef.current = self.progress;
      },
    });

    return () => {
      st.kill();
    };
  }, [mounted, isMobile, reducedMotion]);

  // Pause WebGL render loop when offscreen (8GB RAM optimization)
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    pointerRef.current = {
      x: Math.max(-1, Math.min(1, nx)),
      y: Math.max(-1, Math.min(1, ny)),
    };
  };

  if (!mounted || !webglReady || contextLost || isMobile) {
    return <WebGLFallback />;
  }

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        pointerRef.current = { x: 0, y: 0 };
      }}
      className="relative h-full w-full"
    >
      <SceneErrorBoundary fallback={<WebGLFallback />}>
        <Canvas
          shadows
          dpr={[1, 1.5]}
          frameloop={inView ? "always" : "never"}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener(
              "webglcontextlost",
              (event) => {
                event.preventDefault();
                setContextLost(true);
              },
              false
            );
          }}
          gl={{
            antialias: true,
            powerPreference: "high-performance",
            alpha: false,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.14,
          }}
          camera={{ fov: 38, near: 0.1, far: 40, position: [0.92, 0.72, 3.55] }}
          className="h-full w-full"
        >
          <color attach="background" args={["#080A09"]} />
          <fog attach="fog" args={["#080A09", 5.8, 13.5]} />

          {/* Procedural Studio Environment for crisp chrome reflections */}
          <Environment resolution={128} frames={1}>
            <Lightformer
              form="rect"
              intensity={2.8}
              color="#315A43"
              position={[-4, 3, -2]}
              scale={[6, 5, 1]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={3.5}
              color="#C9A45C"
              position={[4.5, 2.8, -2.2]}
              scale={[4, 6, 1]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="ring"
              intensity={2.1}
              color="#E8E1D5"
              position={[0, 5, 2]}
              scale={4.5}
              rotation={[Math.PI / 2, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={1.1}
              color="#17251D"
              position={[0, -3, 2]}
              scale={[10, 4, 1]}
              rotation={[-Math.PI / 2, 0, 0]}
            />
          </Environment>

          {/* Studio Lighting Rig */}
          <ambientLight intensity={0.4} color="#17251D" />
          <hemisphereLight args={["#315A43", "#080A09", 0.65]} />

          {/* Top-left emerald atmospheric wash */}
          <spotLight
            position={[-3.6, 4.5, 2.2]}
            angle={0.62}
            penumbra={0.85}
            intensity={54}
            color="#315A43"
            castShadow
            shadow-mapSize-width={512}
            shadow-mapSize-height={512}
          />

          {/* Champagne-gold rim highlight */}
          <spotLight
            position={[3.5, 3.4, -2.0]}
            angle={0.55}
            penumbra={0.75}
            intensity={58}
            color="#C9A45C"
          />

          {/* Soft front key light for tufted leather detail */}
          <pointLight position={[1.5, 1.9, 3.2]} intensity={14} color="#E8E1D5" />

          {/* Chair Anchor */}
          <group position={[0.48, 0, 0]}>
            <BarberChair
              modelUrl={manifest.chair}
              reducedMotion={reducedMotion}
              isRotating={isRotating}
              pointerRef={pointerRef}
              scrollProgressRef={scrollProgressRef}
            />
            <ContactShadows
              position={[0, -0.92, 0]}
              opacity={0.76}
              scale={5.4}
              blur={2.1}
              far={2.6}
              color="#030504"
            />
            {/* Subtle studio pedestal floor ring */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.918, 0]}>
              <ringGeometry args={[0.88, 0.91, 64]} />
              <meshBasicMaterial color="#C9A45C" transparent opacity={0.28} />
            </mesh>
          </group>

          {/* Studio floor */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.925, 0]} receiveShadow>
            <circleGeometry args={[9, 48]} />
            <meshStandardMaterial
              color="#0a0e0c"
              roughness={0.48}
              metalness={0.34}
            />
          </mesh>

          <ParticleField count={110} reducedMotion={reducedMotion} />

          <CinematicCameraRig
            preset={cameraPreset}
            reducedMotion={reducedMotion}
            pointerRef={pointerRef}
            scrollProgressRef={scrollProgressRef}
          />
        </Canvas>
      </SceneErrorBoundary>
    </div>
  );
}

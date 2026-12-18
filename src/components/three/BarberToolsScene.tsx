"use client";

import React, { Component, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";
import { BarberTools, type BarberToolId } from "@/components/three/BarberTools";
import { ParticleField } from "@/components/three/ParticleField";
import { useSafeReducedMotion } from "@/lib/use-safe-reduced-motion";
import {
  useIsClient,
  useIsMobileViewport,
  useWebGLSupport,
} from "@/lib/use-client-env";

gsap.registerPlugin(ScrollTrigger);

interface BarberToolsSceneProps {
  sectionRef: React.RefObject<HTMLElement | null>;
  hoveredTool: BarberToolId | null;
  onHoverTool: (tool: BarberToolId | null) => void;
}

class ToolsErrorBoundary extends Component<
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

function ToolsCameraRig({
  reducedMotion,
  pointerRef,
  scrollProgressRef,
}: {
  reducedMotion: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  scrollProgressRef: React.MutableRefObject<number>;
}) {
  const lookTarget = useRef(new THREE.Vector3(0, -0.02, 0));

  useFrame((state, delta) => {
    const clamped = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const scrollP = scrollProgressRef.current;

    const orbitX = reducedMotion ? 0 : Math.sin(t * 0.3) * 0.22;
    const orbitY = reducedMotion ? 0 : Math.cos(t * 0.24) * 0.08;
    const scrollZ = 3.65 - Math.sin(Math.min(1, scrollP) * Math.PI) * 0.45;
    const ptrX = pointerRef.current.x * 0.35;
    const ptrY = pointerRef.current.y * 0.18;

    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      orbitX + ptrX,
      clamped * 3
    );
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      0.16 + orbitY + ptrY,
      clamped * 3
    );
    state.camera.position.z = THREE.MathUtils.lerp(
      state.camera.position.z,
      scrollZ,
      clamped * 3
    );
    state.camera.lookAt(lookTarget.current);
  });

  return null;
}

function ToolsFallbackImage() {
  return (
    <div className="relative h-full w-full overflow-hidden bg-obsidian">
      <Image
        src="/media/barber-tools.jpeg"
        alt="Precision barber scissors, clippers, black comb, and straight razor"
        fill
        sizes="(max-width: 1024px) 100vw, 60vw"
        className="object-cover object-center"
      />
      <div className="studio-vignette absolute inset-0 opacity-65" />
    </div>
  );
}

export function BarberToolsScene({
  sectionRef,
  hoveredTool,
  onHoverTool,
}: BarberToolsSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollProgressRef = useRef(0.65);
  const reducedMotion = useSafeReducedMotion();

  const mounted = useIsClient();
  const webglReady = useWebGLSupport();
  const isMobile = useIsMobileViewport();
  const [contextLost, setContextLost] = useState(false);
  const [shouldMountCanvas, setShouldMountCanvas] = useState(false);
  const [inView, setInView] = useState(false);
  const [toolsModelUrl, setToolsModelUrl] = useState<string | null>(null);

  useEffect(() => {
    fetch("/models/models.json")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { tools?: unknown } | null) => {
        if (data && typeof data.tools === "string") {
          setToolsModelUrl(data.tools);
        }
      })
      .catch(() => {});
  }, []);

  // Lazy-mount WebGL canvas only when near viewport, and pause loop when offscreen
  useEffect(() => {
    const el = sectionRef.current ?? containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setShouldMountCanvas(true);
      setInView(true);
      return;
    }

    const mountObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldMountCanvas(true);
        }
      },
      { rootMargin: "320px 0px", threshold: 0.01 }
    );

    const activeObserver = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );

    mountObserver.observe(el);
    activeObserver.observe(el);
    return () => {
      mountObserver.disconnect();
      activeObserver.disconnect();
    };
  }, [sectionRef]);

  // GSAP ScrollTrigger drives tool entrance & assembly as user scrolls through section
  useEffect(() => {
    if (!mounted || isMobile || reducedMotion) {
      scrollProgressRef.current = 1;
      return;
    }

    const triggerEl = sectionRef.current ?? containerRef.current;
    if (!triggerEl) return;

    const st = ScrollTrigger.create({
      trigger: triggerEl,
      start: "top 88%",
      end: "bottom 25%",
      scrub: 0.75,
      onUpdate: (self) => {
        scrollProgressRef.current = self.progress;
      },
    });

    return () => {
      st.kill();
    };
  }, [mounted, isMobile, reducedMotion, sectionRef]);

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
    return <ToolsFallbackImage />;
  }

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        pointerRef.current = { x: 0, y: 0 };
        onHoverTool(null);
      }}
      className={`relative h-full w-full ${hoveredTool ? "cursor-pointer" : "cursor-grab"}`}
    >
      {!shouldMountCanvas ? (
        <ToolsFallbackImage />
      ) : (
        <ToolsErrorBoundary fallback={<ToolsFallbackImage />}>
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
              toneMappingExposure: 1.18,
            }}
            camera={{ fov: 38, near: 0.1, far: 30, position: [0, 0.16, 3.65] }}
            className="h-full w-full"
          >
            <color attach="background" args={["#0b130f"]} />
            <fog attach="fog" args={["#0b130f", 5.5, 12.5]} />

            <Environment resolution={128} frames={1}>
              <Lightformer
                form="rect"
                intensity={3.6}
                color="#3b6e52"
                position={[-4, 2.5, 1.5]}
                scale={[6, 5, 1]}
                target={[0, 0, 0]}
              />
              <Lightformer
                form="rect"
                intensity={3.8}
                color="#C9A45C"
                position={[4, 2.2, 1.8]}
                scale={[4, 5, 1]}
                target={[0, 0, 0]}
              />
              <Lightformer
                form="ring"
                intensity={2.6}
                color="#E8E1D5"
                position={[0, 4.5, 2.4]}
                scale={4.5}
                rotation={[Math.PI / 2, 0, 0]}
              />
            </Environment>

            <ambientLight intensity={0.55} color="#1d3025" />
            <hemisphereLight args={["#3c6e52", "#0b130f", 0.85]} />

            <spotLight
              position={[-3.2, 3.8, 2.8]}
              angle={0.58}
              penumbra={0.85}
              intensity={48}
              color="#3b6e52"
              castShadow
              shadow-mapSize-width={512}
              shadow-mapSize-height={512}
            />
            <spotLight
              position={[3.4, 2.8, 2.6]}
              angle={0.54}
              penumbra={0.75}
              intensity={56}
              color="#C9A45C"
            />
            <pointLight position={[0, 0.8, 3.2]} intensity={16} color="#E8E1D5" />
            <pointLight position={[-0.6, -1.2, 2.4]} intensity={9} color="#3b6e52" />

            <BarberTools
              modelUrl={toolsModelUrl}
              reducedMotion={reducedMotion}
              visible
              scrollProgressRef={scrollProgressRef}
              hoveredTool={hoveredTool}
              onHoverTool={onHoverTool}
            />

            <ContactShadows
              position={[0, -1.08, 0]}
              opacity={0.7}
              scale={4.8}
              blur={2.4}
              far={2.6}
              color="#030504"
            />

            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.1, 0]} receiveShadow>
              <circleGeometry args={[7, 40]} />
              <meshStandardMaterial color="#090d0b" roughness={0.5} metalness={0.3} />
            </mesh>

            <ParticleField count={75} reducedMotion={reducedMotion} />

            <ToolsCameraRig
              reducedMotion={reducedMotion}
              pointerRef={pointerRef}
              scrollProgressRef={scrollProgressRef}
            />
          </Canvas>
        </ToolsErrorBoundary>
      )}
    </div>
  );
}

"use client";

import React, { useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { motion } from "framer-motion";
import { Scissors, Sparkles } from "lucide-react";
import type { BarberToolId } from "@/components/three/BarberTools";
import { useSafeReducedMotion } from "@/lib/use-safe-reduced-motion";

const BarberToolsScene = dynamic(
  () =>
    import("@/components/three/BarberToolsScene").then((mod) => ({
      default: mod.BarberToolsScene,
    })),
  {
    ssr: false,
    loading: () => (
      <div className="relative h-full w-full bg-obsidian">
        <Image
          src="/media/barber-tools.jpeg"
          alt="Barber scissors, clippers, comb, and straight razor"
          fill
          sizes="(max-width: 1024px) 100vw, 60vw"
          className="object-cover object-center opacity-75"
        />
        <div className="studio-vignette absolute inset-0" />
      </div>
    ),
  }
);

const TOOL_SPECS: Array<{
  id: BarberToolId;
  index: string;
  name: string;
  material: string;
  detail: string;
}> = [
  {
    id: "scissors",
    index: "01",
    name: "Cobalt-Steel Barber Scissors",
    material: "Hand-honed 6.5\" Japanese Blades",
    detail: "Balanced finger tang and gold tension screw for weightless point-cutting.",
  },
  {
    id: "clippers",
    index: "02",
    name: "Rotary Electric Hair Clippers",
    material: "Brushed Gold & Carbon Housing",
    detail: "Zero-gapped fade blades with micro-taper lever for seamless skin transitions.",
  },
  {
    id: "comb",
    index: "03",
    name: "Carbon Parting Barber Comb",
    material: "Anti-Static Perforated Spine",
    detail: "Dual-pitch tapered teeth engineered for clean scissor-over-comb elevation.",
  },
  {
    id: "razor",
    index: "04",
    name: "Heritage Straight Razor",
    material: "Ebony Scales & Hollow-Ground Steel",
    detail: "Articulated balance for crisp hairline edges and hot-towel beard sculpting.",
  },
];

export function BarberToolsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [hoveredTool, setHoveredTool] = useState<BarberToolId | null>(null);
  const prefersReducedMotion = useSafeReducedMotion();

  return (
    <section
      id="instruments"
      ref={sectionRef}
      className="relative overflow-hidden border-t border-gold/15 bg-obsidian py-24 text-ivory sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(49,90,67,0.22),transparent_60%)]"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        {/* Editorial Heading */}
        <div className="mb-12 flex flex-col justify-between gap-6 border-b border-emerald/25 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.28em] text-gold">
              <Scissors className="h-3.5 w-3.5" aria-hidden="true" />
              <span>The Instruments · 3D Craft Assembly</span>
            </div>
            <h2 className="font-display text-4xl font-semibold tracking-[0.03em] text-ivory sm:text-5xl lg:text-6xl">
              BUILT ON PRECISION STEEL.
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-ivory-muted sm:text-base">
            Scroll to draw our four signature tools into alignment. Hover any instrument in the
            studio stage or dossier below to inspect its silhouette in motion.
          </p>
        </div>

        {/* 3D Floating Tools Stage + Interactive Dossier */}
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Interactive 3D Canvas Stage */}
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden border border-gold/25 bg-forest/20 p-2 sm:p-3">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 z-20 h-4 w-4 border-t-2 border-l-2 border-gold/75"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-0 bottom-0 z-20 h-4 w-4 border-r-2 border-b-2 border-gold/75"
              />

              <div className="relative aspect-[16/11] min-h-[340px] w-full overflow-hidden bg-obsidian sm:min-h-[430px]">
                <BarberToolsScene
                  sectionRef={sectionRef}
                  hoveredTool={hoveredTool}
                  onHoverTool={setHoveredTool}
                />

                <div className="pointer-events-none absolute inset-x-4 bottom-4 z-10 flex items-center justify-between gap-3 sm:inset-x-6">
                  <span className="inline-flex items-center gap-2 border border-gold/35 bg-obsidian/80 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-gold backdrop-blur-md">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    <span>
                      {hoveredTool
                        ? `Inspecting · ${TOOL_SPECS.find((t) => t.id === hoveredTool)?.name}`
                        : "Scroll & Hover · 4 Precision Tools"}
                    </span>
                  </span>
                  <span className="hidden font-mono text-[10px] uppercase tracking-[0.22em] text-ivory/75 sm:inline">
                    EMERALD &amp; GOLD STUDIO
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 4 Instrument Cards */}
          <div className="grid gap-3.5 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            {TOOL_SPECS.map((tool, idx) => {
              const isActive = hoveredTool === tool.id;
              return (
                <motion.div
                  key={tool.id}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: 18 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.07 }}
                  onMouseEnter={() => setHoveredTool(tool.id)}
                  onMouseLeave={() => setHoveredTool(null)}
                  onFocus={() => setHoveredTool(tool.id)}
                  onBlur={() => setHoveredTool(null)}
                  tabIndex={0}
                  className={`cursor-pointer border p-4 transition-all duration-300 focus:outline-none focus-visible:ring-1 focus-visible:ring-gold ${
                    isActive
                      ? "border-gold bg-forest/55 shadow-[0_12px_36px_rgba(201,164,92,0.14)]"
                      : "border-emerald/30 bg-obsidian/80 hover:border-gold/60"
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                      {tool.index} · {tool.material}
                    </span>
                  </div>
                  <h3 className="mt-1 font-display text-xl font-semibold text-ivory sm:text-2xl">
                    {tool.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-ivory-muted">
                    {tool.detail}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

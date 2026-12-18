"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowDown, Calendar, Sparkles, Compass, RotateCw, Pause } from "lucide-react";
import { SITE_CONFIG } from "@/data/site-config";
import { BrandMark } from "@/components/BrandMark";
import type { CameraPreset } from "@/components/three/BarberScene";

const BarberScene = dynamic(
  () =>
    import("@/components/three/BarberScene").then((mod) => ({
      default: mod.BarberScene,
    })),
  {
    ssr: false,
    loading: () => (
      <div className="relative h-full w-full bg-obsidian">
        <Image
          src="/media/barber-chair.jpeg"
          alt="Gentleman's Room signature leather barber chair"
          fill
          sizes="100vw"
          priority
          className="object-cover object-center opacity-55"
        />
        <div className="studio-vignette absolute inset-0" />
      </div>
    ),
  }
);

export function HeroSection() {
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("studio");
  const [isRotating, setIsRotating] = useState(true);

  const scrollToSection = (selector: string) => {
    const el = document.querySelector(selector);
    if (el) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    }
  };

  return (
    <section
      id="home"
      className="relative flex min-h-screen w-full items-center overflow-hidden bg-obsidian pt-24 pb-16"
    >
      {/* Full-bleed interactive 3D Studio Backdrop */}
      <div className="absolute inset-0 z-0">
        <BarberScene cameraPreset={cameraPreset} isRotating={isRotating} />
      </div>

      {/* Editorial gradient vignette for crisp text readability while keeping chair visible */}
      <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-obsidian/90 via-obsidian/45 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-40 bg-gradient-to-t from-obsidian via-obsidian/65 to-transparent" />

      {/* Main Editorial Content */}
      <div className="relative z-20 mx-auto flex w-full max-w-7xl flex-col justify-between gap-12 px-5 sm:px-8 lg:flex-row lg:items-end">
        <div className="max-w-2xl space-y-7">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="inline-flex items-center gap-3.5 border border-gold/30 bg-forest/45 px-4 py-2 backdrop-blur-md"
          >
            <BrandMark size={24} />
            <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-gold">
              {SITE_CONFIG.brand.description}
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.1 }}
            className="space-y-4"
          >
            <h1 className="font-display text-5xl leading-[0.95] font-semibold tracking-[0.04em] text-ivory sm:text-6xl lg:text-7xl xl:text-[5.15rem]">
              {SITE_CONFIG.brand.name}
            </h1>
            <p className="font-mono text-xs uppercase tracking-[0.36em] text-gold sm:text-sm">
              {SITE_CONFIG.brand.tagline}
            </p>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.22 }}
            className="max-w-lg border-l border-gold/50 pl-5 font-display text-2xl italic leading-snug text-ivory/90 sm:text-3xl"
          >
            &ldquo;{SITE_CONFIG.brand.heroQuote}&rdquo;
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.34 }}
            className="flex flex-wrap items-center gap-4 pt-2"
          >
            <button
              type="button"
              onClick={() => scrollToSection("#booking")}
              className="inline-flex cursor-pointer items-center gap-2.5 bg-gold px-7 py-4 text-xs font-semibold uppercase tracking-[0.22em] text-obsidian transition-all duration-300 hover:bg-gold-light hover:shadow-[0_12px_36px_rgba(201,164,92,0.3)]"
            >
              <Calendar className="h-4 w-4" aria-hidden="true" />
              <span>BOOK YOUR SESSION</span>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection("#services")}
              className="inline-flex cursor-pointer items-center gap-2.5 border border-ivory/30 bg-obsidian/55 px-7 py-4 text-xs font-semibold uppercase tracking-[0.22em] text-ivory backdrop-blur-md transition-all duration-300 hover:border-gold hover:text-gold"
            >
              <Sparkles className="h-4 w-4 text-gold" aria-hidden="true" />
              <span>EXPLORE OUR SERVICES</span>
            </button>
          </motion.div>
        </div>

        {/* Interactive 3D Camera Angle Controls */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.45 }}
          className="glass-panel flex flex-col gap-3 self-start p-4 lg:self-end"
        >
          <div className="flex items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.24em] text-gold">
            <span className="inline-flex items-center gap-2">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              <span>3D Barber Chair · 360° Studio</span>
            </span>
            <button
              type="button"
              onClick={() => setIsRotating((prev) => !prev)}
              aria-label={isRotating ? "Pause chair rotation" : "Resume chair rotation"}
              className="inline-flex cursor-pointer items-center gap-1 border border-gold/30 px-2 py-0.5 text-[9px] text-ivory/80 transition-colors hover:border-gold hover:text-gold"
            >
              {isRotating ? (
                <>
                  <Pause className="h-2.5 w-2.5" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <RotateCw className="h-2.5 w-2.5" aria-hidden="true" />
                  <span>Rotate</span>
                </>
              )}
            </button>
          </div>
          <div className="flex items-center gap-2">
            {(
              [
                { id: "studio", label: "Studio" },
                { id: "profile", label: "Chair Profile" },
                { id: "detail", label: "Leather Detail" },
              ] as const
            ).map((view) => (
              <button
                key={view.id}
                type="button"
                onClick={() => setCameraPreset(view.id)}
                className={`cursor-pointer px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors ${
                  cameraPreset === view.id
                    ? "bg-gold text-obsidian font-semibold"
                    : "border border-gold/25 text-ivory/75 hover:border-gold hover:text-gold"
                }`}
              >
                {view.label}
              </button>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Scroll Down Prompt */}
      <button
        type="button"
        onClick={() => scrollToSection("#experience")}
        aria-label="Scroll to The Experience"
        className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 cursor-pointer flex-col items-center gap-2 text-ivory/70 transition-colors hover:text-gold"
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.28em]">
          Scroll The Ritual
        </span>
        <ArrowDown className="h-4 w-4 animate-bounce text-gold" />
      </button>
    </section>
  );
}

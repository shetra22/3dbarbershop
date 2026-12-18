"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useSafeReducedMotion } from "@/lib/use-safe-reduced-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Play, Sparkles } from "lucide-react";
import { EXPERIENCE_STAGES } from "@/data/site-config";

gsap.registerPlugin(ScrollTrigger);

interface ExperienceSectionProps {
  onBookExperience?: () => void;
}

export function ExperienceSection({ onBookExperience }: ExperienceSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const pinStageRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [sectionInView, setSectionInView] = useState(false);
  const prefersReducedMotion = useSafeReducedMotion();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setSectionInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        setSectionInView(entry.isIntersecting);
      },
      { rootMargin: "150px 0px", threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current || !pinStageRef.current) {
      return;
    }

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      const st = ScrollTrigger.create({
        trigger: pinStageRef.current,
        start: "top top",
        end: `+=${EXPERIENCE_STAGES.length * 460}`,
        pin: true,
        scrub: 0.65,
        anticipatePin: 1,
        onUpdate: (self) => {
          const p = self.progress;
          setScrollProgress(p);
          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleX(${Math.max(0.05, p)})`;
          }
          const nextIdx = Math.min(
            EXPERIENCE_STAGES.length - 1,
            Math.floor(p * EXPERIENCE_STAGES.length)
          );
          setActiveIndex((prev) => (prev !== nextIdx ? nextIdx : prev));
        },
      });
      scrollTriggerRef.current = st;

      return () => {
        scrollTriggerRef.current = null;
        st.kill();
      };
    });

    return () => {
      mm.revert();
    };
  }, [prefersReducedMotion]);

  const activeStage = EXPERIENCE_STAGES[activeIndex] ?? EXPERIENCE_STAGES[0];

  const handleStageSelect = (index: number) => {
    setActiveIndex(index);
    const targetProgress = (index + 0.15) / EXPERIENCE_STAGES.length;
    setScrollProgress((index + 1) / EXPERIENCE_STAGES.length);
    const st = scrollTriggerRef.current;
    if (st && typeof window !== "undefined" && window.innerWidth >= 1024 && !prefersReducedMotion) {
      const targetScroll = st.start + (st.end - st.start) * targetProgress;
      window.scrollTo({ top: targetScroll, behavior: "smooth" });
    }
  };

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="relative border-t border-gold/15 bg-obsidian text-ivory"
    >
      {/* Subtle architectural emerald ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-[radial-gradient(ellipse_at_top,rgba(49,90,67,0.18),transparent_70%)]"
      />

      <div
        ref={pinStageRef}
        className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col justify-center px-5 py-16 sm:px-8 lg:py-16"
      >
        {/* Section Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 border-b border-emerald/25 pb-5 lg:flex-row lg:items-end">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.28em] text-gold">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>The Experience · Five-Act Ritual</span>
            </div>
            <h2 className="font-display text-4xl font-semibold tracking-[0.03em] text-ivory sm:text-5xl lg:text-6xl">
              PRECISION IN FIVE MOVEMENTS.
            </h2>
          </div>

          <div className="max-w-md space-y-2">
            <p className="text-sm leading-relaxed text-ivory-muted">
              Scroll through our five-stage grooming sequence — from the hydraulic chair
              emerging in shadow to the final architectural finish.
            </p>
            {/* Scroll progress track */}
            <div className="hidden items-center gap-3 pt-1 lg:flex">
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold/85">
                {activeStage.step} / 0{EXPERIENCE_STAGES.length}
              </span>
              <div className="h-px flex-1 overflow-hidden bg-emerald/35">
                <div
                  ref={progressBarRef}
                  className="h-full origin-left bg-gold transition-transform duration-150"
                  style={{
                    transform: `scaleX(${Math.max(
                      0.2,
                      scrollProgress || (activeIndex + 1) / EXPERIENCE_STAGES.length
                    )})`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Main Scrollytelling Grid */}
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Stage Navigation & Narrative */}
          <div className="space-y-7 lg:col-span-5">
            {/* Step Pills */}
            <div
              role="tablist"
              aria-label="Grooming experience stages"
              className="grid grid-cols-5 gap-2"
            >
              {EXPERIENCE_STAGES.map((stage, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={stage.step}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleStageSelect(idx)}
                    className={`group cursor-pointer border px-2.5 py-2.5 text-left transition-all duration-300 ${
                      isActive
                        ? "border-gold bg-forest/65 text-ivory shadow-[0_0_24px_rgba(201,164,92,0.14)]"
                        : "border-emerald/30 bg-obsidian/70 text-ivory-muted hover:border-gold/50 hover:text-ivory"
                    }`}
                  >
                    <span
                      className={`block font-mono text-[10px] tracking-[0.22em] ${
                        isActive ? "text-gold" : "text-ivory-muted/70 group-hover:text-gold/80"
                      }`}
                    >
                      {stage.step}
                    </span>
                    <span className="mt-1 block truncate font-mono text-[9px] uppercase tracking-[0.14em]">
                      {stage.label.replace("THE ", "")}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Animated Stage Narrative */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStage.step}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="space-y-5 border-l border-gold/45 pl-6"
              >
                <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.26em] text-gold">
                  <span>{activeStage.step}</span>
                  <span className="h-px w-6 bg-gold/50" />
                  <span>{activeStage.label}</span>
                </div>

                <h3 className="font-display text-3xl leading-tight font-semibold text-ivory sm:text-4xl">
                  {activeStage.title}
                </h3>

                <p className="font-display text-xl italic text-gold-light/90">
                  {activeStage.subtitle}
                </p>

                <p className="text-sm leading-relaxed text-ivory-muted sm:text-base">
                  {activeStage.description}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (onBookExperience) {
                        onBookExperience();
                      } else {
                        document
                          .querySelector("#booking")
                          ?.scrollIntoView({ behavior: "smooth", block: "start" });
                      }
                    }}
                    className="inline-flex cursor-pointer items-center gap-2 border border-gold/60 bg-gold/10 px-5 py-3 font-mono text-[11px] uppercase tracking-[0.2em] text-gold transition-all hover:bg-gold hover:text-obsidian"
                  >
                    <span>Reserve This Ritual</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>

                  {activeIndex < EXPERIENCE_STAGES.length - 1 && (
                    <button
                      type="button"
                      onClick={() => handleStageSelect(activeIndex + 1)}
                      className="inline-flex cursor-pointer items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-ivory/75 transition-colors hover:text-gold"
                    >
                      <span>Next Act</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right Column: Cinematic Stage Viewport (single active media at a time for 8GB RAM perf) */}
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden border border-gold/25 bg-forest/20 p-2 sm:p-3">
              {/* Architectural corner ticks */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 z-20 h-4 w-4 border-t-2 border-l-2 border-gold/75"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-0 bottom-0 z-20 h-4 w-4 border-r-2 border-b-2 border-gold/75"
              />

              <div className="relative aspect-[16/10] w-full overflow-hidden bg-obsidian">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeStage.step}
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0.15 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="relative h-full w-full"
                  >
                    {activeStage.mediaType === "video" && sectionInView ? (
                      <video
                        key={activeStage.mediaSrc}
                        src={activeStage.mediaSrc}
                        poster={activeStage.posterSrc}
                        autoPlay
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        aria-label={activeStage.title}
                        className="h-full w-full object-cover object-center"
                      />
                    ) : (
                      <Image
                        src={activeStage.posterSrc}
                        alt={activeStage.title}
                        fill
                        sizes="(max-width: 1024px) 100vw, 60vw"
                        className="object-cover object-center"
                      />
                    )}
                  </motion.div>
                </AnimatePresence>

                {/* Atmospheric vignette & telemetry overlay */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/85 via-transparent to-obsidian/35" />

                <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-end justify-between gap-4 sm:inset-x-6 sm:bottom-5">
                  <div className="space-y-1">
                    <span className="inline-flex items-center gap-1.5 border border-gold/35 bg-obsidian/80 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-gold backdrop-blur-md">
                      {activeStage.mediaType === "video" && (
                        <Play className="h-2.5 w-2.5 fill-gold" aria-hidden="true" />
                      )}
                      <span>{activeStage.focalTag}</span>
                    </span>
                  </div>
                  <span className="hidden font-mono text-[10px] uppercase tracking-[0.24em] text-ivory/75 sm:inline">
                    GENTLEMAN&apos;S ROOM · STUDIO ARCHIVE
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

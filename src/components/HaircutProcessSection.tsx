"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Film, Pause, Play, Sparkles } from "lucide-react";
import { useSafeReducedMotion } from "@/lib/use-safe-reduced-motion";

gsap.registerPlugin(ScrollTrigger);

const HAIRCUT_SEQUENCE = [
  {
    step: "01",
    title: "Customer Sitting In The Chair",
    detail: "Consultation on cranial balance, hair growth direction, and silhouette goals.",
    progressMark: 0.0,
  },
  {
    step: "02",
    title: "Barber Preparing The Clippers",
    detail: "Zero-gapped rotary clippers and carbon parting comb calibrated to hair density.",
    progressMark: 0.16,
  },
  {
    step: "03",
    title: "Close-Up Of Hair Being Trimmed",
    detail: "Clean temple perimeter passes establishing the foundational fade guideline.",
    progressMark: 0.34,
  },
  {
    step: "04",
    title: "Precision Fade Haircut Process",
    detail: "Seamless clipper-over-comb graduation blending skin into natural crown fullness.",
    progressMark: 0.52,
  },
  {
    step: "05",
    title: "Scissors Styling The Top",
    detail: "Point-cut cobalt-steel shear layering for natural movement and matte texture.",
    progressMark: 0.72,
  },
  {
    step: "06",
    title: "Finished Haircut Reveal",
    detail: "Neck brush finish, cold-towel refresh, and architectural silhouette reveal.",
    progressMark: 0.88,
  },
] as const;

export function HaircutProcessSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoFrameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [videoFailed, setVideoFailed] = useState(false);
  const [inView, setInView] = useState(false);
  const prefersReducedMotion = useSafeReducedMotion();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { rootMargin: "200px 0px", threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Pause/resume video cleanly when offscreen for 8GB RAM performance
  useEffect(() => {
    const video = videoRef.current;
    if (!video || videoFailed) return;
    if (inView && isPlaying) {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          // Browser autoplay policy fallback handled silently
        });
      }
    } else if (!inView && !video.paused) {
      video.pause();
    }
  }, [inView, isPlaying, videoFailed]);

  // GSAP ScrollTrigger drives subtle frame reveal and chapter sync on scroll
  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current || !videoFrameRef.current) return;

    const st = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: "top 75%",
      end: "bottom 35%",
      scrub: 0.65,
      onUpdate: (self) => {
        const idx = Math.min(
          HAIRCUT_SEQUENCE.length - 1,
          Math.floor(self.progress * HAIRCUT_SEQUENCE.length)
        );
        setActiveStep((prev) => (prev !== idx ? idx : prev));
      },
    });

    return () => {
      st.kill();
    };
  }, [prefersReducedMotion]);

  const handleTogglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const handleSelectStep = (idx: number) => {
    setActiveStep(idx);
    const video = videoRef.current;
    if (video && Number.isFinite(video.duration) && video.duration > 0) {
      video.currentTime = video.duration * HAIRCUT_SEQUENCE[idx].progressMark;
    }
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
    const ratio = video.currentTime / video.duration;
    let nextIdx = 0;
    for (let i = HAIRCUT_SEQUENCE.length - 1; i >= 0; i--) {
      if (ratio >= HAIRCUT_SEQUENCE[i].progressMark) {
        nextIdx = i;
        break;
      }
    }
    setActiveStep((prev) => (prev !== nextIdx ? nextIdx : prev));
  };

  return (
    <section
      id="haircut-process"
      ref={sectionRef}
      className="relative border-t border-gold/15 bg-forest/15 py-24 text-ivory sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(49,90,67,0.2),transparent_68%)]"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        {/* Heading */}
        <div className="mb-12 flex flex-col justify-between gap-6 border-b border-gold/20 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.28em] text-gold">
              <Film className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Live Craft Film · Six-Stage Cut Sequence</span>
            </div>
            <h2 className="font-display text-4xl font-semibold tracking-[0.03em] text-ivory sm:text-5xl lg:text-6xl">
              THE HAIRCUT IN MOTION.
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-ivory-muted sm:text-base">
            Watch the complete chairside transformation unfold — from clipper calibration and
            seamless fade blending to scissor crown layering and the finished reveal.
          </p>
        </div>

        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Responsive HTML5 Haircut Process Video */}
          <motion.div
            ref={videoFrameRef}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-7"
          >
            <div className="relative overflow-hidden border border-gold/30 bg-obsidian p-2 sm:p-3">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 z-20 h-4 w-4 border-t-2 border-l-2 border-gold/75"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-0 bottom-0 z-20 h-4 w-4 border-r-2 border-b-2 border-gold/75"
              />

              <div className="relative aspect-[16/9] w-full overflow-hidden bg-obsidian">
                {!videoFailed ? (
                  <video
                    ref={videoRef}
                    src="/videos/gentleman/haircut-process.mp4"
                    poster="/media/hair-cut.jpeg"
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    onTimeUpdate={handleTimeUpdate}
                    onError={() => setVideoFailed(true)}
                    aria-label="Gentleman's Room precision haircut process video"
                    style={{ objectFit: "cover" }}
                    className="h-full w-full object-cover object-center"
                  />
                ) : (
                  <Image
                    src="/media/hair-cut.jpeg"
                    alt="Barber executing a precision fade haircut in the Gentleman's Room chair"
                    fill
                    sizes="(max-width: 1024px) 100vw, 60vw"
                    className="object-cover object-center"
                  />
                )}

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/85 via-transparent to-obsidian/30" />

                <div className="absolute inset-x-4 bottom-4 z-10 flex items-center justify-between gap-3 sm:inset-x-6">
                  <div className="inline-flex items-center gap-2 border border-gold/40 bg-obsidian/80 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-gold backdrop-blur-md">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    <span>
                      STEP {HAIRCUT_SEQUENCE[activeStep].step} ·{" "}
                      {HAIRCUT_SEQUENCE[activeStep].title}
                    </span>
                  </div>

                  {!videoFailed && (
                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      aria-label={isPlaying ? "Pause haircut film" : "Play haircut film"}
                      className="inline-flex cursor-pointer items-center gap-1.5 border border-gold/40 bg-obsidian/80 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory backdrop-blur-md transition-colors hover:border-gold hover:text-gold"
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="h-3 w-3 text-gold" aria-hidden="true" />
                          <span>Pause</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-3 w-3 fill-gold text-gold" aria-hidden="true" />
                          <span>Play</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>

          {/* 6-Stage Synchronized Haircut Sequence */}
          <div className="space-y-2.5 lg:col-span-5">
            {HAIRCUT_SEQUENCE.map((stage, idx) => {
              const isActive = idx === activeStep;
              return (
                <button
                  key={stage.step}
                  type="button"
                  onClick={() => handleSelectStep(idx)}
                  className={`flex w-full cursor-pointer items-start gap-4 border p-4 text-left transition-all duration-300 focus:outline-none focus-visible:ring-1 focus-visible:ring-gold ${
                    isActive
                      ? "border-gold bg-forest/60 shadow-[0_10px_30px_rgba(201,164,92,0.12)]"
                      : "border-emerald/30 bg-obsidian/75 hover:border-gold/55"
                  }`}
                >
                  <span
                    className={`mt-0.5 font-mono text-xs tracking-[0.2em] ${
                      isActive ? "font-semibold text-gold" : "text-ivory-muted"
                    }`}
                  >
                    {stage.step}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3
                      className={`font-display text-xl font-semibold ${
                        isActive ? "text-ivory" : "text-ivory/85"
                      }`}
                    >
                      {stage.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-ivory-muted">
                      {stage.detail}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

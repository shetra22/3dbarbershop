"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useSafeReducedMotion } from "@/lib/use-safe-reduced-motion";
import { ArrowUpRight, Calendar, Eye, Scissors, Sparkles, X } from "lucide-react";
import { HAIRSTYLES, SERVICES, type HairstyleItem } from "@/data/site-config";

interface HaircutGalleryProps {
  onBookStyle: (serviceId: string) => void;
}

const CATEGORIES = ["All", "Fades", "Classic", "Textured"] as const;
type CategoryFilter = (typeof CATEGORIES)[number];

export function HaircutGallery({ onBookStyle }: HaircutGalleryProps) {
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("All");
  const [selectedStyle, setSelectedStyle] = useState<HairstyleItem | null>(null);
  const prefersReducedMotion = useSafeReducedMotion();

  const filteredStyles =
    activeCategory === "All"
      ? HAIRSTYLES
      : HAIRSTYLES.filter((item) => item.category === activeCategory);

  useEffect(() => {
    if (!selectedStyle) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedStyle(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedStyle]);

  const recommendedService = selectedStyle
    ? SERVICES.find((s) => s.id === selectedStyle.recommendedServiceId)
    : null;

  return (
    <section
      id="haircuts"
      className="relative border-t border-gold/15 bg-obsidian py-24 text-ivory sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Editorial Heading & Category Filters */}
        <div className="mb-14 flex flex-col justify-between gap-8 border-b border-emerald/25 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.28em] text-gold">
              <Scissors className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Lookbook · Editorial Cuts</span>
            </div>
            <h2 className="font-display text-4xl font-semibold tracking-[0.03em] text-ivory sm:text-5xl lg:text-6xl">
              FIND YOUR SIGNATURE STYLE.
            </h2>
            <p className="text-sm leading-relaxed text-ivory-muted sm:text-base">
              Eight tailored silhouettes crafted around cranial structure, hair density, and
              effortless daily poise. Inspect any cut for styling notes.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter hairstyles by category"
            className="flex flex-wrap gap-2"
          >
            {CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(category)}
                  className={`relative cursor-pointer px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] transition-colors ${
                    active
                      ? "text-obsidian font-semibold"
                      : "border border-gold/25 text-ivory/75 hover:border-gold hover:text-gold"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="haircut-filter-pill"
                      transition={{ duration: 0.25 }}
                      className="absolute inset-0 bg-gold"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Editorial Cards Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filteredStyles.map((style, idx) => (
            <motion.article
              key={style.id}
              layout={!prefersReducedMotion}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: Math.min(idx * 0.05, 0.25) }}
              className={`group relative flex flex-col overflow-hidden border border-gold/20 bg-forest/20 transition-all duration-500 hover:border-gold/65 hover:shadow-[0_20px_50px_rgba(0,0,0,0.6)] ${
                idx % 4 === 1 || idx % 4 === 3 ? "lg:translate-y-4" : ""
              }`}
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-obsidian">
                <Image
                  src={style.image}
                  alt={`${style.name} men's haircut`}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/25 to-transparent opacity-85" />

                <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                  <span className="border border-gold/40 bg-obsidian/80 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-gold backdrop-blur-md">
                    {style.category}
                  </span>
                </div>

                <div className="absolute top-3.5 right-3.5 font-mono text-[10px] text-ivory/70">
                  0{idx + 1}
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                <div className="space-y-2">
                  <h3 className="font-display text-2xl font-semibold tracking-wide text-ivory transition-colors group-hover:text-gold">
                    {style.name}
                  </h3>
                  <p className="text-xs leading-relaxed text-ivory-muted sm:text-sm">
                    {style.shortDescription}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedStyle(style)}
                  className="inline-flex w-full cursor-pointer items-center justify-between border border-gold/30 bg-obsidian/70 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-ivory transition-all duration-300 hover:border-gold hover:bg-gold hover:text-obsidian"
                >
                  <span className="inline-flex items-center gap-2">
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>View Style</span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Style Inspection Modal */}
      <AnimatePresence>
        {selectedStyle && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedStyle.name} editorial details`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedStyle(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/88 p-4 backdrop-blur-lg sm:p-6"
          >
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="relative grid w-full max-w-4xl overflow-hidden border border-gold/35 bg-obsidian shadow-[0_30px_90px_rgba(0,0,0,0.85)] md:grid-cols-12"
            >
              <button
                type="button"
                onClick={() => setSelectedStyle(null)}
                aria-label="Close style details"
                className="absolute top-4 right-4 z-20 inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-gold/40 bg-obsidian/85 text-ivory transition-colors hover:border-gold hover:text-gold"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="relative aspect-[4/5] w-full bg-forest/30 md:col-span-5 md:aspect-auto md:min-h-[460px]">
                <Image
                  src={selectedStyle.image}
                  alt={selectedStyle.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 40vw"
                  className="object-cover object-center"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-transparent" />
              </div>

              <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 md:col-span-7">
                <div className="space-y-5">
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.26em] text-gold">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{selectedStyle.category} · Studio Lookbook</span>
                  </div>

                  <div>
                    <h3 className="font-display text-3xl font-semibold text-ivory sm:text-4xl">
                      {selectedStyle.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ivory/85">
                      {selectedStyle.shortDescription}
                    </p>
                  </div>

                  <div className="space-y-3 border-y border-emerald/30 py-4 text-sm">
                    <div>
                      <span className="block font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                        Editorial Craft Notes
                      </span>
                      <p className="mt-1 text-ivory-muted">{selectedStyle.editorialNotes}</p>
                    </div>
                    <div className="grid gap-3 pt-1 sm:grid-cols-2">
                      <div>
                        <span className="block font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                          Ideal Profile
                        </span>
                        <p className="mt-1 text-xs leading-relaxed text-ivory-muted">
                          {selectedStyle.idealFor}
                        </p>
                      </div>
                      <div>
                        <span className="block font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                          Maintenance Cadence
                        </span>
                        <p className="mt-1 text-xs leading-relaxed text-ivory-muted">
                          {selectedStyle.maintenance}
                        </p>
                      </div>
                    </div>
                  </div>

                  {recommendedService && (
                    <div className="flex items-center justify-between border border-gold/20 bg-forest/30 px-4 py-3">
                      <div>
                        <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-ivory-muted">
                          Recommended Service
                        </span>
                        <span className="font-display text-lg text-ivory">
                          {recommendedService.name}
                        </span>
                      </div>
                      <span className="font-mono text-sm text-gold">
                        ${recommendedService.samplePrice}{" "}
                        <span className="text-[10px] text-ivory-muted">(Sample)</span>
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      const serviceId = selectedStyle.recommendedServiceId;
                      setSelectedStyle(null);
                      onBookStyle(serviceId);
                    }}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 bg-gold px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian transition-colors hover:bg-gold-light"
                  >
                    <Calendar className="h-4 w-4" aria-hidden="true" />
                    <span>Request This Style</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedStyle(null)}
                    className="cursor-pointer border border-ivory/25 px-5 py-3.5 text-xs uppercase tracking-[0.2em] text-ivory/80 transition-colors hover:border-gold hover:text-gold"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useSafeReducedMotion } from "@/lib/use-safe-reduced-motion";
import { Expand, MapPin, X } from "lucide-react";
import { STUDIO_GALLERY, type StudioPhoto } from "@/data/site-config";

export function StudioSection() {
  const [activePhoto, setActivePhoto] = useState<StudioPhoto | null>(null);
  const prefersReducedMotion = useSafeReducedMotion();

  useEffect(() => {
    if (!activePhoto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActivePhoto(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activePhoto]);

  return (
    <section
      id="studio"
      className="relative border-t border-gold/15 bg-obsidian py-24 text-ivory sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Heading */}
        <div className="mb-14 flex flex-col justify-between gap-6 border-b border-emerald/25 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.28em] text-gold">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Our Studio · Architecture &amp; Atmosphere</span>
            </div>
            <h2 className="font-display text-4xl font-semibold tracking-[0.03em] text-ivory sm:text-5xl lg:text-6xl">
              A SPACE BUILT FOR THE GENTLEMAN.
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-ivory-muted sm:text-base">
            Deep forest-green wainscoting, hand-tufted leather chairs, illuminated brass mirrors,
            and quiet workstations curated for unhurried precision.
          </p>
        </div>

        {/* Asymmetric Editorial Gallery */}
        <div className="grid gap-6 lg:grid-cols-12">
          {STUDIO_GALLERY.map((photo, idx) => {
            const spanClass =
              photo.aspect === "wide" ? "lg:col-span-7" : "lg:col-span-5";
            return (
              <motion.figure
                key={photo.id}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                className={`group relative overflow-hidden border border-gold/20 bg-forest/20 ${spanClass}`}
              >
                <button
                  type="button"
                  onClick={() => setActivePhoto(photo)}
                  aria-label={`Inspect ${photo.title} in full view`}
                  className="relative block aspect-[16/10] w-full cursor-pointer overflow-hidden text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                  <Image
                    src={photo.image}
                    alt={`${photo.title} — ${photo.subtitle}`}
                    fill
                    sizes={
                      photo.aspect === "wide"
                        ? "(max-width: 1024px) 100vw, 58vw"
                        : "(max-width: 1024px) 100vw, 42vw"
                    }
                    className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/92 via-obsidian/30 to-transparent" />

                  <span className="absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center border border-gold/35 bg-obsidian/75 text-gold backdrop-blur-md transition-all duration-300 group-hover:border-gold group-hover:bg-gold group-hover:text-obsidian">
                    <Expand className="h-4 w-4" aria-hidden="true" />
                  </span>

                  <figcaption className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                    <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-gold">
                      {photo.subtitle}
                    </span>
                    <h3 className="mt-1 font-display text-2xl font-semibold text-ivory sm:text-3xl">
                      {photo.title}
                    </h3>
                    <p className="mt-2 max-w-xl text-xs leading-relaxed text-ivory/80 sm:text-sm">
                      {photo.caption}
                    </p>
                  </figcaption>
                </button>
              </motion.figure>
            );
          })}
        </div>
      </div>

      {/* Fullscreen Studio Lightbox */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActivePhoto(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/92 p-4 backdrop-blur-xl sm:p-8"
          >
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl border border-gold/35 bg-obsidian p-3 sm:p-4"
            >
              <button
                type="button"
                onClick={() => setActivePhoto(null)}
                aria-label="Close studio photo"
                className="absolute top-6 right-6 z-20 inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-gold/45 bg-obsidian/85 text-ivory hover:border-gold hover:text-gold"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="relative aspect-[16/9] w-full overflow-hidden bg-forest/25">
                <Image
                  src={activePhoto.image}
                  alt={activePhoto.title}
                  fill
                  sizes="90vw"
                  className="object-cover object-center"
                />
              </div>

              <div className="flex flex-col justify-between gap-3 px-2 pt-4 pb-2 sm:flex-row sm:items-end">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-gold">
                    {activePhoto.subtitle}
                  </span>
                  <h3 className="font-display text-2xl font-semibold text-ivory sm:text-3xl">
                    {activePhoto.title}
                  </h3>
                </div>
                <p className="max-w-md text-xs leading-relaxed text-ivory-muted sm:text-sm">
                  {activePhoto.caption}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

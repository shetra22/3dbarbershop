"use client";

import React from "react";
import { motion } from "framer-motion";
import { useSafeReducedMotion } from "@/lib/use-safe-reduced-motion";
import { ArrowRight, Check, Clock, SlidersHorizontal, Sparkles } from "lucide-react";
import { SERVICES, SITE_CONFIG } from "@/data/site-config";

interface ServicesSectionProps {
  selectedServiceId: string;
  onSelectService: (serviceId: string) => void;
}

export function ServicesSection({
  selectedServiceId,
  onSelectService,
}: ServicesSectionProps) {
  const prefersReducedMotion = useSafeReducedMotion();

  return (
    <section
      id="services"
      className="relative border-t border-gold/15 bg-forest/20 py-24 text-ivory sm:py-28"
    >
      {/* Emerald radial atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(49,90,67,0.22),transparent_55%)]"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        {/* Heading */}
        <div className="mb-14 flex flex-col justify-between gap-8 border-b border-gold/20 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.28em] text-gold">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tailored Menu · Curated Rituals</span>
            </div>
            <h2 className="font-display text-4xl font-semibold tracking-[0.03em] text-ivory sm:text-5xl lg:text-6xl">
              THE ART OF GROOMING.
            </h2>
            <p className="text-sm leading-relaxed text-ivory-muted sm:text-base">
              Every session opens with structural consultation and finishes with cold-towel
              revitalization. Select any service below to pre-fill your appointment request.
            </p>
          </div>

          <div className="inline-flex items-center gap-2.5 border border-gold/30 bg-obsidian/75 px-4 py-3 backdrop-blur-md">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ivory/85">
              {SITE_CONFIG.brand.priceDisclaimer}
            </span>
          </div>
        </div>

        {/* Services Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service, idx) => {
            const isSelected = selectedServiceId === service.id;
            return (
              <motion.article
                key={service.id}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: Math.min(idx * 0.06, 0.25) }}
                whileHover={prefersReducedMotion ? undefined : { y: -4 }}
                className={`group relative flex flex-col justify-between border p-7 transition-all duration-400 ${
                  isSelected
                    ? "border-gold bg-forest/55 shadow-[0_20px_55px_rgba(201,164,92,0.14)]"
                    : service.featured
                      ? "border-gold/40 bg-obsidian/85 hover:border-gold"
                      : "border-emerald/35 bg-obsidian/75 hover:border-gold/70"
                }`}
              >
                <div className="space-y-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-gold">
                        {service.category}
                      </span>
                      <h3 className="mt-1.5 font-display text-2xl font-semibold text-ivory sm:text-3xl">
                        {service.name}
                      </h3>
                    </div>

                    <div className="text-right">
                      <div className="font-display text-3xl font-semibold text-gold">
                        {SITE_CONFIG.brand.currencySymbol}
                        {service.samplePrice}
                      </div>
                      <span className="block font-mono text-[9px] uppercase tracking-[0.18em] text-ivory-muted">
                        Sample Rate
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-ivory-muted">
                    <Clock className="h-3.5 w-3.5 text-gold/80" aria-hidden="true" />
                    <span>{service.durationMinutes} Minutes</span>
                    {service.featured && (
                      <span className="ml-auto border border-gold/40 bg-gold/10 px-2 py-0.5 text-[9px] text-gold">
                        Signature Pick
                      </span>
                    )}
                  </div>

                  <p className="text-sm leading-relaxed text-ivory/80">
                    {service.description}
                  </p>

                  <ul className="space-y-2 border-t border-emerald/25 pt-4">
                    {service.highlights.map((highlight) => (
                      <li
                        key={highlight}
                        className="flex items-center gap-2.5 text-xs text-ivory-muted"
                      >
                        <Check className="h-3.5 w-3.5 shrink-0 text-gold" aria-hidden="true" />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectService(service.id)}
                  className={`mt-7 inline-flex w-full cursor-pointer items-center justify-between border px-5 py-3.5 font-mono text-[11px] uppercase tracking-[0.2em] transition-all duration-300 ${
                    isSelected
                      ? "border-gold bg-gold font-semibold text-obsidian"
                      : "border-gold/35 bg-forest/30 text-ivory hover:border-gold hover:bg-gold hover:text-obsidian"
                  }`}
                >
                  <span>{isSelected ? "Selected · Continue To Request" : "Select Service"}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

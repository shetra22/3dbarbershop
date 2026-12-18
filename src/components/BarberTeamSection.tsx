"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { useSafeReducedMotion } from "@/lib/use-safe-reduced-motion";
import { Award, Calendar, UserCheck } from "lucide-react";
import { BARBER_TEAM } from "@/data/site-config";

interface BarberTeamSectionProps {
  selectedBarberId: string;
  onSelectBarber: (barberId: string) => void;
}

export function BarberTeamSection({
  selectedBarberId,
  onSelectBarber,
}: BarberTeamSectionProps) {
  const prefersReducedMotion = useSafeReducedMotion();

  return (
    <section
      id="team"
      className="relative border-t border-gold/15 bg-forest/15 py-24 text-ivory sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Heading */}
        <div className="mb-14 flex flex-col justify-between gap-6 border-b border-emerald/25 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.28em] text-gold">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Studio Craftsmen · Sample Roster</span>
            </div>
            <h2 className="font-display text-4xl font-semibold tracking-[0.03em] text-ivory sm:text-5xl lg:text-6xl">
              MEET THE CRAFTSMEN.
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-ivory-muted">
            Configurable sample barber profiles ready to be customized with your studio&apos;s
            team portraits, specialties, and real scheduling availability.
          </p>
        </div>

        {/* Team Cards */}
        <div className="grid gap-7 md:grid-cols-3">
          {BARBER_TEAM.map((barber, idx) => {
            const isSelected = selectedBarberId === barber.id;
            return (
              <motion.article
                key={barber.id}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className={`group flex flex-col overflow-hidden border transition-all duration-400 ${
                  isSelected
                    ? "border-gold bg-forest/45 shadow-[0_18px_50px_rgba(201,164,92,0.16)]"
                    : "border-gold/20 bg-obsidian/80 hover:border-gold/60"
                }`}
              >
                <div className="relative aspect-[4/4.2] w-full overflow-hidden bg-obsidian">
                  <Image
                    src={barber.image}
                    alt={`${barber.name} — ${barber.role}`}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/25 to-transparent" />

                  {barber.isSampleProfile && (
                    <span className="absolute top-3.5 left-3.5 border border-gold/40 bg-obsidian/85 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.2em] text-gold backdrop-blur-md">
                      Configurable Sample Profile
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between gap-5 p-6">
                  <div className="space-y-3">
                    <div>
                      <h3 className="font-display text-2xl font-semibold text-ivory">
                        {barber.name}
                      </h3>
                      <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.18em] text-gold">
                        {barber.role}
                      </p>
                    </div>

                    <p className="border-l border-emerald/60 pl-3 font-mono text-[11px] text-ivory/80">
                      {barber.specialty}
                    </p>

                    <p className="text-xs leading-relaxed text-ivory-muted sm:text-sm">
                      {barber.bio}
                    </p>
                  </div>

                  <div className="space-y-3 border-t border-emerald/25 pt-4">
                    <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-ivory-muted">
                      <span>Availability</span>
                      <span className="text-ivory/85">{barber.availabilityLabel}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectBarber(barber.id)}
                      className={`inline-flex w-full cursor-pointer items-center justify-center gap-2 border px-4 py-3 font-mono text-[11px] uppercase tracking-[0.2em] transition-all duration-300 ${
                        isSelected
                          ? "border-gold bg-gold font-semibold text-obsidian"
                          : "border-gold/35 bg-forest/30 text-ivory hover:border-gold hover:bg-gold hover:text-obsidian"
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Selected For Request</span>
                        </>
                      ) : (
                        <>
                          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Request This Craftsman</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

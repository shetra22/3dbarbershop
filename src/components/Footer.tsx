"use client";

import React from "react";
import { MapPin, Phone, Mail, Clock, ArrowUpRight } from "lucide-react";
import { SERVICES, SITE_CONFIG } from "@/data/site-config";
import { BrandMark } from "@/components/BrandMark";

interface FooterProps {
  onSelectService?: (serviceId: string) => void;
}

export function Footer({ onSelectService }: FooterProps) {
  const handleScrollTo = (href: string) => {
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <footer
      id="contact"
      className="relative border-t border-gold/20 bg-obsidian pt-20 pb-12 text-ivory"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px hairline-gold" />

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 border-b border-emerald/25 pb-14 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="space-y-5 lg:col-span-4">
            <div className="flex items-center gap-3.5">
              <BrandMark size={44} />
              <div>
                <p className="font-display text-xl font-semibold tracking-[0.2em] text-ivory">
                  {SITE_CONFIG.brand.name}
                </p>
                <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-gold">
                  {SITE_CONFIG.brand.tagline}
                </p>
              </div>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-ivory-muted">
              {SITE_CONFIG.brand.description} Architectural haircutting, calibrated fades,
              and unhurried hot-towel rituals crafted in dark emerald and champagne gold.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-2">
              {SITE_CONFIG.socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  onClick={(e) => {
                    if (social.href.startsWith("#")) {
                      e.preventDefault();
                      handleScrollTo(social.href);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 border border-gold/25 bg-forest/30 px-3 py-1.5 text-[11px] uppercase tracking-[0.15em] text-ivory/85 transition-colors hover:border-gold hover:text-gold"
                >
                  <span>{social.label}</span>
                  <ArrowUpRight className="h-3 w-3 text-gold/75" />
                </a>
              ))}
            </div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ivory-muted/70">
              Social links &amp; contact fields are configurable placeholders in{" "}
              <code className="text-gold/80">src/data/site-config.ts</code>.
            </p>
          </div>

          {/* Navigation Column */}
          <div className="space-y-4 lg:col-span-2">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.26em] text-gold">
              Navigation
            </h3>
            <ul className="space-y-2.5">
              {SITE_CONFIG.navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      handleScrollTo(link.href);
                    }}
                    className="text-sm text-ivory/75 transition-colors hover:text-gold"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services Column */}
          <div className="space-y-4 lg:col-span-3">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.26em] text-gold">
              Services Menu
            </h3>
            <ul className="space-y-2.5">
              {SERVICES.map((service) => (
                <li key={service.id}>
                  <button
                    type="button"
                    onClick={() => {
                      if (onSelectService) {
                        onSelectService(service.id);
                      } else {
                        handleScrollTo("#booking");
                      }
                    }}
                    className="group flex w-full cursor-pointer items-center justify-between text-left text-sm text-ivory/75 transition-colors hover:text-gold"
                  >
                    <span>{service.name}</span>
                    <span className="font-mono text-xs text-gold/70 group-hover:text-gold">
                      {SITE_CONFIG.brand.currencySymbol}
                      {service.samplePrice}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Hours Column */}
          <div className="space-y-6 lg:col-span-3">
            <div className="space-y-3">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.26em] text-gold">
                Studio Concierge (Editable)
              </h3>
              <div className="space-y-2.5 text-sm text-ivory/80">
                <p className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <span>
                    {SITE_CONFIG.contact.addressLine1}
                    <br />
                    <span className="text-xs text-ivory-muted">
                      {SITE_CONFIG.contact.addressLine2}
                    </span>
                  </span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-gold" />
                  <span>{SITE_CONFIG.contact.phone}</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-gold" />
                  <span>{SITE_CONFIG.contact.email}</span>
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.26em] text-gold">
                <Clock className="h-3.5 w-3.5" />
                <span>Opening Hours (Editable)</span>
              </h3>
              <ul className="space-y-1.5 text-xs text-ivory/75">
                {SITE_CONFIG.openingHours.map((slot) => (
                  <li
                    key={slot.day}
                    className="flex items-center justify-between border-b border-emerald/15 pb-1"
                  >
                    <span className="text-ivory-muted">{slot.day}</span>
                    <span className="font-mono text-ivory/90">{slot.hours}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 pt-8 text-xs text-ivory-muted sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {SITE_CONFIG.brand.name}. All rights reserved.
          </p>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ivory-muted/75">
            Static Showcase · Demo Appointment Request Flow
          </p>
        </div>
      </div>
    </footer>
  );
}

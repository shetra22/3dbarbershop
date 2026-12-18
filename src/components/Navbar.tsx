"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, Calendar } from "lucide-react";
import { SITE_CONFIG } from "@/data/site-config";
import { BrandMark } from "@/components/BrandMark";

interface NavbarProps {
  onBookNow?: () => void;
}

export function Navbar({ onBookNow }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    const target = document.querySelector(href);
    if (target) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    }
  };

  const handleBookClick = () => {
    setMobileOpen(false);
    if (onBookNow) {
      onBookNow();
      return;
    }
    const target = document.querySelector("#booking");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled
            ? "border-b border-gold/15 bg-obsidian/88 py-3 backdrop-blur-xl shadow-[0_12px_40px_rgba(0,0,0,0.55)]"
            : "bg-gradient-to-b from-obsidian/90 via-obsidian/45 to-transparent py-5"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick("#home");
            }}
            className="group flex items-center gap-3 focus:outline-none focus-visible:ring-1 focus-visible:ring-gold"
            aria-label="Gentleman's Room Home"
          >
            <BrandMark
              size={38}
              className="transition-transform duration-500 group-hover:scale-105"
            />
            <div className="flex flex-col leading-none">
              <span className="font-display text-base font-semibold tracking-[0.22em] text-ivory sm:text-lg">
                GENTLEMAN&apos;S ROOM
              </span>
              <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.28em] text-gold/85">
                Men&apos;s Grooming Studio
              </span>
            </div>
          </a>

          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-7 lg:flex"
          >
            {SITE_CONFIG.navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.href);
                }}
                className="relative py-1 text-xs font-medium uppercase tracking-[0.18em] text-ivory/80 transition-colors duration-300 hover:text-gold after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-gold after:transition-all after:duration-300 hover:after:w-full"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleBookClick}
              className="hidden cursor-pointer items-center gap-2 border border-gold/70 bg-gold/10 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold transition-all duration-300 hover:border-gold hover:bg-gold hover:text-obsidian sm:inline-flex"
            >
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              <span>BOOK NOW</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-drawer"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-gold/30 bg-forest/40 text-ivory transition-colors hover:border-gold hover:text-gold lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 bg-obsidian/96 backdrop-blur-xl lg:hidden"
          >
            <div className="flex h-full flex-col justify-between px-6 py-6">
              <div className="flex items-center justify-between border-b border-gold/15 pb-4">
                <div className="flex items-center gap-3">
                  <BrandMark size={34} />
                  <span className="font-display text-base font-semibold tracking-[0.2em] text-ivory">
                    GENTLEMAN&apos;S ROOM
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-gold/30 text-ivory hover:border-gold hover:text-gold"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="my-auto flex flex-col gap-5 py-6">
                {SITE_CONFIG.navLinks.map((link, idx) => (
                  <motion.a
                    key={link.href}
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(link.href);
                    }}
                    initial={{ opacity: 0, x: -18 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * idx, duration: 0.3 }}
                    className="group flex items-baseline justify-between border-b border-emerald/25 pb-3"
                  >
                    <span className="font-display text-3xl font-medium tracking-wide text-ivory transition-colors group-hover:text-gold">
                      {link.label}
                    </span>
                    <span className="font-mono text-xs text-gold/70">
                      0{idx + 1}
                    </span>
                  </motion.a>
                ))}
              </nav>

              <div className="space-y-4 border-t border-gold/15 pt-5">
                <button
                  type="button"
                  onClick={handleBookClick}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 bg-gold px-6 py-4 text-xs font-semibold uppercase tracking-[0.22em] text-obsidian transition-colors hover:bg-gold-light"
                >
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                  <span>BOOK NOW</span>
                </button>
                <p className="text-center font-mono text-[10px] uppercase tracking-[0.22em] text-ivory-muted">
                  {SITE_CONFIG.brand.tagline}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

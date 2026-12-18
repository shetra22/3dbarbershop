"use client";

import React, { useCallback, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { BarberToolsSection } from "@/components/BarberToolsSection";
import { HaircutProcessSection } from "@/components/HaircutProcessSection";
import { ExperienceSection } from "@/components/ExperienceSection";
import { HaircutGallery } from "@/components/HaircutGallery";
import { ServicesSection } from "@/components/ServicesSection";
import { StudioSection } from "@/components/StudioSection";
import { BarberTeamSection } from "@/components/BarberTeamSection";
import { BookingSection } from "@/components/BookingSection";
import { Footer } from "@/components/Footer";
import { SERVICES } from "@/data/site-config";

export default function HomePage() {
  const [selectedServiceId, setSelectedServiceId] = useState<string>(SERVICES[0].id);
  const [selectedBarberId, setSelectedBarberId] = useState<string>("any");

  const scrollToBooking = useCallback(() => {
    const target = document.querySelector("#booking");
    if (!target) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
      block: "start",
    });
  }, []);

  const handleSelectServiceAndBook = useCallback(
    (serviceId: string) => {
      setSelectedServiceId(serviceId);
      scrollToBooking();
    },
    [scrollToBooking]
  );

  const handleSelectBarberAndBook = useCallback(
    (barberId: string) => {
      setSelectedBarberId(barberId);
      scrollToBooking();
    },
    [scrollToBooking]
  );

  return (
    <div className="min-h-screen bg-obsidian text-ivory selection:bg-gold/30 selection:text-ivory">
      <Navbar onBookNow={scrollToBooking} />

      <main>
        <HeroSection />
        <BarberToolsSection />
        <HaircutProcessSection />
        <ExperienceSection onBookExperience={scrollToBooking} />
        <HaircutGallery onBookStyle={handleSelectServiceAndBook} />
        <ServicesSection
          selectedServiceId={selectedServiceId}
          onSelectService={handleSelectServiceAndBook}
        />
        <StudioSection />
        <BarberTeamSection
          selectedBarberId={selectedBarberId}
          onSelectBarber={handleSelectBarberAndBook}
        />
        <BookingSection
          selectedServiceId={selectedServiceId}
          onChangeService={setSelectedServiceId}
          selectedBarberId={selectedBarberId}
          onChangeBarber={setSelectedBarberId}
        />
      </main>

      <Footer onSelectService={handleSelectServiceAndBook} />
    </div>
  );
}

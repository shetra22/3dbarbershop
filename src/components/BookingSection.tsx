"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useSafeReducedMotion } from "@/lib/use-safe-reduced-motion";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Info,
  Phone,
  Scissors,
  Sparkles,
  User,
} from "lucide-react";
import { BARBER_TEAM, SERVICES, SITE_CONFIG } from "@/data/site-config";
import {
  getTodayIsoDate,
  getUpcomingDateOptions,
  SAMPLE_TIME_SLOTS,
  submitBookingRequest,
  validateBookingRequest,
  type BookingRequestResult,
  type BookingValidationErrors,
} from "@/lib/booking-service";

interface BookingSectionProps {
  selectedServiceId: string;
  onChangeService: (serviceId: string) => void;
  selectedBarberId: string;
  onChangeBarber: (barberId: string) => void;
}

export function BookingSection({
  selectedServiceId,
  onChangeService,
  selectedBarberId,
  onChangeBarber,
}: BookingSectionProps) {
  const prefersReducedMotion = useSafeReducedMotion();
  const upcomingDates = useMemo(() => getUpcomingDateOptions(5), []);
  const minDate = useMemo(() => getTodayIsoDate(), []);

  const [date, setDate] = useState<string>(upcomingDates[1]?.iso ?? minDate);
  const [time, setTime] = useState<string>(SAMPLE_TIME_SLOTS[2]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [notes, setNotes] = useState("");

  const [errors, setErrors] = useState<BookingValidationErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<BookingRequestResult | null>(null);

  const activeService =
    SERVICES.find((s) => s.id === selectedServiceId) ?? SERVICES[0];
  const activeBarber =
    selectedBarberId === "any"
      ? null
      : BARBER_TEAM.find((b) => b.id === selectedBarberId) ?? null;

  const formattedDate = useMemo(() => {
    if (!date) return "Not selected";
    const parsed = new Date(`${date}T12:00:00`);
    if (Number.isNaN(parsed.getTime())) return date;
    return parsed.toLocaleDateString("en-US", {
      weekday: "short",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }, [date]);

  const clearFieldError = (field: keyof BookingValidationErrors) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);

    const payload = {
      serviceId: selectedServiceId,
      barberId: selectedBarberId,
      date,
      time,
      customerName,
      customerPhone,
      notes: notes.trim() || undefined,
    };

    const validationErrors = validateBookingRequest(payload);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      const response = await submitBookingRequest(payload);
      setResult(response);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Unable to record your booking request. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setSubmitError(null);
    setErrors({});
  };

  return (
    <section
      id="booking"
      className="relative border-t border-gold/15 bg-obsidian py-24 text-ivory sm:py-28"
    >
      {/* Subtle architectural glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(49,90,67,0.22),transparent_58%)]"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        {/* Heading */}
        <div className="mb-12 flex flex-col justify-between gap-6 border-b border-emerald/25 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.28em] text-gold">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Appointment Concierge · Request Flow</span>
            </div>
            <h2 className="font-display text-4xl font-semibold tracking-[0.03em] text-ivory sm:text-5xl lg:text-6xl">
              YOUR CHAIR IS WAITING.
            </h2>
            <p className="text-sm leading-relaxed text-ivory-muted sm:text-base">
              Select your grooming ritual, preferred craftsman, and window below to submit a
              booking request.
            </p>
          </div>

          {/* Transparent Demo-Mode Disclosure */}
          <div className="flex max-w-md items-start gap-3 border border-gold/35 bg-forest/35 px-4 py-3.5 backdrop-blur-md">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
            <p className="font-mono text-[10px] leading-relaxed uppercase tracking-[0.15em] text-ivory/85">
              Demo Request Mode: This static showcase validates and records requests locally in
              your browser. No live time slot is reserved or confirmed without a connected
              booking backend.
            </p>
          </div>
        </div>

        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Booking Request Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            aria-label="Appointment booking request form"
            className="space-y-8 border border-gold/20 bg-forest/15 p-6 sm:p-8 lg:col-span-7"
          >
            {/* 1. Service Selection */}
            <fieldset className="space-y-3">
              <legend className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.24em] text-gold">
                <Scissors className="h-3.5 w-3.5" aria-hidden="true" />
                <span>01 · Choose Your Service</span>
              </legend>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {SERVICES.map((service) => {
                  const selected = selectedServiceId === service.id;
                  return (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() => {
                        onChangeService(service.id);
                        clearFieldError("serviceId");
                        if (result) setResult(null);
                      }}
                      aria-pressed={selected}
                      className={`flex cursor-pointer items-center justify-between border px-4 py-3 text-left transition-all duration-200 ${
                        selected
                          ? "border-gold bg-forest/65 text-ivory shadow-[0_0_24px_rgba(201,164,92,0.12)]"
                          : "border-emerald/35 bg-obsidian/70 text-ivory/80 hover:border-gold/55 hover:text-ivory"
                      }`}
                    >
                      <div className="min-w-0 pr-3">
                        <span className="block truncate font-display text-lg font-medium">
                          {service.name}
                        </span>
                        <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-ivory-muted">
                          {service.durationMinutes} min
                        </span>
                      </div>
                      <span className="shrink-0 font-mono text-sm font-semibold text-gold">
                        {SITE_CONFIG.brand.currencySymbol}
                        {service.samplePrice}
                      </span>
                    </button>
                  );
                })}
              </div>

              {errors.serviceId && (
                <p role="alert" className="flex items-center gap-1.5 text-xs text-amber-300">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.serviceId}</span>
                </p>
              )}
            </fieldset>

            {/* 2. Barber Selection */}
            <fieldset className="space-y-3">
              <legend className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.24em] text-gold">
                <User className="h-3.5 w-3.5" aria-hidden="true" />
                <span>02 · Preferred Craftsman (Optional)</span>
              </legend>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    onChangeBarber("any");
                    if (result) setResult(null);
                  }}
                  aria-pressed={selectedBarberId === "any"}
                  className={`cursor-pointer border px-4 py-3 text-left transition-all ${
                    selectedBarberId === "any"
                      ? "border-gold bg-forest/65 text-ivory"
                      : "border-emerald/35 bg-obsidian/70 text-ivory/80 hover:border-gold/55"
                  }`}
                >
                  <span className="block font-display text-lg font-medium">
                    First Available Craftsman
                  </span>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-gold/80">
                    Fastest Studio Placement
                  </span>
                </button>

                {BARBER_TEAM.map((barber) => {
                  const selected = selectedBarberId === barber.id;
                  return (
                    <button
                      key={barber.id}
                      type="button"
                      onClick={() => {
                        onChangeBarber(barber.id);
                        if (result) setResult(null);
                      }}
                      aria-pressed={selected}
                      className={`cursor-pointer border px-4 py-3 text-left transition-all ${
                        selected
                          ? "border-gold bg-forest/65 text-ivory"
                          : "border-emerald/35 bg-obsidian/70 text-ivory/80 hover:border-gold/55"
                      }`}
                    >
                      <span className="block truncate font-display text-lg font-medium">
                        {barber.name}
                      </span>
                      <span className="block truncate font-mono text-[10px] uppercase tracking-[0.14em] text-ivory-muted">
                        {barber.role}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* 3. Date Selection */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="booking-date"
                  className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.24em] text-gold"
                >
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>03 · Preferred Date</span>
                </label>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ivory-muted">
                  Select quick date or pick calendar
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                {upcomingDates.map((option) => {
                  const selected = date === option.iso;
                  return (
                    <button
                      key={option.iso}
                      type="button"
                      onClick={() => {
                        setDate(option.iso);
                        clearFieldError("date");
                        if (result) setResult(null);
                      }}
                      aria-pressed={selected}
                      className={`cursor-pointer border px-3 py-2.5 text-left transition-all ${
                        selected
                          ? "border-gold bg-gold text-obsidian"
                          : "border-emerald/35 bg-obsidian/70 text-ivory/80 hover:border-gold/60"
                      }`}
                    >
                      <span
                        className={`block font-mono text-[10px] uppercase tracking-[0.16em] ${
                          selected ? "font-semibold text-obsidian" : "text-gold"
                        }`}
                      >
                        {option.label}
                      </span>
                      <span className="mt-0.5 block text-xs font-medium">
                        {option.sub}
                      </span>
                    </button>
                  );
                })}
              </div>

              <input
                id="booking-date"
                name="date"
                type="date"
                min={minDate}
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  clearFieldError("date");
                  if (result) setResult(null);
                }}
                aria-invalid={Boolean(errors.date)}
                aria-describedby={errors.date ? "booking-date-error" : undefined}
                className="w-full border border-emerald/40 bg-obsidian/85 px-4 py-3 font-mono text-xs text-ivory focus:border-gold focus:outline-none"
              />
              {errors.date && (
                <p
                  id="booking-date-error"
                  role="alert"
                  className="flex items-center gap-1.5 text-xs text-amber-300"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.date}</span>
                </p>
              )}
            </div>

            {/* 4. Time Window Selection */}
            <fieldset className="space-y-3">
              <legend className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.24em] text-gold">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>04 · Preferred Time Window (Sample)</span>
              </legend>

              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {SAMPLE_TIME_SLOTS.map((slot) => {
                  const selected = time === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => {
                        setTime(slot);
                        clearFieldError("time");
                        if (result) setResult(null);
                      }}
                      aria-pressed={selected}
                      className={`cursor-pointer border px-2.5 py-2.5 font-mono text-[11px] tracking-[0.12em] transition-all ${
                        selected
                          ? "border-gold bg-gold font-semibold text-obsidian"
                          : "border-emerald/35 bg-obsidian/70 text-ivory/80 hover:border-gold/60 hover:text-gold"
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>

              {errors.time && (
                <p role="alert" className="flex items-center gap-1.5 text-xs text-amber-300">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.time}</span>
                </p>
              )}
            </fieldset>

            {/* 5. Client Details */}
            <div className="grid gap-5 border-t border-emerald/25 pt-6 sm:grid-cols-2">
              <div className="space-y-2">
                <label
                  htmlFor="booking-name"
                  className="block font-mono text-[11px] uppercase tracking-[0.22em] text-gold"
                >
                  05 · Full Name <span className="text-gold">*</span>
                </label>
                <div className="relative">
                  <User
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gold/70"
                    aria-hidden="true"
                  />
                  <input
                    id="booking-name"
                    name="customerName"
                    type="text"
                    autoComplete="name"
                    placeholder="e.g. Julian Mercer"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      clearFieldError("customerName");
                    }}
                    aria-invalid={Boolean(errors.customerName)}
                    aria-describedby={
                      errors.customerName ? "booking-name-error" : undefined
                    }
                    className="w-full border border-emerald/40 bg-obsidian/85 py-3 pr-4 pl-10 text-sm text-ivory placeholder:text-ivory-muted/50 focus:border-gold focus:outline-none"
                  />
                </div>
                {errors.customerName && (
                  <p
                    id="booking-name-error"
                    role="alert"
                    className="flex items-center gap-1.5 text-xs text-amber-300"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.customerName}</span>
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="booking-phone"
                  className="block font-mono text-[11px] uppercase tracking-[0.22em] text-gold"
                >
                  06 · Phone Number <span className="text-gold">*</span>
                </label>
                <div className="relative">
                  <Phone
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gold/70"
                    aria-hidden="true"
                  />
                  <input
                    id="booking-phone"
                    name="customerPhone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="e.g. +1 (555) 234-5678"
                    value={customerPhone}
                    onChange={(e) => {
                      setCustomerPhone(e.target.value);
                      clearFieldError("customerPhone");
                    }}
                    aria-invalid={Boolean(errors.customerPhone)}
                    aria-describedby={
                      errors.customerPhone ? "booking-phone-error" : undefined
                    }
                    className="w-full border border-emerald/40 bg-obsidian/85 py-3 pr-4 pl-10 text-sm text-ivory placeholder:text-ivory-muted/50 focus:border-gold focus:outline-none"
                  />
                </div>
                {errors.customerPhone && (
                  <p
                    id="booking-phone-error"
                    role="alert"
                    className="flex items-center gap-1.5 text-xs text-amber-300"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.customerPhone}</span>
                  </p>
                )}
              </div>

              <div className="space-y-2 sm:col-span-2">
                <label
                  htmlFor="booking-notes"
                  className="block font-mono text-[11px] uppercase tracking-[0.22em] text-ivory-muted"
                >
                  Style Notes (Optional)
                </label>
                <textarea
                  id="booking-notes"
                  name="notes"
                  rows={2}
                  maxLength={240}
                  placeholder="Share preferred fade height, beard trim detail, or occasion notes..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full resize-none border border-emerald/40 bg-obsidian/85 px-4 py-2.5 text-sm text-ivory placeholder:text-ivory-muted/50 focus:border-gold focus:outline-none"
                />
              </div>
            </div>

            {submitError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 border border-amber-400/40 bg-amber-950/35 px-4 py-3 text-xs text-amber-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full cursor-pointer items-center justify-center gap-2.5 bg-gold px-6 py-4 text-xs font-semibold uppercase tracking-[0.24em] text-obsidian transition-all duration-300 hover:bg-gold-light disabled:cursor-not-allowed disabled:opacity-65"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>
                {isSubmitting
                  ? "Recording Request..."
                  : "Submit Appointment Request (Demo)"}
              </span>
            </button>
          </form>

          {/* Right Column: Live Summary Dossier & Demo Receipt */}
          <div className="lg:sticky lg:top-28 lg:col-span-5">
            <AnimatePresence mode="wait">
              {result ? (
                <motion.div
                  key="booking-receipt"
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  role="status"
                  aria-live="polite"
                  className="border border-gold/60 bg-forest/35 p-6 shadow-[0_24px_70px_rgba(0,0,0,0.6)] sm:p-8"
                >
                  <div className="flex items-start justify-between gap-4 border-b border-gold/25 pb-5">
                    <div className="space-y-1">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.24em] text-gold">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Demo Request Recorded</span>
                      </span>
                      <h3 className="font-display text-3xl font-semibold text-ivory">
                        Request Logged
                      </h3>
                    </div>
                    <span className="border border-gold/45 bg-obsidian/80 px-3 py-1 font-mono text-xs text-gold">
                      {result.referenceCode}
                    </span>
                  </div>

                  <div className="my-5 border border-gold/30 bg-obsidian/75 px-4 py-3 text-xs leading-relaxed text-ivory/85">
                    <strong className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold">
                      Important Notice:
                    </strong>{" "}
                    This is a client-side demo booking request. No live appointment has been
                    confirmed or calendar slot reserved.
                  </div>

                  <dl className="space-y-3 border-b border-emerald/25 pb-5 text-sm">
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-ivory-muted">
                        Service
                      </dt>
                      <dd className="text-right font-medium text-ivory">
                        {result.summary.serviceName} ({SITE_CONFIG.brand.currencySymbol}
                        {result.summary.samplePrice} Sample)
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-ivory-muted">
                        Craftsman
                      </dt>
                      <dd className="text-right text-ivory">{result.summary.barberName}</dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-ivory-muted">
                        Requested Date
                      </dt>
                      <dd className="text-right text-ivory">{formattedDate}</dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-ivory-muted">
                        Preferred Window
                      </dt>
                      <dd className="text-right font-mono text-gold">{result.summary.time}</dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-ivory-muted">
                        Client
                      </dt>
                      <dd className="text-right text-ivory">
                        {result.summary.customerName} · {result.summary.customerPhone}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-6 space-y-3">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="w-full cursor-pointer border border-gold bg-gold px-5 py-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-obsidian transition-colors hover:bg-gold-light"
                    >
                      Create Another Request
                    </button>
                    <p className="text-center font-mono text-[10px] uppercase tracking-[0.16em] text-ivory-muted">
                      Connect real APIs in <code className="text-gold">src/lib/booking-service.ts</code>
                    </p>
                  </div>
                </motion.div>
              ) : (
                <motion.aside
                  key="booking-preview"
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="glass-panel space-y-6 p-6 sm:p-8"
                >
                  <div className="space-y-1 border-b border-gold/20 pb-5">
                    <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-gold">
                      Session Dossier · Live Preview
                    </span>
                    <h3 className="font-display text-3xl font-semibold text-ivory">
                      {activeService.name}
                    </h3>
                    <p className="text-xs leading-relaxed text-ivory-muted">
                      {activeService.description}
                    </p>
                  </div>

                  <dl className="space-y-3.5 border-b border-emerald/25 pb-5 text-sm">
                    <div className="flex items-center justify-between">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-ivory-muted">
                        Estimated Duration
                      </dt>
                      <dd className="font-mono text-xs text-ivory">
                        {activeService.durationMinutes} Minutes
                      </dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-ivory-muted">
                        Sample Rate
                      </dt>
                      <dd className="font-display text-2xl font-semibold text-gold">
                        {SITE_CONFIG.brand.currencySymbol}
                        {activeService.samplePrice}{" "}
                        <span className="font-mono text-[10px] font-normal text-ivory-muted">
                          (Configurable)
                        </span>
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-ivory-muted">
                        Craftsman
                      </dt>
                      <dd className="text-right text-xs text-ivory">
                        {activeBarber ? activeBarber.name : "First Available Craftsman"}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-ivory-muted">
                        Date &amp; Window
                      </dt>
                      <dd className="text-right font-mono text-xs text-gold">
                        {formattedDate} · {time}
                      </dd>
                    </div>
                  </dl>

                  <div className="space-y-2 text-xs leading-relaxed text-ivory-muted">
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold/90">
                      Concierge Architecture
                    </p>
                    <p>
                      Booking submission is isolated inside{" "}
                      <code className="text-gold/90">submitBookingRequest()</code> so you can
                      swap demo mode for your studio&apos;s REST API, Square, Fresha, or
                      database webhook without changing UI components.
                    </p>
                  </div>
                </motion.aside>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

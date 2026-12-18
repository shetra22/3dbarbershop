import { BARBER_TEAM, SERVICES } from "@/data/site-config";

export interface BookingRequestPayload {
  serviceId: string;
  barberId: string; // "any" or BarberProfile["id"]
  date: string; // YYYY-MM-DD
  time: string;
  customerName: string;
  customerPhone: string;
  notes?: string;
}

export interface BookingValidationErrors {
  serviceId?: string;
  date?: string;
  time?: string;
  customerName?: string;
  customerPhone?: string;
}

export interface BookingRequestResult {
  referenceCode: string;
  mode: "demo-request";
  status: "request-recorded";
  submittedAt: string;
  summary: {
    serviceName: string;
    samplePrice: number;
    durationMinutes: number;
    barberName: string;
    date: string;
    time: string;
    customerName: string;
    customerPhone: string;
  };
}

export const SAMPLE_TIME_SLOTS = [
  "09:30 AM",
  "10:30 AM",
  "11:30 AM",
  "01:00 PM",
  "02:15 PM",
  "03:30 PM",
  "04:45 PM",
  "06:00 PM",
  "07:00 PM",
] as const;

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getUpcomingDateOptions(days = 5): Array<{ iso: string; label: string; sub: string }> {
  const options: Array<{ iso: string; label: string; sub: string }> = [];
  const base = new Date();
  for (let i = 0; i < days; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;
    const label =
      i === 0
        ? "Today"
        : i === 1
          ? "Tomorrow"
          : d.toLocaleDateString("en-US", { weekday: "short" });
    const sub = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    options.push({ iso, label, sub });
  }
  return options;
}

export function validateBookingRequest(
  payload: BookingRequestPayload
): BookingValidationErrors {
  const errors: BookingValidationErrors = {};
  const todayIso = getTodayIsoDate();

  if (!payload.serviceId || !SERVICES.some((s) => s.id === payload.serviceId)) {
    errors.serviceId = "Please select a grooming service.";
  }

  if (!payload.date) {
    errors.date = "Please choose a preferred appointment date.";
  } else if (payload.date < todayIso) {
    errors.date = "Please select today or a future date.";
  }

  if (!payload.time) {
    errors.time = "Please select a preferred time window.";
  }

  const trimmedName = payload.customerName.trim();
  if (trimmedName.length < 2) {
    errors.customerName = "Please enter your full name (at least 2 characters).";
  } else if (trimmedName.length > 80) {
    errors.customerName = "Name must be 80 characters or fewer.";
  }

  const digitsOnly = payload.customerPhone.replace(/\D/g, "");
  if (!payload.customerPhone.trim()) {
    errors.customerPhone = "Please enter a contact phone number.";
  } else if (digitsOnly.length < 7 || digitsOnly.length > 15) {
    errors.customerPhone = "Please enter a valid phone number (7–15 digits).";
  }

  return errors;
}

/**
 * Isolated booking submission boundary.
 * Currently runs in demo-request mode compatible with static Next.js export.
 * To connect a real backend later, replace the body of this function with a
 * `fetch('/api/bookings', { method: 'POST', ... })` call returning BookingRequestResult.
 */
export async function submitBookingRequest(
  payload: BookingRequestPayload
): Promise<BookingRequestResult> {
  const validationErrors = validateBookingRequest(payload);
  if (Object.keys(validationErrors).length > 0) {
    throw new Error("Validation failed before submission.");
  }

  // Simulate realistic async handoff cleanly
  await new Promise((resolve) => setTimeout(resolve, 450));

  const service = SERVICES.find((s) => s.id === payload.serviceId) ?? SERVICES[0];
  const barber =
    payload.barberId === "any"
      ? null
      : BARBER_TEAM.find((b) => b.id === payload.barberId) ?? null;

  const referenceCode = `GR-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

  const result: BookingRequestResult = {
    referenceCode,
    mode: "demo-request",
    status: "request-recorded",
    submittedAt: new Date().toISOString(),
    summary: {
      serviceName: service.name,
      samplePrice: service.samplePrice,
      durationMinutes: service.durationMinutes,
      barberName: barber ? barber.name : "First Available Craftsman",
      date: payload.date,
      time: payload.time,
      customerName: payload.customerName.trim(),
      customerPhone: payload.customerPhone.trim(),
    },
  };

  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem("gr_last_demo_request", JSON.stringify(result));
    } catch {
      // Ignore storage quota errors in restricted browsing contexts
    }
  }

  return result;
}

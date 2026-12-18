# GENTLEMAN'S ROOM — Premium 3D Barbershop Website

**MORE THAN A HAIRCUT.**  
A luxury men's grooming studio web experience built with Next.js App Router, TypeScript, Tailwind CSS, React Three Fiber, Drei, GSAP ScrollTrigger, Framer Motion, and Lucide React.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, `output: "export"` static export)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS v4 (`Cormorant Garamond`, `Plus Jakarta Sans`, `JetBrains Mono`)
- **3D Engine:** Three.js, `@react-three/fiber`, `@react-three/drei`
- **Motion & Scrollytelling:** GSAP (`ScrollTrigger`) & Framer Motion (with `prefers-reduced-motion` support)
- **Icons:** `lucide-react` + custom abstract `BrandMark` G/R SVG monogram

---

## Setup & Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run local development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

3. **Lint & Production Static Build:**
   ```bash
   npm run lint
   npm run build
   ```
   `next build` outputs a static bundle to `out/`.

---

## Architecture & Configuration

### Editable Content & Sample Data (`src/data/site-config.ts`)
- **Brand, Contact, Opening Hours & Socials:** `SITE_CONFIG`
- **Five-Act Scrollytelling Stages:** `EXPERIENCE_STAGES`
- **Haircut Lookbook (8 Signature Styles):** `HAIRSTYLES`
- **Services Menu (Configurable Sample Pricing):** `SERVICES`
- **Studio Architecture Gallery:** `STUDIO_GALLERY`
- **Barber Team (Configurable Sample Profiles):** `BARBER_TEAM`

### 3D Studio Scene (`src/components/three/`)
- `BarberScene.tsx` — WebGL capability detection, context-lost fallback, `<Canvas>` with `dpr={[1, 1.5]}`, `IntersectionObserver` frameloop pausing when offscreen, procedural studio `<Environment>` lightformers, emerald ambient + champagne-gold rim lighting, pointer parallax, and camera presets (`Studio`, `Chair Profile`, `Tools`).
- `BarberChair.tsx` — Detailed procedural obsidian leather & brushed-chrome hydraulic barber chair (or optional `.glb` via `public/models/models.json`).
- `BarberTools.tsx` — Floating articulated shears, instanced carbon comb, and rotary clipper (or optional `.glb`).
- `ParticleField.tsx` — Optimised floating champagne-gold, emerald, and ivory particles (`65` mobile / `130` desktop).

#### Optional Custom `.glb` Models
Place `barber-chair.glb` and/or `barber-tools.glb` in `public/models/` and update `public/models/models.json` (see `public/models/README.md`).

### Booking Request Boundary (`src/lib/booking-service.ts`)
The appointment section (`src/components/BookingSection.tsx`) runs in **Demo Request Mode** so the static export works cleanly without a backend and never claims a live calendar slot is reserved.

To connect a real backend or booking provider later, update `submitBookingRequest()` in `src/lib/booking-service.ts` to call your API endpoint.

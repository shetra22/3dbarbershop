export interface NavLink {
  label: string;
  href: string;
}

export interface HairstyleItem {
  id: string;
  name: string;
  category: "Fades" | "Classic" | "Textured";
  shortDescription: string;
  editorialNotes: string;
  idealFor: string;
  maintenance: string;
  recommendedServiceId: string;
  image: string;
}

export interface ServiceItem {
  id: string;
  name: string;
  category: string;
  samplePrice: number;
  durationMinutes: number;
  description: string;
  highlights: string[];
  featured?: boolean;
}

export interface StudioPhoto {
  id: string;
  title: string;
  subtitle: string;
  caption: string;
  image: string;
  aspect: "wide" | "tall" | "standard";
}

export interface BarberProfile {
  id: string;
  name: string;
  role: string;
  specialty: string;
  availabilityLabel: string;
  bio: string;
  image: string;
  isSampleProfile: boolean;
}

export interface ExperienceStage {
  step: string;
  label: string;
  title: string;
  subtitle: string;
  description: string;
  mediaType: "video" | "image";
  mediaSrc: string;
  posterSrc: string;
  focalTag: string;
}

export const SITE_CONFIG = {
  brand: {
    name: "GENTLEMAN'S ROOM",
    tagline: "MORE THAN A HAIRCUT.",
    description: "Premium Men's Grooming Studio.",
    heroQuote: "Where precision meets personal style.",
    currencySymbol: "$",
    priceDisclaimer: "Configurable sample pricing — update in src/data/site-config.ts",
  },
  navLinks: [
    { label: "Home", href: "#home" },
    { label: "The Experience", href: "#experience" },
    { label: "Haircuts", href: "#haircuts" },
    { label: "Services", href: "#services" },
    { label: "Our Studio", href: "#studio" },
    { label: "Contact", href: "#contact" },
  ] satisfies NavLink[],
  // Configurable placeholder studio details
  contact: {
    isConfigurablePlaceholder: true,
    addressLine1: "214 Mercer Street, Suite 2B (Configurable Placeholder)",
    addressLine2: "Downtown District — Update Address in Config",
    phone: "+1 (555) 014-8920 (Demo)",
    email: "concierge@gentlemansroom.example",
  },
  openingHours: [
    { day: "Tuesday – Friday", hours: "09:30 AM – 08:00 PM" },
    { day: "Saturday", hours: "09:00 AM – 06:30 PM" },
    { day: "Sunday", hours: "10:00 AM – 04:00 PM" },
    { day: "Monday", hours: "By Private Appointment" },
  ],
  socials: [
    { label: "Instagram", handle: "@gentlemansroom.studio", href: "#contact" },
    { label: "Editorial Journal", handle: "Style Notes", href: "#haircuts" },
    { label: "Private Concierge", handle: "Request Visit", href: "#booking" },
  ],
};

export const EXPERIENCE_STAGES: ExperienceStage[] = [
  {
    step: "01",
    label: "THE ARRIVAL",
    title: "The Chair Emerges From Darkness",
    subtitle: "Hydraulic poise in brushed chrome and hand-stitched obsidian leather.",
    description:
      "Every ritual begins in stillness. Our signature chair anchors the studio under emerald ambient diffusion and warm champagne-gold rim light.",
    mediaType: "video",
    mediaSrc: "/media/clip-1.mp4",
    posterSrc: "/media/barber-chair.jpeg",
    focalTag: "STAGE 01 · SILHOUETTE & LIGHT",
  },
  {
    step: "02",
    label: "THE INSTRUMENTS",
    title: "Scissors & Comb Enter The Scene",
    subtitle: "Japanese cobalt-steel shears and carbon-balanced parting combs.",
    description:
      "Before a single pass is made, weight distribution, crown direction, and natural growth patterns are mapped by eye and comb.",
    mediaType: "image",
    mediaSrc: "/media/barber-tools.jpeg",
    posterSrc: "/media/barber-tools.jpeg",
    focalTag: "STAGE 02 · SHEARS & BALANCE",
  },
  {
    step: "03",
    label: "THE CALIBRATION",
    title: "Precision Clippers Rotate Into View",
    subtitle: "Zero-gapped blades engineered for seamless tonal gradients.",
    description:
      "Micro-tapered levers and rotary torque allow clean transitions from skin to crown without harsh weight lines.",
    mediaType: "video",
    mediaSrc: "/media/clip-2.mp4",
    posterSrc: "/media/barber-tools.jpeg",
    focalTag: "STAGE 03 · ROTARY PRECISION",
  },
  {
    step: "04",
    label: "THE CRAFT",
    title: "The Haircut Process Is Revealed",
    subtitle: "Deliberate clipper-over-comb blending and structural layering.",
    description:
      "Quiet focus, measured strokes, and bespoke tapering tailored to bone structure, hairline geometry, and daily styling habits.",
    mediaType: "video",
    mediaSrc: "/media/clip-3.mp4",
    posterSrc: "/media/hair-cut.jpeg",
    focalTag: "STAGE 04 · TAILORED EXECUTION",
  },
  {
    step: "05",
    label: "THE SIGNATURE",
    title: "The Final Haircut Result Appears",
    subtitle: "Composed silhouette, natural movement, effortless finish.",
    description:
      "Sealed with cold-towel refreshment and matte botanical styling clay — a cut designed to hold its architecture weeks after leaving the chair.",
    mediaType: "video",
    mediaSrc: "/media/clip-4.mp4",
    posterSrc: "/media/hairstyle-2.jpeg",
    focalTag: "STAGE 05 · FINISHED PORTRAIT",
  },
];

export const HAIRSTYLES: HairstyleItem[] = [
  {
    id: "low-skin-fade",
    name: "Low Skin Fade",
    category: "Fades",
    shortDescription:
      "Clean foil-shaved drop behind the ear rising gradually into a tailored, natural crown.",
    editorialNotes:
      "Subtle low contour follows the occipital ridge for sharp perimeter definition while preserving upper-side fullness.",
    idealFor: "Oval, square, and diamond face shapes; fine to thick density.",
    maintenance: "Refresh every 2–3 weeks",
    recommendedServiceId: "skin-fade",
    image: "/images/style-low-skin-fade.jpg",
  },
  {
    id: "mid-fade",
    name: "Mid Fade",
    category: "Fades",
    shortDescription:
      "Balanced temple-level gradient transitioning cleanly into sculpted side-swept length.",
    editorialNotes:
      "Our most versatile proportion—sharp enough for tailored suiting yet relaxed enough for effortless weekend wear.",
    idealFor: "Straight to wavy hair; balanced proportions across most head shapes.",
    maintenance: "Refresh every 2–3 weeks",
    recommendedServiceId: "skin-fade",
    image: "/images/style-mid-fade.jpg",
  },
  {
    id: "high-fade",
    name: "High Fade",
    category: "Fades",
    shortDescription:
      "Bold high-contrast graduation paired with crisp temple angles and structured top texture.",
    editorialNotes:
      "Draws visual height upward and frames the jawline cleanly, especially paired with a sculpted short beard.",
    idealFor: "Round or fuller faces seeking vertical definition.",
    maintenance: "Refresh every 2 weeks",
    recommendedServiceId: "haircut-and-beard",
    image: "/images/style-high-fade.jpg",
  },
  {
    id: "textured-crop",
    name: "Textured Crop",
    category: "Textured",
    shortDescription:
      "Point-cut matte movement across the crown with a deliberate, modern architectural fringe.",
    editorialNotes:
      "Internal channel cutting removes bulk so natural texture settles cleanly with minimal matte clay.",
    idealFor: "Thick, wavy, or straight hair; low-effort morning routine.",
    maintenance: "Refresh every 3–4 weeks",
    recommendedServiceId: "signature-haircut",
    image: "/media/hairstyle-3.jpeg",
  },
  {
    id: "classic-pompadour",
    name: "Classic Pompadour",
    category: "Classic",
    shortDescription:
      "Sweeping front elevation with scissor-tapered sides and refined natural luster.",
    editorialNotes:
      "Blow-dried for controlled lift at the root and finished with light-hold cream for touchable volume.",
    idealFor: "Medium-to-thick hair with at least 4 inches of front length.",
    maintenance: "Refresh every 3–4 weeks",
    recommendedServiceId: "signature-haircut",
    image: "/media/hairstyle-2.jpeg",
  },
  {
    id: "slick-back",
    name: "Slick Back",
    category: "Classic",
    shortDescription:
      "Controlled length combed cleanly backward with tapered temples and timeless executive poise.",
    editorialNotes:
      "Graduated scissor-over-comb sides keep the silhouette sleek around the ears without harsh disconnection.",
    idealFor: "Straight or gently wavy hair; medium to long top length.",
    maintenance: "Refresh every 3–4 weeks",
    recommendedServiceId: "hair-wash-styling",
    image: "/media/hairstyle-1.jpeg",
  },
  {
    id: "taper-fade",
    name: "Taper Fade",
    category: "Fades",
    shortDescription:
      "Refined temple and nape taper preserving natural length around the perimeter.",
    editorialNotes:
      "Keeps sideburns and neckline razor-crisp while growing out gracefully between studio visits.",
    idealFor: "All hair textures seeking a discreet, boardroom-ready finish.",
    maintenance: "Refresh every 3 weeks",
    recommendedServiceId: "signature-haircut",
    image: "/media/hairstyle-4.jpeg",
  },
  {
    id: "modern-crew-cut",
    name: "Modern Crew Cut",
    category: "Textured",
    shortDescription:
      "Disciplined short proportion with subtle crown texture and clean tapered sides.",
    editorialNotes:
      "Precision scissor detailing across the top eliminates boxy corners for an athletic, enduring silhouette.",
    idealFor: "Fine to coarse hair; minimal daily styling required.",
    maintenance: "Refresh every 2–3 weeks",
    recommendedServiceId: "signature-haircut",
    image: "/images/style-modern-crew.jpg",
  },
];

// Configurable sample rates & service catalog
export const SERVICES: ServiceItem[] = [
  {
    id: "signature-haircut",
    name: "Signature Haircut",
    category: "Bespoke Cut",
    samplePrice: 65,
    durationMinutes: 45,
    description:
      "Tailored consultation, precision scissor and clipper work, hot-towel neck finish, and editorial styling.",
    highlights: ["Consultation & silhouette mapping", "Scissor-over-comb craft", "Matte finish styling"],
  },
  {
    id: "skin-fade",
    name: "Skin Fade",
    category: "Precision Gradient",
    samplePrice: 70,
    durationMinutes: 45,
    description:
      "Seamless zero-foil graduation blended effortlessly into structured crown texture with crisp perimeter detailing.",
    highlights: ["Foil-zero seamless blend", "Razor line refinement", "Crown texture balancing"],
  },
  {
    id: "haircut-and-beard",
    name: "Haircut & Beard",
    category: "Complete Architecture",
    samplePrice: 95,
    durationMinutes: 75,
    description:
      "Full bespoke haircut paired with hot-towel beard sculpting, straight-razor cheek lines, and botanical oil.",
    highlights: ["Full tailored haircut", "Straight-razor beard edge", "Aromatic steam towel"],
    featured: true,
  },
  {
    id: "beard-sculpting",
    name: "Beard Sculpting",
    category: "Razor & Steam",
    samplePrice: 45,
    durationMinutes: 30,
    description:
      "Proportional beard shaping, crisp cheek and neck definition with a traditional straight razor and balm ritual.",
    highlights: ["Jawline proportioning", "Straight-razor finish", "Conditioning beard balm"],
  },
  {
    id: "hair-wash-styling",
    name: "Hair Wash & Styling",
    category: "Refresh & Finish",
    samplePrice: 40,
    durationMinutes: 30,
    description:
      "Invigorating scalp cleanse, conditioning massage, architectural blow-dry, and event-ready finishing.",
    highlights: ["Botanical scalp cleanse", "Pressure-point massage", "Editorial blow-dry"],
  },
  {
    id: "premium-grooming-package",
    name: "Premium Grooming Package",
    category: "The Sovereign Ritual",
    samplePrice: 135,
    durationMinutes: 95,
    description:
      "Our flagship head-to-collar ritual: Signature Cut or Skin Fade, Beard Sculpting, exfoliating facial steam, and espresso service.",
    highlights: [
      "Cut, fade & beard sculpting",
      "Triple hot-towel facial steam",
      "Scalp therapy & private refreshment",
    ],
    featured: true,
  },
];

export const STUDIO_GALLERY: StudioPhoto[] = [
  {
    id: "main-sanctuary",
    title: "The Main Grooming Hall",
    subtitle: "Architectural Emerald & Brass",
    caption:
      "Herringbone oak flooring, dark forest-emerald paneling, and bespoke arched mirrors engineered for true-color reflection.",
    image: "/images/studio-interior.jpg",
    aspect: "wide",
  },
  {
    id: "hydraulic-chair",
    title: "The Signature Barber Chair",
    subtitle: "Hand-Tufted Leather & Brushed Chrome",
    caption:
      "Weighted cast-metal bases and deep-bolstered obsidian leather cushions designed for ninety-minute unhurried comfort.",
    image: "/media/barber-chair.jpeg",
    aspect: "standard",
  },
  {
    id: "workstations",
    title: "Private Workstations & Mirrors",
    subtitle: "Illuminated Brass & Walnut",
    caption:
      "Dedicated dark-stone counters stocked with sanitized Japanese shears, precision clippers, and small-batch apothecary formulations.",
    image: "/images/studio-workstations.jpg",
    aspect: "standard",
  },
  {
    id: "lounge-ritual",
    title: "Espresso & Hot-Towel Bar",
    subtitle: "Grooming Lounge Environment",
    caption:
      "Steamed eucalyptus towels, single-origin espresso preparation, and quiet seating before your session begins.",
    image: "/images/studio-lounge.jpg",
    aspect: "wide",
  },
];

// Configurable sample craftsman profiles (explicitly marked as sample placeholders)
export const BARBER_TEAM: BarberProfile[] = [
  {
    id: "craftsman-01",
    name: "Master Barber 01 (Sample)",
    role: "Lead Scissor & Executive Cut Specialist",
    specialty: "Classic Pompadour · Slick Back · Scissor Layering",
    availabilityLabel: "Tue – Sat · Sample Schedule",
    bio: "Configurable sample craftsman profile. Replace with your lead barber's real name, portrait, and bio in src/data/site-config.ts.",
    image: "/media/hair-cut.jpeg",
    isSampleProfile: true,
  },
  {
    id: "craftsman-02",
    name: "Senior Stylist 02 (Sample)",
    role: "Precision Fade & Texture Specialist",
    specialty: "Low Skin Fade · Textured Crop · Taper Fade",
    availabilityLabel: "Wed – Sun · Sample Schedule",
    bio: "Configurable sample craftsman profile. Tailored for seamless zero-foil gradients and modern architectural crops.",
    image: "/images/studio-workstations.jpg",
    isSampleProfile: true,
  },
  {
    id: "craftsman-03",
    name: "Grooming Specialist 03 (Sample)",
    role: "Beard Architecture & Straight-Razor Specialist",
    specialty: "Beard Sculpting · Hot-Towel Shave · Sovereign Ritual",
    availabilityLabel: "Tue – Sat · Sample Schedule",
    bio: "Configurable sample craftsman profile. Focused on traditional straight-razor detailing and restorative facial steam rituals.",
    image: "/media/barber-tools.jpeg",
    isSampleProfile: true,
  },
];

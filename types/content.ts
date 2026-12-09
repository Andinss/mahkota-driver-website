// ============================================
// Fleet (Armada)
// ============================================
export interface FleetVehicle {
  id: string;
  name: string;
  year: number;
  capacity: number;
  transmission: "manual" | "matic";
  imageUrl?: string;
  isBestSeller?: boolean;
  price?: number;
  joinFee?: number;
  description?: string;
  features?: string[];
}

export interface FleetData {
  vehicles: FleetVehicle[];
}

// ============================================
// Hero Settings
// ============================================

export interface HeroCta {
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
}

export interface HeroBenefit {
  id: string;
  title: string;
  description: string;
}

export interface HeroSettings {
  cta: HeroCta;
  benefits: HeroBenefit[];
}

// ============================================
// Home Section Settings
// ============================================

export interface SectionCopy {
  eyebrow?: string;
  title: string;
  titleHighlight?: string;
  description: string;
  ctaLabel?: string;
  ctaHref?: string;
}

/** Identitas, SEO, data bisnis, dan teks umum situs (semua opsional). */
export interface SiteSettings {
  brandName?: string;
  legalName?: string;
  tagline?: string;
  navCtaLabel?: string;
  footerFollowText?: string;

  /** Pesan WhatsApp bawaan (tombol melayang, Kontak, FAQ). */
  waMessage?: string;
  /** Pesan WhatsApp di kartu armada. {mobil} diganti nama mobil. */
  fleetWaMessage?: string;

  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string[];

  /** Data bisnis untuk Google (JSON-LD). */
  priceRange?: string;
  addressLocality?: string;
  addressRegion?: string;
  postalCode?: string;
  latitude?: number;
  longitude?: number;
}

/** Teks tambahan halaman /about. */
export interface AboutPageSettings {
  sidebarPoints?: string[];
  ctaTitle?: string;
  ctaText?: string;
}

/** Teks halaman /faq. */
export interface FaqPageSettings {
  title?: string;
  titleHighlight?: string;
  description?: string;
  ctaTitle?: string;
  ctaText?: string;
}

export interface HomeSectionSettings {
  services?: SectionCopy;
  advantages?: SectionCopy;
  fleet?: SectionCopy;
  testimonials?: SectionCopy;
  registration?: SectionCopy;
  contact?: SectionCopy;
  mapsUrl?: string;

  // Disimpan di kolom JSON yang sama, jadi tidak perlu migrasi database.
  site?: SiteSettings;
  aboutPage?: AboutPageSettings;
  faqPage?: FaqPageSettings;
}

// ============================================
// Contact (General)
// ============================================
export interface ContactData {
  whatsappUrl: string;
  phone: string;
  address: string;
  footerDescription?: string;
  socialMedia: {
    instagram: string;
    facebook: string;
  };

  heroDescription?: string;
  heroImageUrl?: string;
  appMockupUrl?: string;

  homeAboutText?: string;
  homeAboutPoints?: string[];
  aboutParagraphs?: string[];
  commitments?: { title: string; description: string }[];

  heroHeadlines?: string[];
  heroSubheadlines?: string[];
  heroImageUrls?: string[];
  heroBadges?: string[];

  heroSettings?: HeroSettings;
  homeSectionSettings?: HomeSectionSettings;
}

// ============================================
// Statistics
// ============================================
export interface StatisticItem {
  id: string;
  label: string;
  value: number;
  suffix: string;
  decimals?: number;
}

export interface StatisticsData {
  items: StatisticItem[];
}

// ============================================
// Testimonials
// ============================================
export interface Testimonial {
  id: string;
  name: string;
  description?: string;
  quote: string;
  rating: number;
  photoUrl: string | null;
}

export interface TestimonialsData {
  items: Testimonial[];
}

// ============================================
// Services & Advantages
// ============================================
export interface Service {
  id: string;
  name: string;
  description: string;
  iconAlt: string;
}

export interface Advantage {
  id: string;
  title: string;
  description: string;
  iconAlt?: string;
}

export interface ServicesData {
  services: Service[];
  advantages: Advantage[];
}

// ============================================
// Registration (Cara Daftar)
// ============================================
export interface RegistrationStep {
  id: string;
  order: number;
  title: string;
  description: string;
}

export interface RegistrationData {
  steps: RegistrationStep[];
  estimateMinutes: number;
}

// ============================================
// FAQ
// ============================================
export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface FaqData {
  items: FaqItem[];
}

// ============================================
// Halaman legal
// ============================================
export interface LegalSection {
  id: string;
  title: string;
  body: string;
}

export interface LegalData {
  updatedAt: string;
  sections: LegalSection[];
}

// ============================================
// All Content
// ============================================
export interface AllContent {
  statistics: StatisticsData;
  testimonials: TestimonialsData;
  services: ServicesData;
  registration: RegistrationData;
  contact: ContactData;
  fleet: FleetData;
  faq: FaqData;
  terms: LegalData;
  privacy: LegalData;
}

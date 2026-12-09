/** Navigasi panel admin: satu sumber untuk kunci tab, URL, judul, dan grup. */

export type TabKey =
  // Beranda (landing page), urut dari atas ke bawah
  | "hero"
  | "home-about"
  | "services"
  | "fleet"
  | "testimonials"
  | "registration"
  | "home-contact"
  // Halaman terpisah
  | "about"
  | "faq"
  | "terms"
  | "privacy"
  // Pengaturan situs
  | "contact";

export const TAB_KEYS: readonly TabKey[] = [
  "hero",
  "home-about",
  "services",
  "fleet",
  "testimonials",
  "registration",
  "home-contact",
  "about",
  "faq",
  "terms",
  "privacy",
  "contact",
];

export function isTabKey(value: string | undefined): value is TabKey {
  return TAB_KEYS.includes(value as TabKey);
}

/** Setiap tab dashboard punya folder/route sendiri. */
export function tabHref(tab: TabKey): string {
  return `/admin/dashboard/${tab}`;
}

/** Judul halaman untuk breadcrumb di topbar. */
export const TAB_TITLES: Record<TabKey, string> = {
  hero: "Hero",
  "home-about": "Tentang Kami",
  services: "Layanan & Keunggulan",
  fleet: "Armada",
  testimonials: "Testimoni",
  registration: "Cara Bergabung",
  "home-contact": "Kontak",
  about: "Tentang Kami",
  faq: "FAQ",
  terms: "Syarat & Ketentuan",
  privacy: "Kebijakan Privasi",
  contact: "Kontak & Media Sosial",
};

export const GROUP_BERANDA = "Beranda (Landing Page)";
export const GROUP_HALAMAN = "Halaman Lain";
export const GROUP_SITUS = "Pengaturan Situs";

/** Kelompok menu, dipakai di breadcrumb. */
export const TAB_GROUP: Record<TabKey, string> = {
  hero: GROUP_BERANDA,
  "home-about": GROUP_BERANDA,
  services: GROUP_BERANDA,
  fleet: GROUP_BERANDA,
  testimonials: GROUP_BERANDA,
  registration: GROUP_BERANDA,
  "home-contact": GROUP_BERANDA,
  about: GROUP_HALAMAN,
  faq: GROUP_HALAMAN,
  terms: GROUP_HALAMAN,
  privacy: GROUP_HALAMAN,
  contact: GROUP_SITUS,
};

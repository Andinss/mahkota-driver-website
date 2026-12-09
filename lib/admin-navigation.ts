/** Navigasi panel admin: satu sumber untuk kunci tab, URL, dan judul. */

export type TabKey =
  | "hero"
  | "statistics"
  | "services"
  | "fleet"
  | "testimonials"
  | "registration"
  | "contact"
  | "about"
  | "faq"
  | "terms"
  | "privacy"
  | "site";

export const TAB_KEYS: readonly TabKey[] = [
  "hero",
  "statistics",
  "services",
  "fleet",
  "testimonials",
  "registration",
  "contact",
  "about",
  "faq",
  "terms",
  "privacy",
  "site",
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
  statistics: "Tentang & statistik",
  services: "Layanan & keunggulan",
  fleet: "Armada",
  testimonials: "Testimoni",
  registration: "Cara bergabung",
  contact: "Kontak",
  about: "Halaman Tentang",
  faq: "FAQ",
  terms: "Syarat & ketentuan",
  privacy: "Kebijakan privasi",
  site: "Pengaturan situs",
};

/** Kelompok menu, dipakai di breadcrumb. */
export const TAB_GROUP: Record<TabKey, string> = {
  hero: "Beranda",
  statistics: "Beranda",
  services: "Beranda",
  fleet: "Beranda",
  testimonials: "Beranda",
  registration: "Beranda",
  contact: "Beranda",
  about: "Halaman lain",
  faq: "Halaman lain",
  terms: "Halaman lain",
  privacy: "Halaman lain",
  site: "Pengaturan",
};

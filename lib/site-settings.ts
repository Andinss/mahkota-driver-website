// lib/site-settings.ts
// Nilai bawaan + helper untuk teks situs yang bisa diatur dari admin.
// File ini murni (tanpa akses database) sehingga aman dipakai di server
// maupun client component.

import type {
  AboutPageSettings,
  ContactData,
  FaqPageSettings,
  SiteSettings,
} from "@/types/content";

/** Semua nilai bawaan = teks yang sebelumnya hardcoded di kode. */
export const SITE_DEFAULTS: Required<SiteSettings> = {
  brandName: "Mahkota Drive",
  legalName: "PT Mahkota Nusantara Raya",
  tagline: "RENTAL ARMADA",
  navCtaLabel: "Daftar Sekarang",
  footerFollowText: "Dapatkan info promo dan armada terbaru.",

  waMessage: "Halo Mahkota Drive, saya ingin bertanya tentang rental armada.",
  fleetWaMessage:
    "Halo Mahkota Drive, saya tertarik menyewa {mobil}. Bisa info detailnya?",

  seoTitle: "Mahkota Drive | Rental Armada untuk Driver Online",
  seoDescription:
    "Sewa mobil harian, mingguan, atau bulanan untuk driver taksi online. Servis ditanggung, dukungan 24 jam, tanpa DP besar. Mitra terpercaya driver Indonesia.",
  seoKeywords: [
    "rental mobil",
    "sewa mobil driver online",
    "rental mobil depok",
    "rental mobil sawangan",
    "mahkota drive",
    "sewa mobil gojek",
    "sewa mobil grab",
  ],

  priceRange: "Rp 235.000 - Rp 600.000",
  addressLocality: "Kota Depok",
  addressRegion: "Jawa Barat",
  postalCode: "16516",
  latitude: -6.3986,
  longitude: 106.7498,
};

export const ABOUT_PAGE_DEFAULTS: Required<AboutPageSettings> = {
  sidebarPoints: [
    "Unit dirawat berkala dan siap jalan",
    "Sewa harian, mingguan, atau bulanan",
    "Kontrak digital, proses cepat",
  ],
  ctaTitle: "Siap Mulai Narik\nBersama Kami?",
  ctaText:
    "Isi formulir singkat dan tim kami akan menghubungi Anda lewat WhatsApp.",
};

export const FAQ_PAGE_DEFAULTS: Required<FaqPageSettings> = {
  title: "Pertanyaan",
  titleHighlight: "Umum",
  description:
    "Punya pertanyaan seputar layanan Mahkota Drive? Temukan jawabannya di sini.",
  ctaTitle: "Masih ada pertanyaan?",
  ctaText: "Tim kami siap membantu Anda kapan saja.",
};

/** Teks bawaan halaman Tentang yang dulu hardcoded. */
export const ABOUT_HERO_DEFAULT_LEAD =
  "Penyedia jasa rental armada kendaraan terpercaya yang dirancang khusus untuk para supir taksi online di Indonesia.";

export const ABOUT_HERO_DEFAULT_GUARANTEES: {
  title: string;
  description: string;
}[] = [
  {
    title: "Armada Prima",
    description: "Unit bebas mogok dan selalu terawat.",
  },
  {
    title: "Layanan Siaga 24/7",
    description: "CS sigap membantu kapan pun.",
  },
  {
    title: "Skema Ringan",
    description: "Setoran transparan tanpa potongan.",
  },
];

/** Buang nilai kosong supaya nilai bawaan tetap dipakai. */
function dropEmpty<T extends object>(value: T | undefined): Partial<T> {
  const out: Record<string, unknown> = {};

  for (const [key, val] of Object.entries(value ?? {})) {
    if (val === undefined || val === null) continue;
    if (typeof val === "string" && val.trim() === "") continue;
    if (Array.isArray(val) && val.length === 0) continue;
    if (typeof val === "number" && Number.isNaN(val)) continue;
    out[key] = val;
  }

  return out as Partial<T>;
}

export function resolveSite(contact: ContactData): Required<SiteSettings> {
  return {
    ...SITE_DEFAULTS,
    ...dropEmpty(contact.homeSectionSettings?.site),
  };
}

export function resolveAboutPage(
  contact: ContactData,
): Required<AboutPageSettings> {
  return {
    ...ABOUT_PAGE_DEFAULTS,
    ...dropEmpty(contact.homeSectionSettings?.aboutPage),
  };
}

export function resolveFaqPage(contact: ContactData): Required<FaqPageSettings> {
  const saved = contact.homeSectionSettings?.faqPage;

  return {
    ...FAQ_PAGE_DEFAULTS,
    ...dropEmpty(saved),
    // Highlight boleh sengaja dikosongkan.
    titleHighlight:
      saved?.titleHighlight !== undefined
        ? saved.titleHighlight
        : FAQ_PAGE_DEFAULTS.titleHighlight,
  };
}

/** Tambahkan ?text=... ke tautan WhatsApp. */
export function buildWaLink(whatsappUrl: string, text: string): string {
  try {
    const url = new URL(whatsappUrl);
    url.searchParams.set("text", text);
    return url.toString();
  } catch {
    return whatsappUrl;
  }
}

/** Ganti placeholder {mobil} pada pesan WhatsApp armada. */
export function fillCarName(template: string, carName: string): string {
  return template.split("{mobil}").join(carName);
}

/** "0895 3153 6509" -> "+62895..." (format untuk data terstruktur Google). */
export function toE164(phone: string): string {
  const cleaned = phone.replace(/[^0-9+]/g, "");

  if (cleaned.startsWith("+")) return cleaned;
  if (cleaned.startsWith("0")) return `+62${cleaned.slice(1)}`;
  if (cleaned.startsWith("62")) return `+${cleaned}`;

  return cleaned;
}

/** Hapus nilai kosong dari objek sebelum disimpan (untuk form admin). */
export function compact<T extends Record<string, unknown>>(
  value: T,
): Partial<T> {
  return dropEmpty(value);
}

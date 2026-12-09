"use client";

import { useState, type FormEvent } from "react";
import {
  File01Icon,
  Globe02Icon,
  HelpCircleIcon,
  Location01Icon,
  Settings02Icon,
  WhatsappIcon,
} from "@hugeicons/core-free-icons";
import type { ContactData, HomeSectionSettings } from "@/types/content";
import {
  ABOUT_HERO_DEFAULT_LEAD,
  ABOUT_PAGE_DEFAULTS,
  FAQ_PAGE_DEFAULTS,
  SITE_DEFAULTS,
  compact,
  resolveAboutPage,
  resolveFaqPage,
  resolveSite,
} from "@/lib/site-settings";
import Toast, { ToastType } from "./Toast";
import PageHeader from "./PageHeader";
import SectionHead from "./SectionHead";
import SaveBar from "./SaveBar";

interface SiteSettingsTabProps {
  data: ContactData;
  onSave: (data: ContactData) => Promise<void>;
}

interface SiteForm {
  brandName: string;
  legalName: string;
  tagline: string;
  navCtaLabel: string;
  footerFollowText: string;

  waMessage: string;
  fleetWaMessage: string;

  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;

  priceRange: string;
  addressLocality: string;
  addressRegion: string;
  postalCode: string;
  latitude: string;
  longitude: string;

  aboutLead: string;
  aboutSidebarPoints: string;
  aboutCtaTitle: string;
  aboutCtaText: string;

  faqTitle: string;
  faqTitleHighlight: string;
  faqDescription: string;
  faqCtaTitle: string;
  faqCtaText: string;
}

function createInitialForm(data: ContactData): SiteForm {
  const site = resolveSite(data);
  const about = resolveAboutPage(data);
  const faq = resolveFaqPage(data);

  return {
    brandName: site.brandName,
    legalName: site.legalName,
    tagline: site.tagline,
    navCtaLabel: site.navCtaLabel,
    footerFollowText: site.footerFollowText,

    waMessage: site.waMessage,
    fleetWaMessage: site.fleetWaMessage,

    seoTitle: site.seoTitle,
    seoDescription: site.seoDescription,
    seoKeywords: site.seoKeywords.join("\n"),

    priceRange: site.priceRange,
    addressLocality: site.addressLocality,
    addressRegion: site.addressRegion,
    postalCode: site.postalCode,
    latitude: String(site.latitude),
    longitude: String(site.longitude),

    aboutLead: data.heroDescription || ABOUT_HERO_DEFAULT_LEAD,
    aboutSidebarPoints: about.sidebarPoints.join("\n"),
    aboutCtaTitle: about.ctaTitle,
    aboutCtaText: about.ctaText,

    faqTitle: faq.title,
    faqTitleHighlight: faq.titleHighlight,
    faqDescription: faq.description,
    faqCtaTitle: faq.ctaTitle,
    faqCtaText: faq.ctaText,
  };
}

function lines(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

/** Angka opsional: kosong -> undefined, bukan angka -> NaN. */
function toNumber(value: string): number | undefined {
  const text = value.trim().replace(",", ".");
  if (!text) return undefined;
  return Number(text);
}

export default function SiteSettingsTab({
  data,
  onSave,
}: SiteSettingsTabProps) {
  const initial = createInitialForm(data);

  const [form, setForm] = useState<SiteForm>(initial);
  const [baseline, setBaseline] = useState(JSON.stringify(initial));
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: ToastType;
  } | null>(null);

  const dirty = JSON.stringify(form) !== baseline;

  function set<K extends keyof SiteForm>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const latitude = toNumber(form.latitude);
    const longitude = toNumber(form.longitude);

    if (
      (latitude !== undefined &&
        (Number.isNaN(latitude) || latitude < -90 || latitude > 90)) ||
      (longitude !== undefined &&
        (Number.isNaN(longitude) || longitude < -180 || longitude > 180))
    ) {
      setToast({
        message:
          "Koordinat tidak valid. Latitude -90 sampai 90, longitude -180 sampai 180.",
        type: "error",
      });
      return;
    }

    const sidebarPoints = lines(form.aboutSidebarPoints);

    if (sidebarPoints.length > 6) {
      setToast({
        message: "Poin samping halaman Tentang maksimal 6 baris.",
        type: "error",
      });
      return;
    }

    const site = compact({
      brandName: form.brandName.trim(),
      legalName: form.legalName.trim(),
      tagline: form.tagline.trim(),
      navCtaLabel: form.navCtaLabel.trim(),
      footerFollowText: form.footerFollowText.trim(),
      waMessage: form.waMessage.trim(),
      fleetWaMessage: form.fleetWaMessage.trim(),
      seoTitle: form.seoTitle.trim(),
      seoDescription: form.seoDescription.trim(),
      seoKeywords: lines(form.seoKeywords),
      priceRange: form.priceRange.trim(),
      addressLocality: form.addressLocality.trim(),
      addressRegion: form.addressRegion.trim(),
      postalCode: form.postalCode.trim(),
      latitude,
      longitude,
    });

    const aboutPage = compact({
      sidebarPoints,
      ctaTitle: form.aboutCtaTitle.trim(),
      ctaText: form.aboutCtaText.trim(),
    });

    const faqPage: NonNullable<HomeSectionSettings["faqPage"]> = compact({
      title: form.faqTitle.trim(),
      description: form.faqDescription.trim(),
      ctaTitle: form.faqCtaTitle.trim(),
      ctaText: form.faqCtaText.trim(),
    });

    // Highlight boleh dikosongkan sengaja, jadi disimpan apa adanya.
    faqPage.titleHighlight = form.faqTitleHighlight.trim();

    setSaving(true);

    try {
      await onSave({
        ...data,
        heroDescription: form.aboutLead.trim(),
        homeSectionSettings: {
          ...data.homeSectionSettings,
          site,
          aboutPage,
          faqPage,
        },
      });

      // Segarkan form dengan nilai yang sudah dirapikan.
      const next = createInitialForm({
        ...data,
        heroDescription: form.aboutLead.trim(),
        homeSectionSettings: {
          ...data.homeSectionSettings,
          site,
          aboutPage,
          faqPage,
        },
      });

      setForm(next);
      setBaseline(JSON.stringify(next));
      setToast({ message: "Pengaturan situs disimpan.", type: "success" });
    } catch (err) {
      setToast({
        message: err instanceof Error ? err.message : "Gagal menyimpan data.",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <PageHeader
        title="Pengaturan situs"
        description="Identitas brand, SEO, pesan WhatsApp, dan teks halaman yang sebelumnya hanya bisa diubah lewat kode. Kolom yang dikosongkan memakai teks bawaan."
      />

      <div className="a-gen">
        <section className="a-card">
          <SectionHead
            icon={Settings02Icon}
            title="Identitas brand"
            description="Dipakai di navbar, footer, halaman Tentang, dan data bisnis untuk Google."
          />

          <div className="a-row2">
            <div className="a-field">
              <label htmlFor="s-brand">Nama brand</label>
              <input
                id="s-brand"
                className="a-input"
                type="text"
                maxLength={60}
                value={form.brandName}
                onChange={(e) => set("brandName", e.target.value)}
                placeholder={SITE_DEFAULTS.brandName}
              />
              <small>
                Kata pertama tampil putih, sisanya berwarna emas di navbar.
              </small>
            </div>

            <div className="a-field">
              <label htmlFor="s-legal">Nama perusahaan (badan hukum)</label>
              <input
                id="s-legal"
                className="a-input"
                type="text"
                maxLength={120}
                value={form.legalName}
                onChange={(e) => set("legalName", e.target.value)}
                placeholder={SITE_DEFAULTS.legalName}
              />
            </div>
          </div>

          <div className="a-row2">
            <div className="a-field">
              <label htmlFor="s-tagline">Tagline di footer</label>
              <input
                id="s-tagline"
                className="a-input"
                type="text"
                maxLength={60}
                value={form.tagline}
                onChange={(e) => set("tagline", e.target.value)}
                placeholder={SITE_DEFAULTS.tagline}
              />
            </div>

            <div className="a-field">
              <label htmlFor="s-cta">Teks tombol “Daftar”</label>
              <input
                id="s-cta"
                className="a-input"
                type="text"
                maxLength={40}
                value={form.navCtaLabel}
                onChange={(e) => set("navCtaLabel", e.target.value)}
                placeholder={SITE_DEFAULTS.navCtaLabel}
              />
              <small>Tampil di navbar dan halaman Tentang.</small>
            </div>
          </div>

          <div className="a-field">
            <label htmlFor="s-follow">Teks ajakan di footer “Ikuti Kami”</label>
            <input
              id="s-follow"
              className="a-input"
              type="text"
              maxLength={200}
              value={form.footerFollowText}
              onChange={(e) => set("footerFollowText", e.target.value)}
              placeholder={SITE_DEFAULTS.footerFollowText}
            />
          </div>
        </section>

        <section className="a-card">
          <SectionHead
            icon={WhatsappIcon}
            title="Pesan WhatsApp"
            description="Teks yang terisi otomatis saat pengunjung menekan tombol WhatsApp."
          />

          <div className="a-field">
            <label htmlFor="s-wa">
              Pesan umum
              <span className="a-count">{form.waMessage.length}/300</span>
            </label>
            <textarea
              id="s-wa"
              className="a-input a-ta"
              rows={2}
              maxLength={300}
              value={form.waMessage}
              onChange={(e) => set("waMessage", e.target.value)}
            />
            <small>
              Dipakai di tombol WhatsApp melayang, section Kontak, dan halaman
              FAQ.
            </small>
          </div>

          <div className="a-field">
            <label htmlFor="s-wa-fleet">
              Pesan di kartu armada
              <span className="a-count">{form.fleetWaMessage.length}/300</span>
            </label>
            <textarea
              id="s-wa-fleet"
              className="a-input a-ta"
              rows={2}
              maxLength={300}
              value={form.fleetWaMessage}
              onChange={(e) => set("fleetWaMessage", e.target.value)}
            />
            <small>
              Tulis {"{mobil}"} di tempat nama mobil akan muncul. Contoh: “Halo,
              saya tertarik menyewa {"{mobil}"}.”
            </small>
          </div>
        </section>

        <section className="a-card">
          <SectionHead
            icon={Globe02Icon}
            title="SEO (mesin pencari)"
            description="Judul dan deskripsi yang tampil di hasil Google dan saat tautan dibagikan."
          />

          <div className="a-field">
            <label htmlFor="s-seo-title">
              Judul halaman utama
              <span className="a-count">{form.seoTitle.length}/70</span>
            </label>
            <input
              id="s-seo-title"
              className="a-input"
              type="text"
              maxLength={70}
              value={form.seoTitle}
              onChange={(e) => set("seoTitle", e.target.value)}
            />
          </div>

          <div className="a-field">
            <label htmlFor="s-seo-desc">
              Deskripsi
              <span className="a-count">{form.seoDescription.length}/300</span>
            </label>
            <textarea
              id="s-seo-desc"
              className="a-input a-ta"
              rows={3}
              maxLength={300}
              value={form.seoDescription}
              onChange={(e) => set("seoDescription", e.target.value)}
            />
            <small>Idealnya sekitar 150–160 karakter.</small>
          </div>

          <div className="a-field">
            <label htmlFor="s-seo-keywords">Kata kunci</label>
            <textarea
              id="s-seo-keywords"
              className="a-input a-ta"
              rows={5}
              value={form.seoKeywords}
              onChange={(e) => set("seoKeywords", e.target.value)}
            />
            <small>Satu kata kunci per baris, maksimal 20.</small>
          </div>
        </section>

        <section className="a-card">
          <SectionHead
            icon={Location01Icon}
            title="Data bisnis untuk Google"
            description="Data terstruktur (JSON-LD) untuk hasil pencarian lokal. Telepon dan alamat lengkap diambil dari menu Kontak."
          />

          <div className="a-field">
            <label htmlFor="s-price">Kisaran harga</label>
            <input
              id="s-price"
              className="a-input"
              type="text"
              maxLength={60}
              value={form.priceRange}
              onChange={(e) => set("priceRange", e.target.value)}
              placeholder={SITE_DEFAULTS.priceRange}
            />
          </div>

          <div className="a-row2">
            <div className="a-field">
              <label htmlFor="s-city">Kota / kabupaten</label>
              <input
                id="s-city"
                className="a-input"
                type="text"
                maxLength={80}
                value={form.addressLocality}
                onChange={(e) => set("addressLocality", e.target.value)}
              />
            </div>

            <div className="a-field">
              <label htmlFor="s-region">Provinsi</label>
              <input
                id="s-region"
                className="a-input"
                type="text"
                maxLength={80}
                value={form.addressRegion}
                onChange={(e) => set("addressRegion", e.target.value)}
              />
            </div>
          </div>

          <div className="a-row2">
            <div className="a-field">
              <label htmlFor="s-postal">Kode pos</label>
              <input
                id="s-postal"
                className="a-input"
                type="text"
                maxLength={10}
                value={form.postalCode}
                onChange={(e) => set("postalCode", e.target.value)}
              />
            </div>

            <div className="a-field">
              <label htmlFor="s-lat">Latitude</label>
              <input
                id="s-lat"
                className="a-input"
                type="text"
                inputMode="decimal"
                value={form.latitude}
                onChange={(e) => set("latitude", e.target.value)}
              />
            </div>

            <div className="a-field">
              <label htmlFor="s-lng">Longitude</label>
              <input
                id="s-lng"
                className="a-input"
                type="text"
                inputMode="decimal"
                value={form.longitude}
                onChange={(e) => set("longitude", e.target.value)}
              />
            </div>
          </div>
          <small>
            Koordinat bisa dilihat dengan klik kanan lokasi bisnis di Google
            Maps.
          </small>
        </section>

        <section className="a-card">
          <SectionHead
            icon={File01Icon}
            title="Teks halaman Tentang"
            description="Bagian halaman /about yang sebelumnya tidak bisa diubah. Judul komitmen dan statistik tetap diatur dari menu masing-masing."
          />

          <div className="a-field">
            <label htmlFor="s-about-lead">Kalimat pembuka</label>
            <textarea
              id="s-about-lead"
              className="a-input a-ta"
              rows={3}
              maxLength={400}
              value={form.aboutLead}
              onChange={(e) => set("aboutLead", e.target.value)}
            />
          </div>

          <div className="a-field">
            <label htmlFor="s-about-points">Poin di kotak samping cerita</label>
            <textarea
              id="s-about-points"
              className="a-input a-ta"
              rows={4}
              value={form.aboutSidebarPoints}
              onChange={(e) => set("aboutSidebarPoints", e.target.value)}
              placeholder={ABOUT_PAGE_DEFAULTS.sidebarPoints.join("\n")}
            />
            <small>Satu poin per baris, maksimal 6.</small>
          </div>

          <div className="a-row2">
            <div className="a-field">
              <label htmlFor="s-about-cta-title">Judul ajakan di bawah</label>
              <textarea
                id="s-about-cta-title"
                className="a-input a-ta"
                rows={2}
                maxLength={120}
                value={form.aboutCtaTitle}
                onChange={(e) => set("aboutCtaTitle", e.target.value)}
              />
              <small>Tekan Enter untuk pindah baris.</small>
            </div>

            <div className="a-field">
              <label htmlFor="s-about-cta-text">Teks ajakan di bawah</label>
              <textarea
                id="s-about-cta-text"
                className="a-input a-ta"
                rows={2}
                maxLength={300}
                value={form.aboutCtaText}
                onChange={(e) => set("aboutCtaText", e.target.value)}
              />
            </div>
          </div>
        </section>

        <section className="a-card">
          <SectionHead
            icon={HelpCircleIcon}
            title="Teks halaman FAQ"
            description="Judul, pengantar, dan kotak ajakan di halaman /faq. Daftar pertanyaan diatur dari menu FAQ."
          />

          <div className="a-row2">
            <div className="a-field">
              <label htmlFor="s-faq-title">Judul</label>
              <input
                id="s-faq-title"
                className="a-input"
                type="text"
                maxLength={100}
                value={form.faqTitle}
                onChange={(e) => set("faqTitle", e.target.value)}
                placeholder={FAQ_PAGE_DEFAULTS.title}
              />
            </div>

            <div className="a-field">
              <label htmlFor="s-faq-highlight">
                Teks sorotan judul <span className="a-opt">Opsional</span>
              </label>
              <input
                id="s-faq-highlight"
                className="a-input"
                type="text"
                maxLength={100}
                value={form.faqTitleHighlight}
                onChange={(e) => set("faqTitleHighlight", e.target.value)}
                placeholder={FAQ_PAGE_DEFAULTS.titleHighlight}
              />
            </div>
          </div>

          <div className="a-field">
            <label htmlFor="s-faq-desc">Pengantar</label>
            <textarea
              id="s-faq-desc"
              className="a-input a-ta"
              rows={2}
              maxLength={300}
              value={form.faqDescription}
              onChange={(e) => set("faqDescription", e.target.value)}
            />
          </div>

          <div className="a-row2">
            <div className="a-field">
              <label htmlFor="s-faq-cta-title">Judul kotak ajakan</label>
              <input
                id="s-faq-cta-title"
                className="a-input"
                type="text"
                maxLength={100}
                value={form.faqCtaTitle}
                onChange={(e) => set("faqCtaTitle", e.target.value)}
              />
            </div>

            <div className="a-field">
              <label htmlFor="s-faq-cta-text">Teks kotak ajakan</label>
              <input
                id="s-faq-cta-text"
                className="a-input"
                type="text"
                maxLength={300}
                value={form.faqCtaText}
                onChange={(e) => set("faqCtaText", e.target.value)}
              />
            </div>
          </div>
        </section>
      </div>

      <SaveBar dirty={dirty} saving={saving} />

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </form>
  );
}

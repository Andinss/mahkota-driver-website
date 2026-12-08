"use client";

import { useState, type FormEvent } from "react";
import {
  Add01Icon,
  ArrowDown01Icon,
  ArrowUp01Icon,
  Delete02Icon,
  InformationCircleIcon,
  Megaphone01Icon,
} from "@hugeicons/core-free-icons";

import type { ContactData, HeroSettings, HeroBenefit } from "@/types/content";

import Toast, { ToastType } from "./Toast";
import ConfirmDialog from "./ConfirmDialog";
import PageHeader from "./PageHeader";
import SectionHead from "./SectionHead";
import SaveBar from "./SaveBar";
import Ico from "./Ico";
import PhotoUpload from "./PhotoUpload";

interface HeroTabProps {
  data: ContactData;
  onSave: (data: ContactData) => Promise<void>;
}

interface Slide {
  id: number;
  headline: string;
  sub: string;
  imageUrl: string;
  badge: string;
}

type HeroSubTab = "slides" | "cta" | "benefits";

const DEFAULT_SETTINGS: HeroSettings = {
  cta: {
    primaryLabel: "Daftar Sekarang",
    primaryHref: "/#kontak",
    secondaryLabel: "Lihat Armada",
    secondaryHref: "/#armada",
  },
  benefits: [
    {
      id: "service",
      title: "Servis Gratis",
      description: "Perawatan ditanggung",
    },
    {
      id: "support",
      title: "Dukungan 24 Jam",
      description: "Bantuan di jalan",
    },
    {
      id: "payment",
      title: "Tanpa DP Besar",
      description: "Mulai lebih ringan",
    },
  ],
};

function toSlides(data: ContactData): Slide[] {
  const heads = data.heroHeadlines ?? [];
  const subs = data.heroSubheadlines ?? [];
  const imgs = data.heroImageUrls ?? [];
  const badges = data.heroBadges ?? [];

  // Jika database belum memiliki slide, tampilkan nilai bawaan yang sama
  // dengan landing page agar konten yang terlihat bisa langsung diedit admin.
  const fallbackHeads = [
    "Narik Online\nTanpa Beli\nMobil.",
    "Servis Gratis,\nSiap Jalan\nSetiap Hari.",
    "Daftar Cepat,\nMulai Narik\nHari Ini.",
  ];

  const fallbackSubs = [
    "Sewa armada harian, mingguan, atau bulanan. Langsung siap jalan.",
    "Perawatan dan bantuan darurat kami yang urus, Anda fokus narik.",
    "Isi formulir, tanda tangan digital, lalu ambil kunci.",
  ];

  const hasSavedSlides =
    heads.length > 0 || subs.length > 0 || imgs.length > 0 || badges.length > 0;

  const sourceHeads = hasSavedSlides ? heads : fallbackHeads;
  const sourceSubs = hasSavedSlides ? subs : fallbackSubs;

  const count = Math.max(
    sourceHeads.length,
    sourceSubs.length,
    imgs.length,
    badges.length,
  );

  return Array.from({ length: count }, (_, i) => ({
    id: i,
    headline: sourceHeads[i] ?? "",
    sub: sourceSubs[i] ?? "",
    imageUrl: imgs[i] ?? "",
    badge: badges[i] ?? "",
  }));
}

function normalizeSettings(data: ContactData): HeroSettings {
  const saved = data.heroSettings;

  return {
    cta: {
      ...DEFAULT_SETTINGS.cta,
      ...saved?.cta,
    },
    benefits:
      saved?.benefits?.length === 3
        ? saved.benefits.map((item) => ({ ...item }))
        : DEFAULT_SETTINGS.benefits.map((item) => ({ ...item })),
  };
}

const MIN_SLIDES = 3;

function snapshot(slides: Slide[], settings: HeroSettings) {
  return JSON.stringify({ slides, settings });
}

export default function HeroTab({ data, onSave }: HeroTabProps) {
  const initialSlides = toSlides(data);
  const initialSettings = normalizeSettings(data);

  const [slides, setSlides] = useState<Slide[]>(initialSlides);
  const [settings, setSettings] = useState<HeroSettings>(initialSettings);

  const [baseline, setBaseline] = useState(() =>
    snapshot(initialSlides, initialSettings),
  );

  const [saving, setSaving] = useState(false);

  const [toast, setToast] = useState<{
    message: string;
    type: ToastType;
  } | null>(null);

  const [confirmRemove, setConfirmRemove] = useState<number | null>(null);

  const [openId, setOpenId] = useState<number | null>(
    initialSlides[0]?.id ?? null,
  );

  const [activeSubTab, setActiveSubTab] = useState<HeroSubTab>("slides");

  const dirty = snapshot(slides, settings) !== baseline;
  const atMin = slides.length <= MIN_SLIDES;

  function updateSlide(
    id: number,
    field: "headline" | "sub" | "badge",
    value: string,
  ) {
    setSlides((prev) =>
      prev.map((slide) =>
        slide.id === id ? { ...slide, [field]: value } : slide,
      ),
    );
  }

  function updateCta(field: keyof HeroSettings["cta"], value: string) {
    setSettings((prev) => ({
      ...prev,
      cta: {
        ...prev.cta,
        [field]: value,
      },
    }));
  }

  function updateBenefit(
    index: number,
    field: keyof HeroBenefit,
    value: string,
  ) {
    setSettings((prev) => ({
      ...prev,
      benefits: prev.benefits.map((benefit, i) =>
        i === index ? { ...benefit, [field]: value } : benefit,
      ),
    }));
  }

  function addSlide() {
    const id = slides.reduce((max, slide) => Math.max(max, slide.id), -1) + 1;

    setSlides((prev) => [
      ...prev,
      {
        id,
        headline: "",
        sub: "",
        imageUrl: "",
        badge: "",
      },
    ]);

    setOpenId(id);
  }

  function requestRemove(id: number) {
    if (atMin) {
      setToast({
        message: `Minimal ${MIN_SLIDES} slide hero diperlukan.`,
        type: "error",
      });
      return;
    }

    setConfirmRemove(id);
  }

  async function save(
    list: Slide[],
    currentSettings: HeroSettings,
    successMessage: string,
  ) {
    const filled = list.filter(
      (slide) => slide.headline.trim() || slide.sub.trim(),
    );

    if (filled.length < MIN_SLIDES) {
      setToast({
        message: `Minimal ${MIN_SLIDES} slide hero dengan judul diperlukan.`,
        type: "error",
      });
      return;
    }

    const missing = filled.findIndex((slide) => !slide.headline.trim());

    if (missing !== -1) {
      setToast({
        message: `Slide ${missing + 1} belum punya judul.`,
        type: "error",
      });
      return;
    }

    const cta = currentSettings.cta;

    if (
      !cta.primaryLabel.trim() ||
      !cta.primaryHref.trim() ||
      !cta.secondaryLabel.trim() ||
      !cta.secondaryHref.trim()
    ) {
      setToast({
        message: "Semua label dan tautan tombol CTA wajib diisi.",
        type: "error",
      });
      return;
    }

    const invalidBenefit = currentSettings.benefits.find(
      (benefit) => !benefit.title.trim() || !benefit.description.trim(),
    );

    if (invalidBenefit) {
      setToast({
        message: "Judul dan deskripsi ketiga benefit wajib diisi.",
        type: "error",
      });
      return;
    }

    setSaving(true);

    try {
      const withValues = filled.map((slide) => ({
        ...slide,
        headline: slide.headline.trim(),
        sub: slide.sub.trim(),
        imageUrl: slide.imageUrl.trim(),
        badge: slide.badge.trim(),
      }));

      const cleanedSettings: HeroSettings = {
        cta: {
          primaryLabel: cta.primaryLabel.trim(),
          primaryHref: cta.primaryHref.trim(),
          secondaryLabel: cta.secondaryLabel.trim(),
          secondaryHref: cta.secondaryHref.trim(),
        },
        benefits: currentSettings.benefits.map((benefit) => ({
          ...benefit,
          title: benefit.title.trim(),
          description: benefit.description.trim(),
        })),
      };

      await onSave({
        ...data,
        heroHeadlines: withValues.map((slide) => slide.headline),
        heroSubheadlines: withValues.map((slide) => slide.sub),
        heroImageUrls: withValues.map((slide) => slide.imageUrl),
        heroBadges: withValues.map((slide) => slide.badge),
        heroSettings: cleanedSettings,
      });

      setSlides(withValues);
      setSettings(cleanedSettings);
      setBaseline(snapshot(withValues, cleanedSettings));

      setToast({
        message: successMessage,
        type: "success",
      });
    } catch (error) {
      setToast({
        message:
          error instanceof Error ? error.message : "Gagal menyimpan data.",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  async function confirmRemoveSlide() {
    if (confirmRemove === null) return;

    const next = slides.filter((slide) => slide.id !== confirmRemove);

    setConfirmRemove(null);

    if (openId === confirmRemove) {
      setOpenId(null);
    }

    setSlides(next);

    await save(next, settings, "Slide dihapus.");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void save(slides, settings, "Pengaturan Hero berhasil disimpan.");
  }

  return (
    <form onSubmit={handleSubmit}>
      <PageHeader
        title="Hero"
        description="Kelola slide, tombol CTA, dan keunggulan yang tampil di bagian paling atas beranda."
      />

      {/* NAVIGASI 3 TAB */}
      <div className="a-sub-head">
        <div className="a-seg" role="tablist" aria-label="Pengaturan Hero">
          <button
            type="button"
            role="tab"
            aria-selected={activeSubTab === "slides"}
            className={activeSubTab === "slides" ? "a-on" : ""}
            onClick={() => setActiveSubTab("slides")}
          >
            Slide Hero <small>{slides.length}</small>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeSubTab === "cta"}
            className={activeSubTab === "cta" ? "a-on" : ""}
            onClick={() => setActiveSubTab("cta")}
          >
            Tombol CTA
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeSubTab === "benefits"}
            className={activeSubTab === "benefits" ? "a-on" : ""}
            onClick={() => setActiveSubTab("benefits")}
          >
            Benefit <small>{settings.benefits.length}</small>
          </button>
        </div>
      </div>

      {/* TAB 1: SLIDE HERO */}
      {activeSubTab === "slides" && (
        <section className="a-card">
          <div className="a-sec-bar">
            <SectionHead
              icon={Megaphone01Icon}
              title="Teks hero beranda"
              description="Tiap slide punya judul, sub-judul, badge, dan gambar sendiri."
            />

            <div className="a-sec-act">
              <span className="a-tag">{slides.length} slide</span>

              <button
                type="button"
                className="a-btn a-bd a-sm"
                onClick={addSlide}
                disabled={saving}
              >
                <Ico icon={Add01Icon} />
                Tambah slide
              </button>
            </div>
          </div>

          <p className="a-rule" style={{ marginBottom: 16 }}>
            <Ico icon={InformationCircleIcon} />
            Minimal {MIN_SLIDES} slide. Slide tambahan otomatis ikut berputar di
            beranda.
          </p>

          <div className="a-slides">
            {slides.map((slide, index) => {
              const open = openId === slide.id;

              return (
                <div
                  key={slide.id}
                  className={`a-slide ${open ? "a-open" : ""}`.trim()}
                >
                  <div className="a-slide-h">
                    <button
                      type="button"
                      className="a-slide-t"
                      onClick={() => setOpenId(open ? null : slide.id)}
                      aria-expanded={open}
                    >
                      <span className="a-slide-n">{index + 1}</span>

                      {!open && (
                        <span
                          className="a-slide-thumb"
                          style={
                            slide.imageUrl
                              ? {
                                  backgroundImage: `url(${JSON.stringify(slide.imageUrl)})`,
                                }
                              : undefined
                          }
                          aria-hidden="true"
                        />
                      )}

                      <span className="a-slide-s">
                        <b>Slide {index + 1}</b>

                        {!open && (
                          <span>{slide.headline || "Belum ada judul"}</span>
                        )}
                      </span>

                      {slide.badge && (
                        <span className="a-tag">{slide.badge}</span>
                      )}

                      <Ico
                        icon={open ? ArrowUp01Icon : ArrowDown01Icon}
                        className="a-slide-chev"
                      />
                    </button>

                    <button
                      type="button"
                      className={`a-icon-btn a-sm a-del ${atMin ? "a-locked" : ""}`.trim()}
                      onClick={() => requestRemove(slide.id)}
                      title={
                        atMin
                          ? `Minimal ${MIN_SLIDES} slide diperlukan`
                          : "Hapus slide"
                      }
                      aria-label={`Hapus slide ${index + 1}`}
                      disabled={saving}
                    >
                      <Ico icon={Delete02Icon} />
                    </button>
                  </div>

                  {open && (
                    <div className="a-slide-b">
                      <div className="a-slide-form">
                        <div className="a-field a-field-sm">
                          <label htmlFor={`hl-${slide.id}`}>Judul</label>

                          <textarea
                            id={`hl-${slide.id}`}
                            className="a-input a-ta"
                            rows={2}
                            value={slide.headline}
                            onChange={(event) =>
                              updateSlide(
                                slide.id,
                                "headline",
                                event.target.value,
                              )
                            }
                            placeholder="Tulis judul, Enter untuk baris baru"
                          />
                        </div>

                        <div className="a-field a-field-sm">
                          <label htmlFor={`sh-${slide.id}`}>Sub-judul</label>

                          <textarea
                            id={`sh-${slide.id}`}
                            className="a-input a-ta"
                            rows={2}
                            value={slide.sub}
                            onChange={(event) =>
                              updateSlide(slide.id, "sub", event.target.value)
                            }
                            placeholder="Satu atau dua kalimat pendukung"
                          />
                        </div>

                        <div className="a-field a-field-sm">
                          <label htmlFor={`badge-${slide.id}`}>Badge</label>

                          <input
                            id={`badge-${slide.id}`}
                            className="a-input"
                            type="text"
                            maxLength={100}
                            value={slide.badge}
                            onChange={(event) =>
                              updateSlide(slide.id, "badge", event.target.value)
                            }
                            placeholder="Contoh: Matic, Manual"
                          />
                        </div>
                      </div>

                      <div className="a-slide-side">
                        <div
                          className={`a-hp ${slide.imageUrl ? "a-has-img" : ""}`.trim()}
                          aria-label="Pratinjau slide"
                        >
                          {slide.imageUrl && (
                            <span
                              className="a-hp-img"
                              style={{
                                backgroundImage: `url(${JSON.stringify(slide.imageUrl)})`,
                              }}
                              aria-hidden="true"
                            />
                          )}

                          <div className="a-hp-top">
                            <span className="a-k">Pratinjau</span>

                            {slide.badge && (
                              <span className="a-ey">{slide.badge}</span>
                            )}
                          </div>

                          <h4 style={{ whiteSpace: "pre-line" }}>
                            {slide.headline || "Judul slide"}
                          </h4>

                          <p>{slide.sub}</p>
                        </div>

                        <PhotoUpload
                          category="hero"
                          value={slide.imageUrl}
                          onChange={(url) =>
                            setSlides((prev) =>
                              prev.map((item) =>
                                item.id === slide.id
                                  ? { ...item, imageUrl: url }
                                  : item,
                              ),
                            )
                          }
                          label="Gambar slide"
                          hint="Kosongkan jika slide ini tanpa gambar."
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 2: TOMBOL CTA */}
      {activeSubTab === "cta" && (
        <section className="a-card">
          <SectionHead
            icon={Megaphone01Icon}
            title="Tombol CTA Hero"
            description="Atur tulisan dan tujuan tautan kedua tombol di setiap slide Hero."
          />

          <div className="a-grid-2">
            <div className="a-field">
              <label htmlFor="hero-primary-label">Teks tombol utama</label>

              <input
                id="hero-primary-label"
                className="a-input"
                maxLength={60}
                value={settings.cta.primaryLabel}
                onChange={(event) =>
                  updateCta("primaryLabel", event.target.value)
                }
                placeholder="Daftar Sekarang"
              />
            </div>

            <div className="a-field">
              <label htmlFor="hero-primary-href">Tautan tombol utama</label>

              <input
                id="hero-primary-href"
                className="a-input"
                maxLength={300}
                value={settings.cta.primaryHref}
                onChange={(event) =>
                  updateCta("primaryHref", event.target.value)
                }
                placeholder="/#kontak"
              />
            </div>

            <div className="a-field">
              <label htmlFor="hero-secondary-label">Teks tombol kedua</label>

              <input
                id="hero-secondary-label"
                className="a-input"
                maxLength={60}
                value={settings.cta.secondaryLabel}
                onChange={(event) =>
                  updateCta("secondaryLabel", event.target.value)
                }
                placeholder="Lihat Armada"
              />
            </div>

            <div className="a-field">
              <label htmlFor="hero-secondary-href">Tautan tombol kedua</label>

              <input
                id="hero-secondary-href"
                className="a-input"
                maxLength={300}
                value={settings.cta.secondaryHref}
                onChange={(event) =>
                  updateCta("secondaryHref", event.target.value)
                }
                placeholder="/#armada"
              />
            </div>
          </div>

          <p className="a-rule">
            Tautan dapat berupa alamat internal seperti /#kontak, /#armada, atau
            URL HTTP(S).
          </p>
        </section>
      )}

      {/* TAB 3: BENEFIT */}
      {activeSubTab === "benefits" && (
        <section className="a-card">
          <SectionHead
            icon={InformationCircleIcon}
            title="Keunggulan Hero"
            description="Tiga keunggulan singkat yang tampil di bawah slide Hero."
          />

          <div className="a-grid-2">
            {settings.benefits.map((benefit, index) => (
              <div className="a-field" key={benefit.id}>
                <label
                  htmlFor={`benefit-title-${index}`}
                  style={{
                    display: "block",
                    marginBottom: 8,
                  }}
                >
                  Judul keunggulan {index + 1}
                </label>

                <input
                  id={`benefit-title-${index}`}
                  className="a-input"
                  maxLength={60}
                  value={benefit.title}
                  onChange={(event) =>
                    updateBenefit(index, "title", event.target.value)
                  }
                />

                <label
                  htmlFor={`benefit-description-${index}`}
                  style={{
                    display: "block",
                    marginTop: 14,
                    marginBottom: 8,
                  }}
                >
                  Keterangan keunggulan {index + 1}
                </label>

                <textarea
                  id={`benefit-description-${index}`}
                  className="a-input a-ta"
                  rows={2}
                  maxLength={120}
                  value={benefit.description}
                  onChange={(event) =>
                    updateBenefit(index, "description", event.target.value)
                  }
                />
              </div>
            ))}
          </div>
        </section>
      )}

      <SaveBar dirty={dirty} saving={saving} />

      {confirmRemove !== null && (
        <ConfirmDialog
          title="Hapus slide?"
          message={`Slide ${
            slides.findIndex((slide) => slide.id === confirmRemove) + 1
          } akan dihapus dari Hero.`}
          onConfirm={confirmRemoveSlide}
          onCancel={() => setConfirmRemove(null)}
        />
      )}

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

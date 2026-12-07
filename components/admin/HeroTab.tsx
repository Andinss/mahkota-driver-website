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
import { ContactData } from "@/types/content";
import Toast, { ToastType } from "./Toast";
import ConfirmDialog from "./ConfirmDialog";
import PageHeader from "./PageHeader";
import SectionHead from "./SectionHead";
import SaveBar from "./SaveBar";
import Ico from "./Ico";
import PhotoUpload from "./PhotoUpload";

interface HeroTabProps {
  /** Hero disimpan di data `contact` (heroHeadlines + heroSubheadlines). */
  data: ContactData;
  onSave: (data: ContactData) => Promise<void>;
}

/** Satu slide = satu judul + satu sub-judul + gambar slide (array paralel). */
interface Slide {
  id: number;
  headline: string;
  sub: string;
  imageUrl: string;
  badge: string;
}

function toSlides(data: ContactData): Slide[] {
  const heads = data.heroHeadlines ?? [];
  const subs = data.heroSubheadlines ?? [];
  const imgs = data.heroImageUrls ?? [];
  const badges = data.heroBadges ?? [];
  const count = Math.max(heads.length, subs.length, imgs.length, badges.length);
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    headline: heads[i] ?? "",
    sub: subs[i] ?? "",
    imageUrl: imgs[i] ?? "",
    badge: badges[i] ?? "",
  }));
}

const MIN_SLIDES = 3;

const snap = (slides: Slide[]) =>
  JSON.stringify(
    slides.map(({ headline, sub, imageUrl, badge }) => ({
      headline,
      sub,
      imageUrl,
      badge,
    })),
  );

export default function HeroTab({ data, onSave }: HeroTabProps) {
  const [slides, setSlides] = useState<Slide[]>(() => toSlides(data));
  const [baseline, setBaseline] = useState(() => snap(toSlides(data)));
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: ToastType;
  } | null>(null);

  const [confirmRemove, setConfirmRemove] = useState<number | null>(null);
  const [openId, setOpenId] = useState<number | null>(
    () => toSlides(data)[0]?.id ?? null,
  );

  const dirty = snap(slides) !== baseline;
  const atMin = slides.length <= MIN_SLIDES;

  function updateSlide(
    id: number,
    field: "headline" | "sub" | "badge",
    value: string,
  ) {
    setSlides((prev) =>
      prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)),
    );
  }

  function addSlide() {
    const id = slides.reduce((max, s) => Math.max(max, s.id), -1) + 1;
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

  async function save(list: Slide[], successMessage: string) {
    const filled = list.filter((s) => s.headline.trim() || s.sub.trim());
    if (filled.length < MIN_SLIDES) {
      setToast({
        message: `Minimal ${MIN_SLIDES} slide hero dengan judul diperlukan.`,
        type: "error",
      });
      return;
    }
    const missing = filled.findIndex((s) => !s.headline.trim());
    if (missing !== -1) {
      setToast({
        message: `Slide ${missing + 1} belum punya judul.`,
        type: "error",
      });
      return;
    }

    setSaving(true);
    try {
      const withValues = filled.map((s) => ({
        ...s,
        imageUrl: s.imageUrl.trim(),
        badge: s.badge.trim(),
      }));
      await onSave({
        ...data,
        heroHeadlines: withValues.map((s) => s.headline.trim()),
        heroSubheadlines: withValues.map((s) => s.sub.trim()),
        heroImageUrls: withValues.map((s) => s.imageUrl),
        heroBadges: withValues.map((s) => s.badge),
      });
      const cleaned = withValues.map((s) => ({
        ...s,
        headline: s.headline.trim(),
        sub: s.sub.trim(),
      }));
      setSlides(cleaned);
      setBaseline(snap(cleaned));
      setToast({ message: successMessage, type: "success" });
    } catch (err) {
      setToast({
        message: err instanceof Error ? err.message : "Gagal menyimpan data.",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  /** Hapus slide langsung disimpan, seperti hapus data di menu lain. */
  async function confirmRemoveSlide() {
    if (confirmRemove === null) return;
    const next = slides.filter((x) => x.id !== confirmRemove);
    setSlides(next);
    if (openId === confirmRemove) setOpenId(null);
    setConfirmRemove(null);
    await save(next, "Slide dihapus.");
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void save(slides, "Hero disimpan.");
  }

  return (
    <form onSubmit={handleSubmit}>
      <PageHeader
        title="Hero"
        description="Bagian paling atas beranda. Slide berganti otomatis di website."
      />

      <section className="a-card">
        <div className="a-sec-bar">
          <SectionHead
            icon={Megaphone01Icon}
            title="Teks hero beranda"
            description="Tiap slide punya judul, sub-judul, dan gambar sendiri. Tekan Enter di judul untuk memisah baris."
          />
          <div className="a-sec-act">
            <span className="a-tag">{slides.length} slide</span>
            <button
              type="button"
              className="a-btn a-bd a-sm"
              onClick={addSlide}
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
          {slides.map((s, i) => {
            const open = openId === s.id;
            return (
              <div
                key={s.id}
                className={`a-slide ${open ? "a-open" : ""}`.trim()}
              >
                <div className="a-slide-h">
                  <button
                    type="button"
                    className="a-slide-t"
                    onClick={() => setOpenId(open ? null : s.id)}
                    aria-expanded={open}
                  >
                    <span className="a-slide-n">{i + 1}</span>
                    {!open && (
                      <span
                        className="a-slide-thumb"
                        style={
                          s.imageUrl
                            ? {
                                backgroundImage: `url(${JSON.stringify(s.imageUrl)})`,
                              }
                            : undefined
                        }
                        aria-hidden="true"
                      />
                    )}
                    <span className="a-slide-s">
                      <b>Slide {i + 1}</b>
                      {!open && <span>{s.headline || "Belum ada judul"}</span>}
                    </span>
                    {s.badge && <span className="a-tag">{s.badge}</span>}
                    <Ico
                      icon={open ? ArrowUp01Icon : ArrowDown01Icon}
                      className="a-slide-chev"
                    />
                  </button>
                  <button
                    type="button"
                    className={`a-icon-btn a-sm a-del ${atMin ? "a-locked" : ""}`.trim()}
                    onClick={() => requestRemove(s.id)}
                    title={
                      atMin
                        ? `Minimal ${MIN_SLIDES} slide diperlukan`
                        : "Hapus slide"
                    }
                    aria-label={`Hapus slide ${i + 1}`}
                  >
                    <Ico icon={Delete02Icon} />
                  </button>
                </div>
                {open && (
                  <div className="a-slide-b">
                    <div className="a-slide-form">
                      <div className="a-field a-field-sm">
                        <label htmlFor={`hl-${s.id}`}>Judul</label>
                        <textarea
                          id={`hl-${s.id}`}
                          className="a-input a-ta"
                          rows={2}
                          value={s.headline}
                          onChange={(e) =>
                            updateSlide(s.id, "headline", e.target.value)
                          }
                          placeholder="Tulis judul, Enter untuk baris baru"
                        />
                      </div>
                      <div className="a-field a-field-sm">
                        <label htmlFor={`sh-${s.id}`}>Sub-judul</label>
                        <textarea
                          id={`sh-${s.id}`}
                          className="a-input a-ta"
                          rows={2}
                          value={s.sub}
                          onChange={(e) =>
                            updateSlide(s.id, "sub", e.target.value)
                          }
                          placeholder="Satu atau dua kalimat pendukung"
                        />
                      </div>
                      <div className="a-field a-field-sm">
                        <label htmlFor={`badge-${s.id}`}>Badge</label>
                        <input
                          id={`badge-${s.id}`}
                          className="a-input"
                          type="text"
                          maxLength={100}
                          placeholder="Sebagai contoh: Matic, Manual"
                          value={s.badge}
                          onChange={(e) =>
                            updateSlide(s.id, "badge", e.target.value)
                          }
                        />
                      </div>
                    </div>
                    <div className="a-slide-side">
                      <div
                        className={`a-hp ${s.imageUrl ? "a-has-img" : ""}`.trim()}
                        aria-label="Pratinjau slide"
                      >
                        {s.imageUrl && (
                          <span
                            className="a-hp-img"
                            style={{
                              backgroundImage: `url(${JSON.stringify(s.imageUrl)})`,
                            }}
                            aria-hidden="true"
                          />
                        )}
                        <div className="a-hp-top">
                          <span className="a-k">Pratinjau</span>
                          {s.badge && <span className="a-ey">{s.badge}</span>}
                        </div>
                        <h4 style={{ whiteSpace: "pre-line" }}>
                          {s.headline || "Judul slide"}
                        </h4>
                        <p>{s.sub}</p>
                      </div>
                      <PhotoUpload
                        category="hero"
                        value={s.imageUrl}
                        onChange={(url) =>
                          setSlides((prev) =>
                            prev.map((x) =>
                              x.id === s.id ? { ...x, imageUrl: url } : x,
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

      <SaveBar dirty={dirty} saving={saving} />

      {confirmRemove !== null && (
        <ConfirmDialog
          title="Hapus slide?"
          message={`Slide ${
            slides.findIndex((x) => x.id === confirmRemove) + 1
          } akan dihapus dari hero dan langsung hilang dari website.`}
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

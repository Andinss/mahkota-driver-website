"use client";

import { useState, type FormEvent } from "react";
import { Settings02Icon } from "@hugeicons/core-free-icons";
import type { ContactData, SectionCopy } from "@/types/content";
import Toast, { ToastType } from "./Toast";
import SectionHead from "./SectionHead";

export type CopySectionKey =
  | "services"
  | "advantages"
  | "fleet"
  | "testimonials";

interface SectionCopyCardProps {
  /** Kunci di contact.homeSectionSettings. */
  sectionKey: CopySectionKey;
  /** Judul kartu di admin. */
  heading: string;
  /** Penjelasan singkat di bawah judul kartu. */
  hint: string;
  /** Teks bawaan website (dipakai jika kolom dikosongkan). */
  defaults: SectionCopy;
  /** Tampilkan kolom teks tombol. */
  showCtaLabel?: boolean;
  /** Tampilkan kolom tautan tombol. */
  showCtaHref?: boolean;
  contact: ContactData;
  onSaveContact: (data: ContactData) => Promise<void>;
}

interface CopyForm {
  eyebrow: string;
  title: string;
  titleHighlight: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
}

function toForm(saved: SectionCopy | undefined, defaults: SectionCopy): CopyForm {
  return {
    eyebrow: saved?.eyebrow ?? defaults.eyebrow ?? "",
    title: saved?.title ?? defaults.title ?? "",
    titleHighlight: saved?.titleHighlight ?? defaults.titleHighlight ?? "",
    description: saved?.description ?? defaults.description ?? "",
    ctaLabel: saved?.ctaLabel ?? defaults.ctaLabel ?? "",
    ctaHref: saved?.ctaHref ?? defaults.ctaHref ?? "",
  };
}

/** Sama dengan aturan di lib/validation.ts (safeHrefSchema). */
function isSafeHref(value: string): boolean {
  return (
    value.startsWith("/") ||
    /^https?:\/\//i.test(value) ||
    /^tel:/i.test(value) ||
    /^mailto:/i.test(value)
  );
}

/**
 * Kartu untuk mengatur judul, deskripsi, dan tombol sebuah section beranda.
 * Menyimpan ke contact.homeSectionSettings[sectionKey] tanpa menyentuh
 * pengaturan section lain. Kolom yang dikosongkan memakai teks bawaan website.
 */
export default function SectionCopyCard({
  sectionKey,
  heading,
  hint,
  defaults,
  showCtaLabel = false,
  showCtaHref = false,
  contact,
  onSaveContact,
}: SectionCopyCardProps) {
  const initial = toForm(contact.homeSectionSettings?.[sectionKey], defaults);

  const [form, setForm] = useState<CopyForm>(initial);
  const [baseline, setBaseline] = useState(JSON.stringify(initial));
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: ToastType;
  } | null>(null);

  const dirty = JSON.stringify(form) !== baseline;
  const idPrefix = `copy-${sectionKey}`;

  function set<K extends keyof CopyForm>(key: K, value: CopyForm[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const clean: CopyForm = {
      eyebrow: form.eyebrow.trim(),
      title: form.title.trim(),
      titleHighlight: form.titleHighlight.trim(),
      description: form.description.trim(),
      ctaLabel: form.ctaLabel.trim(),
      ctaHref: form.ctaHref.trim(),
    };

    if (!clean.title) {
      setToast({ message: "Judul section tidak boleh kosong.", type: "error" });
      return;
    }

    if (showCtaHref && clean.ctaHref && !isSafeHref(clean.ctaHref)) {
      setToast({
        message:
          "Tautan tombol harus diawali / (contoh: /#kontak), https://, tel: atau mailto:.",
        type: "error",
      });
      return;
    }

    const payload: SectionCopy = {
      title: clean.title,
      titleHighlight: clean.titleHighlight,
      description: clean.description,
    };

    if (clean.eyebrow) payload.eyebrow = clean.eyebrow;
    if (showCtaLabel && clean.ctaLabel) payload.ctaLabel = clean.ctaLabel;
    if (showCtaHref && clean.ctaHref) payload.ctaHref = clean.ctaHref;

    setSaving(true);

    try {
      await onSaveContact({
        ...contact,
        homeSectionSettings: {
          ...contact.homeSectionSettings,
          [sectionKey]: payload,
        },
      });

      setForm(clean);
      setBaseline(JSON.stringify(clean));
      setToast({ message: "Tampilan section disimpan.", type: "success" });
    } catch (err) {
      setToast({
        message: err instanceof Error ? err.message : "Gagal menyimpan.",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <section className="a-card" style={{ marginBottom: 32 }}>
        <SectionHead icon={Settings02Icon} title={heading} description={hint} />

        <div className="a-field">
          <label htmlFor={`${idPrefix}-eyebrow`}>
            Eyebrow <span className="a-opt">Opsional</span>
          </label>
          <input
            id={`${idPrefix}-eyebrow`}
            className="a-input"
            type="text"
            maxLength={80}
            value={form.eyebrow}
            onChange={(e) => set("eyebrow", e.target.value)}
          />
        </div>

        <div className="a-row2">
          <div className="a-field">
            <label htmlFor={`${idPrefix}-title`}>
              Judul utama <span className="a-req">*</span>
            </label>
            <input
              id={`${idPrefix}-title`}
              className="a-input"
              type="text"
              maxLength={150}
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
            />
          </div>

          <div className="a-field">
            <label htmlFor={`${idPrefix}-highlight`}>
              Teks sorotan judul <span className="a-opt">Opsional</span>
            </label>
            <input
              id={`${idPrefix}-highlight`}
              className="a-input"
              type="text"
              maxLength={100}
              value={form.titleHighlight}
              onChange={(e) => set("titleHighlight", e.target.value)}
            />
          </div>
        </div>

        <div className="a-field">
          <label htmlFor={`${idPrefix}-description`}>
            Deskripsi <span className="a-opt">Opsional</span>
            <span className="a-count">{form.description.length}/500</span>
          </label>
          <textarea
            id={`${idPrefix}-description`}
            className="a-input a-ta"
            rows={3}
            maxLength={500}
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
          />
        </div>

        {(showCtaLabel || showCtaHref) && (
          <div className="a-row2">
            {showCtaLabel && (
              <div className="a-field">
                <label htmlFor={`${idPrefix}-cta-label`}>
                  Teks tombol <span className="a-opt">Opsional</span>
                </label>
                <input
                  id={`${idPrefix}-cta-label`}
                  className="a-input"
                  type="text"
                  maxLength={60}
                  value={form.ctaLabel}
                  onChange={(e) => set("ctaLabel", e.target.value)}
                />
              </div>
            )}

            {showCtaHref && (
              <div className="a-field">
                <label htmlFor={`${idPrefix}-cta-href`}>
                  Tautan tombol <span className="a-opt">Opsional</span>
                </label>
                <input
                  id={`${idPrefix}-cta-href`}
                  className="a-input"
                  type="text"
                  placeholder="/#kontak"
                  value={form.ctaHref}
                  onChange={(e) => set("ctaHref", e.target.value)}
                />
                <small>
                  Contoh: /#kontak untuk ke bagian Kontak, atau https://…
                </small>
              </div>
            )}
          </div>
        )}

        <small style={{ display: "block", color: "var(--mu)" }}>
          Kolom yang dikosongkan akan memakai teks bawaan website.
        </small>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 16,
            marginTop: 24,
            paddingTop: 20,
            borderTop: "1px solid var(--ln)",
          }}
        >
          <span
            style={{
              color: dirty ? "var(--yt)" : "var(--mu)",
              fontSize: "0.875rem",
              fontWeight: 500,
            }}
            role="status"
          >
            {dirty
              ? "Ada perubahan yang belum disimpan"
              : "Pengaturan sudah tersimpan"}
          </span>

          <button
            type="submit"
            className="a-btn a-bd"
            disabled={!dirty || saving}
          >
            {saving ? "Menyimpan..." : "Simpan tampilan section"}
          </button>
        </div>
      </section>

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

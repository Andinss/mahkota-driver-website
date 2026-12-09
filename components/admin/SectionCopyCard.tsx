"use client";

import { useState, type FormEvent } from "react";
import type { IconSvgElement } from "@hugeicons/react";
import { Settings02Icon } from "@hugeicons/core-free-icons";
import type {
  ContactData,
  HomeSectionSettings,
  SectionCopy,
} from "@/types/content";

import Toast, { ToastType } from "./Toast";
import SectionHead from "./SectionHead";

type SectionKey = Exclude<keyof HomeSectionSettings, "mapsUrl">;

interface SectionCopyCardProps {
  /** Section beranda yang teksnya diatur. */
  sectionKey: SectionKey;
  /** Nilai bawaan, sama dengan yang dipakai landing page. */
  defaults: SectionCopy;
  contact: ContactData;
  onSaveContact: (data: ContactData) => Promise<void>;
  /** Judul kartu. */
  heading?: string;
  /** Penjelasan singkat di bawah judul kartu. */
  hint?: string;
  /** Alias lama dari `hint`. */
  description?: string;
  icon?: IconSvgElement;
  /** Tampilkan field label tombol CTA. */
  showCtaLabel?: boolean;
  /** Tampilkan field tautan tombol CTA. */
  showCtaHref?: boolean;
  /** Alias lama dari `showCtaLabel`. */
  withCta?: boolean;
  /** Prefix id field agar unik. Bawaan: sectionKey. */
  idPrefix?: string;
}

function toCopy(
  contact: ContactData,
  key: SectionKey,
  defaults: SectionCopy,
): SectionCopy {
  return { ...defaults, ...contact.homeSectionSettings?.[key] };
}

/**
 * Kartu "Teks section": eyebrow, judul, teks sorotan, dan deskripsi yang tampil
 * di atas sebuah section beranda. Disimpan di contact.homeSectionSettings.
 * Punya tombol simpan sendiri karena datanya terpisah dari daftar item.
 */
export default function SectionCopyCard({
  sectionKey,
  defaults,
  contact,
  onSaveContact,
  icon = Settings02Icon,
  showCtaLabel,
  showCtaHref = false,
  withCta = false,
  idPrefix,
  heading = "Teks section",
  hint,
  description,
}: SectionCopyCardProps) {
  const ctaLabelOn = showCtaLabel ?? withCta;
  const prefix = idPrefix ?? `${sectionKey}-copy`;
  const subtitle =
    hint ??
    description ??
    "Judul dan deskripsi yang tampil di atas section ini di beranda.";
  const [copy, setCopy] = useState<SectionCopy>(() =>
    toCopy(contact, sectionKey, defaults),
  );
  const [saved, setSaved] = useState(() =>
    JSON.stringify(toCopy(contact, sectionKey, defaults)),
  );
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: ToastType;
  } | null>(null);

  const dirty = JSON.stringify(copy) !== saved;

  function update<K extends keyof SectionCopy>(key: K, value: string) {
    setCopy((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!copy.title.trim()) {
      setToast({ message: "Judul section tidak boleh kosong.", type: "error" });
      return;
    }

    setSaving(true);
    try {
      const clean: SectionCopy = {
        eyebrow: copy.eyebrow?.trim() ?? "",
        title: copy.title.trim(),
        titleHighlight: copy.titleHighlight?.trim() ?? "",
        description: copy.description.trim(),
        ...(ctaLabelOn ? { ctaLabel: copy.ctaLabel?.trim() ?? "" } : {}),
        ...(showCtaHref
          ? { ctaHref: copy.ctaHref?.trim() ?? "" }
          : copy.ctaHref
            ? { ctaHref: copy.ctaHref } // tidak diedit di sini, jangan hilang
            : {}),
      };

      await onSaveContact({
        ...contact,
        homeSectionSettings: {
          ...contact.homeSectionSettings,
          [sectionKey]: clean,
        },
      });

      setCopy(clean);
      setSaved(JSON.stringify(clean));
      setToast({ message: "Teks section disimpan.", type: "success" });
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
        <SectionHead icon={icon} title={heading} description={subtitle} />

        <div className="a-field">
          <label htmlFor={`${prefix}-eyebrow`}>
            Eyebrow <span className="a-opt">Opsional</span>
          </label>
          <input
            id={`${prefix}-eyebrow`}
            className="a-input"
            type="text"
            maxLength={80}
            value={copy.eyebrow ?? ""}
            onChange={(e) => update("eyebrow", e.target.value)}
          />
        </div>

        <div className="a-row2">
          <div className="a-field">
            <label htmlFor={`${prefix}-title`}>
              Judul <span className="a-req">*</span>
            </label>
            <input
              id={`${prefix}-title`}
              className="a-input"
              type="text"
              maxLength={150}
              value={copy.title}
              onChange={(e) => update("title", e.target.value)}
            />
          </div>

          <div className="a-field">
            <label htmlFor={`${prefix}-highlight`}>
              Teks sorotan judul <span className="a-opt">Opsional</span>
            </label>
            <input
              id={`${prefix}-highlight`}
              className="a-input"
              type="text"
              maxLength={100}
              value={copy.titleHighlight ?? ""}
              onChange={(e) => update("titleHighlight", e.target.value)}
            />
          </div>
        </div>

        <div className="a-field">
          <label htmlFor={`${prefix}-description`}>
            Deskripsi <span className="a-opt">Opsional</span>
            <span className="a-count">{copy.description.length}/500</span>
          </label>
          <textarea
            id={`${prefix}-description`}
            className="a-input a-ta"
            rows={3}
            maxLength={500}
            value={copy.description}
            onChange={(e) => update("description", e.target.value)}
          />
        </div>

        {(ctaLabelOn || showCtaHref) && (
          <div className="a-row2">
            {ctaLabelOn && (
              <div className="a-field">
                <label htmlFor={`${prefix}-cta`}>Label tombol</label>
                <input
                  id={`${prefix}-cta`}
                  className="a-input"
                  type="text"
                  maxLength={60}
                  value={copy.ctaLabel ?? ""}
                  onChange={(e) => update("ctaLabel", e.target.value)}
                />
              </div>
            )}
            {showCtaHref && (
              <div className="a-field">
                <label htmlFor={`${prefix}-href`}>Tautan tombol</label>
                <input
                  id={`${prefix}-href`}
                  className="a-input"
                  type="text"
                  maxLength={300}
                  placeholder="#kontak"
                  value={copy.ctaHref ?? ""}
                  onChange={(e) => update("ctaHref", e.target.value)}
                />
              </div>
            )}
          </div>
        )}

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
              : "Teks section sudah tersimpan"}
          </span>

          <button
            type="submit"
            className="a-btn a-bd"
            disabled={!dirty || saving}
          >
            {saving ? "Menyimpan..." : "Simpan teks section"}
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

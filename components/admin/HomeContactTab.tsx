"use client";

import { useState, type FormEvent } from "react";
import { Call02Icon } from "@hugeicons/core-free-icons";
import type { ContactData, SectionCopy } from "@/types/content";

import Toast, { ToastType } from "./Toast";
import PageHeader from "./PageHeader";
import SectionHead from "./SectionHead";
import SaveBar from "./SaveBar";

interface HomeContactTabProps {
  data: ContactData;
  onSave: (data: ContactData) => Promise<void>;
}

const DEFAULT_COPY: SectionCopy = {
  eyebrow: "Hubungi Kami",
  title: "Kontak",
  titleHighlight: "Kami",
  description:
    "Ada pertanyaan soal armada, skema sewa, atau proses bergabung? Tim Mahkota Drive siap membantu Anda.",
};

function toCopy(data: ContactData): SectionCopy {
  return { ...DEFAULT_COPY, ...data.homeSectionSettings?.contact };
}

/** Teks section "Kontak" di beranda. Data kontak (WA, alamat, dst.) ada di Pengaturan Situs. */
export default function HomeContactTab({ data, onSave }: HomeContactTabProps) {
  const [form, setForm] = useState<SectionCopy>(() => toCopy(data));
  const [baseline, setBaseline] = useState(() => JSON.stringify(toCopy(data)));
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: ToastType;
  } | null>(null);

  const dirty = JSON.stringify(form) !== baseline;

  function set<K extends keyof SectionCopy>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!form.title.trim()) {
      setToast({ message: "Judul tidak boleh kosong.", type: "error" });
      return;
    }

    setSaving(true);
    try {
      const clean: SectionCopy = {
        eyebrow: form.eyebrow?.trim() ?? "",
        title: form.title.trim(),
        titleHighlight: form.titleHighlight?.trim() ?? "",
        description: form.description.trim(),
      };

      await onSave({
        ...data,
        homeSectionSettings: {
          ...data.homeSectionSettings,
          contact: clean,
        },
      });

      setForm(clean);
      setBaseline(JSON.stringify(clean));
      setToast({ message: "Section Kontak disimpan.", type: "success" });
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
        title="Kontak"
        description="Judul dan deskripsi section Kontak di beranda. Nomor WhatsApp, alamat, dan media sosial diatur di Pengaturan Situs › Kontak & Media Sosial."
      />

      <section className="a-card">
        <SectionHead
          icon={Call02Icon}
          title="Teks section Kontak"
          description="Eyebrow, judul, teks sorotan, dan deskripsi pengantar."
        />

        <div className="a-field">
          <label htmlFor="hc-eyebrow">
            Eyebrow <span className="a-opt">Opsional</span>
          </label>
          <input
            id="hc-eyebrow"
            className="a-input"
            type="text"
            maxLength={80}
            value={form.eyebrow ?? ""}
            onChange={(e) => set("eyebrow", e.target.value)}
          />
        </div>

        <div className="a-row2">
          <div className="a-field">
            <label htmlFor="hc-title">
              Judul <span className="a-req">*</span>
            </label>
            <input
              id="hc-title"
              className="a-input"
              type="text"
              maxLength={150}
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
            />
          </div>

          <div className="a-field">
            <label htmlFor="hc-highlight">
              Teks sorotan judul <span className="a-opt">Opsional</span>
            </label>
            <input
              id="hc-highlight"
              className="a-input"
              type="text"
              maxLength={100}
              value={form.titleHighlight ?? ""}
              onChange={(e) => set("titleHighlight", e.target.value)}
            />
          </div>
        </div>

        <div className="a-field">
          <label htmlFor="hc-description">
            Deskripsi
            <span className="a-count">{form.description.length}/500</span>
          </label>
          <textarea
            id="hc-description"
            className="a-input a-ta"
            rows={3}
            maxLength={500}
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
          />
        </div>
      </section>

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

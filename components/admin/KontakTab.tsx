"use client";

import { useState, type FormEvent } from "react";
import {
  Call02Icon,
  Facebook01Icon,
  InstagramIcon,
  Location01Icon,
  WhatsappIcon,
} from "@hugeicons/core-free-icons";
import type { ContactData, HomeSectionSettings } from "@/types/content";
import Toast, { ToastType } from "./Toast";
import PageHeader from "./PageHeader";
import SectionHead from "./SectionHead";
import SaveBar from "./SaveBar";
import Ico from "./Ico";

interface KontakTabProps {
  data: ContactData;
  onSave: (data: ContactData) => Promise<void>;
}

export default function KontakTab({ data, onSave }: KontakTabProps) {
  const initial = {
    whatsappUrl: data.whatsappUrl,
    phone: data.phone,
    address: data.address,
    footerDescription:
      data.footerDescription ??
      "Mitra perjalanan driver online terpercaya. Sewa armada harian, mingguan, atau bulanan dengan perawatan ditanggung.",
    instagram: data.socialMedia.instagram ?? "",
    facebook: data.socialMedia.facebook ?? "",
    mapsUrl: data.homeSectionSettings?.mapsUrl ?? "",
    eyebrow: data.homeSectionSettings?.contact?.eyebrow ?? "Hubungi Kami",
    title: data.homeSectionSettings?.contact?.title ?? "Kontak",
    titleHighlight: data.homeSectionSettings?.contact?.titleHighlight ?? "Kami",
    description:
      data.homeSectionSettings?.contact?.description ??
      "Ada pertanyaan soal armada, skema sewa, atau proses bergabung? Tim Mahkota Drive siap membantu Anda.",
  };

  const [form, setForm] = useState(initial);
  const [baseline, setBaseline] = useState(JSON.stringify(initial));
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: ToastType;
  } | null>(null);

  const dirty = JSON.stringify(form) !== baseline;

  function set<K extends keyof typeof initial>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);

    try {
      const clean = {
        whatsappUrl: form.whatsappUrl.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        footerDescription: form.footerDescription.trim(),
        instagram: form.instagram.trim(),
        facebook: form.facebook.trim(),
        mapsUrl: form.mapsUrl.trim(),
        eyebrow: form.eyebrow.trim(),
        title: form.title.trim(),
        titleHighlight: form.titleHighlight.trim(),
        description: form.description.trim(),
      };

      // Judul section Kontak wajib ada (aturan validasi server).
      if (!clean.title) {
        setToast({
          message: "Judul section Kontak tidak boleh kosong.",
          type: "error",
        });
        setSaving(false);
        return;
      }

      // Tautan Maps opsional, tetapi jika diisi harus berupa tautan valid.
      if (clean.mapsUrl && !/^https?:\/\//i.test(clean.mapsUrl)) {
        setToast({
          message: "Tautan Google Maps harus diawali https://",
          type: "error",
        });
        setSaving(false);
        return;
      }

      // Sebelumnya hanya mapsUrl yang disimpan, sehingga eyebrow, judul,
      // teks sorotan, dan deskripsi section Kontak tidak pernah tersimpan.
      const nextSettings: HomeSectionSettings = {
        ...data.homeSectionSettings,
        contact: {
          eyebrow: clean.eyebrow,
          title: clean.title,
          titleHighlight: clean.titleHighlight,
          description: clean.description,
        },
      };

      // Server menolak string kosong untuk mapsUrl, jadi kuncinya dibuang.
      if (clean.mapsUrl) {
        nextSettings.mapsUrl = clean.mapsUrl;
      } else {
        delete nextSettings.mapsUrl;
      }

      await onSave({
        ...data,
        whatsappUrl: clean.whatsappUrl,
        phone: clean.phone,
        address: clean.address,
        footerDescription: clean.footerDescription,
        socialMedia: {
          instagram: clean.instagram,
          facebook: clean.facebook,
        },
        homeSectionSettings: nextSettings,
      });

      setForm(clean);
      setBaseline(JSON.stringify(clean));
      setToast({ message: "Kontak disimpan.", type: "success" });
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
        title="Kontak & media sosial"
        description="Atur informasi kontak dan tampilan bagian Kontak di halaman beranda."
      />

      <section className="a-card">
        <SectionHead
          icon={Call02Icon}
          title="Tampilan section Kontak"
          description="Atur eyebrow, judul, teks sorotan, dan deskripsi yang tampil di halaman beranda."
        />

        <div className="a-field">
          <label htmlFor="k-eyebrow">
            Eyebrow <span className="a-opt">Opsional</span>
          </label>
          <input
            id="k-eyebrow"
            className="a-input"
            type="text"
            value={form.eyebrow}
            onChange={(e) => set("eyebrow", e.target.value)}
            maxLength={80}
          />
        </div>

        <div className="a-row2">
          <div className="a-field">
            <label htmlFor="k-title">Judul</label>
            <input
              id="k-title"
              className="a-input"
              type="text"
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              maxLength={150}
            />
          </div>

          <div className="a-field">
            <label htmlFor="k-highlight">
              Teks sorotan judul <span className="a-opt">Opsional</span>
            </label>
            <input
              id="k-highlight"
              className="a-input"
              type="text"
              value={form.titleHighlight}
              onChange={(e) => set("titleHighlight", e.target.value)}
              maxLength={100}
            />
          </div>
        </div>

        <div className="a-field">
          <label htmlFor="k-description">
            Deskripsi <span className="a-opt">Opsional</span>
          </label>
          <textarea
            id="k-description"
            className="a-input"
            rows={3}
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            maxLength={500}
          />
        </div>
      </section>

      <section className="a-card">
        <SectionHead
          icon={Call02Icon}
          title="Kontak & media sosial"
          description="Dipakai di footer, tombol WhatsApp, dan data bisnis untuk mesin pencari."
        />

        <div className="a-row2">
          <div className="a-field">
            <label htmlFor="k-wa">Tautan WhatsApp</label>
            <div className="a-has-ic">
              <Ico icon={WhatsappIcon} />
              <input
                id="k-wa"
                className="a-input"
                type="text"
                value={form.whatsappUrl}
                onChange={(e) => set("whatsappUrl", e.target.value)}
              />
            </div>
          </div>

          <div className="a-field">
            <label htmlFor="k-tel">Telepon</label>
            <div className="a-has-ic">
              <Ico icon={Call02Icon} />
              <input
                id="k-tel"
                className="a-input"
                type="text"
                value={form.phone}
                onChange={(e) => set("phone", e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="a-field">
          <label htmlFor="k-addr">Alamat</label>
          <div className="a-has-ic a-ta">
            <Ico icon={Location01Icon} />
            <textarea
              id="k-addr"
              className="a-input"
              rows={2}
              value={form.address}
              onChange={(e) => set("address", e.target.value)}
            />
          </div>
        </div>

        <div className="a-field">
          <label htmlFor="k-maps">Tautan Google Maps</label>
          <div className="a-has-ic">
            <Ico icon={Location01Icon} />
            <input
              id="k-maps"
              className="a-input"
              type="url"
              placeholder="https://maps.app.goo.gl/..."
              value={form.mapsUrl}
              onChange={(e) => set("mapsUrl", e.target.value)}
            />
          </div>
          <small>Masukkan tautan lokasi Google Maps bisnis Anda.</small>
        </div>

        <div className="a-field">
          <label htmlFor="k-footer-desc">Deskripsi Footer</label>
          <textarea
            id="k-footer-desc"
            className="a-input"
            rows={3}
            maxLength={500}
            value={form.footerDescription}
            onChange={(e) => set("footerDescription", e.target.value)}
            placeholder="Tuliskan deskripsi singkat perusahaan..."
          />
          <small>
            Deskripsi singkat yang ditampilkan pada bagian Footer. Maksimal 500
            karakter.
          </small>
        </div>

        <div className="a-row2">
          <div className="a-field">
            <label htmlFor="k-ig">Instagram</label>
            <div className="a-has-ic">
              <Ico icon={InstagramIcon} />
              <input
                id="k-ig"
                className="a-input"
                type="text"
                value={form.instagram}
                onChange={(e) => set("instagram", e.target.value)}
              />
            </div>
          </div>

          <div className="a-field">
            <label htmlFor="k-fb">Facebook</label>
            <div className="a-has-ic">
              <Ico icon={Facebook01Icon} />
              <input
                id="k-fb"
                className="a-input"
                type="text"
                value={form.facebook}
                onChange={(e) => set("facebook", e.target.value)}
              />
            </div>
          </div>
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

"use client";

import { useState, type FormEvent } from "react";
import { Analytics01Icon, Home01Icon } from "@hugeicons/core-free-icons";
import type {
  ContactData,
  StatisticItem,
  StatisticsData,
} from "@/types/content";

import Toast, { ToastType } from "./Toast";
import PhotoUpload from "./PhotoUpload";
import PageHeader from "./PageHeader";
import SectionHead from "./SectionHead";
import SaveBar from "./SaveBar";

interface HomeAboutTabProps {
  /** Teks, poin, dan gambar disimpan di data contact. */
  contact: ContactData;
  onSaveContact: (data: ContactData) => Promise<void>;
  /** Tiga angka statistik. */
  statistics: StatisticsData;
  onSaveStatistics: (data: StatisticsData) => Promise<void>;
}

interface AboutState {
  text: string;
  points: string;
  imageUrl: string;
}

function toState(contact: ContactData): AboutState {
  return {
    text: contact.homeAboutText ?? "",
    points: contact.homeAboutPoints?.join("\n") ?? "",
    imageUrl: contact.heroImageUrl ?? "",
  };
}

/** Semua isian section "Tentang Kami" di beranda: teks, poin, gambar, statistik. */
export default function HomeAboutTab({
  contact,
  onSaveContact,
  statistics,
  onSaveStatistics,
}: HomeAboutTabProps) {
  const [about, setAbout] = useState<AboutState>(() => toState(contact));
  const [savedAbout, setSavedAbout] = useState(() =>
    JSON.stringify(toState(contact)),
  );
  const [items, setItems] = useState<StatisticItem[]>(statistics.items);
  const [savedItems, setSavedItems] = useState(
    JSON.stringify(statistics.items),
  );
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: ToastType;
  } | null>(null);

  const aboutDirty = JSON.stringify(about) !== savedAbout;
  const statsDirty = JSON.stringify(items) !== savedItems;
  const dirty = aboutDirty || statsDirty;

  function updateItem(
    index: number,
    field: keyof StatisticItem,
    value: string | number,
  ) {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    );
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);

    try {
      if (aboutDirty) {
        const clean: AboutState = {
          text: about.text.trim(),
          points: about.points
            .split("\n")
            .map((p) => p.trim())
            .filter(Boolean)
            .join("\n"),
          imageUrl: about.imageUrl.trim(),
        };

        await onSaveContact({
          ...contact,
          homeAboutText: clean.text,
          homeAboutPoints: clean.points.split("\n").filter(Boolean),
          heroImageUrl: clean.imageUrl || undefined,
        });

        setAbout(clean);
        setSavedAbout(JSON.stringify(clean));
      }

      if (statsDirty) {
        await onSaveStatistics({ items });
        setSavedItems(JSON.stringify(items));
      }

      setToast({ message: "Tentang Kami di beranda disimpan.", type: "success" });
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
      <PageHeader
        title="Tentang Kami"
        description="Section “Tentang Kami” di beranda: deskripsi, poin keunggulan, gambar, dan tiga angka statistik."
      />

      <div className="a-gen">
        <section className="a-card">
          <SectionHead
            icon={Home01Icon}
            title="Teks & gambar"
            description="Tampil di sebelah angka statistik pada section Tentang Kami."
          />

          <div className="a-field">
            <label htmlFor="home-about-text">Deskripsi</label>
            <textarea
              id="home-about-text"
              className="a-input a-ta"
              rows={5}
              maxLength={1000}
              value={about.text}
              onChange={(e) => setAbout({ ...about, text: e.target.value })}
              placeholder="Ceritakan secara singkat tentang Mahkota Drive..."
            />
          </div>

          <div className="a-field">
            <label htmlFor="home-about-points">Poin keunggulan</label>
            <textarea
              id="home-about-points"
              className="a-input a-ta"
              rows={5}
              maxLength={1000}
              value={about.points}
              onChange={(e) => setAbout({ ...about, points: e.target.value })}
              placeholder={
                "Armada Prima\nLayanan Siaga 24/7\nSkema Setoran Ringan"
              }
            />
            <span className="a-opt">
              Satu poin per baris.
            </span>
          </div>

          <PhotoUpload
            value={about.imageUrl}
            onChange={(url) => setAbout({ ...about, imageUrl: url })}
            category="services"
            label="Gambar Tentang Kami"
            hint="Juga dipakai di bagian atas halaman /about. Maksimal 5 MB."
            contain
            wide
          />
        </section>

        <section className="a-card">
          <SectionHead
            icon={Analytics01Icon}
            title="Angka statistik"
            description="Tiga angka yang tampil di samping deskripsi."
          />

          <div className="a-grid a-g3">
            {items.map((item, index) => (
              <article key={item.id} className="a-com">
                <div className="a-stat-prev">
                  <div className="a-stat-num">
                    {item.value}
                    <em>{item.suffix}</em>
                  </div>
                  <div className="a-stat-lab">{item.label}</div>
                </div>

                <div className="a-field">
                  <label htmlFor={`stat-label-${index}`}>
                    Label
                    <span className="a-count">{item.label.length}/30</span>
                  </label>
                  <input
                    id={`stat-label-${index}`}
                    className="a-input"
                    type="text"
                    maxLength={30}
                    value={item.label}
                    onChange={(e) => updateItem(index, "label", e.target.value)}
                  />
                </div>

                <div className="a-row2">
                  <div className="a-field">
                    <label htmlFor={`stat-value-${index}`}>Nilai</label>
                    <input
                      id={`stat-value-${index}`}
                      className="a-input"
                      type="number"
                      min={0}
                      step="any"
                      value={item.value}
                      onChange={(e) =>
                        updateItem(
                          index,
                          "value",
                          parseFloat(e.target.value) || 0,
                        )
                      }
                    />
                  </div>
                  <div className="a-field">
                    <label htmlFor={`stat-suffix-${index}`}>Akhiran</label>
                    <input
                      id={`stat-suffix-${index}`}
                      className="a-input"
                      type="text"
                      placeholder="+"
                      value={item.suffix}
                      onChange={(e) =>
                        updateItem(index, "suffix", e.target.value)
                      }
                    />
                  </div>
                </div>
              </article>
            ))}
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

"use client";

import { useState, type FormEvent } from "react";
import { File01Icon, SparklesIcon } from "@hugeicons/core-free-icons";
import type { ContactData } from "@/types/content";

import Toast, { ToastType } from "./Toast";
import PhotoUpload from "./PhotoUpload";
import PageHeader from "./PageHeader";
import SectionHead from "./SectionHead";
import SaveBar from "./SaveBar";

interface AboutPageTabProps {
  data: ContactData;
  onSave: (data: ContactData) => Promise<void>;
}

type Commitment = NonNullable<ContactData["commitments"]>[number];

const DEFAULT_COMMITMENTS: Commitment[] = [
  {
    title: "Armada Prima",
    description: "Unit selalu dirawat berkala dan bebas mogok.",
  },
  {
    title: "Layanan Siaga",
    description: "CS dan bantuan darurat 24 jam siap membantu.",
  },
  {
    title: "Setoran Ringan",
    description: "Skema pembayaran transparan tanpa biaya tersembunyi.",
  },
];

interface AboutFormState {
  homeAboutText: string;
  homeAboutPoints: string;
  aboutParagraphs: string;
  heroImageUrl: string;
  commitments: Commitment[];
}

function createInitialState(data: ContactData): AboutFormState {
  return {
    homeAboutText: data.homeAboutText ?? "",
    homeAboutPoints: data.homeAboutPoints?.join("\n") ?? "",
    aboutParagraphs: data.aboutParagraphs?.join("\n\n") ?? "",
    heroImageUrl: data.heroImageUrl ?? "",

    // Jika database kosong, tampilkan tiga komitmen awal.
    commitments:
      data.commitments && data.commitments.length > 0
        ? data.commitments.map((item) => ({ ...item }))
        : DEFAULT_COMMITMENTS.map((item) => ({ ...item })),
  };
}

export default function AboutPageTab({ data, onSave }: AboutPageTabProps) {
  const initial = createInitialState(data);

  const [homeAboutText, setHomeAboutText] = useState(initial.homeAboutText);

  const [homeAboutPoints, setHomeAboutPoints] = useState(
    initial.homeAboutPoints,
  );

  const [aboutParagraphs, setAboutParagraphs] = useState(
    initial.aboutParagraphs,
  );

  const [heroImageUrl, setHeroImageUrl] = useState(initial.heroImageUrl);

  const [commitments, setCommitments] = useState<Commitment[]>(
    initial.commitments,
  );

  const [baseline, setBaseline] = useState(JSON.stringify(initial));

  const [saving, setSaving] = useState(false);

  const [toast, setToast] = useState<{
    message: string;
    type: ToastType;
  } | null>(null);

  const currentState: AboutFormState = {
    homeAboutText,
    homeAboutPoints,
    aboutParagraphs,
    heroImageUrl,
    commitments,
  };

  const dirty = JSON.stringify(currentState) !== baseline;

  function updateCommitment(
    index: number,
    field: "title" | "description",
    value: string,
  ) {
    setCommitments((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    );
  }

  async function save() {
    setSaving(true);

    const cleanedState: AboutFormState = {
      homeAboutText: homeAboutText.trim(),

      homeAboutPoints: homeAboutPoints
        .split("\n")
        .map((point) => point.trim())
        .filter(Boolean)
        .join("\n"),

      aboutParagraphs: aboutParagraphs
        .split("\n\n")
        .map((paragraph) => paragraph.trim())
        .filter(Boolean)
        .join("\n\n"),

      heroImageUrl: heroImageUrl.trim(),

      commitments: commitments.map((item) => ({
        title: item.title.trim(),
        description: item.description.trim(),
      })),
    };

    if (
      cleanedState.commitments.length !== 3 ||
      cleanedState.commitments.some((item) => !item.title || !item.description)
    ) {
      setToast({
        message: "Lengkapi judul dan deskripsi ketiga komitmen.",
        type: "error",
      });
      setSaving(false);
      return;
    }

    try {
      const cleanedCommitments = cleanedState.commitments;

      await onSave({
        ...data,

        homeAboutText: cleanedState.homeAboutText,

        homeAboutPoints: cleanedState.homeAboutPoints
          .split("\n")
          .filter(Boolean),

        aboutParagraphs: cleanedState.aboutParagraphs
          .split("\n\n")
          .filter(Boolean),

        heroImageUrl: cleanedState.heroImageUrl || undefined,

        commitments: cleanedCommitments,
      });

      setHomeAboutText(cleanedState.homeAboutText);
      setHomeAboutPoints(cleanedState.homeAboutPoints);
      setAboutParagraphs(cleanedState.aboutParagraphs);
      setHeroImageUrl(cleanedState.heroImageUrl);
      setCommitments(cleanedCommitments);

      setBaseline(JSON.stringify(cleanedState));

      setToast({
        message: "Konten Tentang Kami berhasil disimpan.",
        type: "success",
      });
    } catch (error) {
      setToast({
        message:
          error instanceof Error
            ? error.message
            : "Gagal menyimpan konten Tentang Kami.",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void save();
  }

  return (
    <form onSubmit={handleSubmit}>
      <PageHeader
        title="Halaman Tentang"
        description="Kelola konten Tentang Kami yang tampil di landing page dan halaman /about."
      />

      <div className="a-gen">
        {/* BAGIAN 1: TENTANG KAMI DI BERANDA */}
        <section className="a-card">
          <SectionHead
            icon={File01Icon}
            title="Tentang Kami di Beranda"
            description="Konten yang tampil pada section Tentang Kami di landing page."
          />

          <div className="a-field">
            <label htmlFor="home-about-text">Deskripsi Tentang Kami</label>

            <textarea
              id="home-about-text"
              className="a-input a-ta"
              rows={5}
              maxLength={1000}
              value={homeAboutText}
              onChange={(event) => setHomeAboutText(event.target.value)}
              placeholder="Ceritakan secara singkat tentang Mahkota Drive..."
            />

            <span className="a-opt">
              Deskripsi singkat yang tampil di beranda.
            </span>
          </div>

          <div className="a-field">
            <label htmlFor="home-about-points">
              Poin Keunggulan Tentang Kami
            </label>

            <textarea
              id="home-about-points"
              className="a-input a-ta"
              rows={5}
              maxLength={1000}
              value={homeAboutPoints}
              onChange={(event) => setHomeAboutPoints(event.target.value)}
              placeholder={
                "Armada Prima\nLayanan Siaga 24/7\nSkema Setoran Ringan"
              }
            />

            <span className="a-opt">
              Satu poin untuk setiap baris. Setiap baris akan menjadi satu poin
              keunggulan di landing page.
            </span>
          </div>

          <PhotoUpload
            value={heroImageUrl}
            onChange={setHeroImageUrl}
            category="services"
            label="Gambar Tentang Kami"
            hint="Gambar ini digunakan di landing page dan halaman /about. Maksimal 5 MB."
            contain
            wide
          />
        </section>

        {/* BAGIAN 2: CERITA PERUSAHAAN */}
        <section className="a-card">
          <SectionHead
            icon={File01Icon}
            title="Cerita Perusahaan"
            description="Paragraf yang tampil pada halaman /about."
          />

          <div className="a-field">
            <label htmlFor="about-paragraphs">Paragraf Cerita Perusahaan</label>

            <textarea
              id="about-paragraphs"
              className="a-input a-ta"
              rows={9}
              maxLength={5000}
              value={aboutParagraphs}
              onChange={(event) => setAboutParagraphs(event.target.value)}
              placeholder={
                "Paragraf pertama...\n\nParagraf kedua...\n\nParagraf ketiga..."
              }
            />

            <span className="a-opt">
              Pisahkan setiap paragraf dengan satu baris kosong.
            </span>
          </div>
        </section>

        {/* BAGIAN 3: KOMITMEN KAMI */}
        <section className="a-card">
          <SectionHead
            icon={SparklesIcon}
            title="Komitmen Kami"
            description="Tiga janji utama perusahaan yang tampil pada halaman /about."
          />

          <div className="a-grid a-g3">
            {commitments.map((item, index) => (
              <div key={index} className="a-com">
                <div className="a-field">
                  <label htmlFor={`commitment-title-${index}`}>
                    Judul Komitmen {index + 1}
                  </label>

                  <input
                    id={`commitment-title-${index}`}
                    className="a-input"
                    type="text"
                    maxLength={100}
                    value={item.title}
                    onChange={(event) =>
                      updateCommitment(index, "title", event.target.value)
                    }
                    placeholder="Judul komitmen"
                  />
                </div>

                <div className="a-field">
                  <label htmlFor={`commitment-description-${index}`}>
                    Deskripsi Komitmen {index + 1}
                  </label>

                  <textarea
                    id={`commitment-description-${index}`}
                    className="a-input a-ta"
                    rows={3}
                    maxLength={300}
                    value={item.description}
                    onChange={(event) =>
                      updateCommitment(index, "description", event.target.value)
                    }
                    placeholder="Keterangan komitmen"
                  />
                </div>
              </div>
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

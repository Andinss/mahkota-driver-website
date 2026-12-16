"use client";

import { useState, type FormEvent } from "react";
import { File01Icon, SparklesIcon } from "@hugeicons/core-free-icons";
import type { ContactData } from "@/types/content";

import Toast, { ToastType } from "./Toast";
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
  aboutParagraphs: string;
  commitments: Commitment[];
}

function createInitialState(data: ContactData): AboutFormState {
  return {
    aboutParagraphs: data.aboutParagraphs?.join("\n\n") ?? "",

    // Jika database kosong, tampilkan tiga komitmen awal.
    commitments:
      data.commitments && data.commitments.length > 0
        ? data.commitments.map((item) => ({ ...item }))
        : DEFAULT_COMMITMENTS.map((item) => ({ ...item })),
  };
}

export default function AboutPageTab({ data, onSave }: AboutPageTabProps) {
  const initial = createInitialState(data);

  const [aboutParagraphs, setAboutParagraphs] = useState(
    initial.aboutParagraphs,
  );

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
    aboutParagraphs,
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
      aboutParagraphs: aboutParagraphs
        .split("\n\n")
        .map((paragraph) => paragraph.trim())
        .filter(Boolean)
        .join("\n\n"),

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

        aboutParagraphs: cleanedState.aboutParagraphs
          .split("\n\n")
          .filter(Boolean),

        commitments: cleanedCommitments,
      });

      setAboutParagraphs(cleanedState.aboutParagraphs);
      setCommitments(cleanedCommitments);

      setBaseline(JSON.stringify(cleanedState));

      setToast({
        message: "Halaman Tentang Kami disimpan.",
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
        title="Tentang Kami"
        description="Isi halaman /about: cerita perusahaan dan tiga komitmen. Teks, gambar, dan statistik di beranda diatur di Beranda › Tentang Kami."
      />

      <div className="a-gen">
        {/* BAGIAN 2: CERITA PERUSAHAAN */}
        <section className="a-card">
          <SectionHead
            icon={File01Icon}
            title="Cerita perusahaan"
            description="Paragraf cerita di halaman /about."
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
            title="Komitmen"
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

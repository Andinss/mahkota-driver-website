"use client";

import { useState, useCallback, useEffect, type FormEvent } from "react";
import {
  ArrowDown01Icon,
  ArrowUp01Icon,
  Edit02Icon,
  ListViewIcon,
  Settings02Icon,
} from "@hugeicons/core-free-icons";

import type {
  RegistrationData,
  RegistrationStep,
  ContactData,
  SectionCopy,
} from "@/types/content";

import Toast, { ToastType } from "./Toast";
import PageHeader from "./PageHeader";
import Modal from "./Modal";
import Ico from "./Ico";
import SectionHead from "./SectionHead";

interface RegistrationTabProps {
  data: RegistrationData;
  onSave: (data: RegistrationData) => Promise<void>;
  contact: ContactData;
  onSaveContact: (data: ContactData) => Promise<void>;
}

interface StepForm {
  title: string;
  description: string;
}

const DEFAULT_COPY: SectionCopy = {
  title: "Cara",
  titleHighlight: "Bergabung",
  description:
    "Ikuti proses pendaftaran dengan langkah sederhana dan mudah. Tim Mahkota Drive siap membantu Anda sampai siap berkendara.",
};

function getCopy(contact: ContactData): SectionCopy {
  return {
    ...DEFAULT_COPY,
    ...contact.homeSectionSettings?.registration,
  };
}

export default function RegistrationTab({
  data,
  onSave,
  contact,
  onSaveContact,
}: RegistrationTabProps) {
  const [steps, setSteps] = useState<RegistrationStep[]>(data.steps);
  const [copy, setCopy] = useState<SectionCopy>(() => getCopy(contact));
  const [savedCopy, setSavedCopy] = useState<SectionCopy>(() =>
    getCopy(contact),
  );

  const [saving, setSaving] = useState(false);
  const [copySaving, setCopySaving] = useState(false);
  const [editing, setEditing] = useState<RegistrationStep | null>(null);
  const [form, setForm] = useState<StepForm>({
    title: "",
    description: "",
  });
  const [formError, setFormError] = useState<string | null>(null);

  const [toast, setToast] = useState<{
    message: string;
    type: ToastType;
  } | null>(null);

  const showToast = useCallback((message: string, type: ToastType) => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    const nextCopy = getCopy(contact);
    setCopy(nextCopy);
    setSavedCopy(nextCopy);
  }, [contact]);

  const copyDirty = JSON.stringify(copy) !== JSON.stringify(savedCopy);

  function updateCopy<K extends keyof SectionCopy>(
    key: K,
    value: SectionCopy[K],
  ) {
    setCopy((prev) => ({ ...prev, [key]: value }));
  }

  async function handleCopySubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!copy.title.trim()) {
      showToast("Judul section tidak boleh kosong.", "error");
      return;
    }

    setCopySaving(true);

    try {
      const cleanCopy: SectionCopy = {
        title: copy.title.trim(),
        titleHighlight: copy.titleHighlight?.trim() ?? "",
        description: copy.description.trim(),
      };

      await onSaveContact({
        ...contact,
        homeSectionSettings: {
          ...contact.homeSectionSettings,
          registration: cleanCopy,
        },
      });

      setCopy(cleanCopy);
      setSavedCopy(cleanCopy);
      showToast("Pengaturan Cara Bergabung berhasil disimpan.", "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menyimpan pengaturan.",
        "error",
      );
    } finally {
      setCopySaving(false);
    }
  }

  async function persist(updated: RegistrationStep[]) {
    setSaving(true);

    try {
      await onSave({ ...data, steps: updated });
      setSteps(updated);
      return true;
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menyimpan data.",
        "error",
      );
      return false;
    } finally {
      setSaving(false);
    }
  }

  function openEdit(step: RegistrationStep) {
    setEditing(step);
    setForm({
      title: step.title,
      description: step.description,
    });
    setFormError(null);
  }

  function closeModal() {
    setEditing(null);
    setFormError(null);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!editing) return;

    if (!form.title.trim()) {
      setFormError("Judul tidak boleh kosong.");
      return;
    }

    if (!form.description.trim()) {
      setFormError("Deskripsi tidak boleh kosong.");
      return;
    }

    const updated = steps.map((step) =>
      step.id === editing.id
        ? {
            ...step,
            title: form.title.trim(),
            description: form.description.trim(),
          }
        : step,
    );

    if (await persist(updated)) {
      showToast("Langkah berhasil disimpan.", "success");
      closeModal();
    }
  }

  async function handleMove(index: number, dir: -1 | 1) {
    const target = index + dir;

    if (target < 0 || target >= steps.length) return;

    const next = [...steps];
    [next[index], next[target]] = [next[target], next[index]];

    const reordered = next.map((step, i) => ({
      ...step,
      order: i + 1,
    }));

    if (await persist(reordered)) {
      showToast("Urutan langkah berhasil disimpan.", "success");
    }
  }

  return (
    <div>
      <PageHeader
        title="Cara Bergabung"
        description="Section Cara Bergabung di beranda: teks pengantar dan langkah-langkah pendaftaran."
      />

      <form onSubmit={handleCopySubmit}>
        <section className="a-card" style={{ marginBottom: 32 }}>
          <SectionHead
            icon={Settings02Icon}
            title="Teks pengantar"
            description="Judul dan deskripsi di atas daftar langkah."
          />

          <div className="a-row2">
            <div className="a-field">
              <label htmlFor="registration-title">
                Judul utama <span className="a-req">*</span>
              </label>
              <input
                id="registration-title"
                className="a-input"
                type="text"
                maxLength={150}
                value={copy.title}
                onChange={(e) => updateCopy("title", e.target.value)}
                placeholder="Cara"
              />
            </div>

            <div className="a-field">
              <label htmlFor="registration-highlight">
                Highlight judul <span className="a-opt">Opsional</span>
              </label>
              <input
                id="registration-highlight"
                className="a-input"
                type="text"
                maxLength={100}
                value={copy.titleHighlight ?? ""}
                onChange={(e) => updateCopy("titleHighlight", e.target.value)}
                placeholder="Bergabung"
              />
            </div>
          </div>

          <div className="a-field">
            <label htmlFor="registration-description">
              Deskripsi pengantar <span className="a-req">*</span>
              <span className="a-count">{copy.description.length}/500</span>
            </label>
            <textarea
              id="registration-description"
              className="a-input a-ta"
              rows={4}
              maxLength={500}
              value={copy.description}
              onChange={(e) => updateCopy("description", e.target.value)}
              placeholder="Jelaskan proses pendaftaran mitra..."
            />
          </div>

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
                color: copyDirty ? "var(--yt)" : "var(--mu)",
                fontSize: "0.875rem",
                fontWeight: 500,
              }}
              role="status"
            >
              {copyDirty
                ? "Ada perubahan yang belum disimpan"
                : "Pengaturan sudah tersimpan"}
            </span>

            <button
              type="submit"
              className="a-btn a-bd"
              disabled={!copyDirty || copySaving}
            >
              {copySaving ? "Menyimpan..." : "Simpan perubahan"}
            </button>
          </div>
        </section>
      </form>

      <div className="a-sec-bar" style={{ marginBottom: 16 }}>
        <SectionHead
          icon={ListViewIcon}
          title="Langkah pendaftaran"
          description="Ubah judul dan penjelasan tiap langkah, atau geser urutannya."
        />
        <div className="a-sec-act">
          <span className="a-tag">
            <b>{steps.length}</b> langkah
          </span>
        </div>
      </div>

      <div className="a-steps">
        {steps.map((step, index) => (
          <div key={step.id} className="a-step">
            <span className="a-no">{index + 1}</span>

            <div className="a-card a-item">
              <div className="a-txt">
                <b>{step.title}</b>
                <span>{step.description}</span>
              </div>

              <div className="a-ctl">
                <button
                  type="button"
                  className="a-icon-btn a-sm"
                  onClick={() => handleMove(index, -1)}
                  disabled={index === 0 || saving}
                  title="Naikkan"
                  aria-label={`Naikkan langkah ${step.title}`}
                >
                  <Ico icon={ArrowUp01Icon} />
                </button>

                <button
                  type="button"
                  className="a-icon-btn a-sm"
                  onClick={() => handleMove(index, 1)}
                  disabled={index === steps.length - 1 || saving}
                  title="Turunkan"
                  aria-label={`Turunkan langkah ${step.title}`}
                >
                  <Ico icon={ArrowDown01Icon} />
                </button>

                <span className="a-sep" />

                <button
                  type="button"
                  className="a-btn a-bo a-sm"
                  onClick={() => openEdit(step)}
                  disabled={saving}
                >
                  <Ico icon={Edit02Icon} />
                  Edit
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <Modal
          title="Edit langkah"
          onClose={closeModal}
          onSubmit={handleSubmit}
          error={formError}
          saving={saving}
        >
          <div className="a-field">
            <label htmlFor="p-title">
              Judul <span className="a-req">*</span>
            </label>
            <input
              id="p-title"
              className="a-input"
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              autoFocus
            />
          </div>

          <div className="a-field">
            <label htmlFor="p-desc">
              Deskripsi <span className="a-req">*</span>
            </label>
            <textarea
              id="p-desc"
              className="a-input a-ta"
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </div>
        </Modal>
      )}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}

"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  AlertCircleIcon,
  ArrowRight01Icon,
  CheckmarkCircle02Icon,
  KeyIcon,
  LinkSquare02Icon,
  Menu01Icon,
} from "@hugeicons/core-free-icons";
import type { AllContent } from "@/types/content";
import {
  isTabKey,
  TAB_GROUP,
  TAB_TITLES,
  type TabKey,
} from "@/lib/admin-navigation";
import AdminSidebar from "@/components/admin/AdminSidebar";
import Ico from "@/components/admin/Ico";
import Modal from "@/components/admin/Modal";
import PasswordField from "@/components/admin/PasswordField";

interface DashboardContextValue {
  content: AllContent;
  save: (category: keyof AllContent, data: unknown) => Promise<void>;
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

function DashboardProvider({
  value,
  children,
}: {
  value: DashboardContextValue;
  children: ReactNode;
}) {
  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
}

/** Dipakai tiap halaman dashboard untuk mengambil data dan fungsi simpan. */
export function useDashboard(): DashboardContextValue {
  const value = useContext(DashboardContext);
  if (!value) {
    throw new Error("useDashboard harus dipakai di dalam DashboardShell");
  }
  return value;
}

const emptyPasswordForm = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

/**
 * Kerangka bersama semua halaman dashboard: sidebar, topbar, dan modal password.
 * Data konten di-fetch sekali di sini lalu dibagikan lewat DashboardContext,
 * sehingga tiap tab tidak perlu mengambil data lagi.
 */
export default function DashboardShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const segment = pathname.split("/").filter(Boolean).pop();
  const activeTab: TabKey = isTabKey(segment) ? segment : "hero";

  const [content, setContent] = useState<AllContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState(emptyPasswordForm);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  useEffect(() => {
    async function fetchContent() {
      try {
        const res = await fetch("/api/content");
        if (!res.ok) throw new Error("Gagal memuat data konten");
        setContent(await res.json());
      } catch (err) {
        setError(err instanceof Error ? err.message : "Terjadi kesalahan");
      } finally {
        setLoading(false);
      }
    }
    fetchContent();
  }, []);

  // Menu profil: tutup saat klik di luar atau tekan Escape.
  useEffect(() => {
    if (!profileOpen) return;
    function handlePointerDown(e: MouseEvent) {
      if (
        profileRef.current &&
        !profileRef.current.contains(e.target as Node)
      ) {
        setProfileOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setProfileOpen(false);
    }
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [profileOpen]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      const res = await fetch("/api/admin/logout", { method: "POST" });
      if (res.ok) router.push("/admin");
      else setError("Gagal logout");
    } catch {
      setError("Gagal logout");
    } finally {
      setLoggingOut(false);
    }
  }

  async function handleSave(category: keyof AllContent, data: unknown) {
    const res = await fetch(`/api/admin/content/${category}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.error || "Gagal menyimpan");
    }
    setContent((prev) => (prev ? { ...prev, [category]: data } : prev));
  }

  function openPasswordModal() {
    setPasswordForm(emptyPasswordForm);
    setPasswordError(null);
    setPasswordSuccess(false);
    setShowPasswordModal(true);
    setMenuOpen(false);
    setProfileOpen(false);
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(false);
    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      setPasswordError("Semua field wajib diisi.");
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      setPasswordError("Password baru minimal 6 karakter.");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError("Konfirmasi password tidak cocok.");
      return;
    }

    setPasswordSaving(true);
    try {
      const res = await fetch("/api/admin/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        }),
      });
      if (res.ok) {
        setPasswordSuccess(true);
        setPasswordForm(emptyPasswordForm);
        setTimeout(() => {
          setShowPasswordModal(false);
          setPasswordSuccess(false);
        }, 1500);
      } else {
        const data = await res.json();
        setPasswordError(data.error || "Gagal mengubah password.");
      }
    } catch {
      setPasswordError("Gagal terhubung ke server.");
    } finally {
      setPasswordSaving(false);
    }
  }

  if (loading)
    return (
      <div className="a-state">
        <div>
          <div className="a-spin" role="status" aria-label="Memuat" />
          <p style={{ color: "var(--mu)", fontWeight: 600 }}>
            Memuat data konten…
          </p>
        </div>
      </div>
    );

  if (error && !content)
    return (
      <div className="a-state">
        <div>
          <div className="a-badge">
            <Ico icon={AlertCircleIcon} />
          </div>
          <h2>Data konten gagal dimuat</h2>
          <p>{error}. Periksa koneksi internet Anda, lalu coba lagi.</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="a-btn a-bd"
          >
            Coba lagi
          </button>
        </div>
      </div>
    );

  if (!content) return null;

  const counts = {
    testimonials: content.testimonials?.items?.length ?? 0,
    fleet: content.fleet?.vehicles?.length ?? 0,
    registration: content.registration?.steps?.length ?? 0,
  };

  return (
    <DashboardProvider value={{ content, save: handleSave }}>
      <div className="a-app">
        <AdminSidebar
          onLogout={handleLogout}
          isLoggingOut={loggingOut}
          counts={counts}
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
        />

        <div className="a-main">
          <div className="a-topbar">
            <div className="a-crumb">
              <button
                type="button"
                className="a-icon-btn a-burger"
                onClick={() => setMenuOpen(true)}
                aria-label="Buka menu"
                aria-controls="admin-sidebar"
                aria-expanded={menuOpen}
              >
                <Ico icon={Menu01Icon} />
              </button>
              <span className="a-hide-sm">{TAB_GROUP[activeTab]}</span>
              <Ico icon={ArrowRight01Icon} className="a-hide-sm" />
              <b>{TAB_TITLES[activeTab]}</b>
            </div>

            <div className="a-tb-r">
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="a-btn a-bo a-sm"
              >
                <Ico icon={LinkSquare02Icon} />
                <span>Lihat website</span>
              </a>
              <div className="a-profile" ref={profileRef}>
                <button
                  type="button"
                  className="a-avatar a-profile-btn"
                  title="Administrator"
                  aria-label="Profil administrator"
                  aria-haspopup="menu"
                  aria-expanded={profileOpen}
                  aria-controls="admin-profile-menu"
                  onClick={() => setProfileOpen((v) => !v)}
                >
                  A
                </button>
                {profileOpen && (
                  <div
                    id="admin-profile-menu"
                    className="a-profile-menu"
                    role="menu"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      className="a-profile-item"
                      onClick={openPasswordModal}
                    >
                      <Ico icon={KeyIcon} />
                      Ubah password
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="a-scroll">
            <div className="a-content">
              {error && (
                <div className="a-alert a-bad" role="alert">
                  <Ico icon={AlertCircleIcon} />
                  <span>{error}</span>
                </div>
              )}
              {children}
            </div>
          </div>
        </div>
      </div>

      {showPasswordModal && (
        <Modal
          title="Ubah password"
          size="sm"
          onClose={() => setShowPasswordModal(false)}
          onSubmit={handleChangePassword}
          error={passwordError}
          saving={passwordSaving}
          submitLabel="Simpan password"
          confirmTitle="Ubah password?"
          confirmMessage="Password baru akan dipakai untuk login berikutnya."
        >
          {passwordSuccess && (
            <div className="a-alert a-ok" role="status">
              <Ico icon={CheckmarkCircle02Icon} />
              <span>Password berhasil diubah.</span>
            </div>
          )}
          <PasswordField
            id="current-password"
            label="Password lama"
            value={passwordForm.currentPassword}
            onChange={(v) =>
              setPasswordForm({ ...passwordForm, currentPassword: v })
            }
            autoComplete="current-password"
          />
          <PasswordField
            id="new-password"
            label="Password baru"
            value={passwordForm.newPassword}
            onChange={(v) =>
              setPasswordForm({ ...passwordForm, newPassword: v })
            }
            autoComplete="new-password"
            hint="Minimal 6 karakter."
          />
          <PasswordField
            id="confirm-password"
            label="Ulangi password baru"
            value={passwordForm.confirmPassword}
            onChange={(v) =>
              setPasswordForm({ ...passwordForm, confirmPassword: v })
            }
            autoComplete="new-password"
          />
        </Modal>
      )}
    </DashboardProvider>
  );
}

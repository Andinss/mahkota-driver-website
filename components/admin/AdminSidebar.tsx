"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { IconSvgElement } from "@hugeicons/react";
import {
  ArrowDown01Icon,
  Call02Icon,
  Car01Icon,
  File01Icon,
  HelpCircleIcon,
  Home01Icon,
  LegalDocument01Icon,
  SecurityCheckIcon,
  Logout02Icon,
  Megaphone01Icon,
  Settings02Icon,
  StarSquareIcon,
  TaskDone01Icon,
  ToolsIcon,
} from "@hugeicons/core-free-icons";
import {
  GROUP_BERANDA,
  GROUP_HALAMAN,
  GROUP_SITUS,
  isTabKey,
  tabHref,
  type TabKey,
} from "@/lib/admin-navigation";
import Ico from "./Ico";

export type { TabKey } from "@/lib/admin-navigation";

interface TabDef {
  key: TabKey;
  label: string;
  icon: IconSvgElement;
}

/** Satu menu = satu fitur. Beranda urut sesuai section di landing page. */
const GROUPS: { label: string; tabs: TabDef[] }[] = [
  {
    label: GROUP_BERANDA,
    tabs: [
      { key: "hero", label: "Hero", icon: Megaphone01Icon },
      { key: "home-about", label: "Tentang Kami", icon: Home01Icon },
      { key: "services", label: "Layanan & Keunggulan", icon: ToolsIcon },
      { key: "fleet", label: "Armada", icon: Car01Icon },
      { key: "testimonials", label: "Testimoni", icon: StarSquareIcon },
      { key: "registration", label: "Cara Bergabung", icon: TaskDone01Icon },
      { key: "home-contact", label: "Kontak", icon: Call02Icon },
    ],
  },
  {
    label: GROUP_HALAMAN,
    tabs: [
      { key: "about", label: "Tentang Kami", icon: File01Icon },
      { key: "faq", label: "FAQ", icon: HelpCircleIcon },
      { key: "terms", label: "Syarat & Ketentuan", icon: LegalDocument01Icon },
      { key: "privacy", label: "Kebijakan Privasi", icon: SecurityCheckIcon },
    ],
  },
  {
    label: GROUP_SITUS,
    tabs: [
      { key: "contact", label: "Kontak & Media Sosial", icon: Settings02Icon },
    ],
  },
];

function groupOf(tab: TabKey) {
  return GROUPS.find((g) => g.tabs.some((t) => t.key === tab))?.label ?? null;
}

/** Scrollbar tipis senada tema dark, tanpa mengubah perilaku scroll. */
const NAV_SCROLL =
  "overflow-y-auto [scrollbar-width:thin] " +
  "[scrollbar-color:rgba(255,255,255,0.25)_transparent] " +
  "[&::-webkit-scrollbar]:w-1.5 " +
  "[&::-webkit-scrollbar-track]:bg-transparent " +
  "[&::-webkit-scrollbar-thumb]:rounded-full " +
  "[&::-webkit-scrollbar-thumb]:bg-white/25 " +
  "[&::-webkit-scrollbar-thumb:hover]:bg-white/40";

interface SidebarProps {
  onLogout: () => void;
  isLoggingOut: boolean;
  /** Jumlah item per menu, ditampilkan sebagai lencana kecil. */
  counts?: Partial<Record<TabKey, number>>;
  /** Drawer menu di layar kecil. */
  open: boolean;
  onClose: () => void;
}

export default function AdminSidebar({
  onLogout,
  isLoggingOut,
  counts,
  open,
  onClose,
}: SidebarProps) {
  // Halaman aktif ditentukan dari URL, bukan state lokal.
  const pathname = usePathname();
  const segment = pathname.split("/").filter(Boolean).pop();
  const activeTab: TabKey = isTabKey(segment) ? segment : "hero";

  // Header grup membuka/menutup grupnya sendiri. Grup lama baru tertutup
  // saat sebuah menu di grup lain dipilih (lihat onClick menu di bawah).
  const [openGroups, setOpenGroups] = useState<string[]>(() => {
    const g = groupOf(activeTab);
    return g ? [g] : [];
  });

  function toggleGroup(label: string) {
    setOpenGroups((prev) =>
      prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label],
    );
  }

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  return (
    <>
      <div
        className={`a-scrim ${open ? "a-on" : ""}`.trim()}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        id="admin-sidebar"
        className={`a-side ${open ? "a-open" : ""}`.trim()}
        aria-label="Menu admin"
      >
        <div className="a-brand">
          <img src="/images/logo.png" alt="" />
          <b>
            Mahkota <span>Drive</span>
          </b>
        </div>

        <nav className={`a-nav ${NAV_SCROLL}`} aria-label="Tab navigasi admin">
          {GROUPS.map((group, gi) => {
            const isOpen = openGroups.includes(group.label);
            const panelId = `nav-group-${gi}`;
            const hasActive = group.tabs.some((t) => t.key === activeTab);
            return (
              <div key={group.label} className="a-nav-group">
                <button
                  type="button"
                  className={`a-nav-toggle ${hasActive ? "a-has-active" : ""}`.trim()}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleGroup(group.label)}
                >
                  <span className="a-gl">{group.label}</span>
                  <span className="a-gc">{group.tabs.length}</span>
                  <Ico icon={ArrowDown01Icon} className="a-chev" />
                </button>
                <div
                  id={panelId}
                  className={`a-nav-panel ${isOpen ? "a-open" : ""}`.trim()}
                  inert={!isOpen}
                >
                  <div className="a-nav-inner">
                    {group.tabs.map((tab) => {
                      const active = activeTab === tab.key;
                      const count = counts?.[tab.key];
                      return (
                        <Link
                          key={tab.key}
                          href={tabHref(tab.key)}
                          className={`a-nav-item ${active ? "a-on" : ""}`.trim()}
                          aria-current={active ? "page" : undefined}
                          onClick={() => {
                            setOpenGroups([group.label]);
                            onClose();
                          }}
                        >
                          <Ico icon={tab.icon} />
                          {tab.label}
                          {count !== undefined && (
                            <span className="a-n">{count}</span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </nav>

        <div className="a-side-foot">
          <button
            type="button"
            className="a-nav-item a-out"
            onClick={onLogout}
            disabled={isLoggingOut}
          >
            <Ico icon={Logout02Icon} />
            {isLoggingOut ? "Keluar..." : "Keluar"}
          </button>
        </div>
      </aside>
    </>
  );
}

"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon,
  ArrowUpRight01Icon,
  Cancel01Icon,
  Menu01Icon,
} from "@hugeicons/core-free-icons";

// Href sekarang bersih: pakai "#" untuk section, dan "/" untuk halaman
const NAV_ITEMS = [
  { id: "top", label: "Beranda", href: "/" },
  { id: "tentang", label: "Tentang", href: "/about" },
  { id: "layanan", label: "Layanan", href: "#layanan" },
  { id: "keunggulan", label: "Keunggulan", href: "#keunggulan" },
  { id: "armada", label: "Armada", href: "#armada" },
  { id: "testimoni", label: "Testimoni", href: "#testimoni" },
  { id: "bergabung", label: "Bergabung", href: "#bergabung" },
  { id: "faq", label: "FAQ", href: "/faq" },
  { id: "kontak", label: "Kontak", href: "#kontak" },
];

interface NavbarProps {
  /** Nama brand dari Pengaturan situs. */
  brandName?: string;
  /** Teks tombol "Daftar" dari Pengaturan situs. */
  ctaLabel?: string;
}

export default function Navbar({
  brandName = "Mahkota Drive",
  ctaLabel = "Daftar Sekarang",
}: NavbarProps) {
  // Kata pertama putih, sisanya (miring) berwarna emas.
  const [brandFirst, ...brandRest] = brandName.split(" ");
  const brandAccent = brandRest.join(" ");

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [active, setActive] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  // Di halaman selain Beranda, menu aktif ditentukan dari URL (tanpa
  // setState di effect). Di Beranda, ikuti highlight saat scroll.
  const activeId =
    pathname === "/"
      ? active
      : (NAV_ITEMS.find((i) => i.href === pathname)?.id ?? "");

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    setMobileMenuOpen(false);

    // JIKA MENU ADALAH SEBUAH SECTION (Berawalan #)
    if (href.startsWith("#")) {
      // Jika sedang tidak di Beranda, paksa pindah ke Beranda dulu
      if (pathname !== "/") {
        window.location.href = "/" + href;
      } else {
        // Jika sudah di Beranda, scroll mulus
        e.preventDefault();
        const el = document.getElementById(href.replace("#", ""));
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
          window.history.pushState(null, "", href);
          setActive(href.replace("#", ""));
        }
      }
      return;
    }

    // JIKA MENU ADALAH HALAMAN (About / FAQ)
    // Biarkan Next.js Link yang menangani secara default
    if (href !== "/") {
      setActive(href.replace("/", ""));
    } else {
      setActive("top");
    }
  };

  // Top bar jadi lebih ringkas & solid setelah halaman di-scroll (semua halaman).
  useEffect(() => {
    const handleScrolled = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", handleScrolled, { passive: true });
    return () => window.removeEventListener("scroll", handleScrolled);
  }, []);

  useEffect(() => {
    // 1. Deteksi jika user membuka URL ber-hash secara langsung (misal /#armada)
    if (pathname === "/" && window.location.hash) {
      const hash = window.location.hash.replace("#", "");
      setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
          setActive(hash);
        }
      }, 200);
    }

    // 2. Highlight menu saat scroll (hanya di halaman Beranda)
    if (pathname !== "/") {
      return;
    }

    const handleScroll = () => {
      const scrollY = window.scrollY;
      if (scrollY < 80) {
        setActive("top");
        return;
      }

      let current = "";
      for (const item of NAV_ITEMS) {
        // Tentang memiliki halaman tersendiri, tetapi juga section di Beranda.
        const sectionId =
          item.id === "tentang"
            ? "tentang"
            : item.href.startsWith("#")
              ? item.href.slice(1)
              : null;

        if (!sectionId) continue;

        const el = document.getElementById(sectionId);

        if (el) {
          const rect = el.getBoundingClientRect();

          if (rect.top <= window.innerHeight * 0.45 && rect.bottom >= 0) {
            current = item.id;
          }
        }
      }
      if (window.innerHeight + scrollY >= document.body.offsetHeight - 50) {
        current = "kontak";
      }
      if (current) setActive(current);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [pathname]);

  // Kunci scroll halaman selama menu mobile terbuka.
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileMenuOpen]);

  return (
    <>
      <header className={scrolled ? "is-scrolled" : undefined}>
        <div className="nb">
          <Link className="lg" href="/" onClick={(e) => handleNavClick(e, "/")}>
            <img src="/images/logo.png" alt="" className="lg-img" />
            <b>
              {brandFirst}
              {brandAccent && (
                <>
                  {" "}
                  <i>{brandAccent}</i>
                </>
              )}
            </b>
          </Link>

          <nav aria-label="Navigasi utama">
            <ul>
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item.href)}
                    className={activeId === item.id ? "on" : ""}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <Link
            className="nb-cta"
            href="#kontak"
            onClick={(e) => handleNavClick(e, "#kontak")}
          >
            {ctaLabel}
            <span className="ar">
              <HugeiconsIcon icon={ArrowRight01Icon} size="1em" />
            </span>
          </Link>

          <button
            className="hm"
            aria-label={mobileMenuOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <HugeiconsIcon
              icon={mobileMenuOpen ? Cancel01Icon : Menu01Icon}
              size={22}
            />
          </button>
        </div>
      </header>

      <div id="mobile-menu" className={`mm ${mobileMenuOpen ? "open" : ""}`}>
        <div className="mm-links">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              onClick={(e) => handleNavClick(e, item.href)}
              className={activeId === item.id ? "on" : ""}
            >
              {item.id === "bergabung" ? "Cara Bergabung" : item.label}{" "}
              <span className="ms">
                <HugeiconsIcon icon={ArrowUpRight01Icon} size="1em" />
              </span>
            </Link>
          ))}
        </div>
        <Link
          className="nb-cta"
          href="#kontak"
          onClick={(e) => handleNavClick(e, "#kontak")}
        >
          {ctaLabel}
          <span className="ar">
            <HugeiconsIcon icon={ArrowRight01Icon} size="1em" />
          </span>
        </Link>
      </div>
    </>
  );
}

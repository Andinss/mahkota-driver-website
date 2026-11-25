"use client";

import { useEffect, useState } from "react";
import Image from "next/image"; // Pastikan import Image
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon,
  ArrowLeft01Icon,
  Car01Icon,
  Wrench01Icon,
  CustomerSupportIcon,
  Money03Icon,
} from "@hugeicons/core-free-icons";
import Link from "next/link";
import type { FleetData, ContactData } from "@/types/content"; // Tambah ContactData

export default function Hero({
  fleet,
  contact,
}: {
  fleet: FleetData;
  contact: ContactData;
}) {
  const [activeSlide, setActiveSlide] = useState(0);

  const vehicles =
    fleet.vehicles.length > 0
      ? fleet.vehicles.slice(0, 3)
      : [
          {
            id: "1",
            name: "Avanza",
            transmission: "lsitrik" as const,
            imageUrl: "/images/hero-bg.webp",
            capacity: 7,
            year: 2023,
          },
          {
            id: "2",
            name: "Stargezer",
            transmission: "matic" as const,
            imageUrl: "/images/hero-bg.webp",
            capacity: 6,
            year: 2025,
          },
          {
            id: "3",
            name: "Rush",
            transmission: "matic" as const,
            imageUrl: "/images/hero-bg.webp",
            capacity: 7,
            year: 2026,
          },
        ];

  // Mengambil data dari JSON (fallback jika kosong)
  const rawHeadlines = contact?.heroHeadlines || [
    "Narik Online\nTanpa Beli\nMobil.",
    "Servis Gratis,\nSiap Jalan\nSetiap Hari.",
    "Daftar Cepat,\nMulai Narik\nHari Ini.",
  ];
  const rawSubheadlines = contact?.heroSubheadlines || [
    "Sewa armada harian, mingguan, atau bulanan. Langsung siap jalan.",
    "Perawatan dan bantuan darurat kami yang urus, Anda fokus narik.",
    "Isi formulir, tanda tangan digital, lalu ambil kunci.",
  ];

  // Gambar dan badge hero dari admin (per slide).
  const heroImgs = contact?.heroImageUrls ?? [];
  const heroBadges = contact?.heroBadges ?? [];

  // Memecah string berdasarkan enter (\n) agar sesuai layout 3 baris
  const slides = rawHeadlines.map((headline, idx) => ({
    t: headline.split("\n").slice(0, 3), // Maksimal 3 baris
    s: rawSubheadlines[idx] || "",
    img: heroImgs[idx] || "",
    badge: heroBadges[idx] || "",
  }));

  // Jumlah slide mengikuti data dari admin (minimal 3), bukan angka tetap.
  const count = Math.max(slides.length, 1);
  // Gambar pangung diambil hanya dari upload hero.
  const stageImages = slides.map((s) => s.img);

  useEffect(() => {
    const timer = setInterval(
      () => setActiveSlide((p) => (p + 1) % count),
      6500,
    );
    return () => clearInterval(timer);
  }, [count]);

  return (
    <section className="hero" aria-roledescription="carousel">
      <div className="w hg">
        <div className="txs">
          {slides.map((slide, idx) => (
            <div key={idx} className={`tx ${activeSlide === idx ? "on" : ""}`}>
              <h1>
                <span className="ln">
                  <span style={{ "--i": 0 } as React.CSSProperties}>
                    {slide.t[0]}
                  </span>
                </span>
                <span className="ln">
                  <span style={{ "--i": 1 } as React.CSSProperties}>
                    {slide.t[1]}
                  </span>
                </span>
                {slide.t[2] && (
                  <span className="ln y">
                    <span style={{ "--i": 2 } as React.CSSProperties}>
                      {slide.t[2]}
                    </span>
                  </span>
                )}
              </h1>
              <p className="sub">{slide.s}</p>
              <div className="cta">
                <Link className="btn bd" href="/#kontak">
                  Daftar Sekarang{" "}
                  <span className="ms">
                    <HugeiconsIcon icon={ArrowRight01Icon} size="1em" />
                  </span>
                </Link>
                <Link className="btn bo" href="/#armada">
                  Lihat Armada
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* ... (Sisa kode stgs, trio, ctl SAMA PERSIS seperti sebelumnya) ... */}
        <div className="stgs">
          {/* Jumlah gambar mengikuti jumlah slide hero, bukan jumlah armada. */}
          {slides.map((slide, idx) => {
            const car = vehicles[idx % vehicles.length];
            return (
            <div
              key={idx}
              className={`stg ${activeSlide === idx ? "on" : ""}`}
            >
              <span className="yc" />
              <svg
                className="sky"
                viewBox="0 0 300 160"
                fill="currentColor"
                aria-hidden="true"
              >
                <rect x="10" y="80" width="26" height="80" />
                <rect x="42" y="50" width="22" height="110" />
                <path d="M92 160V60l8-40 8 40v100z" />
                <rect x="118" y="70" width="30" height="90" />
                <rect x="154" y="96" width="24" height="64" />
                <rect x="184" y="40" width="26" height="120" />
                <rect x="216" y="84" width="30" height="76" />
                <rect x="252" y="64" width="22" height="96" />
              </svg>
              {stageImages[idx] && (
                <div className="relative w-full h-full absolute inset-0">
                  <Image
                    src={stageImages[idx]}
                    alt={`Gambar hero ${idx + 1}`}
                    fill
                    className="carimg" // Class CSS lama tetap dipakai
                  />
                </div>
              )}
              <div className="ch">
                <span className="ms">
                  <HugeiconsIcon icon={Car01Icon} size="1em" />
                </span>
                <div>
                  <small>Tipe mobil</small>
                  <b className="capitalize">{slide.badge || car.transmission}</b>
                </div>
              </div>
            </div>
            );
          })}
        </div>
        <div className="trio">
          <div>
            <span className="ms">
              <HugeiconsIcon icon={Wrench01Icon} size="1em" />
            </span>
            <span>
              Servis Gratis<small>Perawatan ditanggung</small>
            </span>
          </div>
          <div>
            <span className="ms">
              <HugeiconsIcon icon={CustomerSupportIcon} size="1em" />
            </span>
            <span>
              Dukungan 24 Jam<small>Bantuan di jalan</small>
            </span>
          </div>
          <div>
            <span className="ms">
              <HugeiconsIcon icon={Money03Icon} size="1em" />
            </span>
            <span>
              Tanpa DP Besar<small>Mulai lebih ringan</small>
            </span>
          </div>
        </div>
        <div className="ctl">
          <div className="dots">
            {Array.from({ length: count }, (_, i) => i).map((i) => (
              <button
                key={i}
                onClick={() => setActiveSlide(i)}
                aria-label={`Ke slide ${i + 1}`}
                className={
                  activeSlide === i ? "on" : activeSlide > i ? "dn" : ""
                }
              >
                <i />
              </button>
            ))}
          </div>
          <div className="ar">
            <button
              onClick={() => setActiveSlide((p) => (p - 1 + count) % count)}
              aria-label="Slide sebelumnya"
            >
              <span className="ms">
                <HugeiconsIcon icon={ArrowLeft01Icon} size="1em" />
              </span>
            </button>
            <button
              onClick={() => setActiveSlide((p) => (p + 1) % count)}
              aria-label="Slide berikutnya"
            >
              <span className="ms">
                <HugeiconsIcon icon={ArrowRight01Icon} size="1em" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

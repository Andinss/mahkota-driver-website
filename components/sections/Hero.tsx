"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";

import {
  ArrowRight01Icon,
  ArrowLeft01Icon,
  Car01Icon,
  Wrench01Icon,
  CustomerSupportIcon,
  Money03Icon,
} from "@hugeicons/core-free-icons";

import type { FleetData, ContactData, HeroSettings } from "@/types/content";

const DEFAULT_HERO_SETTINGS: HeroSettings = {
  cta: {
    primaryLabel: "Daftar Sekarang",
    primaryHref: "/#kontak",
    secondaryLabel: "Lihat Armada",
    secondaryHref: "/#armada",
  },
  benefits: [
    {
      id: "service",
      title: "Servis Gratis",
      description: "Perawatan ditanggung",
    },
    {
      id: "support",
      title: "Dukungan 24 Jam",
      description: "Bantuan di jalan",
    },
    {
      id: "payment",
      title: "Tanpa DP Besar",
      description: "Mulai lebih ringan",
    },
  ],
};

const BENEFIT_ICONS = [Wrench01Icon, CustomerSupportIcon, Money03Icon];

function getHeroSettings(contact: ContactData): HeroSettings {
  const saved = contact.heroSettings;

  return {
    cta: {
      ...DEFAULT_HERO_SETTINGS.cta,
      ...saved?.cta,
    },
    benefits:
      saved?.benefits?.length === 3
        ? saved.benefits
        : DEFAULT_HERO_SETTINGS.benefits,
  };
}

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
            transmission: "matic" as const,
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

  const rawHeadlines = contact?.heroHeadlines?.length
    ? contact.heroHeadlines
    : [
        "Narik Online\nTanpa Beli\nMobil.",
        "Servis Gratis,\nSiap Jalan\nSetiap Hari.",
        "Daftar Cepat,\nMulai Narik\nHari Ini.",
      ];

  const rawSubheadlines = contact?.heroSubheadlines?.length
    ? contact.heroSubheadlines
    : [
        "Sewa armada harian, mingguan, atau bulanan. Langsung siap jalan.",
        "Perawatan dan bantuan darurat kami yang urus, Anda fokus narik.",
        "Isi formulir, tanda tangan digital, lalu ambil kunci.",
      ];

  const heroImgs = contact?.heroImageUrls ?? [];
  const heroBadges = contact?.heroBadges ?? [];

  const settings = getHeroSettings(contact);

  const slides = rawHeadlines.map((headline, idx) => ({
    t: headline.split("\n").slice(0, 3),
    s: rawSubheadlines[idx] || "",
    img: heroImgs[idx] || "",
    badge: heroBadges[idx] || "",
  }));

  const count = Math.max(slides.length, 1);
  const stageImages = slides.map((slide) => slide.img);

  useEffect(() => {
    setActiveSlide((current) => current % count);

    const timer = setInterval(
      () => setActiveSlide((current) => (current + 1) % count),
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
                <Link className="btn bd" href={settings.cta.primaryHref}>
                  {settings.cta.primaryLabel}

                  <span className="ms">
                    <HugeiconsIcon icon={ArrowRight01Icon} size="1em" />
                  </span>
                </Link>

                <Link className="btn bo" href={settings.cta.secondaryHref}>
                  {settings.cta.secondaryLabel}
                </Link>
              </div>
            </div>
          ))}
        </div>

        <div className="stgs">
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
                  <div className="relative absolute inset-0 h-full w-full">
                    <Image
                      src={stageImages[idx]}
                      alt={`Gambar hero ${idx + 1}`}
                      fill
                      className="carimg"
                    />
                  </div>
                )}

                <div className="ch">
                  <span className="ms">
                    <HugeiconsIcon icon={Car01Icon} size="1em" />
                  </span>

                  <div>
                    <small>Tipe mobil</small>
                    <b className="capitalize">
                      {slide.badge || car.transmission}
                    </b>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Tiga benefit dari CMS */}
        <div className="trio">
          {settings.benefits.map((benefit, index) => {
            const icon = BENEFIT_ICONS[index];

            return (
              <div key={benefit.id}>
                <span className="ms">
                  <HugeiconsIcon icon={icon} size="1em" />
                </span>

                <span>
                  {benefit.title}
                  <small>{benefit.description}</small>
                </span>
              </div>
            );
          })}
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
              onClick={() =>
                setActiveSlide((current) => (current - 1 + count) % count)
              }
              aria-label="Slide sebelumnya"
            >
              <span className="ms">
                <HugeiconsIcon icon={ArrowLeft01Icon} size="1em" />
              </span>
            </button>

            <button
              onClick={() => setActiveSlide((current) => (current + 1) % count)}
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

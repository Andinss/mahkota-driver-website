"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  UserGroupIcon,
  Car01Icon,
} from "@hugeicons/core-free-icons";
import type {
  ContactData,
  SiteSettings,
  StatisticsData,
} from "@/types/content";
import {
  ABOUT_HERO_DEFAULT_GUARANTEES,
  ABOUT_HERO_DEFAULT_LEAD,
} from "@/lib/site-settings";

export default function AboutHero({
  contact,
  statistics,
  site,
}: {
  contact: ContactData;
  statistics: StatisticsData;
  site: Required<SiteSettings>;
}) {
  const ref = useRef<HTMLDivElement>(null);

  // Kalimat pembuka: menu Pengaturan situs (kolom heroDescription).
  const lead = contact.heroDescription || ABOUT_HERO_DEFAULT_LEAD;

  // 3 jaminan utama mengikuti "Komitmen Kami" (menu Halaman Tentang).
  const guarantees =
    contact.commitments && contact.commitments.length > 0
      ? contact.commitments.slice(0, 3)
      : ABOUT_HERO_DEFAULT_GUARANTEES;

  // Dua kartu angka mengikuti dua statistik pertama (menu Tentang & statistik).
  const [statA, statB] = statistics.items ?? [];

  useEffect(() => {
    if (!ref.current) return;
    const els = ref.current.querySelectorAll(".rv");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -5% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref}>
      <Link className="bk" href="/">
        <span className="ms">
          <HugeiconsIcon icon={ArrowLeft01Icon} size="1em" />
        </span>{" "}
        Kembali ke beranda
      </Link>
      <div className="pgx">
        <div className="pgh rv">
          <p className="ey">Tentang Kami</p>
          <h1>
            <span className="ln">
              <span style={{ "--i": 0 } as React.CSSProperties}>
                Mitra Perjalanan
              </span>
            </span>
            <span className="ln y">
              <span style={{ "--i": 1 } as React.CSSProperties}>
                Driver Online.
              </span>
            </span>
          </h1>
          <p className="lead">{lead}</p>

          {/* 3 Jaminan Utama */}
          <div className="mt-6 mb-8">
            <p className="font-semibold text-ink mb-2">3 Jaminan Utama Kami:</p>
            <ul className="space-y-1.5 text-sm text-mu">
              {guarantees.map((item) => (
                <li key={item.title} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-y shrink-0" />
                  <span>
                    <b>{item.title}</b> — {item.description}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Legalitas PT */}
          <div className="text-xs font-semibold text-mu uppercase tracking-widest mb-6">
            By {site.legalName}
          </div>

          <div className="cta">
            <a className="btn bd" href="/#kontak">
              {site.navCtaLabel}{" "}
              <span className="ms">
                <HugeiconsIcon icon={ArrowRight01Icon} size="1em" />
              </span>
            </a>
            <a className="btn bo" href="/#armada">
              Lihat Armada
            </a>
          </div>
        </div>
        <div className="pgv rv">
          <div className="pgi">
            <img
              src={contact.heroImageUrl || "/images/hero-bg.webp"}
              alt="Serah terima kunci"
            />
          </div>
          <div className="pgc c1">
            <span className="ms">
              <HugeiconsIcon icon={UserGroupIcon} size="1em" />
            </span>
            <div>
              <b>{statA ? `${statA.value}${statA.suffix}` : "500+"}</b>
              <small>{statA?.label ?? "Mitra driver aktif"}</small>
            </div>
          </div>
          <div className="pgc c2">
            <span className="ms">
              <HugeiconsIcon icon={Car01Icon} size="1em" />
            </span>
            <div>
              <b>{statB ? `${statB.value}${statB.suffix}` : "350+"}</b>
              <small>{statB?.label ?? "Unit armada"}</small>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

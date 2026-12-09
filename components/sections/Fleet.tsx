"use client";

import { useState } from "react";
import Image from "next/image";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  Car01Icon,
  StarIcon,
  Settings02Icon,
  SlidersHorizontalIcon,
  ArrowRight01Icon,
} from "@hugeicons/core-free-icons";
import type { FleetData, FleetVehicle, SectionCopy } from "@/types/content";

const getWaLink = (whatsappUrl: string, text: string) => {
  try {
    const url = new URL(whatsappUrl);
    url.searchParams.set("text", text);
    return url.toString();
  } catch {
    return whatsappUrl;
  }
};

type FilterType = "all" | "best" | "matic" | "manual";

interface FleetProps {
  fleet: FleetData;
  settings?: Partial<SectionCopy>;
  whatsappUrl: string;
}

export default function Fleet({ fleet, settings, whatsappUrl }: FleetProps) {
  const [filter, setFilter] = useState<FilterType>("all");

  const filteredVehicles: FleetVehicle[] = fleet.vehicles.filter((car) => {
    if (filter === "all") return true;
    if (filter === "matic") return car.transmission === "matic";
    if (filter === "manual") return car.transmission === "manual";
    if (filter === "best") return car.isBestSeller === true;
    return true;
  });

  const eyebrow = settings?.eyebrow || "";
  const title = settings?.title || "Armada";
  const titleHighlight = settings?.titleHighlight || "Terlaris";
  const description = settings?.description || "";
  const ctaLabel = settings?.ctaLabel || "Tanya Sewa";

  const tabs: { key: FilterType; label: string; icon: IconSvgElement }[] = [
    { key: "all", label: "Semua", icon: Car01Icon },
    { key: "best", label: "Terlaris", icon: StarIcon },
    { key: "matic", label: "Matic", icon: Settings02Icon },
    { key: "manual", label: "Manual", icon: SlidersHorizontalIcon },
  ];

  return (
    <section className="sec nv2" id="armada">
      <div className="w">
        <div className="fh">
          {eyebrow && <p className="ey">{eyebrow}</p>}

          <h2>
            {title} <span className="y">{titleHighlight}</span>
          </h2>

          {description && <p className="lead">{description}</p>}
        </div>

        <div className="tabs">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              aria-pressed={filter === tab.key}
            >
              <span className="ms">
                <HugeiconsIcon icon={tab.icon} size="1em" />
              </span>
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid">
          {filteredVehicles.map((car) => (
            <article key={car.id} className="car flex flex-col h-full">
              {car.isBestSeller && (
                <span className="bs">
                  <span className="ms">
                    <HugeiconsIcon icon={StarIcon} size="1em" />
                  </span>
                  Terlaris
                </span>
              )}

              {car.imageUrl && (
                <div className="cp relative w-full h-[200px] mb-4">
                  <Image
                    src={car.imageUrl}
                    alt={car.name}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-contain drop-shadow-2xl hover:scale-105 transition-transform duration-500"
                  />
                </div>
              )}

              <div className="cf flex-col items-start gap-2 flex-1">
                <div className="w-full">
                  <h3 className="text-lg font-bold">{car.name}</h3>
                  <small className="text-sm text-[#a9b4c6] capitalize">
                    {car.transmission} · {car.capacity} Kursi · {car.year}
                  </small>
                </div>
              </div>

              <div className="mt-auto pt-4 w-full">
                <a
                  className="btn by w-full justify-center"
                  href={getWaLink(
                    whatsappUrl,
                    `Halo Mahkota Drive, saya tertarik menyewa ${car.name}. Bisa info detailnya?`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {ctaLabel}
                  <span className="ms">
                    <HugeiconsIcon icon={ArrowRight01Icon} size="1em" />
                  </span>
                </a>
              </div>
            </article>
          ))}

          {filteredVehicles.length === 0 && (
            <p className="col-span-full text-center py-8 text-[#a9b4c6]">
              Belum ada armada di kategori ini.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

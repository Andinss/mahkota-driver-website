"use client";

import { useEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import type { FleetData } from "@/types/content";

export default function AboutCTA({
  fleet,
  title,
  text,
  ctaLabel,
}: {
  fleet: FleetData;
  /** Judul ajakan. Baris baru (Enter) menjadi pindah baris. */
  title: string;
  text: string;
  ctaLabel: string;
}) {
  const titleLines = title.split("\n");
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const firstCar = fleet.vehicles[0];
  const carImage = firstCar?.imageUrl || "/images/hero-bg.webp";

  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.1 },
    );

    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`pgz rv ${isVisible ? "in" : ""}`}>
      <div>
        <h2>
          {titleLines.map((line, i) => (
            <span key={i}>
              {i > 0 && <br />}
              {line}
            </span>
          ))}
        </h2>
        <p>{text}</p>
        <div className="cta" style={{ opacity: 1, marginTop: 26 }}>
          <a className="btn bd" href="/#kontak">
            {ctaLabel}{" "}
            <span className="ms">
              <HugeiconsIcon icon={ArrowRight01Icon} size="1em" />
            </span>
          </a>
          <a className="btn bo" href="/#armada">
            Lihat Armada
          </a>
        </div>
      </div>
      {carImage && <img src={carImage} alt="Armada" />}
    </div>
  );
}

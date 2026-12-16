"use client";

import { useEffect, useRef } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  CheckmarkCircle02Icon,
  ArrowRight01Icon,
} from "@hugeicons/core-free-icons";
import type { ContactData } from "@/types/content";

export default function AboutBody({
  contact,
  points,
  ctaLabel,
}: {
  contact: ContactData;
  /** Poin di kotak samping, dari Pengaturan situs. */
  points: string[];
  /** Teks tombol "Daftar", dari Pengaturan situs. */
  ctaLabel: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const paragraphs = contact.aboutParagraphs || [];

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
    <div ref={ref} className="pgb">
      <div className="pgt">
        {paragraphs.map((text, i) => (
          <p key={i} className="rv" style={{ "--d": i } as React.CSSProperties}>
            {text}
          </p>
        ))}
      </div>
      <aside className="pga rv" style={{ "--d": 2 } as React.CSSProperties}>
        <ul className="ck">
          {points.map((point, i) => (
            <li key={i}>
              <span className="ms">
                <HugeiconsIcon icon={CheckmarkCircle02Icon} size="1em" />
              </span>{" "}
              {point}
            </li>
          ))}
        </ul>
        <a className="btn bd" href="/#kontak" style={{ width: "100%" }}>
          {ctaLabel}{" "}
          <span className="ms">
            <HugeiconsIcon icon={ArrowRight01Icon} size="1em" />
          </span>
        </a>
      </aside>
    </div>
  );
}

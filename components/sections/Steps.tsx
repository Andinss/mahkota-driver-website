"use client";

import { useEffect, useRef } from "react";
import type { RegistrationData, SectionCopy } from "@/types/content";

interface StepsProps {
  registration: RegistrationData;
  settings?: Partial<SectionCopy>;
}

export default function Steps({ registration, settings }: StepsProps) {
  const timelineRef = useRef<HTMLOListElement>(null);
  const steps = registration.steps || [];

  const title = settings?.title || "Cara";
  const titleHighlight = settings?.titleHighlight || "Bergabung";
  const description = settings?.description ?? "";

  useEffect(() => {
    const handleScroll = () => {
      if (!timelineRef.current) return;

      const rect = timelineRef.current.getBoundingClientRect();
      const height = window.innerHeight;

      const progress = Math.max(
        0,
        Math.min(1, (height * 0.75 - rect.top) / (rect.height + height * 0.05)),
      );

      timelineRef.current.style.setProperty("--p", progress.toString());

      const items = timelineRef.current.querySelectorAll("li");

      items.forEach((item, index) => {
        const threshold = items.length > 1 ? index / (items.length - 1) : 0;

        item.classList.toggle("on", progress >= threshold - 0.03);
      });
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [steps.length]);

  return (
    <section className="sec sf" id="bergabung">
      <div className="w c">
        <h2>
          {title} <span className="y">{titleHighlight}</span>
        </h2>

        {description.trim() && <p className="lead">{description.trim()}</p>}

        <ol className="steps" ref={timelineRef}>
          {steps.map((step) => (
            <li key={step.id}>
              <b>{step.order}</b>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

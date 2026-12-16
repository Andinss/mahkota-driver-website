"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, ArrowUp01Icon } from "@hugeicons/core-free-icons";
import type { FaqItem } from "@/types/content";

export default function FaqList({ items }: { items: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="mb-12 space-y-3 md:mb-16 md:space-y-4">
      {items.map((faq, index) => (
        <div
          key={faq.id}
          className="overflow-hidden rounded-2xl border border-ln bg-surf transition-all duration-300"
        >
          <button
            onClick={() => toggle(index)}
            className="flex w-full items-center justify-between px-4 py-4 text-left focus:outline-none md:px-6 md:py-5"
          >
            <span className="pr-4 text-base font-bold text-ink md:text-lg">
              {faq.question}
            </span>

            <span className="ms shrink-0 text-[20px] text-mu md:text-[24px]">
              <HugeiconsIcon
                icon={openIndex === index ? ArrowUp01Icon : ArrowDown01Icon}
                size="1em"
              />
            </span>
          </button>

          <div
            className={`overflow-hidden px-4 transition-all duration-300 md:px-6 ${
              openIndex === index
                ? "max-h-[40rem] pb-4 opacity-100 md:pb-6"
                : "max-h-0 opacity-0"
            }`}
          >
            <p
              className="text-sm leading-relaxed text-mu md:text-base"
              style={{ whiteSpace: "pre-line" }}
            >
              {faq.answer}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

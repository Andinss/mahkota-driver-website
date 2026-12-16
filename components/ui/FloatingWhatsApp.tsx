"use client";

import { useEffect, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { WhatsappIcon } from "@hugeicons/core-free-icons";
import { SITE_DEFAULTS, buildWaLink } from "@/lib/site-settings";

interface FloatingWhatsAppProps {
  /** Tautan WhatsApp dari menu Kontak di admin. */
  whatsappUrl: string;
  /** Pesan awal yang terisi otomatis. */
  message?: string;
}

export default function FloatingWhatsApp({
  whatsappUrl,
  message = SITE_DEFAULTS.waMessage,
}: FloatingWhatsAppProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Munculkan tombol setelah user scroll sedikit
    const handleScroll = () => {
      if (window.scrollY > 100) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <a
      href={buildWaLink(whatsappUrl, message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat via WhatsApp"
      className={`fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl transition-all duration-300 hover:bg-[#20b858] hover:scale-110 ${
        isVisible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-10 opacity-0"
      }`}
    >
      <span className="ms text-[30px]">
        <HugeiconsIcon icon={WhatsappIcon} size="1em" />
      </span>
    </a>
  );
}

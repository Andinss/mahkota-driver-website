"use client";

import ServicesTab from "@/components/admin/ServicesTab";
import SectionCopyCard from "@/components/admin/SectionCopyCard";
import { useDashboard } from "../_components/DashboardShell";

export default function ServicesPage() {
  const { content, save } = useDashboard();

  return (
    <>
      <SectionCopyCard
        sectionKey="services"
        heading="Tampilan section Layanan"
        hint="Judul, deskripsi, dan tombol pada section Layanan di beranda."
        defaults={{
          title: "Layanan",
          titleHighlight: "Kami",
          description:
            "Pilih skema sewa yang paling pas dengan ritme kerja Anda.",
          ctaLabel: "Pilih skema ini",
          ctaHref: "/#kontak",
        }}
        showCtaLabel
        showCtaHref
        contact={content.contact}
        onSaveContact={(d) => save("contact", d)}
      />

      <SectionCopyCard
        sectionKey="advantages"
        heading="Tampilan section Keunggulan"
        hint="Judul, deskripsi, dan tombol pada section Kenapa Memilih Kami di beranda."
        defaults={{
          eyebrow: "Keunggulan",
          title: "Kenapa Memilih",
          titleHighlight: "Mahkota Drive?",
          description:
            "Beberapa alasan ratusan mitra driver mempercayakan armada mereka kepada kami.",
          ctaLabel: "Daftar Sekarang",
          ctaHref: "/#kontak",
        }}
        showCtaLabel
        showCtaHref
        contact={content.contact}
        onSaveContact={(d) => save("contact", d)}
      />

      <ServicesTab
        data={content.services}
        onSave={(d) => save("services", d)}
      />
    </>
  );
}

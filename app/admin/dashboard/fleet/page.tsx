"use client";

import FleetTab from "@/components/admin/FleetTab";
import SectionCopyCard from "@/components/admin/SectionCopyCard";
import { useDashboard } from "../_components/DashboardShell";

export default function FleetPage() {
  const { content, save } = useDashboard();

  return (
    <>
      <SectionCopyCard
        sectionKey="fleet"
        heading="Tampilan section Armada"
        hint="Judul, deskripsi, dan teks tombol pada section Armada di beranda."
        defaults={{
          title: "Armada",
          titleHighlight: "Terlaris",
          description: "",
          ctaLabel: "Tanya Sewa",
        }}
        showCtaLabel
        contact={content.contact}
        onSaveContact={(d) => save("contact", d)}
      />

      <FleetTab data={content.fleet} onSave={(d) => save("fleet", d)} />
    </>
  );
}

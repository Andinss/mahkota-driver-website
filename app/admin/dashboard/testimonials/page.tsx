"use client";

import TestimonialsTab from "@/components/admin/TestimonialsTab";
import SectionCopyCard from "@/components/admin/SectionCopyCard";
import { useDashboard } from "../_components/DashboardShell";

export default function TestimonialsPage() {
  const { content, save } = useDashboard();

  return (
    <>
      <SectionCopyCard
        sectionKey="testimonials"
        heading="Tampilan section Testimoni"
        hint="Judul dan deskripsi pada section Testimoni di beranda."
        defaults={{
          title: "Kata",
          titleHighlight: "Mitra Driver",
          description:
            "Cerita nyata dari mereka yang telah bergabung dan bertumbuh bersama kami.",
        }}
        contact={content.contact}
        onSaveContact={(d) => save("contact", d)}
      />

      <TestimonialsTab
        data={content.testimonials}
        onSave={(d) => save("testimonials", d)}
      />
    </>
  );
}

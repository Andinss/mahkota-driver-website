"use client";

import TestimonialsTab from "@/components/admin/TestimonialsTab";
import { useDashboard } from "../_components/DashboardShell";

export default function TestimonialsPage() {
  const { content, save } = useDashboard();

  return (
    <TestimonialsTab
      data={content.testimonials}
      onSave={(d) => save("testimonials", d)}
      contact={content.contact}
      onSaveContact={(d) => save("contact", d)}
    />
  );
}

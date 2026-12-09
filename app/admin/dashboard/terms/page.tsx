"use client";

import LegalTab from "@/components/admin/LegalTab";
import { useDashboard } from "../_components/DashboardShell";

export default function TermsPage() {
  const { content, save } = useDashboard();

  return (
    <LegalTab
      data={content.terms}
      onSave={(d) => save("terms", d)}
      title="Syarat & Ketentuan"
      href="/syarat-ketentuan"
      idPrefix="term"
    />
  );
}

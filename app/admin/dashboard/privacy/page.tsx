"use client";

import LegalTab from "@/components/admin/LegalTab";
import { useDashboard } from "../_components/DashboardShell";

export default function PrivacyPage() {
  const { content, save } = useDashboard();

  return (
    <LegalTab
      data={content.privacy}
      onSave={(d) => save("privacy", d)}
      title="Kebijakan Privasi"
      href="/privasi"
      idPrefix="priv"
    />
  );
}

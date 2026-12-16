"use client";

import SiteSettingsTab from "@/components/admin/SiteSettingsTab";
import { useDashboard } from "../_components/DashboardShell";

export default function SiteSettingsPage() {
  const { content, save } = useDashboard();

  return (
    <SiteSettingsTab
      data={content.contact}
      onSave={(d) => save("contact", d)}
    />
  );
}

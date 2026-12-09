"use client";

import HomeContactTab from "@/components/admin/HomeContactTab";
import { useDashboard } from "../_components/DashboardShell";

export default function HomeContactPage() {
  const { content, save } = useDashboard();
  return (
    <HomeContactTab
      data={content.contact}
      onSave={(d) => save("contact", d)}
    />
  );
}

"use client";

import FleetTab from "@/components/admin/FleetTab";
import { useDashboard } from "../_components/DashboardShell";

export default function FleetPage() {
  const { content, save } = useDashboard();

  return (
    <FleetTab
      data={content.fleet}
      onSave={(d) => save("fleet", d)}
      contact={content.contact}
      onSaveContact={(d) => save("contact", d)}
    />
  );
}

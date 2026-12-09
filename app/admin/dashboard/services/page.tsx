"use client";

import ServicesTab from "@/components/admin/ServicesTab";
import { useDashboard } from "../_components/DashboardShell";

export default function ServicesPage() {
  const { content, save } = useDashboard();

  return (
    <ServicesTab
      data={content.services}
      onSave={(d) => save("services", d)}
      contact={content.contact}
      onSaveContact={(d) => save("contact", d)}
    />
  );
}

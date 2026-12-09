"use client";

import KontakTab from "@/components/admin/KontakTab";
import { useDashboard } from "../_components/DashboardShell";

export default function ContactPage() {
  const { content, save } = useDashboard();

  return (
    <KontakTab data={content.contact} onSave={(d) => save("contact", d)} />
  );
}

"use client";

import AboutPageTab from "@/components/admin/AboutPageTab";
import { useDashboard } from "../_components/DashboardShell";

export default function AboutPage() {
  const { content, save } = useDashboard();

  return (
    <AboutPageTab data={content.contact} onSave={(d) => save("contact", d)} />
  );
}

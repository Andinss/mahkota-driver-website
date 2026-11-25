"use client";

import HeroTab from "@/components/admin/HeroTab";
import { useDashboard } from "../_components/DashboardShell";

export default function HeroPage() {
  const { content, save } = useDashboard();
  return (
    <HeroTab data={content.contact} onSave={(d) => save("contact", d)} />
  );
}

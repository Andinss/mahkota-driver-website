"use client";

import HomeAboutTab from "@/components/admin/HomeAboutTab";
import { useDashboard } from "../_components/DashboardShell";

export default function HomeAboutPage() {
  const { content, save } = useDashboard();

  return (
    <HomeAboutTab
      contact={content.contact}
      onSaveContact={(d) => save("contact", d)}
      statistics={content.statistics}
      onSaveStatistics={(d) => save("statistics", d)}
    />
  );
}

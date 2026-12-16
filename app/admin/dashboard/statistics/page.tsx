"use client";

import StatisticsTab from "@/components/admin/StatisticsTab";
import { useDashboard } from "../_components/DashboardShell";

export default function StatisticsPage() {
  const { content, save } = useDashboard();

  return (
    <StatisticsTab
      data={content.statistics}
      onSave={(d) => save("statistics", d)}
      contact={content.contact}
      onSaveContact={(d) => save("contact", d)}
    />
  );
}

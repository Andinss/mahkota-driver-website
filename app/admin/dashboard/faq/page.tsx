"use client";

import FaqTab from "@/components/admin/FaqTab";
import { useDashboard } from "../_components/DashboardShell";

export default function FaqPage() {
  const { content, save } = useDashboard();

  return <FaqTab data={content.faq} onSave={(d) => save("faq", d)} />;
}

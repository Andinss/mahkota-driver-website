"use client";

import RegistrationTab from "@/components/admin/RegistrationTab";
import { useDashboard } from "../_components/DashboardShell";

export default function RegistrationPage() {
  const { content, save } = useDashboard();

  return (
    <RegistrationTab
      data={content.registration}
      onSave={(data) => save("registration", data)}
      contact={content.contact}
      onSaveContact={(data) => save("contact", data)}
    />
  );
}

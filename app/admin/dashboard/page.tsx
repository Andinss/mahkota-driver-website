import { redirect } from "next/navigation";
import { tabHref } from "@/lib/admin-navigation";

export default function DashboardPage() {
  redirect(tabHref("hero"));
}

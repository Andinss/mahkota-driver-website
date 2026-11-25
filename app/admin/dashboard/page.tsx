import { redirect } from "next/navigation";
import { tabHref } from "@/lib/admin-navigation";

/** /admin/dashboard membuka tab pertama. */
export default function DashboardPage() {
  redirect(tabHref("hero"));
}

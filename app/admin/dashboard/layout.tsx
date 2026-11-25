import DashboardShell from "./_components/DashboardShell";

/** Layout bersama seluruh halaman /admin/dashboard/*. */
export default function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <DashboardShell>{children}</DashboardShell>;
}

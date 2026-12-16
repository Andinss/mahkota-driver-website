"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";
import FloatingWhatsApp from "@/components/ui/FloatingWhatsApp";
import type { ContactData, SiteSettings } from "@/types/content";

export default function LayoutWrapper({
  children,
  contact,
  site,
}: {
  children: React.ReactNode;
  contact: ContactData;
  site: Required<SiteSettings>;
}) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      <Navbar brandName={site.brandName} ctaLabel={site.navCtaLabel} />
      <main>{children}</main>
      <Footer contact={contact} site={site} />
      <FloatingWhatsApp
        whatsappUrl={contact.whatsappUrl}
        message={site.waMessage}
      />
    </>
  );
}

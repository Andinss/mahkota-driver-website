import { cache } from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { readAllContent } from "@/lib/content";
import LayoutWrapper from "@/components/layout/LayoutWrapper";
import { resolveSite, toE164 } from "@/lib/site-settings";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

// Layout dan generateMetadata memakai data yang sama: cukup satu kali baca per request.
const getContent = cache(readAllContent);

export async function generateMetadata(): Promise<Metadata> {
  const { contact } = await getContent();
  const site = resolveSite(contact);

  return {
    metadataBase: new URL("https://mahkotadrive.com"),
    title: {
      default: site.seoTitle,
      template: `%s | ${site.brandName}`,
    },
    description: site.seoDescription,
    keywords: site.seoKeywords,
    authors: [{ name: site.legalName }],
    openGraph: {
      type: "website",
      locale: "id_ID",
      url: "https://mahkotadrive.com", // Ganti dengan domain asli
      siteName: site.brandName,
      title: site.seoTitle,
      description: site.seoDescription,
      images: [
        {
          url: "/images/hero-bg.webp",
          width: 1200,
          height: 630,
          alt: `${site.brandName} - Rental Mobil`,
        },
      ],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    icons: {
      icon: "/images/logo.png",
      apple: "/images/logo.png",
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const content = await getContent();
  const site = resolveSite(content.contact);

  // JSON-LD Structured Data untuk Local Business
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AutoRental",
    name: site.brandName,
    legalName: site.legalName,
    image: "https://mahkotadrive.com/images/logo.png",
    url: "https://mahkotadrive.com",
    telephone: toE164(content.contact.phone),
    priceRange: site.priceRange,
    address: {
      "@type": "PostalAddress",
      streetAddress: content.contact.address,
      addressLocality: site.addressLocality,
      addressRegion: site.addressRegion,
      postalCode: site.postalCode,
      addressCountry: "ID",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: site.latitude,
      longitude: site.longitude,
    },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      opens: "00:00",
      closes: "23:59",
    },
    // Hanya tautan yang terisi, supaya data terstruktur tidak berisi string kosong.
    sameAs: [
      content.contact.socialMedia.instagram,
      content.contact.socialMedia.facebook,
    ].filter(Boolean),
  };

  return (
    <html lang="id" data-scroll-behavior="smooth" className={inter.variable}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            // Escape "<" agar teks dari admin tidak bisa menutup tag <script>.
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body className="font-body antialiased">
        <LayoutWrapper contact={content.contact} site={site}>
          {children}
        </LayoutWrapper>
      </body>
    </html>
  );
}

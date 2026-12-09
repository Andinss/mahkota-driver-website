// tests/public-site-settings.test.tsx
// Memastikan komponen publik memakai pengaturan CMS (dan nilai bawaan lama).

import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeAll } from "vitest";
import type { ContactData, StatisticsData } from "@/types/content";
import { SITE_DEFAULTS, resolveSite } from "@/lib/site-settings";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import FloatingWhatsApp from "@/components/ui/FloatingWhatsApp";
import AboutHero from "@/components/about/AboutHero";
import AboutCTA from "@/components/about/AboutCTA";
import AboutBody from "@/components/about/AboutBody";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

beforeAll(() => {
  // jsdom tidak punya IntersectionObserver.
  class IO {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  vi.stubGlobal("IntersectionObserver", IO);
});

const contact: ContactData = {
  whatsappUrl: "https://wa.me/6281111111111",
  phone: "0811 1111 1111",
  address: "Jl. Baru No. 2",
  socialMedia: { instagram: "https://instagram.com/baru", facebook: "" },
  commitments: [
    { title: "Komitmen A", description: "Deskripsi A." },
    { title: "Komitmen B", description: "Deskripsi B." },
    { title: "Komitmen C", description: "Deskripsi C." },
  ],
};

const statistics: StatisticsData = {
  items: [
    { id: "a", label: "Mitra Aktif", value: 900, suffix: "+" },
    { id: "b", label: "Jumlah Unit", value: 410, suffix: "+" },
    { id: "c", label: "Puas", value: 4.5, suffix: "/5", decimals: 1 },
  ],
};

describe("Footer", () => {
  it("memakai nilai bawaan lama saat belum ada pengaturan", () => {
    render(<Footer contact={contact} site={resolveSite(contact)} />);
    expect(screen.getByText("RENTAL ARMADA")).toBeInTheDocument();
    expect(
      screen.getByText("By PT Mahkota Nusantara Raya"),
    ).toBeInTheDocument();
    expect(screen.getByText(SITE_DEFAULTS.footerFollowText)).toBeInTheDocument();
  });

  it("memakai pengaturan dari CMS", () => {
    const custom: ContactData = {
      ...contact,
      homeSectionSettings: {
        site: {
          brandName: "Kota Drive",
          legalName: "PT Baru",
          tagline: "SEWA MOBIL",
        },
      },
    };
    render(<Footer contact={custom} site={resolveSite(custom)} />);
    expect(screen.getByText("SEWA MOBIL")).toBeInTheDocument();
    expect(screen.getByText("By PT Baru")).toBeInTheDocument();
    expect(screen.getByLabelText("Instagram Kota Drive")).toBeInTheDocument();
  });
});

describe("Navbar", () => {
  it("menampilkan nama brand dan teks tombol dari props", () => {
    render(<Navbar brandName="Kota Drive" ctaLabel="Gabung Yuk" />);
    expect(screen.getAllByText("Gabung Yuk").length).toBeGreaterThan(0);
    expect(screen.getByText("Drive")).toBeInTheDocument();
  });
});

describe("FloatingWhatsApp", () => {
  it("memakai nomor dari Kontak, bukan nomor hardcoded", () => {
    render(
      <FloatingWhatsApp
        whatsappUrl="https://wa.me/6281111111111"
        message="Halo tes"
      />,
    );
    const link = screen.getByLabelText("Chat via WhatsApp") as HTMLAnchorElement;
    expect(link.href).toContain("wa.me/6281111111111");
    expect(link.href).toContain("text=Halo+tes");
    expect(link.href).not.toContain("6289531536509");
  });
});

describe("Halaman Tentang", () => {
  it("AboutHero: jaminan dari komitmen, angka dari statistik", () => {
    render(
      <AboutHero
        contact={{ ...contact, heroDescription: "Kalimat pembuka baru." }}
        statistics={statistics}
        site={resolveSite(contact)}
      />,
    );
    expect(screen.getByText("Kalimat pembuka baru.")).toBeInTheDocument();
    expect(screen.getByText("Komitmen A")).toBeInTheDocument();
    expect(screen.getByText("900+")).toBeInTheDocument();
    expect(screen.getByText("Jumlah Unit")).toBeInTheDocument();
  });

  it("AboutHero: fallback ke teks lama jika data kosong", () => {
    render(
      <AboutHero
        contact={{ ...contact, commitments: undefined }}
        statistics={{ items: [] }}
        site={resolveSite(contact)}
      />,
    );
    expect(screen.getByText("Armada Prima")).toBeInTheDocument();
    expect(screen.getByText("500+")).toBeInTheDocument();
  });

  it("AboutCTA: baris baru pada judul menjadi <br>", () => {
    const { container } = render(
      <AboutCTA
        fleet={{ vehicles: [] }}
        title={"Baris satu\nBaris dua"}
        text="Teks ajakan"
        ctaLabel="Gabung"
      />,
    );
    expect(container.querySelector("h2 br")).not.toBeNull();
    expect(screen.getByText("Teks ajakan")).toBeInTheDocument();
    expect(screen.getByText(/Gabung/)).toBeInTheDocument();
  });

  it("AboutBody: poin samping dari props", () => {
    render(
      <AboutBody
        contact={contact}
        points={["Poin satu", "Poin dua"]}
        ctaLabel="Daftar"
      />,
    );
    expect(screen.getByText(/Poin satu/)).toBeInTheDocument();
    expect(screen.getByText(/Poin dua/)).toBeInTheDocument();
  });
});

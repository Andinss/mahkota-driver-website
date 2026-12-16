// tests/site-settings.test.tsx
// Menguji helper teks situs, skema validasi baru, dan form admin yang baru.

import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import type { ContactData } from "@/types/content";
import { validateCategory } from "@/lib/validation";
import {
  ABOUT_PAGE_DEFAULTS,
  SITE_DEFAULTS,
  buildWaLink,
  compact,
  fillCarName,
  resolveAboutPage,
  resolveFaqPage,
  resolveSite,
  toE164,
} from "@/lib/site-settings";
import SectionCopyCard from "@/components/admin/SectionCopyCard";
import SiteSettingsTab from "@/components/admin/SiteSettingsTab";
import KontakTab from "@/components/admin/KontakTab";

const baseContact: ContactData = {
  whatsappUrl: "https://wa.me/6289531536509",
  phone: "0895 3153 6509",
  address: "Jl. Contoh No. 1, Depok",
  socialMedia: { instagram: "https://instagram.com/x", facebook: "" },
};

describe("helper teks situs", () => {
  it("memakai nilai bawaan jika belum ada pengaturan", () => {
    expect(resolveSite(baseContact)).toEqual(SITE_DEFAULTS);
    expect(resolveAboutPage(baseContact)).toEqual(ABOUT_PAGE_DEFAULTS);
  });

  it("mengabaikan nilai kosong dan memakai nilai tersimpan", () => {
    const contact: ContactData = {
      ...baseContact,
      homeSectionSettings: {
        site: { brandName: "Brand Baru", tagline: "" },
      },
    };
    const site = resolveSite(contact);
    expect(site.brandName).toBe("Brand Baru");
    expect(site.tagline).toBe(SITE_DEFAULTS.tagline);
  });

  it("highlight FAQ boleh dikosongkan sengaja", () => {
    const contact: ContactData = {
      ...baseContact,
      homeSectionSettings: { faqPage: { titleHighlight: "" } },
    };
    expect(resolveFaqPage(contact).titleHighlight).toBe("");
  });

  it("toE164 mengubah nomor lokal ke format internasional", () => {
    expect(toE164("0895 3153 6509")).toBe("+6289531536509");
    expect(toE164("+62 812-3456")).toBe("+628123456");
    expect(toE164("62812345")).toBe("+62812345");
  });

  it("buildWaLink menambahkan teks, fillCarName mengganti {mobil}", () => {
    const link = buildWaLink("https://wa.me/62812", "Halo dunia");
    expect(new URL(link).searchParams.get("text")).toBe("Halo dunia");
    expect(buildWaLink("bukan-url", "x")).toBe("bukan-url");
    expect(fillCarName("Sewa {mobil} ya, {mobil}!", "Avanza")).toBe(
      "Sewa Avanza ya, Avanza!",
    );
  });

  it("compact membuang string kosong, array kosong, dan NaN", () => {
    expect(
      compact({ a: "x", b: "", c: [], d: NaN, e: undefined, f: 0, g: ["y"] }),
    ).toEqual({ a: "x", f: 0, g: ["y"] });
  });
});

describe("validasi contact dengan pengaturan baru", () => {
  it("menyimpan site, aboutPage, dan faqPage (tidak dibuang diam-diam)", () => {
    const result = validateCategory("contact", {
      ...baseContact,
      homeSectionSettings: {
        site: { brandName: "A", latitude: -6.4, seoKeywords: ["a", "b"] },
        aboutPage: { sidebarPoints: ["satu"], ctaTitle: "Judul\nDua" },
        faqPage: { title: "T", titleHighlight: "" },
      },
    });
    expect(result.success).toBe(true);
    if (result.success) {
      const data = result.data as ContactData;
      expect(data.homeSectionSettings?.site?.brandName).toBe("A");
      expect(data.homeSectionSettings?.aboutPage?.sidebarPoints).toEqual([
        "satu",
      ]);
      expect(data.homeSectionSettings?.faqPage?.titleHighlight).toBe("");
    }
  });

  it("menolak koordinat di luar rentang dan lebih dari 6 poin", () => {
    expect(
      validateCategory("contact", {
        ...baseContact,
        homeSectionSettings: { site: { latitude: 120 } },
      }).success,
    ).toBe(false);
    expect(
      validateCategory("contact", {
        ...baseContact,
        homeSectionSettings: {
          aboutPage: { sidebarPoints: ["1", "2", "3", "4", "5", "6", "7"] },
        },
      }).success,
    ).toBe(false);
  });
});

describe("SectionCopyCard", () => {
  const defaults = {
    title: "Layanan",
    titleHighlight: "Kami",
    description: "Deskripsi bawaan",
    ctaLabel: "Pilih",
    ctaHref: "/#kontak",
  };

  it("menyimpan hanya section miliknya dan payload lolos validasi server", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    const contact: ContactData = {
      ...baseContact,
      homeSectionSettings: {
        mapsUrl: "https://maps.app.goo.gl/abc",
        registration: { title: "Cara", description: "x" },
      },
    };

    render(
      <SectionCopyCard
        sectionKey="services"
        heading="Tampilan section Layanan"
        hint="h"
        defaults={defaults}
        showCtaLabel
        showCtaHref
        contact={contact}
        onSaveContact={onSave}
      />,
    );

    fireEvent.change(screen.getByLabelText(/Judul utama/), {
      target: { value: "Layanan Unggulan" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Simpan tampilan/ }));

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    const sent = onSave.mock.calls[0][0] as ContactData;

    expect(sent.homeSectionSettings?.services?.title).toBe("Layanan Unggulan");
    // Section lain tidak tersentuh.
    expect(sent.homeSectionSettings?.mapsUrl).toBe("https://maps.app.goo.gl/abc");
    expect(sent.homeSectionSettings?.registration?.title).toBe("Cara");
    expect(validateCategory("contact", sent).success).toBe(true);
  });

  it("menolak judul kosong dan tautan tidak valid tanpa memanggil simpan", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);

    render(
      <SectionCopyCard
        sectionKey="services"
        heading="x"
        hint="h"
        defaults={defaults}
        showCtaHref
        contact={baseContact}
        onSaveContact={onSave}
      />,
    );

    fireEvent.change(screen.getByLabelText(/Tautan tombol/), {
      target: { value: "#kontak" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Simpan tampilan/ }));
    expect(onSave).not.toHaveBeenCalled();
    expect(await screen.findByText(/Tautan tombol harus/)).toBeInTheDocument();
  });
});

describe("SiteSettingsTab", () => {
  it("payload simpan lolos validasi server dan mengisi heroDescription", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);

    render(<SiteSettingsTab data={baseContact} onSave={onSave} />);

    fireEvent.change(screen.getByLabelText("Nama brand"), {
      target: { value: "Mahkota Baru" },
    });
    fireEvent.change(screen.getByLabelText("Latitude"), {
      target: { value: "-6,5" },
    });
    fireEvent.change(screen.getByLabelText("Kalimat pembuka"), {
      target: { value: "Kalimat baru." },
    });

    // SaveBar: klik simpan lalu konfirmasi.
    fireEvent.click(screen.getByRole("button", { name: "Simpan perubahan" }));
    fireEvent.click(await screen.findByRole("button", { name: "Simpan" }));

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    const sent = onSave.mock.calls[0][0] as ContactData;

    expect(sent.heroDescription).toBe("Kalimat baru.");
    expect(sent.homeSectionSettings?.site?.brandName).toBe("Mahkota Baru");
    expect(sent.homeSectionSettings?.site?.latitude).toBe(-6.5);
    expect(validateCategory("contact", sent).success).toBe(true);
  });

  it("menolak latitude di luar rentang", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(<SiteSettingsTab data={baseContact} onSave={onSave} />);

    fireEvent.change(screen.getByLabelText("Latitude"), {
      target: { value: "999" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Simpan perubahan" }));
    fireEvent.click(await screen.findByRole("button", { name: "Simpan" }));

    expect(await screen.findByText(/Koordinat tidak valid/)).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });
});

describe("KontakTab (perbaikan bug)", () => {
  it("kini menyimpan teks section Kontak dan membuang mapsUrl kosong", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    const contact: ContactData = {
      ...baseContact,
      homeSectionSettings: { mapsUrl: "https://maps.app.goo.gl/lama" },
    };

    render(<KontakTab data={contact} onSave={onSave} />);

    fireEvent.change(screen.getByLabelText("Judul"), {
      target: { value: "Hubungi" },
    });
    fireEvent.change(screen.getByLabelText("Tautan Google Maps"), {
      target: { value: "" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Simpan perubahan" }));
    fireEvent.click(await screen.findByRole("button", { name: "Simpan" }));

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    const sent = onSave.mock.calls[0][0] as ContactData;

    expect(sent.homeSectionSettings?.contact?.title).toBe("Hubungi");
    expect("mapsUrl" in (sent.homeSectionSettings ?? {})).toBe(false);
    expect(validateCategory("contact", sent).success).toBe(true);
  });
});

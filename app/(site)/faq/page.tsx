import type { Metadata } from "next";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { readCategory } from "@/lib/content";
import { buildWaLink, resolveFaqPage, resolveSite } from "@/lib/site-settings";
import FaqList from "./_components/FaqList";

export const metadata: Metadata = {
  title: "Pertanyaan Umum",
};

export default async function FaqPage() {
  const [faq, contact] = await Promise.all([
    readCategory("faq"),
    readCategory("contact"),
  ]);

  const page = resolveFaqPage(contact);
  const site = resolveSite(contact);
  const waHref = buildWaLink(contact.whatsappUrl, site.waMessage);

  return (
    <div className="pg bg-white">
      <div className="w max-w-3xl px-4 md:px-0">
        <Link className="bk" href="/">
          <span className="ms">
            <HugeiconsIcon icon={ArrowLeft01Icon} size="1em" />
          </span>{" "}
          Kembali ke beranda
        </Link>

        <div className="mt-4 mb-8 text-center md:mb-12">
          <h1 className="mb-3 text-3xl font-extrabold tracking-tight text-ink md:mb-4 md:text-5xl">
            {page.title}
            {page.titleHighlight && (
              <>
                {" "}
                <span className="y">{page.titleHighlight}</span>
              </>
            )}
          </h1>

          <p className="text-base text-mu md:text-lg">{page.description}</p>
        </div>

        <FaqList items={faq.items} />

        <div className="rounded-3xl border border-ln bg-bg p-6 text-center md:p-8">
          <h2 className="mb-2 text-lg font-bold text-ink md:text-xl">
            {page.ctaTitle}
          </h2>

          <p className="mb-6 text-sm text-mu md:text-base">{page.ctaText}</p>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn by w-full md:w-auto"
          >
            Hubungi Kami via WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}

import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import Icon from "@/components/ui/Icon";
import { iconAt, SERVICE_ICONS } from "@/lib/content-icons";
import type { SectionCopy, ServicesData } from "@/types/content";

interface ServicesProps {
  services: ServicesData;
  settings?: Partial<SectionCopy>;
}

export default function Services({ services, settings }: ServicesProps) {
  const items = services.services || [];

  const title = settings?.title || "Layanan";
  const titleHighlight = settings?.titleHighlight || "Kami";
  const description =
    settings?.description ||
    "Pilih skema sewa yang paling pas dengan ritme kerja Anda.";
  const ctaLabel = settings?.ctaLabel || "Pilih skema ini";
  const ctaHref = settings?.ctaHref || "#kontak";

  return (
    <section className="sec" id="layanan">
      <div className="w c">
        {settings?.eyebrow && <p className="eyebrow">{settings.eyebrow}</p>}

        <h2>
          {title} <span className="y">{titleHighlight}</span>
        </h2>

        <p className="lead">{description}</p>

        <div className="g3" style={{ textAlign: "left" }}>
          {items.map((item, index) => (
            <div key={item.id} className="card">
              <span className="ib">
                <Icon
                  icon={iconAt(SERVICE_ICONS, index)}
                  className="text-[30px]"
                />
              </span>

              <h3>{item.name}</h3>
              <p>{item.description}</p>

              <Link
                href={ctaHref}
                className="inline-flex gap-1.5 items-center mt-4 font-semibold text-navy hover:text-yt transition-colors"
              >
                {ctaLabel}
                <span className="ms text-[20px]">
                  <HugeiconsIcon icon={ArrowRight01Icon} size="1em" />
                </span>
              </Link>
            </div>
          ))}

          {items.length === 0 && (
            <p className="text-mu col-span-3 text-center py-8">
              Belum ada layanan.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

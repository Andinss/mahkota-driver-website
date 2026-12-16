import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import Icon from "@/components/ui/Icon";
import { ADVANTAGE_ICONS, iconAt } from "@/lib/content-icons";
import type { SectionCopy, ServicesData } from "@/types/content";

interface WhyUsProps {
  services: ServicesData;
  settings?: Partial<SectionCopy>;
}

export default function WhyUs({ services, settings }: WhyUsProps) {
  const advantages = services.advantages || [];

  const eyebrow = settings?.eyebrow || "Keunggulan";
  const title = settings?.title || "Kenapa Memilih";
  const titleHighlight = settings?.titleHighlight || "Mahkota Drive?";
  const description =
    settings?.description ||
    "Beberapa alasan ratusan mitra driver mempercayakan armada mereka kepada kami.";
  const ctaLabel = settings?.ctaLabel || "Daftar Sekarang";
  const ctaHref = settings?.ctaHref || "#kontak";

  return (
    <section className="sec sf why2" id="keunggulan">
      <div className="w wy">
        <div className="wyl">
          <p className="ey">{eyebrow}</p>

          <h2>
            {title} <span className="y">{titleHighlight}</span>
          </h2>

          <p className="lead">{description}</p>

          <a className="btn bd" href={ctaHref}>
            {ctaLabel}{" "}
            <span className="ms">
              <HugeiconsIcon icon={ArrowRight01Icon} size="1em" />
            </span>
          </a>
        </div>

        <ol className="wyr">
          {advantages.map((item, index) => (
            <li key={item.id}>
              <span className="wi">
                <Icon icon={iconAt(ADVANTAGE_ICONS, index)} />
              </span>

              <div>
                <b>{item.title}</b>
                <small>{item.description}</small>
              </div>

              <span className="wn">{String(index + 1).padStart(2, "0")}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

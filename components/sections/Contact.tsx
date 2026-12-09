import { HugeiconsIcon } from "@hugeicons/react";
import {
  Chat01Icon,
  Call02Icon,
  CustomerSupportIcon,
  Location01Icon,
  Share08Icon,
} from "@hugeicons/core-free-icons";
import type { ContactData, SectionCopy } from "@/types/content";

const getWaLink = (whatsappUrl: string, text: string) => {
  try {
    const url = new URL(whatsappUrl);
    url.searchParams.set("text", text);
    return url.toString();
  } catch {
    return whatsappUrl;
  }
};

interface ContactProps {
  contact: ContactData;
  settings?: Partial<SectionCopy>;
}

export default function Contact({ contact, settings }: ContactProps) {
  const eyebrow = settings?.eyebrow ?? "Hubungi Kami";
  const title = settings?.title ?? "Kontak";
  const titleHighlight = settings?.titleHighlight ?? "Kami";
  const description =
    settings?.description ??
    "Ada pertanyaan soal armada, skema sewa, atau proses bergabung? Tim Mahkota Drive siap membantu Anda.";

  return (
    <section className="sec" id="kontak">
      <div className="w">
        <div className="kt">
          <div>
            {eyebrow.trim() && <p className="ey">{eyebrow}</p>}

            <h2>
              {title}{" "}
              {titleHighlight.trim() && (
                <span className="y">{titleHighlight}</span>
              )}
            </h2>

            {description.trim() && <p className="lead">{description}</p>}

            <a
              className="wa"
              href={getWaLink(
                contact.whatsappUrl,
                "Halo Mahkota Drive, saya ingin bertanya tentang rental armada.",
              )}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="ms">
                <HugeiconsIcon icon={Chat01Icon} size="1em" />
              </span>
              <span>
                <b>Chat langsung via WhatsApp</b>
                <small>Hubungi kami sekarang</small>
              </span>
            </a>
          </div>

          <div className="ktg">
            <a
              className="kti"
              href={`tel:${contact.phone.replace(/[^0-9+]/g, "")}`}
            >
              <span className="ib">
                <span className="ms">
                  <HugeiconsIcon icon={Call02Icon} size="1em" />
                </span>
              </span>
              <span>
                <small>Telepon / WhatsApp</small>
                <b>{contact.phone}</b>
              </span>
            </a>

            <div className="kti">
              <span className="ib">
                <span className="ms">
                  <HugeiconsIcon icon={CustomerSupportIcon} size="1em" />
                </span>
              </span>
              <span>
                <small>Dukungan 24 Jam</small>
                <b>Bantuan di jalan</b>
              </span>
            </div>

            <a
              className="kti w2"
              href={
                contact.homeSectionSettings?.mapsUrl ||
                "https://maps.app.goo.gl/izQsC3bPk5BJGp177"
              }
              target="_blank"
              rel="noopener"
            >
              <span className="ib">
                <span className="ms">
                  <HugeiconsIcon icon={Location01Icon} size="1em" />
                </span>
              </span>
              <span>
                <small>Alamat</small>
                <b>{contact.address}</b>
              </span>
            </a>

            <div className="kti w2">
              <span className="ib">
                <span className="ms">
                  <HugeiconsIcon icon={Share08Icon} size="1em" />
                </span>
              </span>
              <span>
                <small>Media sosial</small>
                <b className="so">
                  <a
                    href={contact.socialMedia.instagram}
                    target="_blank"
                    rel="noopener"
                  >
                    Instagram
                  </a>
                  <a
                    href={contact.socialMedia.facebook}
                    target="_blank"
                    rel="noopener"
                  >
                    Facebook
                  </a>
                </b>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import { HugeiconsIcon } from "@hugeicons/react";
import { StarIcon } from "@hugeicons/core-free-icons";
import type {
  Testimonial,
  TestimonialsData,
  SectionCopy,
} from "@/types/content";
import TestimonialSlider from "./TestimonialSlider";

const MAX_GRID = 3;

interface TestimonialsProps {
  testimonials: TestimonialsData;
  settings?: Partial<SectionCopy>;
}

function TestimonialCard({
  item,
  className = "",
}: {
  item: Testimonial;
  className?: string;
}) {
  return (
    <div
      className={`bg-surf border border-ln rounded-[24px] p-8 flex flex-col shadow-sm hover:shadow-md transition-shadow ${className}`}
    >
      <div className="flex gap-1 text-y mb-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <span
            key={i}
            className={`ms text-[18px] ${i < item.rating ? "text-y" : "text-ln"}`}
          >
            <HugeiconsIcon icon={StarIcon} size="1em" />
          </span>
        ))}
      </div>

      <p className="text-ink leading-relaxed italic mb-6 flex-1">
        "{item.quote}"
      </p>

      <div className="flex items-center gap-4 border-t border-ln pt-6">
        <div className="h-12 w-12 rounded-full overflow-hidden bg-bg border border-ln shrink-0 flex items-center justify-center">
          {item.photoUrl ? (
            <img
              src={item.photoUrl}
              alt={item.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-sm font-bold text-mu">
              {item.name
                .split(" ")
                .map((w) => w[0])
                .slice(0, 2)
                .join("")
                .toUpperCase()}
            </span>
          )}
        </div>

        <div>
          <b className="block text-sm font-bold text-ink">{item.name}</b>
          <small className="text-xs text-mu font-medium">
            {item.description || "Mitra Driver"}
          </small>
        </div>
      </div>
    </div>
  );
}

export default function Testimonials({
  testimonials,
  settings,
}: TestimonialsProps) {
  const items = testimonials.items || [];

  if (items.length === 0) return null;

  const eyebrow = settings?.eyebrow || "";
  const title = settings?.title || "Kata";
  const titleHighlight = settings?.titleHighlight || "Mitra Driver";
  const description =
    settings?.description ||
    "Cerita nyata dari mereka yang telah bergabung dan bertumbuh bersama kami.";

  return (
    <section className="sec" id="testimoni">
      <div className="w">
        <div className="text-center max-w-2xl mx-auto mb-12">
          {eyebrow && <p className="ey text-center mb-3">{eyebrow}</p>}

          <h2 className="text-[clamp(1.9rem,4vw,3.1rem)] font-extrabold leading-tight">
            {title} <span className="y">{titleHighlight}</span>
          </h2>

          <p className="text-mu text-lg mt-4">{description}</p>
        </div>

        {items.length > MAX_GRID ? (
          <TestimonialSlider>
            {items.map((item) => (
              <TestimonialCard
                key={item.id}
                item={item}
                className="snap-start shrink-0 basis-[88%] md:basis-[calc(50%-12px)] lg:basis-[calc(33.333%-16px)]"
              />
            ))}
          </TestimonialSlider>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <TestimonialCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

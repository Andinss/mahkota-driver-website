export const dynamic = "force-dynamic";

import { readAllContent } from "@/lib/content";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Services from "@/components/sections/Services";
import WhyUs from "@/components/sections/WhyUs";
import Fleet from "@/components/sections/Fleet";
import Testimonials from "@/components/sections/Testimonials";
import Steps from "@/components/sections/Steps";
import Contact from "@/components/sections/Contact";
import { resolveSite } from "@/lib/site-settings";

export default async function Home() {
  const content = await readAllContent();
  const site = resolveSite(content.contact);

  return (
    <main id="top">
      <Hero fleet={content.fleet} contact={content.contact} />

      <About contact={content.contact} statistics={content.statistics} />

      <Services
        services={content.services}
        settings={content.contact.homeSectionSettings?.services}
      />

      <WhyUs
        services={content.services}
        settings={content.contact.homeSectionSettings?.advantages}
      />

      <Fleet
        fleet={content.fleet}
        settings={content.contact.homeSectionSettings?.fleet}
        whatsappUrl={content.contact.whatsappUrl}
        waMessageTemplate={site.fleetWaMessage}
      />

      <Testimonials
        testimonials={content.testimonials}
        settings={content.contact.homeSectionSettings?.testimonials}
      />

      <Steps
        registration={content.registration}
        settings={content.contact.homeSectionSettings?.registration}
      />

      <Contact
        contact={content.contact}
        settings={content.contact.homeSectionSettings?.contact}
        waMessage={site.waMessage}
      />
    </main>
  );
}

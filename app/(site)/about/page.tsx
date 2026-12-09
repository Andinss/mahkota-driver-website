export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { readAllContent } from "@/lib/content";
import { resolveAboutPage, resolveSite } from "@/lib/site-settings";
import AboutHero from "@/components/about/AboutHero";
import AboutBody from "@/components/about/AboutBody";
import AboutCommitment from "@/components/about/AboutCommitment";
import AboutCTA from "@/components/about/AboutCTA";

export const metadata: Metadata = {
  title: "Tentang Kami",
};

export default async function TentangPage() {
  const content = await readAllContent();
  const site = resolveSite(content.contact);
  const aboutPage = resolveAboutPage(content.contact);

  return (
    <div className="pg bg-white">
      <div className="w">
        <AboutHero
          contact={content.contact}
          statistics={content.statistics}
          site={site}
        />
        <AboutBody
          contact={content.contact}
          points={aboutPage.sidebarPoints}
          ctaLabel={site.navCtaLabel}
        />
        <AboutCommitment
          contact={content.contact}
          statistics={content.statistics}
        />
        <AboutCTA
          fleet={content.fleet}
          title={aboutPage.ctaTitle}
          text={aboutPage.ctaText}
          ctaLabel={site.navCtaLabel}
        />
      </div>
    </div>
  );
}

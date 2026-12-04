export const revalidate = 300; // ISR: cached HTML, regenerated >=5min OR on-demand via Payload revalidatePath hooks

import { Hero } from "@/components/sections/hero";
import { CredibilityStrip } from "@/components/sections/credibility-strip";
import { Capabilities } from "@/components/sections/capabilities";
import { FeaturedProjects } from "@/components/sections/featured-projects";
import { ClientsStrip } from "@/components/sections/clients-strip";
import { WhyFives } from "@/components/sections/why-fives";
import { Testimonials } from "@/components/sections/testimonials";
import { FinalCta } from "@/components/sections/final-cta";
import { getFeaturedProjects } from "@/lib/payload";
import { cardImage, wideImage } from "@/lib/media";

export default async function HomePage() {
  let featured: any[] = [];
  try {
    featured = await getFeaturedProjects();
  } catch (e) {
    console.error("Failed to fetch featured projects:", e);
  }

  const featuredProjects = featured.map((p: any) => ({
    slug: p.slug,
    title: p.title || "",
    titleEn: p.titleEn || null,
    category: p.category || "Corporate",
    tagline: p.cardTagline || null,
    taglineEn: p.cardTaglineEn || null,
    image: cardImage(p.heroImage),
    wideImage: wideImage(p.heroImage),
  }));

  return (
    <>
      <Hero />
      <CredibilityStrip />
      <Capabilities />
      <FeaturedProjects projects={featuredProjects} />
      <ClientsStrip />
      {/* Instagram section hidden at FIVE'S request (04.12.2026) until the account is active again.
          To bring it back: import InstagramFeed from "@/components/sections/instagram-feed" and render it here. */}
      <WhyFives />
      <Testimonials />
      <FinalCta />
    </>
  );
}

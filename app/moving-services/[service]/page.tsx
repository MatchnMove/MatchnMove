import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { CtaBand, FaqSection } from "@/components/marketing/blocks";
import { CheckList, LandingHero, LinkPills, TipGrid } from "@/components/marketing/landing";
import { MOVING_SERVICES, getMovingService } from "@/lib/moving-services";
import { CITY_PAGES } from "@/lib/seo-locations";
import { getResourceCard } from "@/lib/moving-resources";
import { absoluteUrl, createPageMetadata, SITE_NAME, SITE_URL } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return MOVING_SERVICES.map((service) => ({ service: service.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ service: string }> }): Promise<Metadata> {
  const { service: slug } = await params;
  const service = getMovingService(slug);
  if (!service) return {};
  return createPageMetadata({
    title: service.metaTitle,
    description: service.metaDescription,
    path: `/moving-services/${service.slug}`,
  });
}

export default async function MovingServicePage({ params }: { params: Promise<{ service: string }> }) {
  const { service: slug } = await params;
  const service = getMovingService(slug);
  if (!service) notFound();

  const path = `/moving-services/${service.slug}`;
  const resources = service.relatedResources
    .map((resourceSlug) => getResourceCard(resourceSlug))
    .filter((resource) => resource !== null);
  const otherServices = MOVING_SERVICES.filter((other) => other.slug !== service.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    serviceType: "Moving quote comparison",
    url: absoluteUrl(path),
    description: service.metaDescription,
    provider: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: SITE_NAME, url: SITE_URL },
    areaServed: { "@type": "Country", name: "New Zealand" },
    offers: { "@type": "Offer", price: "0", priceCurrency: "NZD", description: "Free for customers to request quotes." },
  };

  return (
    <SiteShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <LandingHero
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Services", href: "/moving-services" },
          { name: service.name, href: path },
        ]}
        eyebrow={service.name}
        title={service.h1}
        intro={service.intro}
        quoteTitle="Start your free request"
        quoteSource="landing_page"
      />

      <section className="bg-white py-14 sm:py-20">
        <div className="marketing-shell grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-14">
          <div>
            <p className="eyebrow">Get an accurate quote</p>
            <h2 className="display-2 mt-3">What to tell movers</h2>
            <p className="lede mt-4">
              The more detail you give up front, the closer each quote will be to the final price, and the easier
              it is to compare.
            </p>
          </div>
          <div className="rounded-[28px] bg-brand-mist p-6 sm:p-8">
            <CheckList items={service.tellMovers} />
            <Link href={service.quoteHref} className="btn-primary mt-8 w-full sm:w-auto">
              Get free quotes
              <ArrowRight aria-hidden="true" className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      <TipGrid eyebrow="Tips" title="Make it go smoothly" tips={service.tips} />

      <section className="bg-white pb-14 sm:pb-20">
        <div className="marketing-shell">
          <div className="grid gap-8 rounded-[32px] border border-slate-200 p-6 sm:p-10 md:grid-cols-3">
            <LinkPills
              title="Helpful guides"
              links={resources.map((resource) => ({
                href: resource.slug === "moving-cost-calculator" ? "/resources/moving-cost-calculator" : `/resources/${resource.slug}`,
                label: resource.shortTitle,
              }))}
            />
            <LinkPills
              title="Movers by city"
              links={CITY_PAGES.slice(0, 6).map((city) => ({ href: `/moving-companies/${city.slug}`, label: city.name }))}
            />
            <LinkPills
              title="Other services"
              links={otherServices.map((other) => ({ href: `/moving-services/${other.slug}`, label: other.name }))}
            />
          </div>
        </div>
      </section>

      <FaqSection faqs={service.faqs} title={`${service.name}: common questions`} />
      <CtaBand href={service.quoteHref} />
    </SiteShell>
  );
}

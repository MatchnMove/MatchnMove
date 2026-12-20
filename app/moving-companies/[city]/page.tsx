import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CalendarClock, MapPin } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { CostTable, CtaBand, FaqSection } from "@/components/marketing/blocks";
import { LandingHero, LinkPills, MoverList, TipGrid } from "@/components/marketing/landing";
import { canonicaliseServiceArea } from "@/lib/nz-regions";
import { getPublicMovers } from "@/lib/public-movers";
import { CITY_PAGES, LOCAL_COST_ROWS, getCityPage, getRoutesForCity } from "@/lib/seo-locations";
import { absoluteUrl, createPageMetadata, SITE_NAME, SITE_URL, toRegionSlug } from "@/lib/seo";
import { getResourceCard } from "@/lib/moving-resources";

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return CITY_PAGES.map((city) => ({ city: city.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ city: string }> }): Promise<Metadata> {
  const { city: slug } = await params;
  const city = getCityPage(slug);
  if (!city) return {};
  return createPageMetadata({
    title: `Movers ${city.name} | Compare Free Moving Quotes`,
    description: `Compare free quotes from ${city.name} moving companies with one request. Local tips, typical ${city.name} moving costs and no obligation to book.`,
    path: `/moving-companies/${city.slug}`,
  });
}

export default async function CityMoversPage({ params }: { params: Promise<{ city: string }> }) {
  const { city: slug } = await params;
  const city = getCityPage(slug);
  if (!city) notFound();

  const movers = (await getPublicMovers()).filter((mover) =>
    mover.serviceAreas.some((area) => canonicaliseServiceArea(area) === city.region),
  );
  const routes = getRoutesForCity(city);
  const nearby = city.nearby.map((s) => getCityPage(s)).filter((c) => c !== null);
  const costGuide = city.costGuideSlug ? getResourceCard(city.costGuideSlug) : null;
  const path = `/moving-companies/${city.slug}`;

  const faqs = [
    {
      q: `How much do movers cost in ${city.name}?`,
      a: `As a broad 2026 guide, local moves in New Zealand range from around $400–$950 for a 1-bedroom home to $700–$1,600 for a 3-bedroom home. In ${city.name}, access, travel between depots and properties, timing and extras like packing can move the price outside these ranges. Comparing quotes for your actual move is the most reliable way to know.`,
    },
    {
      q: `How far ahead should I book movers in ${city.name}?`,
      a: `Two to four weeks is usually enough for a local move. ${city.busySeasons} Book earlier if your dates fall in those periods or if you are moving long distance.`,
    },
    {
      q: "Do movers charge for travel time?",
      a: "Many do. Some charge from when the truck leaves the depot, others charge a call-out fee or a fixed travel amount. Ask each company how travel is calculated so you can compare fairly.",
    },
    {
      q: `Can I get end-of-tenancy cleaning in ${city.name} too?`,
      a: "Yes. You can add an optional move-out or move-in clean to your moving request and compare cleaning quotes at the same time.",
    },
  ];

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `Moving quote comparison in ${city.name}`,
    serviceType: "Moving quote comparison",
    url: absoluteUrl(path),
    description: city.summary,
    provider: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: SITE_NAME, url: SITE_URL },
    areaServed: { "@type": "City", name: `${city.name}, New Zealand` },
    offers: { "@type": "Offer", price: "0", priceCurrency: "NZD", description: "Free for customers to request quotes." },
  };

  return (
    <SiteShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <LandingHero
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Movers by city", href: "/moving-companies" },
          { name: city.name, href: path },
        ]}
        eyebrow={`${city.region} · ${city.island} Island`}
        title={`Compare movers in ${city.name}`}
        intro={city.intro}
        facts={[
          { label: "Cost to you", value: "Free" },
          { label: "Obligation", value: "None" },
          { label: "Covers", value: `${city.name} & surrounds` },
        ]}
        quoteTitle={`Get ${city.name} moving quotes`}
        quoteSource="landing_page"
      />

      <TipGrid eyebrow="Local knowledge" title={`Moving in ${city.name}: what affects your quote`} tips={city.localTips} />

      <section className="bg-white pb-14 sm:pb-20">
        <div className="marketing-shell grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div>
            <p className="eyebrow">Costs</p>
            <h2 className="display-2 mt-3">How much do {city.name} movers cost?</h2>
            <p className="lede mt-4">
              Use these broad local-move ranges as a starting point, then compare real quotes for your home. Longer
              moves out of {city.name} are priced on distance and volume, so they cost more.
            </p>
            <div className="mt-6 flex items-start gap-3 rounded-2xl bg-brand-cream p-5 text-ink">
              <CalendarClock aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-brand-orangeDeep" />
              <p className="leading-7">
                <strong>Busy times:</strong> {city.busySeasons}
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/resources/moving-cost-calculator" className="btn-dark">
                Estimate my move
              </Link>
              {costGuide ? (
                <Link href={`/resources/${costGuide.slug}`} className="btn-ghost">
                  {costGuide.shortTitle}
                </Link>
              ) : (
                <Link href="/resources/nz-moving-costs-2026" className="btn-ghost">
                  NZ moving costs guide
                </Link>
              )}
            </div>
          </div>
          <CostTable
            caption={`Local moves in ${city.name} · indicative NZD`}
            rows={LOCAL_COST_ROWS}
            note="Broad planning ranges from publicly advertised NZ rates and moving guides, not Match 'n Move quotes. GST, travel, packing and difficult access may be extra."
          />
        </div>
      </section>

      <section className="bg-white pb-14 sm:pb-20">
        <div className="marketing-shell">
          <div className="grid gap-10 rounded-[32px] border border-slate-200 p-6 sm:p-10 lg:grid-cols-2">
            <div>
              <h2 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-ink">
                <MapPin aria-hidden="true" className="h-6 w-6 text-brand-teal" />
                Areas we get quotes for
              </h2>
              <p className="mt-3 leading-7 text-slate-600">
                Requests can come from anywhere in {city.name} and the wider {city.region} region, including:
              </p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {city.areas.map((area) => (
                  <li key={area} className="rounded-full bg-slate-100 px-3.5 py-1.5 text-sm font-semibold text-slate-700">
                    {area}
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-8">
              <LinkPills
                title={`Popular routes from ${city.name}`}
                links={routes.map((route) => ({
                  href: `/moving-routes/${route.slug}`,
                  label: `${route.from} → ${route.to}`,
                }))}
              />
              <LinkPills
                title="Nearby cities"
                links={nearby.map((c) => ({ href: `/moving-companies/${c.slug}`, label: `${c.name} movers` }))}
              />
              <LinkPills
                title="Regional guide"
                links={[
                  { href: `/moving-quotes/${toRegionSlug(city.region)}`, label: `${city.region} moving quotes` },
                  { href: `/cleaning-quotes/${toRegionSlug(city.region)}`, label: `${city.region} cleaning quotes` },
                ]}
              />
            </div>
          </div>
        </div>
      </section>

      <MoverList
        movers={movers}
        title={`Moving companies covering ${city.region}`}
        emptyCopy={
          <>
            Public profiles for {city.region} moving companies are still being added. You can still send a request:
            it goes to moving companies on Match &apos;n Move that cover your route.{" "}
            <Link href="/quote" className="inline-flex items-center gap-1 font-bold text-brand-tealDeep underline">
              Start a request <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </>
        }
      />

      <FaqSection faqs={faqs} title={`${city.name} moving questions`} />
      <CtaBand title={`Moving in ${city.name}?`} />
    </SiteShell>
  );
}

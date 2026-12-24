import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { CtaBand } from "@/components/marketing/blocks";
import { CheckList, LandingHero, LinkPills, MoverList } from "@/components/marketing/landing";
import { CITY_PAGES, ROUTE_PAGES } from "@/lib/seo-locations";
import { SiteShell } from "@/components/site-shell";
import {
  canonicaliseServiceArea,
  NZ_SERVICE_AREA_LOCALITIES,
  NZ_SERVICE_AREAS,
  type NzServiceArea,
} from "@/lib/nz-regions";
import { getPublicMovers } from "@/lib/public-movers";
import { absoluteUrl, createPageMetadata, getRegionFromSlug, SITE_NAME, SITE_URL, toRegionSlug } from "@/lib/seo";

export const revalidate = 300;

const regionalPlanningNotes: Record<NzServiceArea, string> = {
  Northland: "Allow for travel time between smaller towns and confirm whether your mover charges depot-to-depot or door-to-door.",
  Auckland: "Traffic, apartment access, loading zones, and motorway timing can materially affect the time needed for an Auckland move.",
  Waikato: "Tell movers whether your route is within Hamilton or connects rural Waikato, Taupo, or the Coromandel so travel can be priced accurately.",
  "Bay of Plenty": "Peak traffic around Tauranga and seasonal demand in coastal areas can affect availability, so include flexible dates where possible.",
  Gisborne: "Longer road connections to neighbouring regions make accurate inventory and access details especially useful for planning.",
  "Hawke's Bay": "Clarify whether the move is within Napier or Hastings, elsewhere in Hawke's Bay, or part of a longer intercity route.",
  Taranaki: "Include rural access, driveway, and parking notes for moves outside New Plymouth or between towns around the mountain.",
  "Manawatu-Whanganui": "Routes can span several centres, so include both towns and any narrow-access or rural-property details in your request.",
  Wellington: "Hills, stairs, restricted parking, and apartment access are common pricing factors across the Wellington region.",
  Tasman: "For routes beyond Richmond and Motueka, give movers clear travel and access details, particularly for remote or rural properties.",
  Nelson: "Mention central-city parking, steep driveways, apartment access, and whether the job continues into Tasman or Marlborough.",
  Marlborough: "For moves involving the Sounds or ferry connections, include timing and access constraints as early as possible.",
  "West Coast": "Long distances between towns and changing road conditions make route, inventory, and date flexibility important.",
  Canterbury: "State whether the move is within Christchurch or connects regional towns such as Rangiora, Ashburton, Timaru, or Kaikoura.",
  Otago: "Steep access, winter conditions, and long routes between Dunedin, Central Otago, Queenstown, and Wanaka can influence planning.",
  Southland: "Give movers full route details for moves outside Invercargill, including rural access and any connection to Otago or Fiordland.",
};

const comparisonChecklist = [
  "Confirm whether the quote is fixed-price or estimated by time.",
  "Check what packing, dismantling, storage, and heavy-item services are included.",
  "Compare availability, communication, reviews, and insurance details as well as price.",
  "Tell the mover about stairs, lifts, narrow driveways, parking limits, and fragile items.",
] as const;

export function generateStaticParams() {
  return NZ_SERVICE_AREAS.map((region) => ({
    region: toRegionSlug(region),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ region: string }>;
}): Promise<Metadata> {
  const { region: slug } = await params;
  const region = getRegionFromSlug(slug);

  if (!region) {
    return createPageMetadata({
      title: "Moving Quotes NZ",
      description: "Compare free moving quotes from trusted New Zealand moving companies.",
      path: `/moving-quotes/${slug}`,
      noIndex: true,
    });
  }

  return createPageMetadata({
    title: `Free Moving Quotes ${region}`,
    description: `Compare free moving quotes for local and long-distance moves in ${region}. Submit one request and hear from relevant New Zealand moving companies.`,
    path: `/moving-quotes/${toRegionSlug(region)}`,
  });
}

export default async function RegionalMovingQuotesPage({
  params,
}: {
  params: Promise<{ region: string }>;
}) {
  const { region: slug } = await params;
  const region = getRegionFromSlug(slug);
  if (!region) notFound();

  const localities = NZ_SERVICE_AREA_LOCALITIES[region];
  const movers = (await getPublicMovers()).filter((mover) =>
    mover.serviceAreas.some((serviceArea) => canonicaliseServiceArea(serviceArea) === region),
  );
  const path = `/moving-quotes/${toRegionSlug(region)}`;
  const pageUrl = absoluteUrl(path);

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: `Free moving quote comparison in ${region}`,
        description: `Compare moving quotes for local and long-distance relocations in ${region}, New Zealand.`,
        url: pageUrl,
        serviceType: "Moving quote comparison",
        provider: {
          "@type": "Organization",
          "@id": `${SITE_URL}/#organization`,
          name: SITE_NAME,
          url: SITE_URL,
        },
        areaServed: {
          "@type": "AdministrativeArea",
          name: `${region}, New Zealand`,
        },
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "NZD",
          description: "Free for customers to request moving quotes.",
        },
      },
    ],
  };

  const cityGuides = CITY_PAGES.filter((city) => city.region === region);
  const regionRoutes = ROUTE_PAGES.filter((route) =>
    cityGuides.some((city) => city.name.split(" & ").some((name) => route.from === name || route.to === name)),
  );

  return (
    <SiteShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <LandingHero
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Movers by city", href: "/moving-companies" },
          { name: `${region} moving quotes`, href: path },
        ]}
        eyebrow={`${region}, New Zealand`}
        title={`Compare free moving quotes in ${region}`}
        intro={[
          `Planning a local or long-distance move in ${region}? Submit your details once and compare quotes from moving companies that serve the region. It's free for customers and there's no obligation to book.`,
        ]}
        facts={[
          { label: "Cost to you", value: "Free" },
          { label: "Obligation", value: "None" },
          { label: "Optional", value: "Move-out cleaning" },
        ]}
        quoteTitle={`Get ${region} moving quotes`}
        quoteSource="landing_page"
      />

      <section className="bg-white py-14 sm:py-20">
        <div className="marketing-shell grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <p className="eyebrow">Local planning</p>
            <h2 className="display-2 mt-3">Planning a move in {region}</h2>
            <p className="lede mt-4">{regionalPlanningNotes[region]}</p>
            <p className="mt-4 leading-8 text-slate-600">
              A detailed request helps moving companies price the same job. Include your preferred date, property
              type, main furniture, access at both addresses, and any packing or storage you need.
            </p>
            <h3 className="mt-8 text-sm font-bold uppercase tracking-[0.14em] text-slate-500">Areas covered</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {localities.map((locality) => (
                <li key={locality} className="rounded-full bg-slate-100 px-3.5 py-1.5 text-sm font-semibold text-slate-700">
                  {locality}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[28px] bg-brand-mist p-6 sm:p-8">
            <h2 className="text-2xl font-extrabold tracking-tight text-ink">How to compare moving quotes</h2>
            <div className="mt-6">
              <CheckList items={[...comparisonChecklist]} />
            </div>
            <div className="mt-8 space-y-6">
              <LinkPills
                title={`City guides in ${region}`}
                links={cityGuides.map((city) => ({ href: `/moving-companies/${city.slug}`, label: `${city.name} movers` }))}
              />
              <LinkPills
                title="Popular routes"
                links={regionRoutes.slice(0, 6).map((route) => ({
                  href: `/moving-routes/${route.slug}`,
                  label: `${route.from} → ${route.to}`,
                }))}
              />
              <LinkPills
                title="Also in this region"
                links={[{ href: `/cleaning-quotes/${toRegionSlug(region)}`, label: `${region} cleaning quotes` }]}
              />
            </div>
          </div>
        </div>
      </section>

      <MoverList
        movers={movers}
        title={`Moving companies serving ${region}`}
        emptyCopy={
          <>
            Public profiles for {region} moving companies are still being added. You can still send a request: it
            goes to moving companies on Match &apos;n Move that cover your route.{" "}
            <Link href="/quote" className="inline-flex items-center gap-1 font-bold text-brand-tealDeep underline">
              Start a request <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </>
        }
      />

      <CtaBand title={`Ready to compare ${region} moving quotes?`} />
    </SiteShell>
  );
}

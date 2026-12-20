import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { CostTable, CtaBand, FaqSection } from "@/components/marketing/blocks";
import { CheckList, LandingHero, LinkPills, MoverList } from "@/components/marketing/landing";
import { canonicaliseServiceArea } from "@/lib/nz-regions";
import { getPublicMovers } from "@/lib/public-movers";
import {
  CITY_PAGES,
  INTER_ISLAND_COST_ROWS,
  LONG_DISTANCE_COST_ROWS,
  LOCAL_COST_ROWS,
  ROUTE_KIND_LABEL,
  ROUTE_PAGES,
  getRoutePage,
  type RoutePage,
} from "@/lib/seo-locations";
import { createPageMetadata } from "@/lib/seo";

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return ROUTE_PAGES.map((route) => ({ route: route.slug }));
}

function cityFor(place: string) {
  return CITY_PAGES.find((city) => city.name === place || city.name.split(" & ").includes(place)) ?? null;
}

export async function generateMetadata({ params }: { params: Promise<{ route: string }> }): Promise<Metadata> {
  const { route: slug } = await params;
  const route = getRoutePage(slug);
  if (!route) return {};
  return createPageMetadata({
    title: `${route.from} to ${route.to} Movers | Free Quotes`,
    description: `Moving from ${route.from} to ${route.to}? Compare free quotes from movers who run this route (${route.distance}). Typical costs, timing tips and no obligation.`,
    path: `/moving-routes/${route.slug}`,
  });
}

function costFor(route: RoutePage) {
  if (route.kind === "inter-island") {
    return {
      caption: "Inter-island household moves · indicative NZD",
      rows: INTER_ISLAND_COST_ROWS,
      guide: { href: "/resources/inter-island-moving-guide", label: "Inter-island moving guide" },
      copy: "Inter-island prices depend mostly on how much you are moving and whether your load is dedicated or shared.",
    };
  }
  if (route.kind === "long-distance") {
    return {
      caption: "Long-distance moves · indicative NZD",
      rows: LONG_DISTANCE_COST_ROWS,
      guide: { href: "/resources/nz-moving-costs-2026", label: "NZ moving costs guide" },
      copy: "Long-distance moves are priced on volume, distance, crew time and how the truck gets back to base.",
    };
  }
  return {
    caption: "Local moves, for comparison · indicative NZD",
    rows: LOCAL_COST_ROWS,
    guide: { href: "/resources/nz-moving-costs-2026", label: "NZ moving costs guide" },
    copy: "Shorter regional moves are often priced by the hour plus travel, so expect to pay more than the same move within one city.",
  };
}

export default async function RouteMoversPage({ params }: { params: Promise<{ route: string }> }) {
  const { route: slug } = await params;
  const route = getRoutePage(slug);
  if (!route) notFound();

  const fromCity = cityFor(route.from);
  const toCity = cityFor(route.to);
  const regions = [fromCity?.region, toCity?.region].filter(Boolean);
  const movers = (await getPublicMovers()).filter((mover) =>
    mover.serviceAreas.some((area) => {
      const region = canonicaliseServiceArea(area);
      return region !== null && regions.includes(region);
    }),
  );
  const cost = costFor(route);
  const path = `/moving-routes/${route.slug}`;
  const related = ROUTE_PAGES.filter(
    (other) => other.slug !== route.slug && (other.from === route.from || other.to === route.to || other.from === route.to),
  ).slice(0, 6);

  const faqs = [
    {
      q: `How much does it cost to move from ${route.from} to ${route.to}?`,
      a: `It depends mostly on how much you are moving and the type of service. ${cost.copy} Our ${cost.guide.label.toLowerCase()} has broad planning ranges, and quotes for your actual inventory are the most reliable figure.`,
    },
    {
      q: `How long does a ${route.from} to ${route.to} move take?`,
      a: `The road trip is ${route.distance}, ${route.driveTime}. Door-to-door timing also depends on loading, unloading and whether your goods travel on a dedicated truck or a shared load.`,
    },
    {
      q: "Is a shared load cheaper?",
      a: "Often, yes. Your belongings use spare space on a truck already running the route. The trade-off is a wider pickup and delivery window, so it suits people with flexible dates.",
    },
    {
      q: "What should I include in my quote request?",
      a: "Both full addresses, your preferred dates, a room-by-room inventory, access details like stairs and parking, and any storage, packing or cleaning you need.",
    },
  ];

  return (
    <SiteShell>
      <LandingHero
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Movers by city", href: "/moving-companies" },
          { name: `${route.from} to ${route.to}`, href: path },
        ]}
        eyebrow={ROUTE_KIND_LABEL[route.kind]}
        title={`${route.from} to ${route.to} movers`}
        intro={route.intro}
        facts={[
          { label: "Distance", value: route.distance.replace(/^about /, "≈ ") },
          { label: "On the road", value: route.driveTime.replace(/^around /, "≈ ") },
          { label: "Cost to compare", value: "Free" },
        ]}
        quoteTitle={`Get ${route.from} → ${route.to} quotes`}
        quoteSource="landing_page"
      />

      <section className="bg-white py-14 sm:py-20">
        <div className="marketing-shell grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <p className="eyebrow">Plan the route</p>
            <h2 className="display-2 mt-3">
              Tips for moving from {route.from} to {route.to}
            </h2>
            <div className="mt-8">
              <CheckList items={route.routeNotes} />
            </div>
            {route.kind === "inter-island" ? (
              <p className="mt-6 leading-7 text-slate-600">
                Read our{" "}
                <Link href="/resources/inter-island-moving-guide" className="font-semibold text-brand-tealDeep underline">
                  inter-island moving guide
                </Link>{" "}
                for a full timeline and the questions to ask every mover.
              </p>
            ) : null}
          </div>
          <div>
            <CostTable
              caption={cost.caption}
              rows={cost.rows}
              note={
                <>
                  {cost.copy} Broad planning ranges, not Match &apos;n Move quotes.{" "}
                  <Link href={cost.guide.href} className="font-semibold text-brand-tealDeep underline">
                    {cost.guide.label}
                  </Link>
                </>
              }
            />
          </div>
        </div>
      </section>

      <section className="bg-white pb-14 sm:pb-20">
        <div className="marketing-shell">
          <div className="grid gap-8 rounded-[32px] border border-slate-200 p-6 sm:p-10 md:grid-cols-2">
            <LinkPills
              title="City guides"
              links={[fromCity, toCity]
                .filter((c) => c !== null)
                .map((c) => ({ href: `/moving-companies/${c.slug}`, label: `${c.name} movers` }))}
            />
            <LinkPills
              title="Related routes"
              links={related.map((r) => ({ href: `/moving-routes/${r.slug}`, label: `${r.from} → ${r.to}` }))}
            />
          </div>
        </div>
      </section>

      <MoverList
        movers={movers}
        title={`Movers covering ${route.from} and ${route.to}`}
        emptyCopy={
          <>
            Public profiles for companies on this route are still being added. Your request still goes to moving
            companies on Match &apos;n Move that cover the route.{" "}
            <Link href="/quote" className="inline-flex items-center gap-1 font-bold text-brand-tealDeep underline">
              Start a request <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </>
        }
      />

      <FaqSection faqs={faqs} title={`${route.from} to ${route.to}: common questions`} />
      <CtaBand title={`Moving from ${route.from} to ${route.to}?`} />
    </SiteShell>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CircleHelp, Home, KeyRound, Sparkles } from "lucide-react";
import { CtaBand, PageHero, SectionHeader } from "@/components/marketing/blocks";
import { CheckList, LinkPills } from "@/components/marketing/landing";
import { SiteShell } from "@/components/site-shell";
import { CLEANING_REGION_CONTENT } from "@/lib/cleaning-regions";
import { NZ_SERVICE_AREA_LOCALITIES, NZ_SERVICE_AREAS } from "@/lib/nz-regions";
import { absoluteUrl, createPageMetadata, getRegionFromSlug, SITE_NAME, SITE_URL, toRegionSlug } from "@/lib/seo";

const commonScope = [
  "Confirm the exact rooms and whether the property will be empty, partly furnished, or occupied.",
  "List extras such as the oven, carpets, inside cupboards, interior windows, walls, balconies, or garage.",
  "Ask whether products, equipment, parking, travel, rubbish removal, and GST are included.",
  "Agree on access, the completion deadline, a final walkthrough, and how additional work would be approved.",
] as const;

const relatedGuides = [
  {
    slug: "end-of-tenancy-cleaning-nz-guide",
    title: "End of tenancy cleaning NZ guide",
    copy: "Define the scope and coordinate a reliable property handover.",
  },
  {
    slug: "move-out-cleaning-checklist-nz",
    title: "Move-out cleaning checklist",
    copy: "Work through preparation, rooms, and final checks in a sensible order.",
  },
  {
    slug: "end-of-tenancy-cleaning-costs-nz",
    title: "End of tenancy cleaning costs",
    copy: "Understand the property and scope details that influence a cleaner's price.",
  },
  {
    slug: "compare-cleaning-quotes",
    title: "How to compare cleaning quotes",
    copy: "Compare inclusions, assumptions, timing, and price on the same basis.",
  },
] as const;

export function generateStaticParams() {
  return NZ_SERVICE_AREAS.map((region) => ({ region: toRegionSlug(region) }));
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
      title: "Move-Out Cleaning Quotes NZ",
      description: "Compare free move-out cleaning quotes while organising your New Zealand move.",
      path: `/cleaning-quotes/${slug}`,
      noIndex: true,
    });
  }

  const content = CLEANING_REGION_CONTENT[region];
  return createPageMetadata({
    title: `Free Move-Out Cleaning Quotes ${region}`,
    description: `Request free move-out and end-of-tenancy cleaning quotes in ${region}. Practical guidance for ${content.metaFocus}. No obligation to book.`,
    path: `/cleaning-quotes/${toRegionSlug(region)}`,
  });
}

export default async function RegionalCleaningQuotesPage({
  params,
}: {
  params: Promise<{ region: string }>;
}) {
  const { region: slug } = await params;
  const region = getRegionFromSlug(slug);
  if (!region) notFound();

  const content = CLEANING_REGION_CONTENT[region];
  const localities = NZ_SERVICE_AREA_LOCALITIES[region];
  const path = `/cleaning-quotes/${toRegionSlug(region)}`;
  const pageUrl = absoluteUrl(path);
  const otherRegions = NZ_SERVICE_AREAS.filter((item) => item !== region).slice(0, 7);
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Cleaning quotes", item: absoluteUrl("/cleaning-quotes") },
          { "@type": "ListItem", position: 3, name: `${region} cleaning quotes`, item: pageUrl },
        ],
      },
      {
        "@type": "Service",
        name: `Move-out cleaning quote comparison in ${region}`,
        description: `Request move-out and end-of-tenancy cleaning quotes for a pickup property in ${region}, New Zealand.`,
        url: pageUrl,
        serviceType: "Move-out cleaning quote comparison",
        provider: {
          "@type": "Organization",
          "@id": `${SITE_URL}/#organization`,
          name: SITE_NAME,
          url: SITE_URL,
        },
        areaServed: { "@type": "AdministrativeArea", name: `${region}, New Zealand` },
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "NZD",
          description: "Free for customers to request cleaning quotes; no obligation to book.",
        },
      },
    ],
  };

  return (
    <SiteShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <PageHero
        crumbSchema={false}
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Cleaning quotes", href: "/cleaning-quotes" },
          { name: region, href: path },
        ]}
        eyebrow={`${region}, New Zealand`}
        title={
          <>
            Compare <span className="whitespace-nowrap">move-out</span> cleaning quotes in {region}.
          </>
        }
        copy={
          <>
            Add free, optional cleaning quotes while requesting movers. Match &apos;n Move can share the relevant
            pickup-property details with active cleaners serving {region}, so you can organise the clean without another long form.
          </>
        }
        actions={
          <Link href="/quote" className="btn-primary">
            Get free {region} moving and cleaning quotes
            <ArrowRight aria-hidden="true" className="h-5 w-5" />
          </Link>
        }
        aside={
          <div className="panel shadow-lift">
            <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-slate-500">Locations in this guide</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {localities.map((locality) => (
                <li key={locality} className="rounded-full bg-brand-mist px-3.5 py-2 text-sm font-semibold text-slate-700">{locality}</li>
              ))}
            </ul>
            <p className="mt-5 text-sm leading-6 text-slate-600">
              Cleaner responses depend on the exact address, scope, date, and active provider availability in your area.
            </p>
          </div>
        }
      />

      <section className="bg-white py-14 sm:py-20">
        <div className="marketing-shell">
          <div className="grid gap-4 lg:grid-cols-3">
            {[
              { Icon: Sparkles, title: "Planning the clean", copy: content.planningNote },
              { Icon: KeyRound, title: "Access and timing", copy: content.accessNote },
              { Icon: Home, title: "Property considerations", copy: content.propertyNote },
            ].map(({ Icon, title, copy }) => (
              <article key={title} className="panel sm:p-7">
                <span className="icon-tile"><Icon aria-hidden="true" className="h-5 w-5" /></span>
                <h2 className="panel-title mt-5">{title}</h2>
                <p className="mt-3 leading-7 text-slate-600">{copy}</p>
              </article>
            ))}
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <article className="panel sm:p-7">
              <h2 className="panel-title">Tips for your {region} cleaning request</h2>
              <div className="mt-5">
                <CheckList items={[...content.tips]} />
              </div>
            </article>
            <article className="panel sm:p-7">
              <h2 className="panel-title">Questions to ask a cleaner</h2>
              <ul className="mt-5 space-y-3">
                {content.questions.map((question) => (
                  <li key={question} className="flex gap-3 leading-7 text-slate-700">
                    <CircleHelp aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-brand-orangeDeep" />
                    <span>{question}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>

          <article className="panel-muted mt-4">
            <h2 className="panel-title">Compare the same move-out cleaning scope</h2>
            <p className="mt-3 max-w-3xl leading-7 text-slate-600">
              A bedroom count is only a starting point. Give each cleaner the same property, condition, access, and optional-service information so you can compare the actual work offered—not just the headline price.
            </p>
            <div className="mt-5 max-w-4xl">
              <CheckList items={[...commonScope]} />
            </div>
          </article>
        </div>
      </section>

      <section className="bg-brand-mist py-14 sm:py-20">
        <div className="marketing-shell">
          <SectionHeader eyebrow="Helpful next reads" title="Prepare for a clearer cleaning quote" />
          <ul className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {relatedGuides.map((guide) => (
              <li key={guide.slug}>
                <Link
                  href={`/resources/${guide.slug}`}
                  className="group flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-brand-teal/50 hover:shadow-lift"
                >
                  <h3 className="text-lg font-extrabold text-ink">{guide.title}</h3>
                  <p className="mt-2 flex-1 leading-7 text-slate-600">{guide.copy}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-brand-tealDeep">
                    Read guide
                    <ArrowRight aria-hidden="true" className="h-4 w-4 transition group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <nav aria-label="Other cleaning quote regions" className="mt-12">
            <LinkPills
              title="Other regions"
              links={[
                ...otherRegions.map((item) => ({ href: `/cleaning-quotes/${toRegionSlug(item)}`, label: item })),
                { href: "/cleaning-quotes", label: "All cleaning quotes" },
              ]}
            />
          </nav>
        </div>
      </section>

      <CtaBand
        title={`Ready to organise your ${region} move and clean?`}
        copy="Complete one moving request and select the optional cleaning offer near the end. Quote requests are free for customers and there is no obligation to book."
        label="Start my free request"
      />
    </SiteShell>
  );
}

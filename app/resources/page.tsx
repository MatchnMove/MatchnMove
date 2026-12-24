import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calculator, CheckSquare2, FileSearch, Home, MapPinned, Route, Sparkles, WalletCards } from "lucide-react";
import { CtaBand, PageHero, SectionHeader } from "@/components/marketing/blocks";
import { SiteShell } from "@/components/site-shell";
import { resourceCards } from "@/lib/moving-resources";
import {
  absoluteUrl,
  createPageMetadata,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "NZ Moving and Move-Out Cleaning Guides",
  description:
    "Use practical New Zealand moving and move-out cleaning guides, cost information, checklists, an interactive calculator, and quote-comparison advice.",
  path: "/resources",
});

const resourceIcons = {
  "nz-moving-costs-2026": WalletCards,
  "moving-cost-calculator": Calculator,
  "auckland-moving-costs": MapPinned,
  "wellington-moving-costs": MapPinned,
  "christchurch-moving-costs": MapPinned,
  "inter-island-moving-guide": Route,
  "moving-house-checklist": CheckSquare2,
  "compare-moving-quotes": FileSearch,
  "case-studies": Sparkles,
} as const;

export default function ResourcesPage() {
  const movingCards = resourceCards.filter(
    (resource) => resource.category !== "cleaning",
  );
  const cleaningCards = resourceCards.filter(
    (resource) => resource.category === "cleaning",
  );

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "New Zealand moving and cleaning resources",
    description:
      "Moving and move-out cleaning guides, calculators, checklists, regional advice, and quote-comparison guidance from Match 'n Move.",
    url: absoluteUrl("/resources"),
    isPartOf: {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
    },
    hasPart: resourceCards.map((resource) => ({
      "@type": "WebPage",
      name: resource.title,
      url: absoluteUrl(`/resources/${resource.slug}`),
    })),
  };

  return (
    <SiteShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <PageHero
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Guides", href: "/resources" },
        ]}
        eyebrow={<>Match &apos;n Move guides</>}
        title="Plan the move and the clean in one place."
        copy="Explore practical New Zealand moving-cost guidance, cleaning checklists, end-of-tenancy advice, an interactive budget calculator, and clear ways to compare quotes on equal terms."
        actions={
          <>
            <Link href="/resources/moving-cost-calculator" className="btn-primary">
              Estimate your moving budget
              <ArrowRight aria-hidden="true" className="h-5 w-5" />
            </Link>
            <Link href="/moving-inventory" className="btn-ghost">
              Build your moving inventory
            </Link>
            <Link href="/cleaning-quotes" className="btn-ghost">
              Explore cleaning quotes
            </Link>
          </>
        }
      />

      <div className="bg-white">
          <ResourceGroup
            id="moving-guides"
            eyebrow="Moving guides and tools"
            title="Plan and compare your move"
            description="Cost guides, regional planning advice, checklists, and tools for clearer mover quotes."
            resources={movingCards}
          />

          <ResourceGroup
            id="cleaning-guides"
            eyebrow="Move-out cleaning guides"
            title="Prepare the property for handover"
            description="Substantial, practical guidance for end-of-tenancy cleaning, cleaner quotes, room-by-room planning, and coordinating cleaners with moving day."
            resources={cleaningCards}
            cleaning
          />
      </div>
      <CtaBand />
    </SiteShell>
  );
}

function ResourceGroup({
  id,
  eyebrow,
  title,
  description,
  resources,
  cleaning = false,
}: {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  resources: typeof resourceCards;
  cleaning?: boolean;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`scroll-mt-20 py-14 sm:py-20 ${cleaning ? "bg-brand-mist" : "bg-white"}`}
    >
      <div className="marketing-shell">
        <SectionHeader id={`${id}-title`} eyebrow={eyebrow} title={title} copy={description} />

        <ul className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {resources.map((resource) => {
            const Icon = cleaning
              ? Home
              : (resourceIcons[resource.slug as keyof typeof resourceIcons] ??
                FileSearch);
            const isCaseStudies = resource.slug === "case-studies";

            return (
              <li key={resource.slug}>
                <Link
                  href={`/resources/${resource.slug}`}
                  className="group flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-brand-teal/50 hover:shadow-lift"
                >
                  <span className="flex items-start justify-between gap-4">
                    <span className="icon-tile transition group-hover:bg-brand-teal group-hover:text-white">
                      <Icon aria-hidden="true" className="h-6 w-6" />
                    </span>
                    <span className="rounded-full bg-brand-mist px-3 py-1.5 text-xs font-semibold text-slate-600">
                      {isCaseStudies ? "Verified only" : resource.readTime}
                    </span>
                  </span>
                  <h3 className="mt-5 text-xl font-extrabold leading-snug text-ink">{resource.title}</h3>
                  <p className="mt-2 flex-1 leading-7 text-slate-600">{resource.description}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-brand-tealDeep">
                    {isCaseStudies ? "See publication standard" : "Read guide"}
                    <ArrowRight aria-hidden="true" className="h-4 w-4 transition group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

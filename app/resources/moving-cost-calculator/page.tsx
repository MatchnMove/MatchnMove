import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";
import { MovingCostCalculator } from "@/components/moving-cost-calculator";
import { PageHero } from "@/components/marketing/blocks";
import { SiteShell } from "@/components/site-shell";
import { absoluteUrl, createPageMetadata, SITE_NAME, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "NZ Moving Cost Calculator",
  description:
    "Estimate a broad New Zealand moving budget based on route, home size, city, packing, access, heavy items, and timing.",
  path: "/resources/moving-cost-calculator",
});

export default function MovingCostCalculatorPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Resources", item: absoluteUrl("/resources") },
          {
            "@type": "ListItem",
            position: 3,
            name: "Moving cost calculator",
            item: absoluteUrl("/resources/moving-cost-calculator"),
          },
        ],
      },
      {
        "@type": "WebApplication",
        name: "NZ Moving Cost Calculator",
        url: absoluteUrl("/resources/moving-cost-calculator"),
        applicationCategory: "FinanceApplication",
        operatingSystem: "Any",
        description:
          "A free planning tool for estimating a broad New Zealand moving budget before requesting mover quotes.",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "NZD",
        },
        provider: {
          "@type": "Organization",
          "@id": `${SITE_URL}/#organization`,
          name: SITE_NAME,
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
          { name: "Guides", href: "/resources" },
          { name: "Moving cost calculator", href: "/resources/moving-cost-calculator" },
        ]}
        eyebrow="Free planning tool"
        title="NZ moving cost calculator"
        copy="Build a broad 2026 moving budget from your route, load size, location, access, timing, and extra services. Then request written quotes based on the actual job."
      />

      <section className="bg-white py-12 sm:py-16">
        <div className="marketing-shell">
          <MovingCostCalculator />

          <div className="mt-10 grid gap-4 lg:grid-cols-2">
            <section className="panel">
              <h2 className="panel-title">How the estimate works</h2>
              <p className="mt-3 leading-7 text-slate-600">
                The calculator starts with broad NZ home-size ranges, then adjusts for route type, selected local
                market, packing, difficult access, specialist items, and busy timing. It rounds the result because
                false precision would be misleading.
              </p>
              <Link
                href="/resources/nz-moving-costs-2026"
                className="mt-5 inline-flex items-center gap-1.5 font-bold text-brand-tealDeep"
              >
                Read the full cost methodology
                <ArrowRight className="h-4 w-4" />
              </Link>
            </section>

            <section className="panel-muted">
              <div className="flex items-start gap-3">
                <Info aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-brand-blue" />
                <div>
                  <h2 className="panel-title">What it cannot calculate</h2>
                  <p className="mt-2 leading-7 text-slate-600">
                    Exact inventory volume, kilometres, depot travel, lift restrictions, parking, ferry schedules,
                    storage, insurance, mover availability, and the final service scope all require a mover to inspect
                    your request.
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}


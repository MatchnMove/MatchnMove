import type { Metadata } from "next";
import { BadgeCheck, FileCheck2, ShieldCheck, WalletCards } from "lucide-react";
import { CtaBand, PageHero } from "@/components/marketing/blocks";
import { SiteShell } from "@/components/site-shell";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Verified Moving Case Studies",
  description:
    "Match 'n Move publishes anonymised moving case studies only when route, move size, cost information, challenges, and outcomes can be supported and shared appropriately.",
  path: "/resources/case-studies",
  noIndex: true,
});

const publicationFields = [
  {
    icon: FileCheck2,
    title: "Route and move size",
    copy: "General origin and destination areas, property type, bedrooms, and enough inventory context to make the example useful.",
  },
  {
    icon: WalletCards,
    title: "Customer-approved cost",
    copy: "An approximate final amount or agreed range, clearly labelled with what the price included.",
  },
  {
    icon: ShieldCheck,
    title: "Challenges and privacy",
    copy: "Relevant access or logistics challenges without names, exact addresses, or identifying personal details.",
  },
  {
    icon: BadgeCheck,
    title: "Outcome evidence",
    copy: "A completed-job status and suitable customer feedback or other evidence supporting the stated outcome.",
  },
] as const;

export default function CaseStudiesPage() {
  return (
    <SiteShell>
      <PageHero
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Guides", href: "/resources" },
          { name: "Case studies", href: "/resources/case-studies" },
        ]}
        eyebrow="Verified outcomes only"
        title="Real moving case studies, without invented numbers."
        copy="This library will contain anonymised completed moves with a route, move size, customer-approved approximate cost, genuine challenges, and a supported outcome. No case study is published until those details exist and can be shared responsibly."
      />

      <section className="bg-white py-14 sm:py-20">
        <div className="marketing-shell">
          <div className="rounded-3xl bg-brand-cream p-6 sm:p-8">
            <h2 className="panel-title">No verified case studies are published yet.</h2>
            <p className="mt-3 max-w-3xl leading-7 text-slate-600">
              Match &apos;n Move currently records quote requests and mover workflow, but it does not record the
              customer&apos;s final moving invoice. Previous test leads and reviews were also removed during the public
              directory cleanup. Publishing made-up costs or outcomes would be misleading, so this page remains
              excluded from search indexing until the first complete, permissioned case study is available.
            </p>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {publicationFields.map(({ icon: Icon, title, copy }) => (
              <article key={title} className="panel flex gap-4 sm:p-6">
                <span className="icon-tile">
                  <Icon aria-hidden="true" className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-lg font-extrabold text-ink">{title}</h2>
                  <p className="mt-1.5 leading-7 text-slate-600">{copy}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        title="Useful planning help is available now."
        copy="Use the cost guide and calculator for a transparent planning range, then request actual quotes for your route and inventory."
        href="/resources/moving-cost-calculator"
        label="Use the calculator"
      />
    </SiteShell>
  );
}

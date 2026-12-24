import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PublicMoversDirectory } from "@/components/public-movers-directory";
import { PageHero } from "@/components/marketing/blocks";
import { SiteShell } from "@/components/site-shell";
import { getPublicMovers } from "@/lib/public-movers";
import { createPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = createPageMetadata({
  title: "Moving Companies NZ | Directory & Profiles",
  description:
    "Browse New Zealand moving companies, service areas, ratings, and available customer reviews before requesting free moving quotes.",
  path: "/movers",
});

export default async function MoversPage() {
  const movers = await getPublicMovers();

  return (
    <SiteShell>
      <PageHero
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Movers directory", href: "/movers" },
        ]}
        eyebrow="Moving companies"
        title={<>Browse moving companies on Match &apos;n Move</>}
        copy={
          <>
            Explore moving companies on the Match &apos;n Move network, learn what each business offers,
            and get a feel for who you may want to request quotes from before you start comparing pricing.
          </>
        }
        actions={
          <Link href="/quote" className="btn-primary">
            Request quotes
            <ArrowRight aria-hidden="true" className="h-5 w-5" />
          </Link>
        }
      />

      <section className="bg-brand-mist py-12 sm:py-16">
        <div className="marketing-shell">
          {movers.length > 0 ? (
            <PublicMoversDirectory movers={movers} />
          ) : (
            <div className="panel text-center sm:p-12">
              <h2 className="panel-title">No public profiles to show right now.</h2>
              <p className="mx-auto mt-3 max-w-2xl leading-7 text-slate-600">
                We don&apos;t have any publicly visible mover profiles to show
                right now. Check back soon or request quotes directly and
                we&apos;ll help connect you with available movers.
              </p>
              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <Link href="/quote" className="btn-primary">
                  Get my free quotes
                </Link>
                <Link href="/moving-companies" className="btn-ghost">
                  Browse by city
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </SiteShell>
  );
}

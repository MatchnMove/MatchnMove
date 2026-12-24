import Link from "next/link";
import { ArrowRight, House, ShieldCheck, Truck } from "lucide-react";
import { PageHero } from "@/components/marketing/blocks";
import { SiteShell } from "@/components/site-shell";
import { getBusinessContent } from "@/lib/business-content";
import { getPublicMovers } from "@/lib/public-movers";
import { createPageMetadata } from "@/lib/seo";
export const metadata = createPageMetadata({
  title: "About Match 'n Move | Moving & Cleaning Quotes NZ",
  description:
    "How Match 'n Move connects customers with moving and cleaning companies, and our approach to clear information and customer choice.",
  path: "/about",
});
export default async function About() {
  const [business, movers] = await Promise.all([
    getBusinessContent(),
    getPublicMovers(),
  ]);
  return (
    <SiteShell>
      <PageHero
        crumbs={[
          { name: "Home", href: "/" },
          { name: "About", href: "/about" },
        ]}
        eyebrow={<>About Match &apos;n Move</>}
        title="A clearer starting point for your next move."
        copy={
          <>
            Moving involves enough decisions. Match &apos;n Move lets you describe your move once and
            request quotes from companies covering your area, with optional cleaning for the property
            you choose.
          </>
        }
        actions={
          <>
            <Link href="/quote" className="btn-primary">
              Get my free quotes
              <ArrowRight aria-hidden="true" className="h-5 w-5" />
            </Link>
            <Link href="/#how-it-works" className="btn-ghost">
              How it works
            </Link>
          </>
        }
      />

      <section className="bg-white py-14 sm:py-20">
        <div className="marketing-shell">
          <div className="grid gap-4 md:grid-cols-2">
            <section className="panel">
              <span className="icon-tile">
                <House aria-hidden="true" className="h-5 w-5" />
              </span>
              <h2 className="panel-title mt-5">For customers</h2>
              <p className="mt-3 leading-7 text-slate-600">
                The request is free and you do not have to accept an offer.
                Providers respond directly, so you can ask questions, compare the
                full scope and agree your booking and payment with your chosen
                company. Responses depend on coverage and availability.
              </p>
            </section>
            <section className="panel">
              <span className="icon-tile">
                <Truck aria-hidden="true" className="h-5 w-5" />
              </span>
              <h2 className="panel-title mt-5">For service providers</h2>
              <p className="mt-3 leading-7 text-slate-600">
                Companies register, complete their profile and choose service
                areas. They can preview relevant enquiries and choose whether to
                unlock customer details at the displayed lead price. A lead is an
                introduction, with no guarantee of a booking.
              </p>
            </section>
          </div>

          <section className="panel-muted mt-4 flex flex-col gap-5 sm:flex-row">
            <span className="icon-tile bg-white">
              <ShieldCheck aria-hidden="true" className="h-5 w-5" />
            </span>
            <div className="max-w-3xl">
              <h2 className="panel-title">Transparency comes first</h2>
              <p className="mt-3 leading-7 text-slate-600">
                Company descriptions and service areas are supplied by providers. We
                explain recorded identity and contact checks separately from
                customer feedback. A profile check does not guarantee workmanship or
                insurance cover for your particular move.
              </p>
              <Link href="/trust" className="text-link mt-4 inline-block py-2">
                Read what we check and how enquiries work
              </Link>
            </div>
          </section>

          {business.operatorName && (
            <section className="mt-14 max-w-3xl">
              <h2 className="display-2">Who operates Match &apos;n Move</h2>
              <p className="mt-5 text-lg font-extrabold text-ink">{business.operatorName}</p>
              {business.registrationNumber && (
                <p className="mt-2 text-slate-600">
                  Business registration: {business.registrationNumber}
                </p>
              )}
              <p className="mt-4 whitespace-pre-line leading-7 text-slate-600">
                {business.introduction}
              </p>
              {business.team && (
                <p className="mt-4 whitespace-pre-line leading-7 text-slate-600">{business.team}</p>
              )}
            </section>
          )}

          {movers.length > 0 && (
            <p className="mt-8 leading-7 text-slate-600">
              <Link href="/movers" className="text-link">
                {movers.length} publicly listed moving {movers.length === 1 ? "company" : "companies"}
              </Link>{" "}
              in our directory. This is a directory count, not a completed-move total.
            </p>
          )}
        </div>
      </section>

      <section className="bg-brand-mist py-14 sm:py-20">
        <div className="marketing-shell flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="display-2">Questions or a problem with your request?</h2>
            <p className="lede mt-4">
              Contact us about quote details, a provider, cleaning, privacy or
              general help. Include your request reference when you have one.
            </p>
          </div>
          <Link href="/contact" className="btn-dark shrink-0">
            Contact Match &apos;n Move
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}

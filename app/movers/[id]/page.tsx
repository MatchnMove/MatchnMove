import Link from "next/link";
import { notFound } from "next/navigation";
import { CompanyLogo } from "@/components/company-logo";
import { ReviewStars } from "@/components/review-stars";
import { PageHero } from "@/components/marketing/blocks";
import { SiteShell } from "@/components/site-shell";
import { ReviewActions } from "@/components/review-actions";
import { formatServiceAreaLabel } from "@/lib/nz-regions";
import { getPublicMoverProfile } from "@/lib/public-movers";
import { createPageMetadata } from "@/lib/seo";
export const dynamic = "force-dynamic";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const mover = await getPublicMoverProfile((await params).id);
  return mover
    ? createPageMetadata({
        title: mover.companyName + " | Moving Services & Customer Reviews",
        description:
          "View company-supplied services and coverage for " +
          mover.companyName +
          ", recorded profile checks and available customer reviews.",
        path: "/movers/" + mover.id,
      })
    : { title: "Mover profile", robots: { index: false, follow: false } };
}
export default async function Profile({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const mover = await getPublicMoverProfile((await params).id);
  if (!mover) notFound();
  return (
    <SiteShell>
      <PageHero
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Movers directory", href: "/movers" },
          { name: mover.companyName, href: `/movers/${mover.id}` },
        ]}
        title={mover.companyName}
        copy={
          mover.operatingRegion
            ? formatServiceAreaLabel(mover.operatingRegion)
            : "Operating location not supplied"
        }
        aside={
          <div className="flex aspect-[5/2] w-full items-center justify-center rounded-3xl bg-white p-6 shadow-lift ring-1 ring-slate-200 lg:ml-auto lg:aspect-[4/3] lg:max-w-sm lg:p-10">
            <CompanyLogo src={mover.logoUrl} companyName={mover.companyName} loading="eager" />
          </div>
        }
      >
        <ul className="mt-6 flex flex-wrap gap-2">
          {mover.trustLabels.map((label) => (
            <li
              key={label}
              className="rounded-full bg-emerald-50 px-3.5 py-2 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-200"
            >
              {label}
            </li>
          ))}
        </ul>
        <p className="mt-5 max-w-2xl text-sm leading-6 text-slate-600">
          Checks relate to the specific information labelled above. Services
          and coverage are supplied by the company.{" "}
          <Link href="/trust" className="text-link">
            Understand profile checks
          </Link>
          .
        </p>
      </PageHero>
      <div className="marketing-shell py-14 sm:py-20">
        <div className="grid gap-10 md:grid-cols-[1.6fr_1fr] lg:gap-16">
          <div>
            <section>
              <h2 className="panel-title">About the company</h2>
              <p className="mt-4 whitespace-pre-line leading-7 text-slate-600">
                {mover.businessDescription ||
                  "This company has not supplied a business description yet. Ask about their experience, equipment and suitability for your move."}
              </p>
              {mover.yearsOperating !== null && (
                <p className="mt-4 text-slate-600">
                  {mover.yearsOperating} years operating &middot;
                  operating-history evidence reviewed.
                </p>
              )}
            </section>
            <section className="mt-9">
              <h2 className="panel-title">Services &amp; coverage</h2>
              <p className="mt-3 leading-7 text-slate-600">
                {mover.movingServices.length
                  ? mover.movingServices.join(" \u00b7 ")
                  : "Service categories have not been supplied. Confirm your requirements with the company."}
              </p>
              <p className="mt-3 leading-7 text-slate-600">
                {mover.serviceAreas
                  .map(formatServiceAreaLabel)
                  .join(" \u00b7 ") || "Coverage available on request"}
              </p>
              <p className="mt-3 text-sm text-slate-500">
                Coverage does not guarantee availability for a specific route or
                date.
              </p>
            </section>
          </div>
          <aside className="panel-muted self-start">
            <h2 className="panel-title">Compare your options</h2>
            <p className="mt-3 leading-7 text-slate-600">
              Submit a free request to be matched by service area. A directory
              profile does not reserve this company or guarantee it will
              respond.
            </p>
            <Link
              href="/quote"
              className="btn-primary mt-5 w-full"
            >
              Get moving quotes
            </Link>
            <Link
              href="/mover/dashboard?section=profile"
              className="text-link mt-4 block py-2 text-sm"
            >
              Own this business? Complete your profile
            </Link>
          </aside>
        </div>
        <section id="reviews" className="mt-14 scroll-mt-20 border-t border-slate-200 pt-10">
          <h2 className="panel-title">Customer reviews</h2>
          {mover.totalReviewCount > 0 ? (
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <ReviewStars rating={mover.averageRating} />
              <p>
                {mover.averageRating.toFixed(1)} / 5 from{" "}
                {mover.totalReviewCount} approved reviews
              </p>
            </div>
          ) : (
            <p className="mt-4 text-slate-600">
              New to Match &apos;n Move. No customer reviews yet.
            </p>
          )}
          <p className="mt-3 text-sm leading-6 text-slate-500">
            Reviews are linked to a genuine platform enquiry. This association
            is not independent proof of a completed move.{" "}
            <Link href="/trust" className="text-link">
              How reviews work
            </Link>
            .
          </p>
          <div className="mt-6 grid items-start gap-4 lg:grid-cols-2">
            {mover.approvedReviews.map((review) => (
              <article
                key={review.id}
                className="panel sm:p-7"
              >
                <ReviewStars rating={review.overallRating} />
                <p className="mt-3 whitespace-pre-line leading-7 text-slate-700">
                  {review.writtenReview}
                </p>
                <p className="mt-4 text-sm text-slate-500">
                  {review.customerName} &middot;{" "}
                  {new Date(review.submittedAt).toLocaleDateString("en-NZ")}
                </p>
                {review.providerResponse && (
                  <div className="mt-4 rounded-2xl bg-brand-mist p-4">
                    <p className="text-sm font-semibold">
                      Response from {mover.companyName}
                    </p>
                    <p className="mt-2 whitespace-pre-line text-slate-600">
                      {review.providerResponse}
                    </p>
                  </div>
                )}
                <ReviewActions reviewId={review.id} />
              </article>
            ))}
          </div>
        </section>
        <section className="panel-muted mt-14">
          <h2 className="panel-title">Before you book</h2>
          <p className="mt-3 leading-7 text-slate-600">
            Ask what is included, whether access or heavy items change the
            price, and what insurance cover and cancellation terms apply. Quotes
            and bookings are agreed directly with the provider.
          </p>
          <Link
            href="/contact"
            className="text-link mt-4 inline-block py-2"
          >
            Report incorrect company information
          </Link>
        </section>
      </div>
    </SiteShell>
  );
}

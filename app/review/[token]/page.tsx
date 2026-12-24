import Link from "next/link";
import { Clock3, Star } from "lucide-react";
import { ReviewForm } from "@/components/review-form";
import { PageHero } from "@/components/marketing/blocks";
import { ReviewFacts } from "@/components/review-facts";
import { SiteShell } from "@/components/site-shell";
import { getReviewSurveyState } from "@/lib/reviews";

function formatMoveDate(value: Date | null) {
  if (!value) return "Completed move";

  return new Intl.DateTimeFormat("en-NZ", {
    dateStyle: "medium",
  }).format(new Date(value));
}

export default async function ReviewSurveyPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const surveyState: Awaited<ReturnType<typeof getReviewSurveyState>> | { status: "unavailable" } = await getReviewSurveyState(token).catch(
    () => ({ status: "unavailable" }),
  );

  return (
    <SiteShell>
      {surveyState.status === "valid" ? (
        <>
          <PageHero
            eyebrow="Secure one-time survey"
            title="Share your verified move experience"
            aside={
              <ReviewFacts
                facts={[
                  { label: "Mover", value: surveyState.invite.moverCompanyName },
                  { label: "Route", value: `${surveyState.invite.fromCity} to ${surveyState.invite.toCity}` },
                  { label: "Move date", value: formatMoveDate(surveyState.invite.moveDate) },
                ]}
              />
            }
          />
          <section className="bg-brand-mist py-12 sm:py-16">
            <div className="marketing-shell">
          <ReviewForm
            token={token}
            moverCompanyName={surveyState.invite.moverCompanyName}
            customerName={surveyState.invite.customerName}
            routeLabel={`${surveyState.invite.fromCity} to ${surveyState.invite.toCity}`}
          />
            </div>
          </section>
        </>
      ) : (
        <section className="hero-wash py-16 sm:py-24">
          <div className="marketing-shell">
            <div className="panel mx-auto max-w-3xl text-center shadow-lift sm:p-12">
              <div className="icon-tile mx-auto h-16 w-16">
                {surveyState.status === "expired" || surveyState.status === "unavailable" ? (
                  <Clock3 className="h-7 w-7" />
                ) : (
                  <Star className="h-7 w-7" />
                )}
              </div>
              <h1 className="display-2 mt-6">
                {surveyState.status === "expired"
                  ? "This review link has expired"
                  : surveyState.status === "unavailable"
                    ? "Review links are temporarily unavailable"
                    : surveyState.status === "reviewed"
                      ? "This review has already been submitted"
                      : "This review link isn't available"}
              </h1>
              <p className="mt-4 leading-7 text-slate-600">
                {surveyState.status === "expired"
                  ? `Your secure review link for ${surveyState.moverCompanyName ?? "this move"} is no longer active.`
                  : surveyState.status === "unavailable"
                    ? "The review database could not be reached. Please try again shortly."
                    : surveyState.status === "reviewed"
                      ? `A verified review for ${surveyState.moverCompanyName ?? "this move"} has already been recorded.`
                      : "The secure survey token is invalid or has already been used."}
              </p>
              <div className="mt-8 flex justify-center">
                <Link
                  href="/movers"
                  className="btn-dark"
                >
                  Browse movers
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </SiteShell>
  );
}

import Link from "next/link";
import { MessageSquareText, Star } from "lucide-react";
import type { ReviewModerationStatus } from "@prisma/client";
import { EmptyState, PageHeader, Panel, Pill, type Tone } from "@/components/partner-dashboard/kit";
import { ReviewStars } from "@/components/review-stars";
import { cx } from "@/lib/utils";

type RatingsPanelProps = {
  ratings: {
    summary: {
      averageRating: number;
      totalReviewCount: number;
      fiveStarCount: number;
      fourStarCount: number;
      threeStarCount: number;
      twoStarCount: number;
      oneStarCount: number;
      communicationAverage: number;
      punctualityAverage: number;
      careOfBelongingsAverage: number;
      professionalismAverage: number;
      valueForMoneyAverage: number;
      recommendationRate: number;
      leaderboardEligible: boolean;
    } | null;
    pendingCount: number;
    recentReviews: Array<{
      id: string;
      overallRating: number;
      writtenReview: string | null;
      recommendMover: boolean | null;
      communicationRating: number | null;
      punctualityRating: number | null;
      careOfBelongingsRating: number | null;
      professionalismRating: number | null;
      valueForMoneyRating: number | null;
      moderationStatus: ReviewModerationStatus;
      isPublic: boolean;
      submittedAt: string;
      customerName: string;
      routeLabel: string;
    }>;
    competition: {
      isRanked: boolean;
      rank: number | null;
      rankedMoverCount: number;
      reviewsNeededToRank: number;
      value: string;
      detail: string;
    };
    leaderboard: Array<{
      id: string;
      companyName: string;
      averageRating: number;
      totalReviewCount: number;
      leaderboardEligible: boolean;
      rank: number | null;
      isCurrentMover: boolean;
    }>;
  };
};

const subRatings = [
  { key: "communicationAverage", label: "Communication" },
  { key: "punctualityAverage", label: "Punctuality" },
  { key: "careOfBelongingsAverage", label: "Care of belongings" },
  { key: "professionalismAverage", label: "Professionalism" },
  { key: "valueForMoneyAverage", label: "Value for money" },
] as const;

const reviewStatus: Record<ReviewModerationStatus, { label: string; tone: Tone }> = {
  APPROVED: { label: "Approved", tone: "good" },
  PENDING: { label: "Being checked", tone: "warn" },
  REJECTED: { label: "Not shown", tone: "neutral" },
};

export function MoverRatingsPanel({ ratings }: RatingsPanelProps) {
  const { summary } = ratings;
  const total = summary?.totalReviewCount ?? 0;
  const breakdown = [
    { stars: 5, count: summary?.fiveStarCount ?? 0 },
    { stars: 4, count: summary?.fourStarCount ?? 0 },
    { stars: 3, count: summary?.threeStarCount ?? 0 },
    { stars: 2, count: summary?.twoStarCount ?? 0 },
    { stars: 1, count: summary?.oneStarCount ?? 0 },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reviews"
        copy="When you mark a job as won, we ask the customer for a review. Approved reviews show on your public profile."
        action={total || ratings.recentReviews.length ? <Link href="/mover/reviews" className="dash-btn dash-btn-quiet"><MessageSquareText aria-hidden="true" className="h-4 w-4" />Reply to reviews</Link> : undefined}
      />

      {total && summary ? (
        <Panel title="Your rating">
          <div className="mt-4 grid gap-8 md:grid-cols-[200px_minmax(0,1fr)_minmax(0,1fr)]">
            <div>
              <p className="text-[3.25rem] font-extrabold leading-none tracking-[-0.04em] text-ink">{summary.averageRating.toFixed(1)}</p>
              <ReviewStars rating={summary.averageRating} size="lg" className="mt-3" />
              <p className="dash-copy mt-2">From {total} review{total === 1 ? "" : "s"}. {Math.round(summary.recommendationRate)}% would recommend you.</p>
            </div>
            <ul className="space-y-2.5">
              {breakdown.map((row) => (
                <li key={row.stars} className="flex items-center gap-3 text-[0.95rem] font-semibold text-ink">
                  <span className="w-14 shrink-0">{row.stars} star{row.stars === 1 ? "" : "s"}</span>
                  <span aria-hidden="true" className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100"><span className="block h-full rounded-full bg-brand-orange" style={{ width: `${(row.count / total) * 100}%` }} /></span>
                  <span className="w-6 text-right tabular-nums">{row.count}</span>
                </li>
              ))}
            </ul>
            <dl className="space-y-2.5">
              {subRatings.map((item) => (
                <div key={item.key} className="flex items-center justify-between gap-3 text-[0.95rem]">
                  <dt className="text-slate-600">{item.label}</dt>
                  <dd className="font-extrabold tabular-nums text-ink">{summary[item.key].toFixed(1)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Panel>
      ) : null}

      <Panel title="What customers said">
        {ratings.recentReviews.length ? (
          <ul className="mt-4 divide-y divide-[#e6ecf3] border-t border-[#e6ecf3]">
            {ratings.recentReviews.map((review) => {
              const status = reviewStatus[review.moderationStatus];
              return (
                <li key={review.id} className="py-5 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <ReviewStars rating={review.overallRating} />
                    <Pill tone={status.tone}>{review.isPublic ? "On your public profile" : status.label}</Pill>
                  </div>
                  <p className="mt-3 max-w-2xl text-base leading-7 text-ink">{review.writtenReview || "This customer left stars without a comment."}</p>
                  <p className="mt-2 text-[0.95rem] text-slate-600">
                    {review.customerName}, {review.routeLabel}
                    {review.recommendMover === null ? "" : review.recommendMover ? ". Would recommend you." : ". Wouldn't recommend you."}
                  </p>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="mt-4">
            <EmptyState icon={Star} title="No reviews yet" copy="Open a lead, win the job, then mark it as won. We'll email the customer for you." />
          </div>
        )}
      </Panel>

      {ratings.leaderboard.length ? (
        <Panel title="How you compare" copy={ratings.competition.detail}>
          <ol className="mt-4 divide-y divide-[#e6ecf3] border-t border-[#e6ecf3]">
            {ratings.leaderboard.map((entry) => (
              <li key={entry.id} className={cx("flex items-center gap-4 py-3.5", entry.isCurrentMover && "-mx-3 rounded-xl bg-brand-sky px-3")}>
                <span className="w-9 shrink-0 text-lg font-extrabold tabular-nums text-ink">{entry.rank ?? "–"}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-base font-bold text-ink">{entry.companyName}{entry.isCurrentMover ? " (you)" : ""}</span>
                  <span className="block text-sm text-slate-600">{entry.totalReviewCount} review{entry.totalReviewCount === 1 ? "" : "s"}{entry.leaderboardEligible ? "" : ", not ranked yet"}</span>
                </span>
                <span className="flex shrink-0 items-center gap-2 font-extrabold tabular-nums text-ink"><Star aria-hidden="true" className="h-4 w-4 fill-brand-orange text-brand-orange" />{entry.averageRating.toFixed(1)}</span>
              </li>
            ))}
          </ol>
        </Panel>
      ) : null}
    </div>
  );
}

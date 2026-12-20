import Link from "next/link";
import { MapPin } from "lucide-react";
import { CompanyLogo } from "@/components/company-logo";
import { ReviewStars } from "@/components/review-stars";
import { formatServiceAreaLabel } from "@/lib/nz-regions";
export type PublicMoverCardData = {
  id: string;
  companyName: string;
  businessDescription: string | null;
  logoUrl: string | null;
  serviceAreas: string[];
  yearsOperating: number | null;
  averageRating: number;
  totalReviewCount: number;
  leaderboardEligible: boolean;
  isVerifiedProfile: boolean;
  trustLabels?: string[];
  operatingRegion?: string | null;
  movingServices?: string[];
};
export function PublicMoverCard({ mover }: { mover: PublicMoverCardData }) {
  return (
    <article className="flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-6 text-ink shadow-soft">
      <div className="flex items-start gap-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white p-2 ring-1 ring-slate-200">
          <CompanyLogo src={mover.logoUrl} companyName={mover.companyName} />
        </div>
        <div>
          <h3 className="text-lg font-extrabold leading-snug">{mover.companyName}</h3>
          <p className="mt-1 text-sm text-slate-500">
            {mover.operatingRegion
              ? formatServiceAreaLabel(mover.operatingRegion)
              : "Operating location not supplied"}
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {mover.trustLabels?.map((label) => (
          <span
            key={label}
            className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200"
          >
            {label}
          </span>
        ))}
      </div>
      <p className="mt-4 flex items-start gap-2 text-sm leading-6 text-slate-600">
        <MapPin aria-hidden="true" size={16} className="mt-1 shrink-0 text-brand-teal" />
        {mover.serviceAreas.length
          ? mover.serviceAreas
              .slice(0, 4)
              .map(formatServiceAreaLabel)
              .join(" \u00b7 ")
          : "Ask the company about coverage"}
      </p>
      {mover.yearsOperating !== null && (
        <p className="mt-3 text-sm text-slate-600">
          {mover.yearsOperating} years operating &middot; evidence reviewed
        </p>
      )}
      {mover.totalReviewCount > 0 ? (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-700">
          <ReviewStars rating={mover.averageRating} />
          <span>
            {mover.averageRating.toFixed(1)} / 5 &middot;{" "}
            {mover.totalReviewCount}{" "}
            {mover.totalReviewCount === 1 ? "review" : "reviews"}
          </span>
        </div>
      ) : (
        <p className="mt-4 text-sm text-slate-500">
          New to Match &apos;n Move &middot; no customer reviews yet
        </p>
      )}
      <p className="mt-4 flex-1 text-sm leading-6 text-slate-600">
        {mover.businessDescription
          ? mover.businessDescription.replace(/\s+/g, " ").slice(0, 170) +
            (mover.businessDescription.length > 170 ? "..." : "")
          : "This company has not supplied a business description yet."}
      </p>
      {Boolean(mover.movingServices?.length) && (
        <p className="mt-3 text-sm font-semibold text-brand-tealDeep">
          {mover.movingServices?.slice(0, 3).join(" \u00b7 ")}
        </p>
      )}
      <div className="mt-5 grid grid-cols-2 gap-3">
        <Link
          href={"/movers/" + mover.id}
          className="flex min-h-11 items-center justify-center rounded-xl border border-slate-300 px-3 py-3 text-sm font-bold text-ink transition hover:border-ink"
        >
          View profile
        </Link>
        <Link
          href="/quote"
          className="flex min-h-11 items-center justify-center rounded-xl bg-brand-orange px-3 py-3 text-sm font-bold text-ink transition hover:brightness-105"
        >
          Request quotes
        </Link>
      </div>
    </article>
  );
}

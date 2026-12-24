import Link from "next/link";
import { ArrowRight, BadgeCheck, MessageSquareHeart, UserRoundSearch } from "lucide-react";
import { getPublicMovers } from "@/lib/public-movers";
import { PublicMoverCard } from "@/components/public-mover-card";
import { SectionHeader } from "@/components/marketing/blocks";

const points = [
  {
    Icon: UserRoundSearch,
    title: "Public company profiles",
    copy: "See service areas, the services a company offers and what it says about itself before you reply to a quote.",
  },
  {
    Icon: BadgeCheck,
    title: "Checks explained clearly",
    copy: "Business identity and contact checks are shown separately from company-supplied details, so you know what was checked.",
  },
  {
    Icon: MessageSquareHeart,
    title: "Reviews from real requests",
    copy: "Customers who request quotes through Match 'n Move are invited to review the company they used, and companies can reply.",
  },
] as const;

export async function MoverReviewsShowcase() {
  const reviewed = (await getPublicMovers())
    .filter((mover) => mover.totalReviewCount > 0)
    .sort((a, b) => b.totalReviewCount - a.totalReviewCount)
    .slice(0, 3);

  return (
    <section id="mover-reviews" className="scroll-mt-24 bg-brand-mist py-16 sm:py-24" aria-labelledby="reviews-title">
      <div className="marketing-shell">
        <SectionHeader
          id="reviews-title"
          eyebrow="Know who you're comparing"
          title={reviewed.length ? "Moving companies customers rate" : "Know who you're dealing with"}
          copy="Every quote comes from a real company with a profile you can check."
          action={
            <Link href="/movers" className="btn-ghost shrink-0">
              Browse movers
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          }
        />
        {reviewed.length > 0 ? (
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {reviewed.map((mover) => (
              <PublicMoverCard key={mover.id} mover={mover} />
            ))}
          </div>
        ) : null}
        <ul className={`grid gap-4 md:grid-cols-3 ${reviewed.length ? "mt-6" : "mt-10"}`}>
          {points.map(({ Icon, title, copy }) => (
            <li key={title} className="rounded-3xl bg-white p-6 ring-1 ring-slate-200">
              <Icon aria-hidden="true" className="h-7 w-7 text-brand-teal" />
              <h3 className="mt-4 text-lg font-extrabold text-ink">{title}</h3>
              <p className="mt-2 leading-7 text-slate-600">{copy}</p>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-slate-500">
          Want the detail?{" "}
          <Link href="/trust" className="font-semibold text-brand-tealDeep underline underline-offset-4">
            See what we check and what we don&apos;t
          </Link>
          .
        </p>
      </div>
    </section>
  );
}

import Link from "next/link";
import { AlertCircle, CheckCircle2, Clock3, ShieldCheck } from "lucide-react";
import { SiteShell } from "@/components/site-shell";

export default async function ReviewSubmittedPage({
  searchParams,
}: {
  searchParams?: Promise<{ mover?: string; status?: string }>;
}) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const moverName = resolvedSearchParams?.mover ?? "your mover";
  const moderationStatus = resolvedSearchParams?.status ?? "APPROVED";

  const statusConfig =
    moderationStatus === "PENDING"
      ? {
          icon: Clock3,
          iconTone: "bg-amber-50 text-amber-600",
          badgeTone: "border-amber-200 bg-amber-50 text-amber-700",
          badgeLabel: "Review awaiting check",
          title: `Thanks for reviewing ${moverName}`,
          body:
            "Your rating has been received. Because you included written comments that need a quick trust and safety check, they are currently pending review before appearing publicly on Match 'n Move.",
        }
      : moderationStatus === "REJECTED"
        ? {
            icon: AlertCircle,
            iconTone: "bg-rose-50 text-rose-600",
            badgeTone: "border-rose-200 bg-rose-50 text-rose-700",
            badgeLabel: "Review received",
            title: `Thanks for rating ${moverName}`,
            body:
              "Your verified rating has been recorded. Your written comments were held back by our automatic review checks, so they will not appear publicly in their current form.",
          }
        : {
            icon: CheckCircle2,
            iconTone: "bg-emerald-50 text-emerald-600",
            badgeTone: "border-emerald-200 bg-emerald-50 text-emerald-700",
            badgeLabel: "Verified review received",
            title: `Thanks for reviewing ${moverName}`,
            body:
              "Your feedback has been recorded through a secure post-job survey and is now ready to support verified customer ratings on Match 'n Move.",
          };

  const Icon = statusConfig.icon;

  return (
    <SiteShell>
      <section className="hero-wash py-16 sm:py-24">
        <div className="marketing-shell">
          <div className="panel mx-auto max-w-3xl text-center shadow-lift sm:p-12">
            <div className={`mx-auto grid h-16 w-16 place-items-center rounded-2xl ${statusConfig.iconTone}`}>
              <Icon aria-hidden="true" className="h-8 w-8" />
            </div>
            <p className={`mt-6 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${statusConfig.badgeTone}`}>
              <ShieldCheck className="h-4 w-4" />
              {statusConfig.badgeLabel}
            </p>
            <h1 className="page-title mt-5">
              {statusConfig.title}
            </h1>
            <p className="mx-auto mt-4 max-w-xl leading-7 text-slate-600">
              {statusConfig.body}
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <Link
                href="/movers"
                className="btn-dark"
              >
                Browse movers
              </Link>
              <Link
                href="/quote"
                className="btn-ghost"
              >
                Request another quote
              </Link>
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}

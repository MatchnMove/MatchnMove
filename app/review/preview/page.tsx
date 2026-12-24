import Link from "next/link";

import { ReviewForm } from "@/components/review-form";
import { PageHero } from "@/components/marketing/blocks";
import { ReviewFacts } from "@/components/review-facts";
import { SiteShell } from "@/components/site-shell";

export default function ReviewPreviewPage() {
  const moverCompanyName = "North Harbour Movers";
  const customerName = "Jamie Wilson";
  const routeLabel = "Auckland to Hamilton";

  return (
    <SiteShell>
      <PageHero
        eyebrow="Review form preview"
        title="Share your verified move experience"
        copy="This is a safe preview of the secure post-move review screen. You can click through the form and submit it without creating a real review."
        aside={
          <ReviewFacts
            facts={[
              { label: "Mover", value: moverCompanyName },
              { label: "Route", value: routeLabel },
              { label: "Mode", value: "Preview only" },
            ]}
          />
        }
      />
      <section className="bg-brand-mist py-12 sm:py-16">
        <div className="marketing-shell space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {[
              ["APPROVED", "View approved thank-you"],
              ["PENDING", "View pending thank-you"],
              ["REJECTED", "View rejected thank-you"],
            ].map(([status, label]) => (
              <Link
                key={status}
                href={`/review/submitted?mover=${encodeURIComponent(moverCompanyName)}&status=${status}`}
                className="btn-ghost"
              >
                {label}
              </Link>
            ))}
          </div>

          <div>
            <ReviewForm
              token="preview-token"
              moverCompanyName={moverCompanyName}
              customerName={customerName}
              routeLabel={routeLabel}
              previewMode
            />
          </div>
        </div>
      </section>
    </SiteShell>
  );
}

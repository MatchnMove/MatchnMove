import Link from "next/link";
import { PageHero } from "@/components/marketing/blocks";
import { SiteShell } from "@/components/site-shell";
import { getCustomerRequest, requestReference } from "@/lib/customer-access";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Request Confirmation | Match 'n Move",
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};
export default async function Thanks() {
  const quote = await getCustomerRequest();
  return (
    <SiteShell>
      <PageHero
        eyebrow={<>Match &apos;n Move</>}
        title={quote ? "Your request has been received." : "View your request securely."}
        copy={
          quote ? (
            <>
              Suitable companies can review your moving enquiry
              {quote.cleaningRequest ? " and your separate cleaning enquiry" : ""}. Responses depend on
              provider availability. Companies contact you directly by email or phone, and you can choose
              whether to accept any quote.
            </>
          ) : (
            "Use the browser where you submitted your enquiry or open your private return link. A reference in a URL does not prove a request was submitted."
          )
        }
        actions={
          quote ? (
            <Link href="/request" className="btn-primary">
              View request &amp; create a private return link
            </Link>
          ) : undefined
        }
      >
        {quote ? (
          <p className="mt-6 text-slate-600">
            Your reference:{" "}
            <span className="break-all font-extrabold text-ink">{requestReference(quote.id)}</span>
          </p>
        ) : null}
      </PageHero>
      <section className="bg-white py-12 sm:py-16">
        <div className="marketing-shell">
          {quote ? (
            <>
              <h2 className="display-2">What happens next</h2>
              <ol className="mt-8 grid gap-4 md:grid-cols-3">
                {[
                  "Check your submitted details and keep your reference.",
                  "Discuss scope, pricing and terms with companies that respond.",
                  "Confirm any booking directly with the provider you choose.",
                ].map((step, index) => (
                  <li key={step} className="panel flex gap-4 sm:p-6">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-cream font-extrabold text-brand-orangeDeep">
                      {index + 1}
                    </span>
                    <span className="leading-7 text-slate-700">{step}</span>
                  </li>
                ))}
              </ol>
            </>
          ) : null}
          <div className={`flex flex-col gap-3 sm:flex-row ${quote ? "mt-10" : ""}`}>
            <Link href="/contact" className="btn-ghost">
              Request support
            </Link>
            <Link href="/resources/moving-house-checklist" className="btn-ghost">
              Plan your checklist
            </Link>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}

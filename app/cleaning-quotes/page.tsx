import Link from "next/link";
import { ArrowRight, House, KeyRound, Sparkles } from "lucide-react";
import { CtaBand, FaqSection, PageHero } from "@/components/marketing/blocks";
import { SiteShell } from "@/components/site-shell";
import { createPageMetadata } from "@/lib/seo";
export const metadata = createPageMetadata({
  title: "Moving & Cleaning Quotes NZ | Move-out and Move-in Cleaning",
  description:
    "Add optional end-of-tenancy, move-out or move-in cleaning to your moving quote request. Select services, the property to clean and flexible scheduling.",
  path: "/cleaning-quotes",
});
const questions = [
  [
    "Can I choose my new home?",
    "Yes. Choose move-in cleaning and explicitly authorise the destination property. Cleaners for this enquiry receive that property only.",
  ],
  [
    "What if I need both properties cleaned?",
    "Each request currently supports one cleaning property. Contact support with your request reference to discuss the second property.",
  ],
  [
    "Do I need a confirmed date?",
    "No. You can leave the date open and choose a flexible time window. Tell the cleaner about key handover and whether cleaning needs to happen before or after movers.",
  ],
  [
    "Are moving and cleaning booked together?",
    "They are separate provider services. Request them together, then confirm price, scope, availability and bookings directly with each company. Responses are not guaranteed.",
  ],
  [
    "What does a cleaner see?",
    "The preview includes general location, selected services, property information and schedule preferences. A recorded purchase unlocks contact details, the selected property's exact address and your cleaning notes. The other address and moving inventory are not shared.",
  ],
  [
    "Is requesting quotes free?",
    "Yes. You can choose whether to accept any offer. Cleaning remains optional and is only requested when you select it and consent to sharing.",
  ],
];
const situations = [
  {
    Icon: KeyRound,
    title: "Moving out",
    copy: "Choose end-of-tenancy, general move-out or deep cleaning. Confirm what your tenancy or property handover needs with your cleaner.",
  },
  {
    Icon: House,
    title: "Moving in",
    copy: "Plan a clean before unpacking. Select the destination and give permission to share that property with relevant cleaners.",
  },
  {
    Icon: Sparkles,
    title: "Specialist requirements",
    copy: "Choose oven, carpet, window, kitchen and bathroom cleaning, or add other requirements. Providers confirm which services they can offer.",
  },
] as const;
const steps = [
  "Enter pickup, destination and moving requirements.",
  "In the final step, choose optional cleaning, its services and the property to clean.",
  "Consent to sharing. Relevant providers can respond directly with separate quotes.",
] as const;
export default function Cleaning() {
  return (
    <SiteShell>
      <PageHero
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Cleaning quotes", href: "/cleaning-quotes" },
        ]}
        eyebrow="Moving quotes + optional cleaning"
        title="Moving house? Get the clean sorted too."
        copy="One starting process for the move and the clean. Request moving quotes, then add cleaning for your old place or new home without entering the same property details again."
        actions={
          <Link className="btn-primary" href="/quote?cleaning=1">
            Start moving &amp; cleaning quotes
            <ArrowRight aria-hidden="true" className="h-5 w-5" />
          </Link>
        }
      >
        <p className="mt-4 text-sm font-medium text-slate-600">
          Free to request &middot; optional cleaning &middot; no obligation
        </p>
      </PageHero>

      <section className="bg-white py-14 sm:py-20">
        <div className="marketing-shell">
          <div className="grid gap-4 md:grid-cols-3">
            {situations.map(({ Icon, title, copy }) => (
              <section className="panel sm:p-7" key={title}>
                <span className="icon-tile">
                  <Icon aria-hidden="true" className="h-5 w-5" />
                </span>
                <h2 className="panel-title mt-5">{title}</h2>
                <p className="mt-3 leading-7 text-slate-600">{copy}</p>
              </section>
            ))}
          </div>

          <div className="mt-14 grid gap-10 lg:grid-cols-2 lg:gap-16">
            <section>
              <h2 className="display-2">How the shared request works</h2>
              <ol className="mt-8 space-y-4">
                {steps.map((step, index) => (
                  <li key={step} className="flex gap-4 leading-7 text-slate-600">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-cream text-base font-extrabold text-brand-orangeDeep">
                      {index + 1}
                    </span>
                    <span className="pt-1.5">{step}</span>
                  </li>
                ))}
              </ol>
            </section>
            <section className="panel-muted self-start">
              <h2 className="panel-title">Plan the handover, not just the date.</h2>
              <p className="mt-4 leading-7 text-slate-600">
                Tell cleaners whether the property will be empty, your preferred
                date or flexible window, and whether cleaning should happen before
                or after the movers. Add parking, stairs or key arrangements
                privately. Confirm timing directly before booking.
              </p>
              <ul className="mt-5 space-y-1">
                {[
                  ["/trust", "How information is shared"],
                  ["/resources/move-out-cleaning-checklist-nz", "Move-out cleaning checklist"],
                  ["/cleaner/partner", "For cleaning companies"],
                ].map(([href, label]) => (
                  <li key={href}>
                    <Link href={href} className="text-link inline-block py-1.5">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </section>

      <FaqSection
        withSchema={false}
        eyebrow="Cleaning"
        title="Cleaning quote questions"
        faqs={questions.map(([q, a]) => ({ q, a }))}
      />
      <CtaBand
        title="Ready to organise the move and the clean?"
        copy="One request for both. Free, with no obligation to book."
        href="/quote?cleaning=1"
        label="Start my request"
      />
    </SiteShell>
  );
}

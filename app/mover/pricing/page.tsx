import { LEAD_PRICING } from "@/lib/lead-pricing";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeDollarSign, Building2, CheckCircle2, FileText, Route, ShieldCheck, Sparkles } from "lucide-react";
import { PageHero, SectionHeader } from "@/components/marketing/blocks";
import { CheckList } from "@/components/marketing/landing";
import { SiteShell } from "@/components/site-shell";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Moving Company Lead Pricing",
  description:
    "See Match 'n Move lead pricing for New Zealand moving companies, including membership, lead modifiers, and monthly billing.",
  path: "/mover/pricing",
});

const money = (cents: number) =>
  new Intl.NumberFormat("en-NZ", {
    style: "currency",
    currency: "NZD",
    maximumFractionDigits: 2,
  }).format(cents / 100);
const pricingLevers = [
  {
    title: "Free mover membership",
    price: "$0/month",
    description:
      "Join the platform, complete your profile, and review lead opportunities without paying a subscription.",
  },
  {
    title: "Base lead price",
    price: money(LEAD_PRICING.basePrice) + " NZD",
    description:
      "Standard local leads start at the configured base price shown above.",
  },
  {
    title: "Billed monthly",
    price: "Invoice",
    description:
      "Movers unlock leads immediately and settle the total with a month-end invoice instead of paying per unlock on the spot.",
  },
] as const;

const modifierRows = [
  {
    label: "Local move",
    amount: money(LEAD_PRICING.basePrice),
    detail: "Standard local jobs begin at the base rate.",
  },
  {
    label: "Large home",
    amount: "+" + money(LEAD_PRICING.largeHomeModifier),
    detail:
      "Applied when the move is for a larger home and the quoting workload is heavier.",
  },
  {
    label: "Urgent move",
    amount: "+" + money(LEAD_PRICING.urgentModifier),
    detail:
      "Applied to short-notice jobs that need faster response and scheduling.",
  },
  {
    label: "Long haul across island",
    amount: "+" + money(LEAD_PRICING.sameIslandLongHaulModifier),
    detail:
      "Applied to longer same-island routes that take more planning and transport time.",
  },
  {
    label: "Between islands",
    amount: "+" + money(LEAD_PRICING.interIslandModifier),
    detail:
      "Applied when the move crosses between the North and South Islands.",
  },
] as const;

const invoiceFlow = [
  {
    title: "See the lead price first",
    description:
      "The dashboard shows the lead price before the mover opens the full customer details.",
  },
  {
    title: "Unlock immediately",
    description:
      "There is no per-lead checkout flow. The mover can open the lead right away.",
  },
  {
    title: "Charges are tracked automatically",
    description:
      "Each unlocked lead is recorded so the finance trail stays clear for support and billing.",
  },
  {
    title: "Receive one invoice at month end",
    description:
      "Instead of paying lead by lead, movers receive a combined invoice for the month.",
  },
] as const;

const valuePillars = [
  {
    icon: Route,
    title: "Faster dispatch decisions",
    description:
      "Office teams can open the opportunity immediately instead of stopping to pay first.",
  },
  {
    icon: BadgeDollarSign,
    title: "Simple cost model",
    description:
      "The configured base price plus applicable fixed modifiers determines the displayed lead price.",
  },
  {
    icon: Building2,
    title: "Built for real operators",
    description:
      "Owners, dispatchers, and on-road staff can understand the pricing at a glance from any device.",
  },
  {
    icon: ShieldCheck,
    title: "Clear audit trail",
    description:
      "Lead access and billing records stay visible so finance and support can verify what happened.",
  },
] as const;

const securityLayers = [
  {
    icon: ShieldCheck,
    title: "Assigned-lead access",
    description:
      "Only the mover company attached to the lead can unlock and work that opportunity.",
  },
  {
    icon: FileText,
    title: "Invoice-ready records",
    description:
      "Unlocked leads are stored as billing entries so month-end invoicing can be checked easily.",
  },
  {
    icon: CheckCircle2,
    title: "Server-side state changes",
    description:
      "Lead status changes and unlock events are written on the server, not just in the browser.",
  },
  {
    icon: Sparkles,
    title: "Cleaner commercial flow",
    description:
      "The mover journey focuses on response speed and trust instead of interrupting the workflow with checkout.",
  },
] as const;

const exampleLeadPrices = [
  {
    title: "Standard local apartment move",
    price: money(LEAD_PRICING.basePrice),
    detail: "A typical local lead with no urgent timing or long-haul modifier.",
  },
  {
    title: "Large local home",
    price: money(LEAD_PRICING.basePrice + LEAD_PRICING.largeHomeModifier),
    detail: "Base lead price plus the larger-home modifier.",
  },
  {
    title: "Urgent long-haul move",
    price: money(
      LEAD_PRICING.basePrice +
        LEAD_PRICING.urgentModifier +
        LEAD_PRICING.sameIslandLongHaulModifier,
    ),
    detail:
      "Base lead price, urgent timing and same-island long-haul modifier.",
  },
  {
    title: "Between-islands move",
    price:
      money(LEAD_PRICING.basePrice + LEAD_PRICING.interIslandModifier) + "+",
    detail:
      "Base lead price plus the inter-island modifier; large or urgent moves can add more.",
  },
] as const;

const moverControls = [
  "See the lead price before opening customer contact details.",
  "Use service areas so your team receives routes you can actually quote.",
  "Track every opened lead in billing history before month-end invoicing.",
  "Contact support if a lead is clearly unusable or outside the stated route.",
] as const;

const policies = [
  "No subscription is required to start using the platform.",
  "No checkout step blocks the mover from opening the lead.",
  "The lead price is shown before unlock so the team knows what will appear on the invoice.",
  "Pricing uses fixed rules instead of vague variable charges.",
];

export default function MoverPricingPage() {
  return (
    <SiteShell>
      <PageHero
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Mover pricing", href: "/mover/pricing" },
        ]}
        eyebrow="Mover pricing and invoicing"
        title="Instant lead access with one clear invoice at month end."
        copy={
          <>
            Match &apos;n Move is free to join for movers. Leads no longer require a payment at unlock
            time. Your team can open the lead immediately, and the month&apos;s total is invoiced later
            in one simple billing cycle.
          </>
        }
        actions={
          <>
            <Link href="/mover/login?mode=signup" className="btn-primary">
              Join as a mover
              <ArrowRight aria-hidden="true" className="h-5 w-5" />
            </Link>
            <Link href="/mover/dashboard" className="btn-ghost">
              Open dashboard
            </Link>
          </>
        }
        aside={
          <dl className="divide-y divide-slate-200 rounded-3xl border border-slate-200 bg-white px-6 shadow-lift sm:px-8">
            {pricingLevers.map((item) => (
              <div key={item.title} className="py-6">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <dt className="font-extrabold text-ink">{item.title}</dt>
                  <dd className="text-lg font-extrabold tabular-nums text-brand-tealDeep">{item.price}</dd>
                </div>
                <dd className="mt-2 text-[0.95rem] leading-7 text-slate-600">{item.description}</dd>
              </div>
            ))}
          </dl>
        }
      />

      <section className="bg-white py-14 sm:py-20" aria-labelledby="lead-price-title">
        <div className="marketing-shell">
          <SectionHeader id="lead-price-title" eyebrow="Detailed pricing" title="What shapes each lead price" />
          <div className="mt-10 grid gap-4 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
            <dl className="divide-y divide-slate-200 rounded-3xl border border-slate-200 bg-white px-6 sm:px-8">
              {modifierRows.map((row) => (
                <div key={row.label} className="py-5">
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="font-extrabold text-ink">{row.label}</dt>
                    <dd className="shrink-0 font-extrabold tabular-nums text-ink">{row.amount}</dd>
                  </div>
                  <dd className="mt-1 leading-7 text-slate-600">{row.detail}</dd>
                </div>
              ))}
            </dl>
            <div className="rounded-3xl bg-brand-cream p-6 sm:p-8">
              <h3 className="panel-title">Mover-friendly policy</h3>
              <div className="mt-5">
                <CheckList items={policies} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-brand-mist py-14 sm:py-20" aria-labelledby="examples-title">
        <div className="marketing-shell">
          <SectionHeader
            id="examples-title"
            eyebrow="Example lead prices"
            title="A quicker way to understand likely costs"
          />
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {exampleLeadPrices.map((example) => (
              <li key={example.title} className="panel flex flex-col sm:p-6">
                <p className="text-3xl font-extrabold tracking-[-0.03em] tabular-nums text-ink">{example.price}</p>
                <h3 className="mt-3 font-extrabold text-ink">{example.title}</h3>
                <p className="mt-2 leading-7 text-slate-600">{example.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-white py-14 sm:py-20" aria-labelledby="billing-title">
        <div className="marketing-shell">
          <SectionHeader
            id="billing-title"
            eyebrow="How billing works"
            title={
              <>
                A straightforward <span className="whitespace-nowrap">unlock-now,</span>{" "}
                <span className="whitespace-nowrap">invoice-later</span> flow
              </>
            }
          />
          <ol className="mt-10 grid gap-4 md:grid-cols-2">
            {invoiceFlow.map((step, index) => (
              <li key={step.title} className="panel flex gap-4 sm:p-6">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-cream font-extrabold text-brand-orangeDeep">
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-lg font-extrabold text-ink">{step.title}</h3>
                  <p className="mt-1.5 leading-7 text-slate-600">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-4 rounded-[32px] bg-ink p-6 text-white sm:p-10">
            <h3 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Movers stay in control before they open a lead.
            </h3>
            <ul className="mt-6 grid gap-x-10 gap-y-4 md:grid-cols-2">
              {moverControls.map((control) => (
                <li key={control} className="flex gap-3 leading-7 text-slate-200">
                  <CheckCircle2 aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-brand-orange" />
                  {control}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-brand-mist py-14 sm:py-20" aria-labelledby="why-title">
        <div className="marketing-shell">
          <SectionHeader id="why-title" eyebrow="Security and trust" title="The billing trail stays easy to verify." />
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[...valuePillars, ...securityLayers].map(({ icon: Icon, title, description }) => (
              <li key={title} className="panel sm:p-6">
                <span className="icon-tile">
                  <Icon aria-hidden="true" className="h-5 w-5" />
                </span>
                <h3 className="mt-5 text-lg font-extrabold text-ink">{title}</h3>
                <p className="mt-2 leading-7 text-slate-600">{description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-white py-14 sm:py-20" aria-labelledby="joining-title">
        <div className="marketing-shell grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <h2 id="joining-title" className="display-2">
            Joining and managing enquiries
          </h2>
          <div>
            <p className="leading-8 text-slate-600">
              Create a free mover account, confirm your email and choose your
              service areas. Active eligible accounts can preview matched moving
              enquiries while completing public profile checks. The preview
              withholds customer contact details and exact addresses until you
              unlock. Enquiry volume and bookings are not guaranteed.
            </p>
            <p className="mt-4 leading-8 text-slate-600">
              Manage coverage in your dashboard. Contact support with the lead
              reference for an unsuitable or invalid enquiry so the record can be
              reviewed. Any charge adjustment depends on that review; there is no
              automatic booking guarantee.
            </p>
            <Link href="/mover/login?mode=signup" className="btn-primary mt-7">
              Register your moving company
              <ArrowRight aria-hidden="true" className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}

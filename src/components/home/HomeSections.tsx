import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Calculator,
  ClipboardList,
  Home as HomeIcon,
  MapPinned,
  MessageSquareQuote,
  Package,
  Ship,
  Sparkles,
  Truck,
  Warehouse,
} from "lucide-react";
import { CostTable, SectionHeader } from "@/components/marketing/blocks";
import { CITY_PAGES, LOCAL_COST_ROWS, ROUTE_PAGES } from "@/lib/seo-locations";
import { MOVING_SERVICES } from "@/lib/moving-services";
import moversImage from "@/public/images/items/header.webp";

/* ---------------- How it works ---------------- */

const steps = [
  {
    Icon: ClipboardList,
    title: "Tell us about your move",
    copy: "Your route, date and what's moving. Add an inventory if you like, so every quote is for the same job.",
  },
  {
    Icon: MessageSquareQuote,
    title: "Movers send their prices",
    copy: "Your request goes to moving companies that cover your route. They contact you directly with a quote.",
  },
  {
    Icon: Truck,
    title: "Compare and choose",
    copy: "Check price, timing, what's included and reviews. Book the one that suits you, or none at all.",
  },
] as const;

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-24 bg-white py-16 sm:py-24" aria-labelledby="how-title">
      <div className="marketing-shell grid items-center gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
        <div>
          <SectionHeader
            id="how-title"
            eyebrow="How it works"
            title="One request. Quotes come to you."
            copy="Skip calling around moving companies one by one. Describe your move once and compare real prices side by side."
          />
          <ol className="mt-10 space-y-4">
            {steps.map(({ Icon, title, copy }, index) => (
              <li key={title} className="flex gap-5 rounded-3xl border border-slate-200 bg-white p-5 transition hover:border-brand-teal/40 hover:shadow-soft sm:p-6">
                <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-ink text-white">
                  <Icon aria-hidden="true" className="h-5 w-5" />
                  <span className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-brand-orange text-xs font-extrabold text-ink">
                    {index + 1}
                  </span>
                </span>
                <span>
                  <span className="block text-lg font-extrabold text-ink">{title}</span>
                  <span className="mt-1 block leading-7 text-slate-600">{copy}</span>
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/quote" className="btn-primary">
              Start my free request
              <ArrowRight aria-hidden="true" className="h-5 w-5" />
            </Link>
            <Link href="/trust" className="btn-ghost">
              How we check movers
            </Link>
          </div>
        </div>
        <div className="relative">
          <div className="relative hidden overflow-hidden rounded-[36px] shadow-lift lg:block">
            <Image
              src={moversImage}
              alt="Two movers carrying a box into a bright new home"
              sizes="(min-width: 1024px) 40vw, 100vw"
              placeholder="blur"
              className="aspect-[5/6] w-full object-cover object-[60%_50%]"
            />
          </div>
          <div className="rounded-3xl bg-ink p-5 text-white shadow-lift lg:absolute lg:-bottom-6 lg:right-8 lg:w-80">
            <p className="text-sm font-semibold text-brand-orange">Why compare?</p>
            <p className="mt-1 leading-7 text-slate-200">
              Prices for the same move can vary a lot between companies. Comparing like for like is the
              simplest way to find a fair price.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Services ---------------- */

const serviceIcons: Record<string, typeof HomeIcon> = {
  "house-movers": HomeIcon,
  "apartment-movers": Building2,
  "long-distance-movers": Truck,
  "inter-island-movers": Ship,
  "storage-moves": Warehouse,
  "moving-and-cleaning": Sparkles,
};

export function ServicesGrid() {
  return (
    <section className="bg-brand-mist py-16 sm:py-24" aria-labelledby="services-title">
      <div className="marketing-shell">
        <SectionHeader
          id="services-title"
          eyebrow="What we can help with"
          title="Quotes for every kind of move"
          copy="From a one-bedroom flat to a family home on the other island."
        />
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MOVING_SERVICES.map((service) => {
            const Icon = serviceIcons[service.slug] ?? Package;
            return (
              <li key={service.slug}>
                <Link
                  href={`/moving-services/${service.slug}`}
                  className="group grid h-full grid-cols-[auto_1fr] gap-x-4 rounded-3xl border border-slate-200 bg-white p-4 transition hover:-translate-y-1 hover:border-brand-teal/50 hover:shadow-lift sm:flex sm:flex-col sm:p-6"
                >
                  <span className="row-span-2 grid h-11 w-11 place-items-center rounded-2xl bg-brand-sky text-brand-blue transition group-hover:bg-brand-teal group-hover:text-white sm:h-12 sm:w-12">
                    <Icon aria-hidden="true" className="h-6 w-6" />
                  </span>
                  <span className="text-lg font-extrabold text-ink sm:mt-5">{service.name}</span>
                  <span className="mt-1 flex-1 leading-7 text-slate-600 sm:mt-2">{service.summary}</span>
                  <span className="mt-5 hidden items-center gap-1.5 text-sm font-bold text-brand-tealDeep sm:inline-flex">
                    Learn more
                    <ArrowRight aria-hidden="true" className="h-4 w-4 transition group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- Cities and routes ---------------- */

export function CitiesAndRoutes() {
  const popularRoutes = ROUTE_PAGES.slice(0, 8);
  return (
    <section className="bg-white py-16 sm:py-24" aria-labelledby="cities-title">
      <div className="marketing-shell">
        <SectionHeader
          id="cities-title"
          eyebrow="Movers near you"
          title="Compare movers in your city"
          copy="Local tips, typical costs and moving companies for New Zealand's main centres."
          action={
            <Link href="/moving-companies" className="btn-ghost shrink-0">
              All cities
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          }
        />

        <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {CITY_PAGES.slice(0, 10).map((city) => (
            <li key={city.slug}>
              <Link
                href={`/moving-companies/${city.slug}`}
                className="group flex h-full items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-4 transition hover:border-brand-teal/60 hover:bg-brand-sky/40"
              >
                <span>
                  <span className="block font-extrabold text-ink">{city.name}</span>
                  <span className="block text-xs font-medium text-slate-500">{city.island} Island</span>
                </span>
                <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-brand-tealDeep" />
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-12 rounded-[32px] bg-ink p-6 text-white sm:p-10">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.16em] text-brand-orange">
                <MapPinned aria-hidden="true" className="h-4 w-4" />
                Popular routes
              </p>
              <h3 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Moving between cities?</h3>
            </div>
            <Link href="/moving-services/long-distance-movers" className="text-sm font-bold text-sky-200 underline underline-offset-4">
              Long-distance moving guide
            </Link>
          </div>
          <ul className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {popularRoutes.map((route) => (
              <li key={route.slug}>
                <Link
                  href={`/moving-routes/${route.slug}`}
                  className="flex min-h-[52px] items-center justify-between gap-3 rounded-2xl bg-white/5 px-4 py-3 font-semibold ring-1 ring-white/10 transition hover:bg-white/10"
                >
                  <span>
                    {route.from} <span className="text-slate-400">→</span> {route.to}
                  </span>
                  <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-400" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Costs ---------------- */

export function CostSnapshot() {
  return (
    <section className="bg-[linear-gradient(180deg,#fff8ec,#ffffff)] py-16 sm:py-24" aria-labelledby="costs-title">
      <div className="marketing-shell grid items-start gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
        <div>
          <SectionHeader
            id="costs-title"
            eyebrow="What does moving cost?"
            title="Know roughly what to expect before you compare"
            copy="These are broad 2026 planning ranges for local moves in New Zealand. Stairs, distance, timing, packing and extras can all change the price, which is why comparing real quotes matters."
          />
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/resources/moving-cost-calculator" className="btn-dark">
              <Calculator aria-hidden="true" className="h-5 w-5" />
              Try the cost calculator
            </Link>
            <Link href="/resources/nz-moving-costs-2026" className="btn-ghost">
              Read the cost guide
            </Link>
          </div>
        </div>
        <CostTable
          caption="Local moves · indicative NZD"
          rows={LOCAL_COST_ROWS}
          note={
            <>
              Planning ranges from publicly advertised rates and moving guides, not Match &apos;n Move quotes.
              Long-distance and inter-island moves cost more.{" "}
              <Link href="/resources/nz-moving-costs-2026" className="font-semibold text-brand-tealDeep underline">
                See the full guide
              </Link>
              .
            </>
          }
        />
      </div>
    </section>
  );
}

/* ---------------- Partner band ---------------- */

export function PartnerBand() {
  return (
    <section className="bg-white pb-16 sm:pb-24" aria-labelledby="partner-title">
      <div className="marketing-shell">
        <div className="grid gap-6 rounded-[32px] border border-slate-200 bg-brand-mist p-6 sm:p-10 md:grid-cols-[1.4fr_1fr] md:items-center">
          <div>
            <p className="eyebrow">For moving &amp; cleaning companies</p>
            <h2 id="partner-title" className="mt-3 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              Meet customers who are planning a move
            </h2>
            <p className="mt-3 max-w-xl leading-7 text-slate-600">
              Choose your service areas, see each enquiry and its price before you unlock it, and only pay for
              the leads you want. Enquiry volume isn&apos;t guaranteed.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row md:flex-col lg:flex-row">
            <Link href="/mover/pricing" className="btn-dark flex-1">
              Mover pricing
            </Link>
            <Link href="/cleaner/partner" className="btn-ghost flex-1">
              For cleaners
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

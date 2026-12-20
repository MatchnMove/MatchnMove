import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, Check } from "lucide-react";
import { Breadcrumbs, type Crumb } from "@/components/marketing/blocks";
import { HeroQuoteCard } from "@/src/components/hero/HeroQuoteCard";
import { PublicMoverCard, type PublicMoverCardData } from "@/components/public-mover-card";

export function LandingHero({
  crumbs,
  eyebrow,
  title,
  intro,
  facts,
  quoteTitle,
  quoteSource,
}: {
  crumbs: Crumb[];
  eyebrow: string;
  title: string;
  intro: string[];
  facts?: Array<{ label: string; value: string }>;
  quoteTitle: string;
  quoteSource: string;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-[linear-gradient(160deg,#fff8ec_0%,#ffffff_45%,#eaf3fb_100%)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 -z-10 h-[26rem] w-[26rem] rounded-full bg-brand-teal/15 blur-3xl"
      />
      <div className="marketing-shell grid gap-10 py-10 sm:py-14 lg:grid-cols-[1.15fr_0.85fr] lg:items-start lg:gap-14 lg:py-16">
        <div className="min-w-0">
          <Breadcrumbs items={crumbs} />
          <p className="eyebrow mt-6">{eyebrow}</p>
          <h1 className="display-1 mt-3 !text-[clamp(2.2rem,5vw,3.8rem)]">{title}</h1>
          <div className="mt-6 max-w-2xl space-y-4">
            {intro.map((paragraph) => (
              <p key={paragraph} className="lede">
                {paragraph}
              </p>
            ))}
          </div>
          {facts?.length ? (
            <dl className="mt-8 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-3">
              {facts.map((fact) => (
                <div key={fact.label} className="rounded-2xl bg-white/80 p-4 ring-1 ring-slate-200">
                  <dt className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">{fact.label}</dt>
                  <dd className="mt-1 font-extrabold text-ink">{fact.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
        <div className="lg:sticky lg:top-24">
          <HeroQuoteCard
            source={quoteSource}
            eyebrow="Free · no obligation"
            title={quoteTitle}
            description="Enter your route to start. Add your date and inventory on the next step."
          />
        </div>
      </div>
    </section>
  );
}

export function TipGrid({
  title,
  eyebrow,
  tips,
}: {
  title: string;
  eyebrow?: string;
  tips: Array<{ title: string; copy: string }>;
}) {
  return (
    <section className="bg-white py-14 sm:py-20">
      <div className="marketing-shell">
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h2 className="display-2 mt-3">{title}</h2>
        <ul className="mt-10 grid gap-4 md:grid-cols-2">
          {tips.map((tip, index) => (
            <li key={tip.title} className="flex gap-4 rounded-3xl border border-slate-200 p-6">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-cream text-base font-extrabold text-brand-orangeDeep">
                {index + 1}
              </span>
              <span>
                <span className="block text-lg font-extrabold text-ink">{tip.title}</span>
                <span className="mt-1.5 block leading-7 text-slate-600">{tip.copy}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3 leading-7 text-slate-700">
          <span className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-teal text-white">
            <Check aria-hidden="true" className="h-3 w-3" strokeWidth={3} />
          </span>
          {item}
        </li>
      ))}
    </ul>
  );
}

export function LinkPills({ title, links }: { title: string; links: Array<{ href: string; label: string }> }) {
  if (!links.length) return null;
  return (
    <div>
      <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-slate-500">{title}</h3>
      <ul className="mt-4 flex flex-wrap gap-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="chip-link">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function MoverList({
  movers,
  title,
  emptyCopy,
}: {
  movers: PublicMoverCardData[];
  title: string;
  emptyCopy: ReactNode;
}) {
  return (
    <section className="bg-[#f6f8fb] py-14 sm:py-20">
      <div className="marketing-shell">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Moving company profiles</p>
            <h2 className="display-2 mt-3">{title}</h2>
          </div>
          <Link href="/movers" className="btn-ghost shrink-0">
            Movers directory
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
        {movers.length ? (
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {movers.slice(0, 6).map((mover) => (
              <PublicMoverCard key={mover.id} mover={mover} />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-3xl bg-white p-6 leading-7 text-slate-600 ring-1 ring-slate-200 sm:p-8">{emptyCopy}</div>
        )}
      </div>
    </section>
  );
}

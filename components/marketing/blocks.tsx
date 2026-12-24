import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ChevronDown, ChevronRight, Lock, ShieldCheck, Sparkles, Wallet } from "lucide-react";
import { SITE_URL } from "@/lib/seo";

/* ---------------- Breadcrumbs ---------------- */

export type Crumb = { name: string; href: string };

export function Breadcrumbs({
  items,
  tone = "light",
  withSchema = true,
}: {
  items: Crumb[];
  tone?: "light" | "dark";
  /** Turn off when the page already publishes its own BreadcrumbList. */
  withSchema?: boolean;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.href === "/" ? "" : item.href}`,
    })),
  };
  const muted = tone === "dark" ? "text-sky-100/75 hover:text-white" : "text-slate-500 hover:text-ink";
  const current = tone === "dark" ? "text-white" : "text-ink";

  return (
    <>
      {withSchema ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      ) : null}
      <nav aria-label="Breadcrumb" className="text-sm font-medium">
        <ol className="flex flex-wrap items-center gap-1.5">
          {items.map((item, index) => {
            const last = index === items.length - 1;
            return (
              <li key={item.href} className="inline-flex items-center gap-1.5">
                {last ? (
                  <span aria-current="page" className={current}>
                    {item.name}
                  </span>
                ) : (
                  <>
                    <Link href={item.href} className={`transition ${muted}`}>
                      {item.name}
                    </Link>
                    <ChevronRight aria-hidden="true" className="h-3.5 w-3.5 opacity-50" />
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}

/* ---------------- Page hero ---------------- */

export function PageHero({
  crumbs,
  crumbSchema = true,
  eyebrow,
  title,
  copy,
  actions,
  aside,
  children,
}: {
  crumbs?: Crumb[];
  crumbSchema?: boolean;
  eyebrow?: ReactNode;
  title: ReactNode;
  copy?: ReactNode;
  actions?: ReactNode;
  aside?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="hero-wash relative isolate overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 -z-10 h-[26rem] w-[26rem] rounded-full bg-brand-teal/15 blur-3xl"
      />
      <div
        className={`marketing-shell py-10 sm:py-14 lg:py-16 ${
          aside ? "grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-14" : ""
        }`}
      >
        <div className="min-w-0">
          {crumbs ? <Breadcrumbs items={crumbs} withSchema={crumbSchema} /> : null}
          {eyebrow ? <p className={`eyebrow ${crumbs ? "mt-6" : ""}`}>{eyebrow}</p> : null}
          <h1 className={`page-title max-w-4xl ${eyebrow ? "mt-3" : crumbs ? "mt-6" : ""}`}>{title}</h1>
          {copy ? <p className="lede mt-5 max-w-2xl">{copy}</p> : null}
          {actions ? <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">{actions}</div> : null}
          {children}
        </div>
        {aside ? <div className="min-w-0">{aside}</div> : null}
      </div>
    </section>
  );
}

/* ---------------- FAQ ---------------- */

export type Faq = { q: string; a: string };

export function FaqList({ faqs, openFirst = false }: { faqs: Faq[]; openFirst?: boolean }) {
  return (
    <div className="divide-y divide-slate-200 rounded-3xl border border-slate-200 bg-white">
      {faqs.map((faq, index) => (
        <details key={faq.q} className="faq-item group px-5 sm:px-7" open={openFirst && index === 0}>
          <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-4 py-4 text-left text-base font-bold text-ink sm:text-lg">
            {faq.q}
            <ChevronDown
              aria-hidden="true"
              className="h-5 w-5 shrink-0 text-slate-400 transition group-open:rotate-180"
            />
          </summary>
          <p className="pb-5 pr-6 leading-7 text-slate-600">{faq.a}</p>
        </details>
      ))}
    </div>
  );
}

export function FaqSection({
  faqs,
  title = "Frequently asked questions",
  eyebrow = "Good to know",
  id = "faq",
  withSchema = true,
}: {
  faqs: Faq[];
  title?: string;
  eyebrow?: string;
  id?: string;
  withSchema?: boolean;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };

  return (
    <section id={id} className="bg-white py-16 sm:py-24" aria-labelledby={`${id}-title`}>
      {withSchema ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      ) : null}
      <div className="marketing-shell grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2 id={`${id}-title`} className="display-2 mt-3">
            {title}
          </h2>
          <p className="mt-4 max-w-md leading-7 text-slate-600">
            Can&apos;t find your answer?{" "}
            <Link href="/faq" className="font-semibold text-brand-tealDeep underline underline-offset-4">
              Read all FAQs
            </Link>{" "}
            or{" "}
            <Link href="/contact" className="font-semibold text-brand-tealDeep underline underline-offset-4">
              contact us
            </Link>
            .
          </p>
        </div>
        <FaqList faqs={faqs} />
      </div>
    </section>
  );
}

/* ---------------- Trust strip ---------------- */

const trustItems = [
  { Icon: Wallet, title: "Free for customers", copy: "No fee to request or compare quotes." },
  { Icon: ShieldCheck, title: "No obligation", copy: "You decide if and who to book." },
  { Icon: Lock, title: "Shared with relevant movers only", copy: "Your details go to companies covering your route." },
  { Icon: Sparkles, title: "Moving + cleaning", copy: "Add an end-of-tenancy clean to the same request." },
] as const;

export function TrustStrip({ className = "" }: { className?: string }) {
  return (
    <ul className={`grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4 ${className}`} aria-label="Why use Match 'n Move">
      {trustItems.map(({ Icon, title, copy }) => (
        <li key={title} className="flex items-start gap-2.5 rounded-2xl bg-white/80 p-3 ring-1 ring-slate-200/80 sm:gap-3 sm:p-4">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-sky text-brand-blue sm:h-10 sm:w-10">
            <Icon aria-hidden="true" className="h-5 w-5" />
          </span>
          <span>
            <span className="block text-[0.82rem] font-bold leading-5 text-ink sm:text-sm">{title}</span>
            <span className="mt-0.5 hidden text-sm leading-6 text-slate-600 sm:block">{copy}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/* ---------------- Cost table ---------------- */

export function CostTable({
  caption,
  rows,
  note,
}: {
  caption: string;
  rows: string[][];
  note?: ReactNode;
}) {
  return (
    <figure className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
      <table className="w-full text-left text-[0.95rem]">
        <caption className="border-b border-slate-200 bg-slate-50 px-5 py-4 text-left text-sm font-bold uppercase tracking-[0.12em] text-slate-500">
          {caption}
        </caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Move size</th>
            <th scope="col">Indicative range (NZD)</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map(([label, value]) => (
            <tr key={label}>
              <th scope="row" className="px-5 py-3.5 font-medium text-slate-700">
                {label}
              </th>
              <td className="px-5 py-3.5 text-right font-extrabold tabular-nums text-ink">{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {note ? <figcaption className="border-t border-slate-200 px-5 py-4 text-sm leading-6 text-slate-500">{note}</figcaption> : null}
    </figure>
  );
}

/* ---------------- CTA band ---------------- */

export function CtaBand({
  title = "Ready to compare movers?",
  copy = "One short form. Quotes from moving companies that cover your route. Free, with no obligation to book.",
  href = "/quote",
  label = "Get my free quotes",
}: {
  title?: string;
  copy?: string;
  href?: string;
  label?: string;
}) {
  return (
    <section className="bg-white py-14 sm:py-20">
      <div className="marketing-shell">
        <div className="relative overflow-hidden rounded-[32px] bg-ink px-6 py-12 text-white sm:px-12 sm:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-orange/30 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 left-10 h-72 w-72 rounded-full bg-brand-teal/30 blur-3xl"
          />
          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <h2 className="text-[clamp(1.9rem,3.4vw,2.8rem)] font-extrabold leading-tight tracking-[-0.03em]">{title}</h2>
              <p className="mt-3 text-lg leading-8 text-slate-300">{copy}</p>
            </div>
            <Link href={href} className="btn-primary shrink-0 text-lg">
              {label}
              <ArrowRight aria-hidden="true" className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Section header ---------------- */

export function SectionHeader({
  eyebrow,
  title,
  copy,
  action,
  id,
  align = "left",
}: {
  eyebrow?: string;
  title: ReactNode;
  copy?: string;
  action?: ReactNode;
  id?: string;
  align?: "left" | "center";
}) {
  return (
    <div
      className={`flex flex-col gap-5 ${
        align === "center" ? "items-center text-center" : "sm:flex-row sm:items-end sm:justify-between"
      }`}
    >
      <div className={align === "center" ? "max-w-2xl" : "max-w-2xl"}>
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h2 id={id} className="display-2 mt-3">
          {title}
        </h2>
        {copy ? <p className="lede mt-4">{copy}</p> : null}
      </div>
      {action}
    </div>
  );
}

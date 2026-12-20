import Link from "next/link";
import { SectionHeader } from "@/components/marketing/blocks";
import {
  ArrowRight,
  Calculator,
  CheckSquare2,
  Package,
  WalletCards,
} from "lucide-react";

const highlights = [
  {
    href: "/resources/nz-moving-costs-2026",
    title: "NZ Moving Costs in 2026",
    copy: "See broad hourly and home-size planning ranges, plus the factors that change a quote.",
    icon: WalletCards,
  },
  {
    href: "/resources/moving-cost-calculator",
    title: "Moving Cost Calculator",
    copy: "Build a broad NZ budget from route, load size, access, timing, and optional services.",
    icon: Calculator,
  },
  {
    href: "/moving-inventory",
    title: "Moving Inventory Builder",
    copy: "Build a room-by-room list, add custom items and quantities, then save it for your quote.",
    icon: Package,
  },
  {
    href: "/resources/moving-house-checklist",
    title: "Moving-House Checklist",
    copy: "Work through quotes, packing, utilities, address changes, moving day, and arrival.",
    icon: CheckSquare2,
  },
] as const;

export function ResourceHighlights() {
  return (
    <section
      data-analytics-section="homepage_resources"
      className="bg-white py-16 sm:py-24"
    >
      <div className="marketing-shell">
        <SectionHeader
          eyebrow="Free planning tools"
          title="Plan your move with practical guides"
          copy="Work out a budget, build your inventory and stay on top of moving day."
          action={
            <Link href="/resources" className="btn-ghost shrink-0">
              All guides
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          }
        />

        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {highlights.map((highlight) => {
            const Icon = highlight.icon;

            return (
              <Link
                key={highlight.href}
                href={highlight.href}
                className="group flex flex-col rounded-3xl border border-slate-200 bg-white p-5 transition sm:p-6 hover:-translate-y-1 hover:border-brand-teal/50 hover:shadow-lift"
              >
                <div className="w-fit rounded-2xl bg-brand-cream p-3 text-brand-orangeDeep">
                  <Icon aria-hidden="true" className="h-5 w-5" />
                </div>
                <h3 className="mt-4 flex-1 text-base font-extrabold leading-snug text-ink sm:flex-none sm:text-lg">
                  {highlight.title}
                </h3>
                <p className="mt-2 hidden flex-1 text-[0.95rem] leading-7 text-slate-600 sm:block">
                  {highlight.copy}
                </p>
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand-tealDeep">
                  Open
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

"use client";

import { useMemo, useState } from "react";
import { Panel } from "@/components/partner-dashboard/kit";
import { buildLeadTrend, getTrendAxis, type TrendLead } from "@/lib/lead-trends";
import { cx } from "@/lib/utils";

const series = [
  { key: "received", label: "Received", colour: "#1656a6" },
  { key: "opened", label: "Opened", colour: "#f39a12" },
  { key: "won", label: "Won", colour: "#1f9e8f" },
] as const;

/** Monthly leads received, opened and won. Shared by movers and cleaners. */
export function LeadTrends({ leads, className }: { leads: readonly TrendLead[]; className?: string }) {
  const [monthCount, setMonthCount] = useState<6 | 12>(6);
  const [asTable, setAsTable] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const months = useMemo(() => buildLeadTrend(leads, monthCount), [leads, monthCount]);
  const totals = series.map((item) => ({ ...item, total: months.reduce((sum, month) => sum + month[item.key], 0) }));
  const ticks = getTrendAxis(Math.max(...months.map((month) => month.received)));
  const top = ticks[ticks.length - 1];
  const activeIndex = months.findIndex((month) => month.key === active);
  const activeMonth = months[activeIndex];

  return (
    <Panel
      title="How your leads are going"
      copy="Each month shows the leads that arrived, and how many of those you opened and won."
      className={className}
      action={
        <div role="group" aria-label="Months shown" className="flex rounded-xl border border-[#dfe6ef] p-1">
          {([6, 12] as const).map((value) => (
            <button key={value} type="button" aria-pressed={monthCount === value} onClick={() => { setMonthCount(value); setActive(null); }} className={cx("min-h-[38px] rounded-lg px-3 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-200", monthCount === value ? "bg-ink text-white" : "text-slate-600 hover:text-ink")}>
              {value} months
            </button>
          ))}
        </div>
      }
    >
      <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
        {totals.map((item) => (
          <li key={item.key} className="flex items-center gap-2 text-[0.95rem] text-slate-600">
            <span aria-hidden="true" className="h-3 w-3 rounded-[3px]" style={{ backgroundColor: item.colour }} />
            {item.label}
            <strong className="font-extrabold text-ink">{item.total}</strong>
          </li>
        ))}
      </ul>

      {asTable ? (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[340px] text-left text-[0.95rem]">
            <thead>
              <tr className="border-b border-[#dfe6ef] text-sm text-slate-500">
                <th scope="col" className="py-2 pr-4 font-semibold">Month</th>
                {series.map((item) => <th key={item.key} scope="col" className="py-2 pr-4 text-right font-semibold">{item.label}</th>)}
              </tr>
            </thead>
            <tbody>
              {months.map((month) => (
                <tr key={month.key} className="border-b border-[#eef2f7] last:border-0">
                  <th scope="row" className="py-2.5 pr-4 font-semibold text-ink">{month.longLabel}</th>
                  {series.map((item) => <td key={item.key} className="py-2.5 pr-4 text-right tabular-nums text-ink">{month[item.key]}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-6 flex gap-3" onMouseLeave={() => setActive(null)}>
          <div aria-hidden="true" className="relative h-44 w-5 shrink-0 text-right text-xs tabular-nums text-slate-500">
            {ticks.map((tick) => <span key={tick} className="absolute right-0 translate-y-1/2" style={{ bottom: `${(tick / top) * 100}%` }}>{tick}</span>)}
          </div>
          <div className="relative min-w-0 flex-1">
            <div aria-hidden="true" className="absolute inset-x-0 top-0 h-44">
              {ticks.map((tick) => <span key={tick} className={cx("absolute inset-x-0 border-t", tick === 0 ? "border-slate-300" : "border-[#e9eef5]")} style={{ bottom: `${(tick / top) * 100}%` }} />)}
            </div>
            <div className="relative grid" style={{ gridTemplateColumns: `repeat(${months.length}, minmax(0, 1fr))` }}>
              {months.map((month) => (
                <button
                  key={month.key}
                  type="button"
                  aria-label={`${month.longLabel}: ${month.received} received, ${month.opened} opened, ${month.won} won`}
                  onMouseEnter={() => setActive(month.key)}
                  onFocus={() => setActive(month.key)}
                  onBlur={() => setActive(null)}
                  onClick={() => setActive(month.key)}
                  className={cx("rounded-lg text-center focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-200", active === month.key && "bg-brand-sky/60")}
                >
                  <span className="flex h-44 items-end justify-center gap-[2px]">
                    {series.map((item) => (
                      <span key={item.key} className="w-[22%] max-w-[16px] rounded-t-[4px]" style={{ height: `${(month[item.key] / top) * 100}%`, backgroundColor: item.colour }} />
                    ))}
                  </span>
                  <span className="mt-2 block text-xs font-semibold text-slate-600 sm:text-sm">{month.label}</span>
                </button>
              ))}
            </div>
            {activeMonth ? (
              <div
                role="status"
                className={cx("pointer-events-none absolute -top-2 z-10 w-44 rounded-xl border border-[#dfe6ef] bg-white p-3 text-sm shadow-lift", activeIndex < months.length / 2 ? "translate-x-2" : "-translate-x-full")}
                style={{ left: `${((activeIndex + (activeIndex < months.length / 2 ? 1 : 0)) / months.length) * 100}%` }}
              >
                <p className="font-bold text-ink">{activeMonth.longLabel}</p>
                {series.map((item) => (
                  <p key={item.key} className="mt-1 flex items-center gap-2 text-slate-600">
                    <span aria-hidden="true" className="h-2.5 w-2.5 rounded-[3px]" style={{ backgroundColor: item.colour }} />
                    {item.label}
                    <span className="ml-auto font-bold tabular-nums text-ink">{activeMonth[item.key]}</span>
                  </p>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      )}
      <button type="button" onClick={() => setAsTable((current) => !current)} className="dash-link mt-5 min-h-[40px] text-sm">
        {asTable ? "Show as a chart" : "Show as a table"}
      </button>
    </Panel>
  );
}

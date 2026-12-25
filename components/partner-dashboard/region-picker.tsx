"use client";

import { useId } from "react";
import { Check } from "lucide-react";
import { NZ_SERVICE_AREAS, NZ_SERVICE_AREA_GROUPS, type NzServiceArea } from "@/lib/nz-regions";
import { cx } from "@/lib/utils";

/** Tap-to-choose New Zealand regions, used by both dashboards. */
export function RegionPicker({ value, onChange, legend, hint, disabled }: {
  value: readonly string[];
  onChange: (regions: NzServiceArea[]) => void;
  legend: string;
  hint?: string;
  disabled?: boolean;
}) {
  const hintId = useId();
  const selected = new Set(value);
  const inOrder = (regions: Set<string>) => NZ_SERVICE_AREAS.filter((region) => regions.has(region));

  function toggle(region: NzServiceArea) {
    const next = new Set(selected);
    if (next.has(region)) next.delete(region);
    else next.add(region);
    onChange(inOrder(next));
  }

  function toggleGroup(regions: readonly NzServiceArea[], allSelected: boolean) {
    const next = new Set(selected);
    for (const region of regions) {
      if (allSelected) next.delete(region);
      else next.add(region);
    }
    onChange(inOrder(next));
  }

  return (
    <fieldset disabled={disabled} aria-describedby={hint ? hintId : undefined} className="min-w-0">
      <legend className="text-[0.95rem] font-bold text-ink">{legend}</legend>
      {hint ? <p id={hintId} className="dash-copy mt-1">{hint}</p> : null}
      <div className="mt-4 space-y-5">
        {NZ_SERVICE_AREA_GROUPS.map((group) => {
          const allSelected = group.regions.every((region) => selected.has(region));
          return (
            <div key={group.id}>
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-bold text-slate-600">{group.label}</p>
                <button type="button" onClick={() => toggleGroup(group.regions, allSelected)} className="dash-link min-h-[36px] text-sm">
                  {allSelected ? "Clear all" : "Choose all"}
                  <span className="sr-only"> in the {group.label}</span>
                </button>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                {group.regions.map((region) => {
                  const checked = selected.has(region);
                  return (
                    <label
                      key={region}
                      className={cx(
                        "inline-flex min-h-[46px] min-w-0 cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-[0.95rem] font-semibold leading-5 transition focus-within:ring-4 focus-within:ring-sky-200",
                        checked ? "border-brand-teal bg-[#e2f4f1] text-[#0f5f55]" : "border-[#c9d4e2] bg-white text-ink hover:border-slate-500",
                      )}
                    >
                      <input type="checkbox" className="sr-only" checked={checked} onChange={() => toggle(region)} />
                      <span aria-hidden="true" className={cx("grid h-5 w-5 shrink-0 place-items-center rounded-md border", checked ? "border-brand-teal bg-brand-teal text-white" : "border-[#c9d4e2] bg-white text-transparent")}>
                        <Check className="h-3.5 w-3.5" strokeWidth={3} />
                      </span>
                      <span className="min-w-0 [overflow-wrap:anywhere]">{region}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}

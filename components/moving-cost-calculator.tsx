"use client";

import { useMemo, useState, useEffect, useRef } from "react";
import { trackAnalyticsEvent } from "@/lib/analytics";
import { ArrowRight, Calculator, CheckCircle2, Info } from "lucide-react";

type RouteType = "local" | "regional" | "long-distance" | "inter-island";
type HomeSize = "small" | "one" | "two" | "three" | "four";
type City = "auckland" | "wellington" | "christchurch" | "other";

const homeRanges: Record<HomeSize, [number, number]> = {
  small: [300, 700],
  one: [400, 900],
  two: [550, 1250],
  three: [700, 1550],
  four: [1100, 2700],
};

const interIslandRanges: Record<HomeSize, [number, number]> = {
  small: [1200, 2800],
  one: [2000, 4000],
  two: [3500, 6500],
  three: [5000, 8500],
  four: [7000, 12000],
};

const routeMultipliers: Record<Exclude<RouteType, "inter-island">, number> = {
  local: 1,
  regional: 1.55,
  "long-distance": 2.4,
};

const cityMultipliers: Record<City, number> = {
  auckland: 1.08,
  wellington: 1.08,
  christchurch: 1,
  other: 1,
};

const currency = new Intl.NumberFormat("en-NZ", {
  style: "currency",
  currency: "NZD",
  maximumFractionDigits: 0,
});

export function MovingCostCalculator() {
  const [transferError, setTransferError] = useState("");
  const [transferring, setTransferring] = useState(false);
  const usedRef = useRef(false);
  const [routeType, setRouteType] = useState<RouteType>("local");
  const [homeSize, setHomeSize] = useState<HomeSize>("two");
  const [city, setCity] = useState<City>("other");
  const [packing, setPacking] = useState(false);
  const [difficultAccess, setDifficultAccess] = useState(false);
  const [heavyItem, setHeavyItem] = useState(false);
  const [busyTiming, setBusyTiming] = useState(false);

  const estimate = useMemo(() => {
    let [low, high] =
      routeType === "inter-island"
        ? interIslandRanges[homeSize]
        : (homeRanges[homeSize].map(
            (amount) => amount * routeMultipliers[routeType],
          ) as [number, number]);

    const cityMultiplier = routeType === "local" ? cityMultipliers[city] : 1;
    low *= cityMultiplier;
    high *= cityMultiplier;

    if (packing) {
      low *= 1.15;
      high *= 1.3;
    }
    if (difficultAccess) {
      low *= 1.1;
      high *= 1.22;
    }
    if (busyTiming) {
      low *= 1.08;
      high *= 1.18;
    }
    if (heavyItem) {
      low += 150;
      high += 800;
    }

    return {
      low: roundEstimate(low),
      high: roundEstimate(high),
    };
  }, [
    busyTiming,
    city,
    difficultAccess,
    heavyItem,
    homeSize,
    packing,
    routeType,
  ]);

  useEffect(() => {
    if (usedRef.current) return;
    usedRef.current = true;
    trackAnalyticsEvent("calculator_used", { source: "calculator" });
  }, [
    routeType,
    homeSize,
    city,
    packing,
    difficultAccess,
    heavyItem,
    busyTiming,
  ]);
  async function transfer() {
    if (transferring) return;
    setTransferring(true);
    setTransferError("");
    try {
      const old = await fetch("/api/quote-draft", { cache: "no-store" });
      if (!old.ok) throw Error();
      const { draft } = await old.json();
      const res = await fetch("/api/quote-draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...draft,
          step: 1,
          calculator: {
            routeType,
            homeSize,
            city,
            packing,
            difficultAccess,
            heavyItem,
            busyTiming,
          },
        }),
      });
      if (!res.ok) throw Error();
      window.location.href = "/quote";
    } catch {
      setTransferError(
        "Your estimate could not be carried across. Please try again.",
      );
      setTransferring(false);
    }
  }
  return (
    <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
      <div className="panel min-w-0 shadow-lift">
        <div className="flex items-center gap-3">
          <span className="icon-tile">
            <Calculator aria-hidden="true" className="h-6 w-6" />
          </span>
          <h2 className="panel-title">Tell us about the move</h2>
        </div>

        <div className="mt-7 grid gap-5 sm:grid-cols-2">
          <CalculatorSelect
            id="route-type"
            label="Route type"
            value={routeType}
            onChange={(value) => setRouteType(value as RouteType)}
            options={[
              ["local", "Within the same city or area"],
              ["regional", "Between nearby cities or regions"],
              ["long-distance", "Long-distance, same island"],
              ["inter-island", "Between North and South Islands"],
            ]}
          />
          <CalculatorSelect
            id="home-size"
            label="Approximate load"
            value={homeSize}
            onChange={(value) => setHomeSize(value as HomeSize)}
            options={[
              ["small", "Studio, flat or small load"],
              ["one", "1-bedroom home"],
              ["two", "2-bedroom home"],
              ["three", "3-bedroom home"],
              ["four", "4+ bedroom home"],
            ]}
          />
          <CalculatorSelect
            id="city"
            label="Local market"
            value={city}
            onChange={(value) => setCity(value as City)}
            options={[
              ["auckland", "Auckland"],
              ["wellington", "Wellington"],
              ["christchurch", "Christchurch"],
              ["other", "Elsewhere in New Zealand"],
            ]}
            disabled={routeType !== "local"}
          />
        </div>

        <fieldset className="mt-7">
          <legend className="field-label">
            Possible extras
          </legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <CalculatorCheck
              checked={packing}
              onChange={setPacking}
              label="Professional packing"
              detail="Packing labour and common materials"
            />
            <CalculatorCheck
              checked={difficultAccess}
              onChange={setDifficultAccess}
              label="Difficult access"
              detail="Stairs, long carry, steep drive or limited parking"
            />
            <CalculatorCheck
              checked={heavyItem}
              onChange={setHeavyItem}
              label="Heavy or specialist item"
              detail="For example a piano, safe or oversized appliance"
            />
            <CalculatorCheck
              checked={busyTiming}
              onChange={setBusyTiming}
              label="Busy or short-notice timing"
              detail="Weekend, month-end, holiday or urgent booking"
            />
          </div>
        </fieldset>
      </div>

      <aside className="rounded-3xl bg-ink p-6 text-white shadow-lift sm:p-8 lg:sticky lg:top-24">
        <p className="text-sm font-bold uppercase tracking-[0.14em] text-brand-orange">
          Indicative planning range
        </p>
        <p className="mt-4 text-[clamp(2.3rem,8vw,3.7rem)] font-extrabold leading-tight tracking-[-0.04em] tabular-nums text-white">
          {currency.format(estimate.low)}
        </p>
        <p className="text-xl font-bold tabular-nums text-slate-200">
          to {currency.format(estimate.high)}
        </p>
        <p className="mt-4 text-sm leading-7 text-slate-300">
          This is a broad budget estimate, not a quote. It cannot see your
          inventory, exact distance, property access, mover availability,
          storage needs, insurance choice, or required delivery timing.
        </p>
        <div className="mt-5 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
          <div className="flex items-start gap-3">
            <Info className="mt-1 h-5 w-5 shrink-0 text-brand-orange" />
            <p className="text-sm leading-6 text-slate-200">
              For budgeting, consider keeping another 15% to 25% available until
              you have a complete written quote.
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled={transferring}
          onClick={() => void transfer()}
          className="btn-primary mt-6 w-full"
        >
          {transferring ? "Saving..." : "Get real quotes for my move"}
          <ArrowRight className="h-4 w-4" />
        </button>
        {transferError && (
          <p role="alert" className="notice notice-error mt-3">
            {transferError}
          </p>
        )}
      </aside>
    </div>
  );
}

function roundEstimate(value: number) {
  return Math.max(50, Math.round(value / 50) * 50);
}

function CalculatorSelect({
  id,
  label,
  value,
  onChange,
  options,
  disabled = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<[string, string]>;
  disabled?: boolean;
}) {
  return (
    <label htmlFor={id} className={disabled ? "opacity-55" : ""}>
      <span className="field-label mb-2">
        {label}
      </span>
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="field min-w-0 font-medium"
      >
        {options.map(([optionValue, optionLabel]) => (
          <option key={optionValue} value={optionValue}>
            {optionLabel}
          </option>
        ))}
      </select>
    </label>
  );
}

function CalculatorCheck({
  checked,
  onChange,
  label,
  detail,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  detail: string;
}) {
  return (
    <label className="flex cursor-pointer gap-3 rounded-2xl border border-slate-200 p-4 transition focus-within:ring-4 focus-within:ring-brand-teal/20 hover:border-brand-teal/60 has-[:checked]:border-brand-teal has-[:checked]:bg-[#eef6f5]">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="sr-only"
      />
      <span
        aria-hidden="true"
        className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border ${
          checked
            ? "border-brand-teal bg-brand-teal text-white"
            : "border-slate-300 bg-white text-transparent"
        }`}
      >
        <CheckCircle2 className="h-4 w-4" />
      </span>
      <span>
        <span className="block font-bold text-ink">{label}</span>
        <span className="mt-1 block text-sm leading-6 text-slate-600">
          {detail}
        </span>
      </span>
    </label>
  );
}

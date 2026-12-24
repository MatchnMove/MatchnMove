"use client";

import { useDeferredValue, useState } from "react";
import { Search, X } from "lucide-react";
import {
  PublicMoverCard,
  type PublicMoverCardData,
} from "@/components/public-mover-card";
import {
  canonicaliseServiceArea,
  formatServiceAreaLabel,
} from "@/lib/nz-regions";

type PublicMoversDirectoryProps = {
  movers: PublicMoverCardData[];
};

function getServiceAreaOptions(movers: PublicMoverCardData[]) {
  const seen = new Set<string>();
  const labels: string[] = [];

  for (const mover of movers) {
    for (const area of mover.serviceAreas) {
      const label = formatServiceAreaLabel(area);
      const key = label.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      labels.push(label);
    }
  }

  return labels.sort((left, right) => left.localeCompare(right));
}

function matchesServiceArea(mover: PublicMoverCardData, query: string) {
  const trimmedQuery = query.trim();
  if (!trimmedQuery) return true;

  const canonicalQuery = canonicaliseServiceArea(trimmedQuery);
  if (canonicalQuery) {
    return mover.serviceAreas.some(
      (area) => canonicaliseServiceArea(area) === canonicalQuery,
    );
  }

  const normalizedQuery = trimmedQuery.toLowerCase();
  return mover.serviceAreas.some((area) =>
    formatServiceAreaLabel(area).toLowerCase().includes(normalizedQuery),
  );
}

export function PublicMoversDirectory({ movers }: PublicMoversDirectoryProps) {
  const [searchValue, setSearchValue] = useState("");
  const deferredSearchValue = useDeferredValue(searchValue);
  const serviceAreaOptions = getServiceAreaOptions(movers);
  const filteredMovers = movers.filter((mover) =>
    matchesServiceArea(mover, deferredSearchValue),
  );
  const hasSearch = deferredSearchValue.trim().length > 0;

  return (
    <div>
      <div className="panel">
        <div className="grid gap-5 lg:grid-cols-2 lg:items-end lg:gap-10">
          <div>
            <h2 className="panel-title">Search by service area</h2>
            <p className="mt-2 leading-7 text-slate-600">
              Find movers covering your region, read their company information
              and available customer reviews.
            </p>
          </div>

          <div className="relative w-full">
            <label htmlFor="mover-service-area-search" className="sr-only">
              Search movers by service area
            </label>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-brand-teal"
            />
            <input
              id="mover-service-area-search"
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              placeholder="Auckland, Wellington, Canterbury..."
              autoComplete="off"
              className="field pl-12 pr-14"
            />
            {searchValue ? (
              <button
                type="button"
                onClick={() => setSearchValue("")}
                className="absolute right-1 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-ink"
                aria-label="Clear service area search"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {serviceAreaOptions.map((area) => {
            const isActive =
              area.toLowerCase() === searchValue.trim().toLowerCase();

            return (
              <button
                key={area}
                type="button"
                aria-pressed={isActive}
                onClick={() => setSearchValue(isActive ? "" : area)}
                className={`inline-flex min-h-[40px] items-center rounded-full border px-4 py-2 text-sm font-semibold transition ${
                  isActive
                    ? "border-ink bg-ink text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:border-brand-teal hover:text-brand-tealDeep"
                }`}
              >
                {area}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-1 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
        <p role="status">
          Showing{" "}
          <span className="font-bold text-ink">{filteredMovers.length}</span>{" "}
          mover
          {filteredMovers.length === 1 ? "" : "s"}
          {hasSearch ? (
            <>
              {" "}
              for{" "}
              <span className="font-bold text-ink">
                {formatServiceAreaLabel(deferredSearchValue)}
              </span>
            </>
          ) : null}
          .
        </p>
        <p>Reviewed companies first; company names break ties.</p>
      </div>

      {filteredMovers.length > 0 ? (
        <div className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredMovers.map((mover) => (
            <PublicMoverCard key={mover.id} mover={mover} />
          ))}
        </div>
      ) : (
        <div className="panel mt-4 text-center sm:p-12">
          <h2 className="panel-title">No movers found for that service area.</h2>
          <p className="mx-auto mt-3 max-w-2xl leading-7 text-slate-600">
            Try a nearby region or clear the search to browse the full
            directory.
          </p>
        </div>
      )}
    </div>
  );
}

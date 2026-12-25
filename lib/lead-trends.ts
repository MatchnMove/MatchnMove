export type TrendLead = { createdAt: string; purchasedAt: string | null; status: string };
export type TrendMonth = { key: string; label: string; longLabel: string; received: number; opened: number; won: number };

const TIME_ZONE = "Pacific/Auckland";
const keyFormatter = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit" });

function monthKey(value: Date) {
  const parts = keyFormatter.formatToParts(value);
  return `${parts.find((part) => part.type === "year")?.value}-${parts.find((part) => part.type === "month")?.value}`;
}

/**
 * Groups leads by the New Zealand month they arrived in, and counts how many of
 * those same leads were opened and won. Opened includes leads later lost or
 * archived, because the partner did open them.
 */
export function buildLeadTrend(leads: readonly TrendLead[], monthCount: number, now = new Date()): TrendMonth[] {
  const [year, month] = monthKey(now).split("-").map(Number);
  const months = Array.from({ length: monthCount }, (_, index): TrendMonth => {
    const date = new Date(Date.UTC(year, month - 1 - (monthCount - 1 - index), 15));
    return {
      key: `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`,
      label: new Intl.DateTimeFormat("en-NZ", { month: "short", timeZone: "UTC" }).format(date),
      longLabel: new Intl.DateTimeFormat("en-NZ", { month: "long", year: "numeric", timeZone: "UTC" }).format(date),
      received: 0,
      opened: 0,
      won: 0,
    };
  });
  const byKey = new Map(months.map((item) => [item.key, item]));

  for (const lead of leads) {
    const created = new Date(lead.createdAt);
    if (Number.isNaN(created.getTime())) continue;
    const bucket = byKey.get(monthKey(created));
    if (!bucket) continue;
    bucket.received += 1;
    if (lead.purchasedAt) bucket.opened += 1;
    if (lead.status === "WON") bucket.won += 1;
  }

  return months;
}

/** Whole-number axis steps, so a chart of two leads never shows "0.5 leads". */
export function getTrendAxis(maxValue: number) {
  const max = Math.max(1, Math.ceil(maxValue));
  const step = max <= 4 ? 1 : max <= 10 ? 2 : Math.ceil(max / 5 / 5) * 5;
  const top = Math.ceil(max / step) * step;
  return Array.from({ length: top / step + 1 }, (_, index) => index * step);
}

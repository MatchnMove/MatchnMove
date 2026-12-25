import assert from "node:assert/strict";
import test from "node:test";
import { buildLeadTrend, getTrendAxis } from "../lib/lead-trends";
import { joinAddress } from "../lib/utils";
import { formatRegionList, getCleanerSetup, getMoverSetup } from "../lib/partner-setup";

const states = (setup: { steps: Array<{ id: string; state: string }> }) =>
  setup.steps.map((step) => `${step.id}:${step.state}`).join(" ");

test("a new mover is asked for email, then regions, then gets leads", () => {
  const fresh = getMoverSetup({ emailVerified: false, serviceAreas: [], canAccessLeads: false });
  assert.equal(states(fresh), "email:current details:upcoming leads:upcoming");
  assert.equal(fresh.remaining, 2);

  const confirmed = getMoverSetup({ emailVerified: true, serviceAreas: [], canAccessLeads: false });
  assert.equal(states(confirmed), "email:done details:current leads:upcoming");
  assert.equal(confirmed.remaining, 1);

  const ready = getMoverSetup({ emailVerified: true, serviceAreas: ["Auckland"], canAccessLeads: true });
  assert.equal(states(ready), "email:done details:done leads:done");
  assert.equal(ready.ready, true);
});

test("a mover who filled everything in but is still blocked is never told they are ready", () => {
  const blocked = getMoverSetup({ emailVerified: true, serviceAreas: ["Auckland"], canAccessLeads: false });
  assert.equal(blocked.ready, false);
  assert.equal(blocked.remaining, 0);
  assert.equal(states(blocked), "email:done details:done leads:current");
});

test("cleaners wait for approval after their own steps, and approval is not counted as their job", () => {
  const waiting = getCleanerSetup({ emailVerified: true, serviceAreas: ["Otago"], status: "PENDING" });
  assert.equal(states(waiting), "email:done details:done approval:waiting leads:upcoming");
  assert.equal(waiting.remaining, 0);
  assert.equal(waiting.ready, false);

  const live = getCleanerSetup({ emailVerified: true, serviceAreas: ["Otago"], status: "ACTIVE" });
  assert.equal(states(live), "email:done details:done approval:done leads:done");

  // An invalid saved region does not unlock leads on the server either.
  assert.equal(getCleanerSetup({ emailVerified: true, serviceAreas: ["Nowhere"], status: "ACTIVE" }).ready, false);
});

test("region lists read naturally and shorten when long", () => {
  assert.equal(formatRegionList([]), "");
  assert.equal(formatRegionList(["Auckland"]), "Auckland");
  assert.equal(formatRegionList(["Auckland", "Waikato"]), "Auckland and Waikato");
  assert.equal(formatRegionList(["Auckland", "Waikato", "Otago"]), "Auckland, Waikato and Otago");
  assert.equal(formatRegionList(["Auckland", "Waikato", "Otago", "Nelson", "Tasman"]), "Auckland, Waikato and 3 more regions");
});

test("lead trends group by New Zealand month and count leads opened before being lost", () => {
  const now = new Date("2026-12-25T06:00:00Z");
  const months = buildLeadTrend(
    [
      // 30 November in UTC is already 1 December in New Zealand.
      { createdAt: "2026-11-30T12:00:00Z", purchasedAt: "2026-12-01T00:00:00Z", status: "LOST" },
      { createdAt: "2026-12-10T00:00:00Z", purchasedAt: "2026-12-11T00:00:00Z", status: "WON" },
      { createdAt: "2026-10-10T00:00:00Z", purchasedAt: null, status: "EXPIRED" },
      { createdAt: "2025-01-10T00:00:00Z", purchasedAt: null, status: "NEW" },
      { createdAt: "not a date", purchasedAt: null, status: "NEW" },
    ],
    6,
    now,
  );
  assert.deepEqual(months.map((month) => month.key), ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"]);
  assert.deepEqual(months.map(({ received, opened, won }) => [received, opened, won]), [[0, 0, 0], [0, 0, 0], [0, 0, 0], [1, 0, 0], [0, 0, 0], [2, 2, 1]]);
});

test("the chart axis only uses whole leads and always covers the tallest bar", () => {
  assert.deepEqual(getTrendAxis(0), [0, 1]);
  assert.deepEqual(getTrendAxis(3), [0, 1, 2, 3]);
  assert.deepEqual(getTrendAxis(9), [0, 2, 4, 6, 8, 10]);
  for (const max of [11, 26, 63, 140]) {
    const axis = getTrendAxis(max);
    assert.ok(axis[axis.length - 1] >= max);
    assert.ok(axis.every(Number.isInteger));
    assert.ok(axis.length <= 7);
  }
});

test("addresses don't repeat a city or region", () => {
  assert.equal(joinAddress("12 Example Street", "Auckland", "Auckland", "1010"), "12 Example Street, Auckland, 1010");
  assert.equal(joinAddress("12 Example Street, Hamilton, Waikato 3204", "Hamilton", "Waikato", "3204"), "12 Example Street, Hamilton, Waikato 3204");
  assert.equal(joinAddress("Nelson Street", "Nelson", "Nelson", "7010"), "Nelson Street, Nelson, 7010");
  assert.equal(joinAddress("5 Sample Road", "Not provided", "Otago", null), "5 Sample Road, Otago");
});

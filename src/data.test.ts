import { test, expect } from "vitest";
import {
  sites,
  matches,
  metrics,
  filters,
  assumptions,
  estimate,
} from "./data";
test("scenario separates annual costs from acquisition", () => {
  expect(estimate(assumptions)["Annual total"]).toBe(5651000);
  expect(estimate({ ...assumptions, Acres: 0 })["Annual total"]).toBe(5651000);
  expect(estimate(assumptions)["Land · one time"]).toBe(656000);
});
test("demographic partitions and totals", () => {
  for (const i of [1, 2, 6])
    expect(metrics[i][3].reduce((a, b) => a + b)).toBe(100);
  expect(metrics[4][3].reduce((a, b) => a + b)).toBe(40000);
});
test("inventory filters partition unique inventory", () => {
  expect(new Set(sites.map((s) => s.name)).size).toBe(32);
  for (const [k, v] of Object.entries(filters)) {
    const counts = v.map(
      (x) =>
        sites.filter((s) => matches(s, new URLSearchParams({ [k]: x }))).length,
    );
    expect(Math.min(...counts)).toBeGreaterThan(0);
    expect(counts.reduce((a, b) => a + b)).toBe(32);
  }
  for (const k of ["acres", "sqft", "price", "highway"] as const)
    for (const s of sites) {
      expect(matches(s, new URLSearchParams({ [k]: String(s[k]) }))).toBe(true);
      expect(
        matches(
          s,
          new URLSearchParams({
            [k]: String(s[k] + (["acres", "sqft"].includes(k) ? 1 : -1)),
          }),
        ),
      ).toBe(false);
    }
});

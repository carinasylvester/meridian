import { test, expect, Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
async function file(p: Page, name: string) {
  const pending = p.waitForEvent("download", { timeout: 15000 });
  await p.getByRole("button", { name, exact: true }).click();
  const d = await pending;
  if (name === "Download PDF" || name === "Download HTML")
    await d.saveAs("docs/sample." + (name === "Download PDF" ? "pdf" : "html"));
  const bytes = await readFile(await d.path());
  if (name.includes("PDF"))
    expect(bytes.subarray(0, 5).toString()).toBe("%PDF-");
  return bytes.toString();
}
test("shortlist, comparison, property sheet and report", async ({
  page: p,
}) => {
  p.on("pageerror", (e) => console.log("pageerror", e.message));
  await p.goto("/");
  await expect(p.getByLabel("Next scene")).toBeVisible();
  await p.getByLabel("Next scene").click();
  await expect(p.getByRole("heading", { level: 1 })).toContainText("Freight");
  await p.getByLabel("Previous scene").click();
  await p.getByText("Explore Sites").click();
  await p.getByRole("button", { name: "Property type All" }).click();
  await p.getByRole("button", { name: "Industrial land", exact: true }).click();
  await expect(p.locator(".results article")).toHaveCount(5);
  await p.reload();
  await expect(p.locator(".results article")).toHaveCount(5);
  await p.getByText("Clear filters").click();
  await p
    .locator(".results")
    .getByText("Save", { exact: true })
    .first()
    .click();
  for (let i = 0; i < 4; i++)
    await p.getByText("+ Compare", { exact: true }).first().click();
  await expect(p.getByText("Limit of 4").first()).toBeDisabled();
  await p.reload();
  await expect(p.locator(".saved")).toHaveText("1");
  await p.locator(".sub a").last().click();
  await file(p, "Download comparison PDF");
  await p.locator("th a").first().click();
  await file(p, "Download site PDF");
  await p.getByText("Project inquiry").first().click();
  await p.getByText("Simulate inquiry").click();
  await expect(p.getByText("Demo inquiry complete")).toBeVisible();
  await p.locator("footer a").nth(1).click();
  await p.getByLabel("Report title").fill("Example 123");
  expect(await file(p, "Download HTML")).toContain("Example 123");
  await file(p, "Download PDF");
});
test("data, calculator, incentives, map and menus", async ({ page: p }) => {
  await p.goto("/#data");
  await p.locator(".axis button").first().click();
  await expect(p.locator(".trend h2")).toHaveText("75,300");
  await p.locator(".pick>button").press("ArrowDown");
  await p.keyboard.press("ArrowDown");
  await p.keyboard.press("Enter");
  await expect(p.locator(".chart")).toContainText("Under 18");
  expect(await file(p, "Download all data · CSV")).toContain("88400");
  await p.getByText("Data & Tools").click();
  await p.locator("nav").getByText("Cost estimator").click();
  await p.getByText("Set comparison baseline").click();
  await p.getByLabel("Employees").fill("81");
  await expect(p.locator(".panel h2")).toHaveText("$5,713,000");
  await p.goto("/#incentives");
  await p.getByText("Show potential matches").click();
  await expect(p.getByText("Workforce Partnership")).toBeVisible();
  await p.getByText("Edit project").click();
  await p.goto("/#transport");
  await p.getByText("10 mi", { exact: true }).click();
  await p.getByRole("searchbox").fill("Airfield");
  await p.locator(".places button").first().click();
  await expect(p.locator(".detail")).toContainText("light cargo");
  await p.getByLabel("Zoom in").click();
  await p.getByLabel("Reset map").click();
  await p.setViewportSize({ width: 390, height: 844 });
  await p.locator("button.hamb").click();
  await p.locator("nav").getByText("Industries").click();
  await p.locator("nav").getByText("Aerospace").click();
  await expect(p.locator("h1")).toHaveText("Aerospace");
});
test("accessibility scan", async ({ page: p }) => {
  await p.emulateMedia({ reducedMotion: "reduce" });
  for (const route of [
    "home",
    "sites",
    "site/1",
    "map",
    "transport",
    "data",
    "cost",
    "report",
    "contact",
    "incentives",
    "life",
    "industry/1",
  ]) {
    await p.goto("/#" + route);
    await p.waitForTimeout(400);
    const r = await new AxeBuilder({ page: p })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    for (const v of r.violations)
      console.log(
        route,
        v.id,
        v.nodes.length,
        v.nodes[0].target,
        v.nodes[0].failureSummary,
      );
    expect
      .soft(
        r.violations.map((v) => v.id),
        route,
      )
      .toEqual([]);
  }
});
test("form choices stay editable until submission", async ({ page: p }) => {
  for (const route of ["contact", "incentives"]) {
    await p.goto("/#" + route);
    for (const pick of await p.locator("form .pick").all()) {
      await pick.locator("button").first().click();
      await pick.locator(".options button").nth(1).click();
      await expect(p.locator("form")).toBeVisible();
    }
    await p.locator("form>.btn").click();
    await expect(p.getByText("Edit project")).toBeVisible();
  }
});
test("inventory controls, saved and report selection", async ({ page: p }) => {
  await p.goto("/#sites");
  for (const pick of await p.locator(".inputs .pick").all()) {
    await pick.locator("button").first().click();
    await pick.locator(".options button").nth(1).click();
    expect(await p.locator(".results article").count()).toBeGreaterThan(0);
    await p.getByText("Clear filters").click();
  }
  for (const [i, v] of ["25", "12000", "5000000", "1"].entries()) {
    await p.locator("input[type=number]").nth(i).fill(v);
    const count = await p.locator(".results article").count();
    expect(count).toBeGreaterThan(0);
    expect(count).toBeLessThan(32);
    await p.getByText("Clear filters").click();
  }
  await p.locator(".results article button.chip").first().click();
  await p.locator("a.saved").click();
  await expect(p.locator(".results article")).toHaveCount(1);
  await p.goto("/#report");
  await p.getByText("Economic overview").click();
  expect(await file(p, "Download HTML")).not.toContain("Active businesses");
});

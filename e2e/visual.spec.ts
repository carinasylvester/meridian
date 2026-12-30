import { test, expect } from "@playwright/test";
test("responsive route gallery", async ({ page: p }) => {
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  for (const width of [1440, 820, 390]) {
    await p.setViewportSize({
      width,
      height: width === 1440 ? 900 : width === 820 ? 1060 : 844,
    });
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.goto("/");
    await p.evaluate(() => {
      localStorage.setItem("compare", "[2,7,14,19]");
      localStorage.setItem("saved", "[3,7]");
    });
    await p.reload();
    for (const route of [
      "home",
      "advantage",
      "map",
      "transport",
      "sites",
      "site/1",
      "compare",
      "saved",
      "life",
      "data",
      "cost",
      "incentives",
      "report",
      "contact",
      ...[0, 1, 2, 3, 4, 5].map((i) => "industry/" + i),
    ]) {
      await p.goto("/#" + route);
      await p.waitForTimeout(route === "home" ? 900 : 180);
      await p.evaluate(() => window.scrollTo(0, 0));
      await p.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(
          [...document.images].map((i) => {
            i.loading = "eager";
            return i.decode().catch(() => {});
          }),
        );
      });
      expect
        .soft(await p.evaluate(() => document.body.scrollWidth), route + width)
        .toBeLessThanOrEqual(width);
      await p.screenshot({
        path: "docs/" + route.replace("/", "-") + "-" + width + ".jpg",
        quality: 80,
        fullPage: route !== "home",
      });
    }
  }
  expect(errors).toEqual([]);
});

import { test, expect } from "@playwright/test";
test.use({
  launchOptions: {
    args: [
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
    ],
  },
});
test("MapLibre camera and location", async ({ page: p }) => {
  p.on("pageerror", console.error);
  await p.goto("/#map");
  const supported = await p.evaluate(
    () =>
      !!document.createElement("canvas").getContext("webgl2") &&
      navigator.hardwareConcurrency >= 4,
  );
  test.skip(!supported, "WebGL 2 unavailable");
  await expect(p.locator("canvas.maplibregl-canvas")).toBeVisible();
  await p.locator(".places button").nth(1).click();
  await p.waitForTimeout(650);
  const rect = await p.locator(".marker.active").boundingBox(),
    map = await p.locator(".carto").boundingBox();
  expect(
    Math.abs(rect!.x + rect!.width / 2 - map!.x - map!.width / 2),
  ).toBeLessThan(3);
});
test("no WebGL list and zoom fallback", async ({ page: p }) => {
  await p.addInitScript(() => {
    Object.defineProperty(navigator, "hardwareConcurrency", { value: 2 });
  });
  await p.goto("/#sites");
  await p.getByLabel("Zoom in").click();
  await p.getByLabel("Reset map").click();
  await p.getByLabel("Locate Prairie Junction Tract").click();
  await expect(p.locator(".marker.active")).toHaveText("1");
});
test("map keeps a single sized canvas and working worker through resize and radius changes", async ({
  page: p,
}) => {
  const failures: string[] = [];
  p.on("pageerror", (e) => failures.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error" || /too many active WebGL/i.test(m.text()))
      failures.push(m.text());
  });
  await p.setViewportSize({ width: 1460, height: 980 });
  await p.goto("/#map");
  const canvas = p.locator("canvas.maplibregl-canvas");
  await expect(canvas).toBeVisible();
  const first = await canvas.elementHandle();
  const stable = async () => {
    await expect
      .poll(() =>
        first!.evaluate(
          (c) =>
            c.isConnected &&
            c.clientHeight === c.closest(".carto")?.clientHeight,
        ),
      )
      .toBe(true);
    await expect(p.locator(".terrain g").first()).not.toHaveAttribute(
      "transform",
      /scale\(0\)|NaN|Infinity/,
    );
  };
  await stable();
  for (const width of [820, 390, 1460]) {
    await p.setViewportSize({ width, height: 900 });
    for (const name of ["25 mi", "5 mi", "Local"]) {
      await p.getByRole("button", { name, exact: true }).click();
      await stable();
    }
  }
  await p.getByLabel("Zoom in").click();
  await p.getByLabel("Reset map").click();
  await p.waitForTimeout(1200);
  await stable();
  await expect(p.locator(".marker").first()).toBeInViewport();
  await p.locator(".carto").screenshot({ path: "test-results/map-stable.png" });
  for (const r of ["transport", "sites", "map"]) {
    await p.goto("/#" + r);
    await expect(canvas).toBeVisible();
    await p.waitForTimeout(400);
    await expect(canvas).toHaveCount(1);
  }
  expect(failures).toEqual([]);
});

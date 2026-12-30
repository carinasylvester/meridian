# Verification record

Tested locally in Playwright Chromium with Node 22.23.2.

```sh
npm ci
npx playwright install chromium
npm test
npm run build
npm run e2e
node perf.mjs
```

The Playwright configuration starts or reuses MERIDIAN on 127.0.0.1 port 5175. The performance script temporarily serves the production build on port 5296. Gallery tests replace the example screenshots and flow tests replace both sample reports.

## Automated checks

- 3 Vitest tests passed. They cover acquisition versus recurring expenses, demographic totals, unique listings, every categorical partition and numeric filter boundaries.
- 9 Playwright tests passed. They exercise saved-state reloads, the four-site limit, filtered URLs, site and comparison PDFs, HTML and PDF briefs, CSV, scenario math, industry navigation, form choices, program matching, chart selection, map search, camera centering and the fallback.
- The MapLibre test used software WebGL 2. The fallback test used the low-core path. The visual test recorded 60 JPEGs across 20 routes at 1440 × 900, 820 × 1060 and 390 × 844. The gallery check found no document-width overflow or uncaught page errors. Comparison tables scroll inside their container.
- axe found no violations for the configured WCAG 2 A/AA, 2.1 AA and 2.2 AA tags on twelve representative pages. The test covers home, inventory, a property, map, transport, data, calculator, report, contact, incentives, community and logistics. Keyboard automation exercises the custom dropdown. Reduced motion was explicitly emulated in the screenshot and axe runs.

## Production performance sample

Single fresh Chromium pages on loopback, no network or CPU throttling. Resource bytes are the sum of Resource Timing encoded body sizes at network idle, excluding the navigation document.

| Viewport | First contentful paint | Resource bytes | Hero |
| --- | ---: | ---: | --- |
| 1440 × 900 | 152 ms | 1,314,345 | hero.webp |
| 390 × 900 | 104 ms | 690,291 | hero-sm.webp |

Neither MapLibre nor jsPDF loaded in the opening sample. Vite warns about the deferred MapLibre chunk at approximately 989 kB minified and 264 kB gzip. The primary JS chunk is approximately 145 kB gzip. The measurements describe these local runs only.

## Boundaries and further checks

This is not a WCAG certification or a field performance benchmark. The scans cannot judge every image overlay, keyboard sequence, announcement or dynamic state. The HTML report is the structured alternative to the untagged PDF. Before public use, test Safari and Firefox, physical touch devices, zoom, screen readers, slow connections and long or multilingual report titles. Automated exports verify download signatures and selected HTML content, not every PDF page or every possible input combination.

## Map regression

The map now measures the outer frame, retains one camera through radius and viewport changes, and imports the worker as a Vite asset. The additional browser regression test checks canvas identity, frame height, terrain scale, visible markers and browser errors across three widths, three radius settings, zoom, reset and route changes. Run `npm run e2e -- map.spec` against development or, after building, `npm run e2e -- map.spec -c preview.config.ts` against the production preview with motion enabled.

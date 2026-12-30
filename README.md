# MERIDIAN

[Open the live demo](https://carinasylvester.github.io/meridian/)

**An interactive business attraction platform for a fictional North Texas region.**

![Redstone's evening skyline and the opening call to explore sites](docs/home-1440.jpg)

Redstone Economic Development Corporation is fictional. All sites and economic data are illustrative.

## Run locally

Use Node 22.12+ and npm. Run these commands from the project directory.

```sh
npm ci
npm run dev -- --host 127.0.0.1
```

Open the loopback URL printed by Vite. No account, third-party tile service, environment file, database or API key is required. For the compiled version use `npm run build` and `npm run preview`. Serve over HTTP so the ES modules can load.

## A five-minute walkthrough

1. From **Interactive Map**, select Union Yard. Try a 10-mile radius and the Airports layer. The hash URL preserves the search, radius and layer. Use Region → Transportation to see the metro links.
2. Open **Site Selector**, choose Rail access → Yes, and compare two sites. Try the cost, distance, area, utilities and status filters. Share the resulting URL or save sites locally. A site's picture in the results locates it on the map. Its name opens the property sheet.
3. In **Data & Tools**, explore workforce trends by year. Open the underlying table or download all nine indicators in CSV. Set a comparison baseline in the cost estimator before editing assumptions.
4. Open **Build Your Business Case**. Choose property sheets, a sector and a map. The current operating model and up to four compared sites can be included. Download [example PDF](docs/sample.pdf) or [semantic HTML](docs/sample.html).
5. Try **Get in Touch** with sample figures only. The confirmation is simulated locally.

| Regional map | Site selection |
| --- | --- |
| ![Regional map](docs/map-1440.jpg) | ![Inventory](docs/sites-1440.jpg) |
| ![Workforce data](docs/data-1440.jpg) | ![Investment report configuration](docs/report-1440.jpg) |

The [gallery](docs/) includes 20 views at 1440, 820 and 390 CSS pixels. See [case study](CASE-STUDY.md), [verification](TESTING.md) and [asset notes](ASSETS.md).

## Architecture

- React and TypeScript with Vite. Hash navigation supports static hosting and shareable filters. GSAP ScrollTrigger handles scroll effects. CSS supplies the motion fallback. D3 scales drive economic charts.
- `src/data.ts` defines the deterministic 32-site inventory, sectors, metrics, filters and model arithmetic. All figures, utility capacities, prices and programs are synthetic. Local employment counts jobs by workplace. Labor force counts participating residents. These measures have different denominators.
- `src/Atlas.tsx` uses an independent plane in miles centered on downtown. Positive x points east and positive y south. MapLibre provides a lazy camera and gestures with a locally drawn SVG reference layer. Screen coordinates use a near-equator projection solely for the camera. The decorative opening coordinate is not a geocode. No real place, parcel, listed asset or travel time is identified. A DOM/SVG camera handles low-power and WebGL-free use.
- `src/Inventory.tsx` and `src/Tools.tsx` connect the same records to comparisons, model inputs and exports. Only saved and compared IDs persist in local storage. Personal data is unnecessary. Inquiry state clears when the page unmounts. Calculator inputs last until reload. Do not paste confidential details into any field.
- `src/reports.ts` renders offline HTML or dynamically imports jsPDF. Reports use schematic maps, not screenshots of a private session.

## GitHub Pages

The public site is generated from the main branch with Vite. Use Node 22, run `npm ci` and `npm run build`, and publish the contents of `dist` to the root of the `gh-pages` branch. The relative asset base supports GitHub project paths. Hash routes require no rewrite rules. The page requests no indexing and the fictional disclosure remains visible. The repository and published files are public.

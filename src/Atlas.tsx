import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { sites, Site } from "./data";
import { link, Pick } from "./ui";
import { Plus, Minus, LocateFixed } from "lucide-react";
import "maplibre-gl/dist/maplibre-gl.css";
export const features = [
  [
    "Market Square",
    "Commerce",
    0,
    0,
    "Restaurants, offices and the downtown business district",
  ],
  [
    "Union Yard",
    "Rail",
    -2,
    2,
    "Intermodal transfer between the freight line and highway",
  ],
  ["Redstone Airfield", "Airports", 7, -4, "Regional aviation and light cargo"],
  [
    "Technical College",
    "Education",
    -4,
    -3,
    "Industrial automation and maintenance training",
  ],
  [
    "Workforce center",
    "Talent",
    2,
    -1,
    "Recruitment and apprenticeship services",
  ],
  [
    "East substation",
    "Utilities",
    6,
    3,
    "Industrial electricity and fiber corridor",
  ],
  [
    "Foundry district",
    "Industry",
    -6,
    2,
    "Machining suppliers and distribution docks",
  ],
  ["North interchange", "Highways", -2, -5, "Northbound distribution route"],
  ["Trinity Metro", "Metro", 14, 18, "Illustrative downstream consumer market"],
  [
    "Westport Metro",
    "Metro",
    -20,
    12,
    "Illustrative wholesale market and cargo airport",
  ],
  [
    "North Plains",
    "Metro",
    -2,
    -24,
    "Illustrative upstream agricultural supply center",
  ],
] as const;
type Point = {
  name: string;
  x: number;
  y: number;
  type: string;
  id?: number;
  desc?: string;
};
const landmarks: Point[] = features.map(([name, type, x, y, desc]) => ({
  name,
  type,
  x,
  y,
  desc,
}));
const coords = (x: number, y: number): [number, number] => [x / 69, -y / 69];
const routes = [
  ["Highways", "M-2 -40V0H-32M-2 0H36M-2 0V9Q-2 12 -5 12H-20M-2 4L14 18"],
  ["Rail", "M-36 2H8Q14 2 14 8V25"],
  ["Utilities", "M6 -10V12M-10 3H14"],
];
export default function Atlas({
  compact = false,
  transport = false,
  inventory,
  selected,
  onSelect,
}: {
  compact?: boolean;
  transport?: boolean;
  inventory?: Site[];
  selected?: Site;
  onSelect?: (s: Site) => void;
}) {
  const box = useRef<HTMLDivElement>(null),
    map = useRef<import("maplibre-gl").Map | null>(null);
  const initial = new URLSearchParams(location.hash.split("?")[1]);
  const [focus, pick] = useState<Point>(),
    [query, search] = useState(initial.get("find") || ""),
    [layer, setLayer] = useState(initial.get("layer") || ""),
    [radius, setRadius] = useState(
      initial.has("radius") &&
        [0, 5, 10, 25].includes(Number(initial.get("radius")))
        ? Number(initial.get("radius"))
        : transport
          ? 25
          : 0,
    );
  const [camera, set] = useState({ x: 0, y: 0, k: 1 }),
    [size, resize] = useState([800, 530]),
    [ready, start] = useState(false);
  const [view, move] = useState(camera);
  const live = useRef(camera);
  live.current = camera;
  const full = !compact && !inventory;
  useEffect(() => {
    if (!full) return;
    const params = new URLSearchParams();
    if (query) params.set("find", query);
    if (layer) params.set("layer", layer);
    if (radius !== (transport ? 25 : 0)) params.set("radius", String(radius));
    history.replaceState(
      null,
      "",
      "#" +
        (transport ? "transport" : "map") +
        (params.size ? "?" + params : ""),
    );
  }, [query, layer, radius]);
  const scale = Math.min(
    size[0] / (radius ? radius * 2.3 : 22),
    size[1] / (radius ? radius * 2.3 : 15),
  );
  const currentScale = useRef(scale);
  currentScale.current = scale;
  const active = selected || focus;
  const all = inventory || [
    ...landmarks,
    ...(transport || compact ? [] : sites),
  ];
  const points: Point[] = all.filter(
    (p) =>
      (!layer || (layer === "Properties" ? !!p.id : p.type === layer)) &&
      (p.name + " " + p.type).toLowerCase().includes(query.toLowerCase()),
  );
  useLayoutEffect(() => {
    // Measure the stable frame, independent of MapLibre's canvas and CSS.
    const frame = box.current!.parentElement!;
    const measure = () => {
      const w = frame.clientWidth,
        h = frame.clientHeight;
      if (w && h)
        resize((old) => (old[0] === w && old[1] === h ? old : [w, h]));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(frame);
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        start(true);
        io.disconnect();
      }
    });
    io.observe(frame);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);
  useEffect(() => {
    if (
      !ready ||
      navigator.hardwareConcurrency < 4 ||
      !window.WebGL2RenderingContext
    )
      return;
    let canceled = false;
    const host = box.current!;
    const dispose = () => {
      const m = map.current;
      map.current = null;
      m?.remove();
    };
    import("maplibre-gl")
      .then(({ Map, setWorkerUrl }) => {
        if (canceled) return;
        // Vite fingerprints the worker separately from the map library.
        setWorkerUrl(workerUrl);
        const latest = live.current;
        const m = new Map({
          container: host,
          style: {
            version: 8,
            sources: {},
            layers: [
              {
                id: "ground",
                type: "background",
                paint: { "background-color": "#e4e5d9" },
              },
            ],
          },
          center: coords(latest.x, latest.y),
          zoom: Math.log2((currentScale.current * latest.k * 69 * 360) / 512),
          attributionControl: false,
          dragRotate: false,
          touchPitch: false,
          pitchWithRotate: false,
          maxPitch: 0,
          pixelRatio: Math.min(1.5, devicePixelRatio),
          scrollZoom: false,
        });
        map.current = m;
        m.touchZoomRotate.disableRotation();
        m.on("move", () => {
          if (map.current !== m) return;
          const { lng, lat } = m.getCenter();
          const k = (512 * 2 ** m.getZoom()) / 360 / 69 / currentScale.current;
          if (Number.isFinite(k) && k > 0)
            move({ x: lng * 69, y: -lat * 69, k });
        });
        const fallback = () => {
          if (map.current !== m) return;
          dispose();
          move(live.current);
        };
        m.once("webglcontextlost", fallback);
        m.once("error", fallback);
      })
      .catch(() => {
        if (canceled) return;
        dispose();
        host.replaceChildren();
        move(live.current);
      });
    return () => {
      canceled = true;
      dispose();
    };
  }, [ready]);
  useLayoutEffect(() => {
    const m = map.current;
    if (!m) return;
    m.resize();
    const c = live.current;
    m.jumpTo({
      center: coords(c.x, c.y),
      zoom: Math.log2((scale * c.k * 69 * 360) / 512),
    });
  }, [size, scale]);
  useEffect(() => {
    const c = active
      ? { x: active.x, y: active.y, k: inventory?.length === 1 ? 1.7 : 1.35 }
      : { x: 0, y: 0, k: 1 };
    set(c);
  }, [active, radius]);
  useEffect(() => {
    if (map.current)
      map.current.easeTo({
        center: coords(camera.x, camera.y),
        zoom: Math.log2((scale * camera.k * 69 * 360) / 512),
        duration: document.body.classList.contains("paused") ? 0 : 500,
      });
    else move(camera);
  }, [camera]);
  const z = view.k * scale,
    ox = size[0] / 2 - view.x * z,
    oy = size[1] / 2 - view.y * z;
  function choose(p: Point) {
    if (inventory && onSelect) onSelect(p as Site);
    else pick(p);
  }
  const visible = points.filter(
    (p) =>
      p === active ||
      query ||
      layer ||
      inventory ||
      (z < 15
        ? p.type === "Metro" || p.name === "Market Square"
        : !p.id ||
          (z > 28 &&
            !landmarks.some(
              (l) =>
                Math.abs(l.x - p.x) * z < 60 &&
                (p.y - l.y) * z > -28 &&
                (p.y - l.y) * z < 51,
            ))),
  );
  const drag = useRef<number[]>([]);
  const reset = () => {
    pick(undefined);
    set({ x: 0, y: 0, k: 1 });
  };
  return (
    <div className="atlas">
      {full && (
        <div className="row tools">
          <label>
            Find a location
            <input
              type="search"
              value={query}
              onChange={(e) => {
                search(e.target.value);
                reset();
              }}
              placeholder="Name or category"
            />
          </label>
          <Pick
            label="Map layer"
            options={[
              ...new Set(landmarks.map((p) => p.type)),
              ...(transport ? [] : ["Properties"]),
            ]}
            all
            value={layer}
            onChange={(v) => {
              setLayer(v);
              reset();
            }}
          />
          <div>
            <small>Radius from downtown</small>
            <div className="row">
              {[0, 5, 10, 25].map((r) => (
                <button
                  className="chip"
                  aria-pressed={radius === r}
                  key={r}
                  onClick={() => {
                    reset();
                    setRadius(r);
                  }}
                >
                  {r ? r + " mi" : "Local"}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      <div className={full ? "workspace" : ""}>
        <div className="carto">
          <div
            className="base"
            ref={box}
            onPointerDown={(e) => {
              if (!map.current) {
                drag.current = [e.clientX, e.clientY, view.x, view.y];
                e.currentTarget.setPointerCapture(e.pointerId);
              }
            }}
            onPointerMove={(e) => {
              if (
                !map.current &&
                e.currentTarget.hasPointerCapture(e.pointerId)
              ) {
                const [a, b, x, y] = drag.current;
                set({
                  x: x + (a - e.clientX) / z,
                  y: y + (b - e.clientY) / z,
                  k: view.k,
                });
              }
            }}
          />
          <svg
            className="terrain"
            width="100%"
            height="100%"
            aria-hidden="true"
          >
            <defs>
              <pattern
                id="grid"
                width="2.4"
                height="2"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M0 0H2.4V2H0ZM.8 0V2M0 .75H2.4"
                  fill="none"
                  stroke="#faf9ef"
                  strokeWidth=".045"
                />
                <path d="M.9 .1H2V.5H.9Z" fill="#a6a999" opacity=".24" />
              </pattern>
              <pattern
                id="blocks"
                width=".9"
                height=".7"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M0 0H.9V.7H0Z"
                  stroke="#ffffff"
                  strokeWidth=".05"
                  fill="#d3d3c7"
                />
                <path
                  d="M.12 .12H.42V.5H.12ZM.54 .1H.8V.24H.54ZM.55 .33H.8V.55H.55Z"
                  fill="#c4c5b9"
                />
              </pattern>
            </defs>
            <g transform={`translate(${ox} ${oy}) scale(${z})`}>
              <path
                d="M-40 -40H40V-7Q16 3 10 -6T-8 -6T-40 3ZM-30 10Q-10 5 -2 8T40 6V40H-40Z"
                fill="#ced9be"
              />
              <rect x="-35" y="-30" width="70" height="60" fill="url(#grid)" />
              {Array.from({ length: 28 }, (_, i) => (
                <path
                  key={i}
                  d="M-28 -14Q-13 -12 -11 -4T-3 10T6 22"
                  transform={"translate(" + -i * 0.31 + " 0)"}
                  stroke="#82967c"
                  strokeWidth=".02"
                  opacity=".65"
                  fill="none"
                />
              ))}
              <path
                fill="url(#blocks)"
                d="M-8 -2H-4V-4H2V-2H6V1H4V4H1V5H-4V3H-7Z"
                opacity=".8"
              />
              <path
                d="M-12 -7Q-11 -4 -10 -5T-10 -3Q-7 -4 -10 -1Q-11 -3 -13 -3T-12 -4Z M9 5Q10 6 11 4Q12 7 14 7Q12 8 9 7Z"
                fill="#9dbfc2"
              />
              <path
                d="M-13 -7L-6 -5Q-4 -5 -4 -7V-20M-7 15L-4 5H6Q8 5 8 3V-1Q8 -5 4 -5H-4M-8 0L-5 6L5 8M-14 4L-4 -4L5 -3L8 -5L16 -6"
                stroke="#fbfcf4"
                fill="none"
                strokeWidth=".09"
              />
              <path
                d="M-32 -14C-9 -25 -17 1 -9 1S-9 9 3 7S12 22 30 14"
                fill="none"
                stroke="#9dbfc2"
                strokeWidth=".34"
              />
              <path
                d="M-25 8L-7 -3H4L22 11M-18 -12L8 6H30M-7 -24V22M-6 4L9 -7"
                stroke="white"
                strokeWidth=".12"
                fill="none"
              />
              {!!radius && (
                <circle
                  r={radius}
                  fill="#a3531420"
                  stroke="#ae5726"
                  strokeDasharray=".3 .2"
                  strokeWidth=".07"
                />
              )}
              {routes
                .filter(
                  ([name]) =>
                    !layer ||
                    name === layer ||
                    !["Highways", "Rail", "Utilities"].includes(layer),
                )
                .map(([name, d]) => (
                  <g key={name} fill="none">
                    <path
                      d={d}
                      stroke={
                        name === "Rail"
                          ? "#203d51"
                          : name === "Utilities"
                            ? "#70977e"
                            : "#c57745"
                      }
                      strokeWidth={name === "Utilities" ? 1.6 : 4}
                      vectorEffect="non-scaling-stroke"
                    />
                    <path
                      className="moving"
                      d={d}
                      stroke="white"
                      strokeWidth="1.6"
                      strokeDasharray={name === "Rail" ? "4 6" : "15 20"}
                      vectorEffect="non-scaling-stroke"
                    />
                  </g>
                ))}
            </g>
          </svg>
          {visible.map((p) => (
            <button
              key={p.name}
              className={"marker " + (active?.name === p.name ? "active" : "")}
              title={p.name}
              aria-label={p.name}
              style={{ left: ox + p.x * z, top: oy + p.y * z }}
              onClick={() => choose(p)}
            >
              {p.id || "•"}
              {!p.id &&
                (z > 21 ||
                  p.type === "Metro" ||
                  p.name === "Market Square") && <span>{p.name}</span>}
            </button>
          ))}
          {z < 29 && !inventory && !layer && !query && !compact && (
            <small className="zoomnote">Zoom for detail</small>
          )}
          <div className="zoom">
            {[2, 0.5, 0].map((f, i) => (
              <button
                key={i}
                aria-label={["Zoom in", "Zoom out", "Reset map"][i]}
                onClick={() =>
                  f
                    ? set({
                        ...view,
                        k: Math.min(8, Math.max(0.3, view.k * f)),
                      })
                    : reset()
                }
              >
                {i === 0 ? <Plus /> : i === 1 ? <Minus /> : <LocateFixed />}
              </button>
            ))}
          </div>
          <small className="legend">
            N ↑ &nbsp; <b>━</b> Hwy &nbsp; ┅ Rail &nbsp; <i>━</i> Power
          </small>
          {compact && link("map", "Open atlas")}
        </div>
        {full && (
          <div className="directory">
            {focus && (
              <div className="detail">
                <small>{focus.type}</small>
                <h3>{focus.name}</h3>
                {focus.desc}
                {focus.id && link("site/" + focus.id, "View site", "textlink")}
              </div>
            )}
            <small>
              {points.length} locations{" "}
              {radius
                ? "· " +
                  points.filter((p) => Math.hypot(p.x, p.y) <= radius).length +
                  " within radius"
                : ""}
            </small>
            <div className="places">
              {points.map((p) => (
                <button
                  className="line"
                  key={p.name}
                  onClick={() => choose(p)}
                  aria-pressed={active === p}
                >
                  {p.name}
                  <span>{Math.hypot(p.x, p.y).toFixed(1)} mi</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      {compact && focus && (
        <p>
          {focus.name} · {focus.desc}
        </p>
      )}
      <p className="note">
        Illustrative geography · Straight-line miles from downtown. Routes are
        schematic and do not represent travel times.
      </p>
      {transport && (
        <article className="story">
          <img src="./rail.webp" alt="Freight train and divided highway" />
          <div>
            <small>Supply chain / Union Yard</small>
            <h2>From field to freight.</h2>
            <p>
              Follow agricultural inputs south from North Plains to Union Yard.
              Local plants process the shipment before outbound trucks split
              west to Westport or southeast to Trinity Metro. For lighter,
              time-sensitive goods, compare the airfield with the yard.
            </p>
            {link("sites?rail=Yes", "Explore rail sites")}
          </div>
        </article>
      )}
    </div>
  );
}

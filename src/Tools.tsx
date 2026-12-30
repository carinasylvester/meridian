import { useState } from "react";
import { scaleLinear } from "d3-scale";
import {
  Inputs,
  estimate,
  metrics,
  sites,
  industries,
  types,
  money,
} from "./data";
import { Shelf, link, Pick, Photo } from "./ui";
import { report, download, Section, property, comparison } from "./reports";
const dataset = metrics.map(([title, u, l, v]) => ({
  title: title + " / " + u,
  rows: l.map((s, i) => [s, v[i].toLocaleString("en-US")]),
}));
function Trend({
  labels,
  values,
  unit,
}: {
  labels: string[];
  values: number[];
  unit: string;
}) {
  const [point, set] = useState(values.length - 1);
  const y = scaleLinear()
    .domain([Math.min(...values), Math.max(...values)])
    .range([80, 16]);
  const pts = values.map((v, j) => [8 + (j * 84) / (values.length - 1), y(v)]);
  const growth = (values[point] / values[0] - 1) * 100;
  return (
    <div className="trend">
      <div className="row">
        <div>
          <small>
            {labels[point]} · {unit}
          </small>
          <h2 aria-live="polite">{values[point].toLocaleString()}</h2>
        </div>
        <div className="delta">
          {growth > 0 ? "+" : ""}
          {growth.toFixed(1)}% since {labels[0]}
        </div>
      </div>
      <div className="plot">
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="wash" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#c78b57" stopOpacity=".4" />
              <stop offset="100%" stopColor="#c78b57" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon
            fill="url(#wash)"
            points={"8,100 " + pts.join(" ") + " 92,100"}
          />
          <polyline
            points={pts.join(" ")}
            vectorEffect="non-scaling-stroke"
            stroke="#ffc795"
            strokeWidth="3"
            fill="none"
          />
        </svg>
        {pts.map(([x, y], j) => (
          <button
            key={j}
            style={{ left: x + "%", top: y + "%" }}
            onClick={() => set(j)}
            aria-label={labels[j] + ", " + values[j] + " " + unit}
            aria-pressed={j === point}
          >
            <span />
          </button>
        ))}
      </div>
      <div className="axis">
        {labels.map((l, i) => (
          <button key={l} onClick={() => set(i)} aria-pressed={point === i}>
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}
function Data() {
  const [i, set] = useState(0),
    [title, u, l, v] = metrics[i],
    scale = scaleLinear()
      .domain([0, Math.max(...v)])
      .range([0, 100]);
  return (
    <>
      <Pick
        label="Indicator"
        value={title}
        options={metrics.map((m) => m[0])}
        onChange={(n) => set(metrics.findIndex((m) => m[0] === n))}
      />
      <p>Redstone · 2025 model unless a year is shown · {u}</p>
      {l[0] === "2021" ? (
        <Trend key={i} labels={l} values={v} unit={u} />
      ) : (
        <div className="chart" key={i}>
          {l.map((x, j) => (
            <div key={x}>
              <div className="line">
                {x}
                <b>
                  {v[j].toLocaleString()} {u}
                </b>
              </div>
              <div className="bar" style={{ width: scale(v[j]) + "%" }} />
            </div>
          ))}
        </div>
      )}
      <details>
        <summary>Accessible data table</summary>
        <table>
          <caption>
            {title} · {u}
          </caption>
          <tbody>
            {dataset[i].rows.map(([x, y]) => (
              <tr key={x}>
                <th>{x}</th>
                <td>{y}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
      <button
        className="btn"
        onClick={() =>
          download(
            "Redstone.csv",
            "Illustrative indicator,Unit,Category or year,Value\n" +
              metrics
                .flatMap(([t, u, l, v]) =>
                  l.map((x, j) => [t, u, x, v[j]].join(",")),
                )
                .join("\n"),
            "text/csv",
          )
        }
      >
        Download all data · CSV
      </button>
    </>
  );
}
function Calculator({
  cost,
  setCost,
}: {
  cost: Inputs;
  setCost: (v: Inputs) => void;
}) {
  const [before, set] = useState<Inputs>();
  return (
    <>
      <p>
        Annual figures in USD. Occupancy excludes tax and electricity. Land is
        separate from recurring expenses. The tax example applies one flat rate
        to your assumed taxable value.
      </p>
      <div className="split">
        <div className="inputs two">
          {Object.entries(cost).map(([k, v]) => (
            <label key={k}>
              {k}
              <input
                type="number"
                min="0"
                step="any"
                value={v || ""}
                placeholder="0"
                onChange={(e) =>
                  setCost({ ...cost, [k]: Math.max(0, +e.target.value) })
                }
              />
            </label>
          ))}
        </div>
        <div className="panel">
          <small>Annual operating expenses</small>
          <h2 aria-live="polite">{money(estimate(cost)["Annual total"])}</h2>
          <button className="chip" onClick={() => set(cost)}>
            {before ? "Update baseline" : "Set comparison baseline"}
          </button>
          <p className="note">
            Adjust inputs to compare your current plan with the baseline.
          </p>
          <div className="line">
            <b>Item</b>
            {before && <b>Baseline</b>}
            <b>Current</b>
          </div>
          {Object.entries(estimate(cost)).map(([k, v], i) => (
            <div className="line" key={k}>
              {k}
              {before && (
                <span>{money(Object.values(estimate(before))[i])}</span>
              )}
              <strong>{money(v)}</strong>
            </div>
          ))}
        </div>
      </div>
      <p>Illustrative assumptions only. No financial or tax guidance.</p>
      {link("report", "Include in report")}
    </>
  );
}
function Guide({ contact, query }: { contact: boolean; query: string }) {
  const site = sites.find(
    (s) => s.id === Number(new URLSearchParams(query).get("site")),
  );
  const [industry, choose] = useState<string>(industries[0][0]),
    [facility, type] = useState(site?.type || types[0]),
    [zone, set] = useState("Industrial corridor"),
    [jobs, count] = useState(50),
    [investment, invest] = useState(5000000),
    [time, when] = useState("6–12 months"),
    [done, finish] = useState(false),
    [range, budget] = useState("$1M–$10M");
  const results = [
    [
      jobs >= 25,
      "Workforce Partnership",
      "25+ new positions for customized training.",
    ],
    [
      investment >= 5000000 && zone === "Industrial corridor",
      "Corridor Works",
      "$5M+ investment in the industrial corridor for access improvements.",
    ],
    [
      facility.includes("land") && investment >= 1e6,
      "Groundwork Fund",
      "Land projects with at least $1M in capital investment.",
    ],
    [
      industry === industries[0][0] && jobs >= 10,
      "Machining Academy",
      "Advanced manufacturing projects creating at least 10 jobs.",
    ],
    [
      zone === "Downtown" &&
        ["Office", "Commercial building"].includes(facility),
      "Main Street Reuse",
      "Downtown commercial buildings and offices.",
    ],
  ] as const;
  return (
    <div className="split">
      <div>
        <p>
          {contact
            ? "Rehearse a project inquiry with sample figures. No information is sent or retained after you leave this page."
            : "Explore fictional programs using example project details. No eligibility, funding or approval is implied."}
        </p>
        {site && <h3>{site.name}</h3>}
        {done ? (
          <div aria-live="polite">
            <h3>{contact ? "Demo inquiry complete" : "Program matches"}</h3>
            <p>
              {industry} · {facility} · {zone} · {jobs} jobs ·{" "}
              {contact ? range + " · " + time : money(investment)}
            </p>
            {!contact && (
              <>
                {results
                  .filter((r) => r[0])
                  .map(([, n, t]) => (
                    <div key={n}>
                      <h3>{n}</h3>
                      <p>{t}</p>
                    </div>
                  ))}
                {!results.some((r) => r[0]) && (
                  <p>No sample programs match these assumptions.</p>
                )}
              </>
            )}
            <button className="btn" onClick={() => finish(false)}>
              Edit project
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              finish(true);
            }}
          >
            <div className="inputs two">
              <Pick
                label="Business type"
                options={industries.map((x) => x[0])}
                value={industry}
                onChange={choose}
              />
              <Pick
                label="Facility requirement"
                options={types}
                value={facility}
                onChange={type}
              />
              <Pick
                label="Development location"
                value={zone}
                options={["Industrial corridor", "Downtown", "Outer district"]}
                onChange={set}
              />
              <label>
                New employees
                <input
                  required
                  min="0"
                  type="number"
                  value={jobs}
                  onChange={(e) => count(+e.target.value)}
                />
              </label>
              {contact ? (
                <>
                  <Pick
                    label="Investment range"
                    options={["Below $1M", "$1M–$10M", "$10M–$50M", "$50M+"]}
                    value={range}
                    onChange={budget}
                  />
                  <Pick
                    label="Timeline"
                    options={[
                      "Under 6 months",
                      "6–12 months",
                      "1–2 years",
                      "Over 2 years",
                    ]}
                    value={time}
                    onChange={when}
                  />
                </>
              ) : (
                <label>
                  Investment $
                  <input
                    type="number"
                    required
                    min="0"
                    value={investment}
                    onChange={(e) => invest(+e.target.value)}
                  />
                </label>
              )}
            </div>
            <button className="btn">
              {contact ? "Simulate inquiry" : "Show potential matches"}
            </button>
          </form>
        )}
      </div>
      <Photo
        name={contact ? "office" : "factory"}
        alt={
          contact
            ? "A shaded office courtyard"
            : "Machinist operating production equipment"
        }
      />
    </div>
  );
}
function Builder({ shelf, cost }: { shelf: Shelf; cost: Inputs }) {
  const [title, name] = useState("Redstone investment brief"),
    [ids, set] = useState(shelf.saved.length ? shelf.saved : [1, 2]),
    [sector, change] = useState<string>(industries[0][0]),
    [mode, map] = useState("Regional connections");
  const [enabled, toggle] = useState([0, 1, 2, 3, 4, 5, 6, 7]);
  const industry = industries.find((x) => x[0] === sector)!,
    chosen = sites.filter((s) => ids.includes(s.id)),
    comp = sites.filter((s) => shelf.compare.includes(s.id));
  const groups: [string, Section[]][] = [
    ["Economic overview", [dataset[0], dataset[8]]],
    ["Workforce statistics", dataset.slice(1, 8)],
    ["Property sheets", chosen.map(property)],
    [
      "Infrastructure",
      [
        {
          title: "Infrastructure",
          rows: [
            ["Union Yard", "Intermodal rail and highway transfer"],
            ["Redstone Airfield", "Regional cargo and aviation"],
            ["East substation", "Power and fiber corridor"],
          ],
        },
      ],
    ],
    [
      "Industry profile",
      [
        {
          title: sector,
          rows: [
            ["Site planning", industry[3]],
            ["Local jobs", String(metrics[4][3][industries.indexOf(industry)])],
          ],
        },
      ],
    ],
    [
      "Cost estimates",
      [
        {
          title: "Operating assumptions",
          rows: Object.entries(cost).map(([k, v]) => [k, String(v)]),
        },
        {
          title: "Cost model",
          rows: Object.entries(estimate(cost)).map(([k, v]) => [k, money(v)]),
        },
      ],
    ],
    [
      "Map",
      [
        {
          title: mode,
          map: mode,
          rows: [
            ["Orange / dashed", "Highways / freight rail"],
            ["Orientation", "North up. Illustrative routes."],
          ],
        },
      ],
    ],
    ["Property comparison", comp.length ? [comparison(comp)] : []],
  ];
  const sections = groups.flatMap(([, data], i) =>
    enabled.includes(i) ? data : [],
  );
  return (
    <div className="split">
      <div>
        <label>
          Report title · sample names only
          <input
            value={title}
            maxLength={40}
            onChange={(e) => name(e.target.value)}
          />
        </label>
        {groups.map(([label], i) => (
          <div key={i}>
            <label className="line">
              <input
                type="checkbox"
                checked={enabled.includes(i)}
                onChange={() =>
                  toggle(
                    enabled.includes(i)
                      ? enabled.filter((x) => x !== i)
                      : [...enabled, i],
                  )
                }
              />
              {label}
            </label>
            {enabled.includes(i) &&
              (i === 2 ? (
                <details>
                  <summary>Select sites ({ids.length})</summary>
                  {sites.map((s) => (
                    <label key={s.id} className="line">
                      <input
                        type="checkbox"
                        checked={ids.includes(s.id)}
                        onChange={() =>
                          set(
                            ids.includes(s.id)
                              ? ids.filter((x) => x !== s.id)
                              : [...ids, s.id],
                          )
                        }
                      />
                      {s.name}
                    </label>
                  ))}
                </details>
              ) : i === 4 ? (
                <Pick
                  label="Industry"
                  options={industries.map((s) => s[0])}
                  value={sector}
                  onChange={change}
                />
              ) : i === 5 ? (
                <p>
                  Current model · {money(estimate(cost)["Annual total"])} annual
                </p>
              ) : i === 6 ? (
                <Pick
                  label="Schematic"
                  options={["Regional connections", "Local infrastructure"]}
                  value={mode}
                  onChange={map}
                />
              ) : i === 7 ? (
                <p>
                  {comp.length
                    ? comp.map((s) => s.name).join(", ")
                    : "No sites selected for comparison. Choose Compare in the site selector to include this section."}
                </p>
              ) : null)}
          </div>
        ))}
      </div>
      <div className="panel">
        <small>Meridian / Executive report</small>
        <h2>{title || "Investment brief"}</h2>
        <p>{sections.length} sections · 2025 illustrative data</p>
        <div className="row">
          {["PDF", "HTML"].map((x, i) => (
            <button
              className="btn"
              disabled={!sections.length}
              key={x}
              onClick={() => report(title || "Investment brief", sections, !!i)}
            >
              Download {x}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
export default function Tools(props: {
  page: string;
  query: string;
  shelf: Shelf;
  cost: Inputs;
  setCost: (v: Inputs) => void;
}) {
  const { page, query } = props;
  return (
    <div className="wrap">
      <div className="eyebrow">Redstone / Illustrative data</div>
      <h1>
        {
          {
            data: "Workforce & demographics",
            cost: "Cost estimator",
            contact: "Project inquiry",
            incentives: "Incentive explorer",
            report: "Build Your Business Case",
          }[page]
        }
      </h1>
      {page === "data" ? (
        <Data />
      ) : page === "cost" ? (
        <Calculator {...props} />
      ) : page === "report" ? (
        <Builder {...props} />
      ) : (
        <Guide contact={page === "contact"} query={query} />
      )}
    </div>
  );
}

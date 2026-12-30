import { useState, useEffect } from "react";
import { sites, Site, fields, money, filters, numeric, matches } from "./data";
import { Shelf, Actions, Photo, link, Pick } from "./ui";
import Atlas, { features } from "./Atlas";
import { report, property, comparison } from "./reports";
export default function Inventory({
  page,
  id,
  query,
  shelf,
}: {
  page: string;
  id: string;
  query: string;
  shelf: Shelf;
}) {
  const [q, change] = useState(new URLSearchParams(query)),
    [selected, select] = useState<Site>();
  useEffect(() => change(new URLSearchParams(query)), [query]);
  const saved = page === "saved",
    compare = sites.filter((s) => shelf.compare.includes(s.id)),
    list = sites.filter(
      (s) => (!saved || shelf.saved.includes(s.id)) && matches(s, q),
    );
  const site = sites.find((s) => s.id === +id);
  const nav = (
    <div className="row sub">
      {link("sites", "All sites", "chip")}
      {link("saved", "Saved (" + shelf.saved.length + ")", "chip")}
      {link("compare", "Compare (" + compare.length + "/4)", "chip")}
    </div>
  );
  function filter(key: string, value: string) {
    const n = new URLSearchParams(key ? q : "");
    value ? n.set(key, value) : n.delete(key);
    change(n);
    select(undefined);
    history.replaceState(null, "", "#" + page + (n.size ? "?" + n : ""));
  }
  if (page === "site" && site) {
    const nearby = features
      .map(([name, , x, y]) => ({
        name,
        d: Math.hypot(site.x - x, site.y - y),
      }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 3);
    return (
      <div className="wrap">
        {nav}
        <div className="eyebrow">
          {site.type} · Concept {site.id}
        </div>
        <h1>{site.name}</h1>
        <div className="split">
          <div>
            <Photo name={site.image} eager alt={"Conceptual " + site.type} />
            <p className="note">
              Representative concept only · Fictional site, unavailable for
              purchase.
            </p>
            <Actions shelf={shelf} id={site.id} />
          </div>
          <div>
            {Object.entries(fields(site)).map(([k, v]) => (
              <div className="line" key={k}>
                {k}
                <b>{v}</b>
              </div>
            ))}
          </div>
        </div>
        <h3>Nearby destinations</h3>
        <p>
          {nearby
            .map((x) => x.name + " · " + x.d.toFixed(1) + " mi")
            .join(" / ")}
        </p>
        <Atlas inventory={[site]} selected={site} />
        <div className="row">
          <button
            className="btn"
            onClick={() =>
              report(site.name, [
                property(site),
                {
                  title: "Nearby destinations",
                  rows: nearby.map((x) => [x.name, x.d.toFixed(1) + " mi"]),
                },
              ])
            }
          >
            Download site PDF
          </button>
          {link("contact?site=" + site.id, "Project inquiry")}
        </div>
      </div>
    );
  }
  if (page === "compare")
    return (
      <div className="wrap">
        {nav}
        <h1>Compare sites</h1>
        {compare.length ? (
          <>
            {compare.length > 1 && (
              <p className="compare-hint note">
                Scroll sideways to compare all {compare.length} sites →
              </p>
            )}
            <div
              className="table"
              tabIndex={0}
              role="region"
              aria-label="Property comparison"
            >
              <table>
                <thead>
                  <tr>
                    <th>Illustrative sites</th>
                    {compare.map((s) => (
                      <th key={s.id}>
                        {link("site/" + s.id, s.name, "textlink")}
                        <button
                          className="chip"
                          onClick={() => shelf.toggle(s.id)}
                        >
                          Remove
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {comparison(compare)
                    .rows.slice(1)
                    .map(([k, ...values], i) => (
                      <tr key={k}>
                        <th>{k}</th>
                        {values.map((v, j) => {
                          const ns = values.map(
                            (x) => parseFloat(x.replace(/[$,]/g, "")) || 0,
                          );
                          return (
                            <td key={j}>
                              {v}
                              {[0, 1, 2, 3, 6, 8].includes(i) && (
                                <div
                                  className="bar"
                                  style={{
                                    width:
                                      (100 * ns[j]) / Math.max(1, ...ns) + "%",
                                  }}
                                />
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <button
              className="btn"
              onClick={() => report("Site comparison", [comparison(compare)])}
            >
              Download comparison PDF
            </button>
          </>
        ) : (
          <p>Choose Compare on up to four sites to see them side by side.</p>
        )}
      </div>
    );
  return (
    <div className="wrap" key={page}>
      <div className="eyebrow">Real estate · Demonstration inventory</div>
      <h1>{saved ? "Saved sites" : "Site selector"}</h1>
      {nav}
      <div className="inputs">
        <label>
          Search
          <input
            type="search"
            placeholder="Search sites"
            value={q.get("q") || ""}
            onChange={(e) => filter("q", e.target.value)}
          />
        </label>
        {Object.entries(filters).map(([k, options]) => (
          <Pick
            all
            key={k}
            label={
              (
                {
                  type: "Property type",
                  zone: "Zoning",
                  rail: "Rail access",
                  utilities: "Utilities",
                  status: "Readiness",
                } as Record<string, string>
              )[k]
            }
            options={options}
            value={q.get(k) || ""}
            onChange={(v) => filter(k, v)}
          />
        ))}
        {Object.entries(numeric).map(([k, label]) => (
          <label key={k}>
            {label}
            <input
              type="number"
              min="0"
              step="any"
              placeholder="Any"
              value={q.get(k) || ""}
              onChange={(e) => filter(k, e.target.value)}
            />
          </label>
        ))}
      </div>
      <div className="line">
        <b aria-live="polite">
          {list.length} fictional sites · No actual listings
        </b>
        <button onClick={() => filter("", "")}>Clear filters</button>
      </div>
      <div className="workspace inventory">
        <div className="results">
          {!list.length && (
            <p>
              {saved
                ? "Save a site or adjust filters to see it here."
                : "No matches. Try a wider search."}
            </p>
          )}
          {list.map((s) => (
            <article
              id={"s" + s.id}
              key={s.id}
              className={s === selected ? "chosen" : ""}
            >
              <button onClick={() => select(s)} aria-label={"Locate " + s.name}>
                <Photo name={s.image} alt={"Concept " + s.id} />
              </button>
              <div>
                <small>
                  {s.id} / {s.type}
                </small>
                {link("site/" + s.id, s.name, "textlink")}
                <p>
                  {s.acres} ac · {s.sqft.toLocaleString()} ft² ·{" "}
                  {money(s.price)}
                </p>
                <Actions shelf={shelf} id={s.id} />
              </div>
            </article>
          ))}
        </div>
        <Atlas
          inventory={list}
          selected={list.includes(selected!) ? selected : undefined}
          onSelect={(s) => {
            select(s);
            document
              .getElementById("s" + s.id)
              ?.scrollIntoView({ block: "nearest" });
          }}
        />
      </div>
    </div>
  );
}

export const disclosure =
  "Redstone Economic Development Corporation is fictional. All sites and economic data are illustrative.";
export const money = (x: number) => "$" + Math.round(x).toLocaleString("en-US");
export const types = [
  "Industrial land",
  "Distribution facility",
  "Manufacturing site",
  "Commercial building",
  "Office",
  "Business park",
  "Development land",
];
export const districts = [
  "Prairie Junction",
  "Clear Fork",
  "Cedar Ridge",
  "East Exchange",
  "Quarry Bend",
  "Oak Crossing",
  "Union Station",
  "Limestone Park",
];
export const sites = Array.from({ length: 32 }, (_, i) => {
  const t = i % 7,
    k = i % 8,
    id = i + 1,
    land = t === 0 || t === 6;
  const x = ((i % 8) - 3.5) * 2.4 + Math.sin(i) * 0.56,
    y = (Math.floor(i / 8) - 1.5) * 3 + Math.cos(i * 3) * 0.8;
  const acres = +(
      [24, 13, 9, 2, 1.5, 7, 35][t] *
      (1 + ((i * 13) % 27) / 9)
    ).toFixed(1),
    sqft = land ? 0 : Math.round(acres * [0, 14, 11, 9, 18, 8][t]) * 1000;
  const rail = Math.abs(y - 2) < 1.4 && [0, 1, 2, 5, 6].includes(t);
  return {
    id,
    x,
    y,
    name:
      districts[k] +
      " " +
      ["Tract", "Logistics", "Works", "Plaza", "Offices", "Campus", "Reserve"][
        t
      ],
    type: types[t],
    acres,
    sqft,
    price:
      Math.round((acres * (65000 + k * 3800) + sqft * (65 + t * 13)) / 1000) *
      1000,
    zone: [
      "Heavy industrial",
      "Light industrial",
      "Heavy industrial",
      "Commercial",
      "Commercial",
      "Mixed use",
      "Mixed use",
    ][t],
    rail,
    power: land && i % 2 ? 0 : [8, 4, 12, 1, 2, 6, 3][t],
    status: land
      ? i % 2
        ? "Raw land"
        : "Pad ready"
      : i % 5
        ? "Move-in ready"
        : "Under construction",
    highway: +Math.min(Math.abs(x + 2), Math.abs(y)).toFixed(1),
    workforce: +Math.hypot(x - 2, y + 1).toFixed(1),
    image: ["land", "warehouse", "factory", "town", "office", "office", "land"][
      t
    ],
  };
});
export type Site = (typeof sites)[number];
export const fields = (s: Site) => ({
  "Purchase price": money(s.price),
  Land: s.acres + " ac",
  Building: s.sqft.toLocaleString("en-US") + " ft²",
  Power: s.power ? s.power + " MW" : "Extension needed",
  "Water / sewer": s.power ? "At boundary" : "Extension needed",
  Fiber: s.power ? "Connected" : "Planned",
  Highway: s.highway + " mi",
  "Rail spur": s.rail ? "Yes" : "No",
  "Workforce hub": s.workforce + " mi",
  Zoning: s.zone,
  Readiness: s.status,
});
export const filters: Record<string, string[]> = {
  type: types,
  zone: ["Heavy industrial", "Light industrial", "Commercial", "Mixed use"],
  rail: ["Yes", "No"],
  utilities: ["Serviced", "Extension required"],
  status: ["Move-in ready", "Under construction", "Raw land", "Pad ready"],
};
export const numeric: Record<string, string> = {
  acres: "Min acres",
  sqft: "Min building ft²",
  price: "Max price $",
  highway: "Max highway mi",
};
export function matches(s: Site, q: URLSearchParams) {
  const values: Record<string, string | number> = {
    ...s,
    rail: s.rail ? "Yes" : "No",
    utilities: s.power ? "Serviced" : "Extension required",
  };
  return (
    Object.keys(filters).every((k) => !q.get(k) || q.get(k) === values[k]) &&
    Object.keys(numeric).every(
      (k) =>
        !q.get(k) ||
        (numeric[k].startsWith("Min")
          ? +values[k] >= Number(q.get(k))
          : +values[k] <= Number(q.get(k))),
    ) &&
    [s.name, s.type, s.zone]
      .join(" ")
      .toLowerCase()
      .includes((q.get("q") || "").toLowerCase())
  );
}
export const industries = [
  [
    "Advanced manufacturing",
    "factory",
    "Precision on the production floor",
    "Mechatronics trainees at Redstone Technical College work with local shops on tooling and process control. Prioritize heavy zoning, three-phase power and space for a second line.",
    2,
  ],
  [
    "Logistics & distribution",
    "warehouse",
    "From dock to corridor",
    "The east–west freight line meets the highway grid at Union Yard. Cross-dock teams can recruit from the central workforce hub. Screen for trailer storage and short highway links.",
    1,
  ],
  [
    "Technology & data",
    "data",
    "Capacity for the next compute cycle",
    "Network technicians train on campus fiber systems. Plan for redundant power, diverse fiber pathways and cooling water before committing to a site.",
    5,
  ],
  [
    "Aerospace",
    "air",
    "A runway for specialized trades",
    "Maintenance and inspection crews share a training pipeline with precision manufacturers. Look for clear-span floors, industrial power and access to the regional airfield.",
    2,
  ],
  [
    "Professional services",
    "office",
    "A downtown address with room to hire",
    "Finance and consulting teams draw on business graduates and returning commuters. Connected offices near the square put meeting rooms, dining and client services within reach.",
    4,
  ],
  [
    "Renewable energy",
    "solar",
    "Open ground for clean power",
    "Prairie parcels can support solar assembly or generation. Electrical apprentices learn at the utility yard. Check interconnection capacity, setbacks and land use before design.",
    0,
  ],
] as const;
export const years = ["2021", "2022", "2023", "2024", "2025"];
export const metrics: [string, string, string[], number[]][] = [
  ["Population", "people", years, [75300, 78400, 81600, 84900, 88400]],
  [
    "Age distribution",
    "%",
    ["Under 18", "18–34", "35–54", "55–64", "65+"],
    [24, 23, 28, 12, 13],
  ],
  [
    "Education · age 25+",
    "%",
    [
      "Below high school",
      "High school",
      "College / associate",
      "Bachelor’s or higher",
    ],
    [8, 23, 30, 39],
  ],
  ["Participation · age 16+", "%", years, [64, 65, 66, 66.5, 68]],
  [
    "Local employment",
    "jobs",
    [...industries.map((a) => a[0]), "Other sectors"],
    [6200, 5500, 2900, 1800, 7100, 900, 15600],
  ],
  [
    "Median household income",
    "USD",
    years,
    [72600, 75900, 78600, 81200, 85400],
  ],
  [
    "Resident workers",
    "%",
    ["Local commute", "Outbound", "Remote"],
    [49, 34, 17],
  ],
  ["Labor force", "people", years, [37400, 39500, 41900, 44200, 46920]],
  ["Active businesses", "firms", years, [1840, 1920, 2030, 2170, 2340]],
];
export const assumptions = {
  "Building ft²": 50000,
  Employees: 80,
  "Salary per employee $": 62000,
  Acres: 8,
  "Land $ per acre": 82000,
  "Annual occupancy $ per ft²": 9,
  "Annual kWh per ft²": 16,
  "Utility $ per kWh": 0.11,
  "Taxable value $": 4500000,
  "Local tax %": 1.4,
  "Other annual expenses $": 90000,
};
export type Inputs = typeof assumptions;
export function estimate(v: Inputs) {
  const [area, n, salary, acres, land, rent, use, rate, value, tax, other] =
    Object.keys(assumptions).map((k) => v[k as keyof Inputs]);
  const rows = {
    Payroll: n * salary,
    Occupancy: area * rent,
    Electricity: area * use * rate,
    "Local tax": (value * tax) / 100,
    Other: other,
  };
  return {
    ...rows,
    "Annual total": Object.values(rows).reduce((a, b) => a + b, 0),
    "Land · one time": acres * land,
  };
}

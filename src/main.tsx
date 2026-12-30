import { useState, useEffect, useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowDown,
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  Map as MapIcon,
  ChevronDown,
  Bookmark,
  Menu,
  X,
  Pause,
  Play,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "@fontsource-variable/manrope";
import "@fontsource-variable/newsreader/standard-italic.css";
import "./style.css";
import { industries, disclosure, sites, assumptions, metrics } from "./data";
import { Photo, link, useStored, Actions } from "./ui";
import Atlas from "./Atlas";
import Inventory from "./Inventory";
import Tools from "./Tools";
gsap.registerPlugin(ScrollTrigger);
const nav: Record<string, string[][]> = {
  Region: [
    ["advantage", "Regional advantage"],
    ["map", "Interactive map"],
    ["transport", "Transportation"],
    ["life", "Life in Redstone"],
  ],
  Industries: industries.map(([name], i) => ["industry/" + i, name]),
  "Site Selector": [],
  "Data & Tools": [
    ["data", "Workforce & demographics"],
    ["cost", "Cost estimator"],
    ["incentives", "Incentive explorer"],
    ["compare", "Compare sites"],
    ["report", "Build Your Business Case"],
  ],
};
function Logo() {
  return (
    <a className="brand" href="#home">
      <img src="./mark.svg" alt="" />
      MERIDIAN
    </a>
  );
}
const slides = [
  [
    "hero",
    "Room to grow.",
    "Built to connect.",
    "A growing North Texas community with the land, talent, and connections to move your business forward.",
    "Redstone skyline and highway at sunset",
  ],
  [
    "rail",
    "Freight in motion.",
    "Markets in reach.",
    "Follow the roads and rail lines linking Redstone’s industrial land to the wider region.",
    "Rail and highway corridors across the prairie",
  ],
  [
    "town",
    "After hours.",
    "Still connected.",
    "Discover the restaurants, trails and gathering places that turn a new address into home.",
    "Downtown dining terraces",
  ],
];
function Hero({ paused, pause }: { paused: boolean; pause: () => void }) {
  const [i, set] = useState(0),
    [img, title, sub, body, alt] = slides[i];
  return (
    <section className="hero">
      <div className="scene">
        <Photo key={img} name={img} eager alt={alt} />
      </div>
      <div className="intro" key={title}>
        <div className="eyebrow">Redstone, North Texas</div>
        <h1>
          {title}
          <br />
          <em>{sub}</em>
        </h1>
        <p>{body}</p>
        <div className="row">
          <a className="btn light" href="#sites">
            Explore Sites <ArrowRight size={19} />
          </a>
          <a className="btn outline" href="#map">
            <MapIcon size={19} /> Interactive Map
          </a>
        </div>
      </div>
      {!i && (
        <a href="#map" className="pin">
          <i />
          <span>
            Redstone, TX<small>33°08′ N &nbsp; 97°12′ W</small>
          </span>
        </a>
      )}
      <div className="heroFoot">
        <a
          href="#advantage"
          className="scroll"
          onClick={() => {
            if (location.hash === "#advantage")
              document
                .getElementById("advantage")
                ?.scrollIntoView({ behavior: paused ? "instant" : "smooth" });
          }}
        >
          <span className="circle">
            <ArrowDown />
          </span>
          Scroll to explore
        </a>
        <div className="row controls">
          <button
            onClick={pause}
            title={paused ? "Resume motion" : "Pause motion"}
          >
            {paused ? <Play /> : <Pause />}
          </button>
          <b>0{i + 1}</b>
          <div className="progress">
            <i style={{ width: ((i + 1) * 100) / 3 + "%" }} />
          </div>
          03
          <button
            className="circle"
            aria-label="Previous scene"
            onClick={() => set((i + 2) % 3)}
          >
            <ArrowLeft />
          </button>
          <button
            className="circle"
            aria-label="Next scene"
            onClick={() => set((i + 1) % 3)}
          >
            <ArrowRight />
          </button>
        </div>
      </div>
    </section>
  );
}
const stories = [
  [
    "rail",
    "A junction with reach.",
    "An east–west freight corridor crosses the north–south highway just outside downtown. See where yards, ramps and air cargo meet.",
    "transport",
    "Trace the routes",
  ],
  [
    "college",
    "A workforce close by.",
    "Redstone’s labor force grew from 37,400 to 46,920 in four years. Technical college programs connect students with local machine shops and maintenance hangars.",
    "data",
    "Explore the data",
  ],
  [
    "land",
    "Plan for a second phase.",
    "Compare pad-ready acreage with raw prairie land. Check utility extensions and occupancy assumptions before you price the next expansion.",
    "cost",
    "Model operating costs",
  ],
  [
    "town",
    "A life beyond work.",
    "Head from the office to the square for an open-air dinner, a Friday concert or a walk along the creek.",
    "life",
    "Visit downtown",
  ],
];
const life = [
  [
    "homes",
    "Find your neighborhood.",
    "Porches and pocket parks line the streets of Cedar Ridge. Near the square, apartments sit above cafés and shops, a short walk from the community clinic.",
  ],
  [
    "park",
    "Follow the water.",
    "The Clear Fork trail runs beneath oak canopies to the lake. Bring bikes for the shoreline loop or follow the prairie road out to the county nature preserve.",
  ],
  [
    "town",
    "Meet on the square.",
    "Old brick storefronts open onto patios. Saturday produce stalls give way to evening concerts and long dinners under the lights.",
  ],
  [
    "college",
    "Learn close to home.",
    "Public schools share lab space with the technical college. Across the green, the regional medical center trains nursing students and provides emergency and outpatient care.",
  ],
];
function Stories({ local = false }) {
  return (
    <>
      {(local ? life : stories).map(([img, title, text, path, action], i) => (
        <article key={img} className="story reveal">
          <Photo name={img} alt={title + " " + text.split(".")[0]} />
          <div>
            <small>0{i + 1} / 04</small>
            <h2>{title}</h2>
            <p>{text}</p>
            {path && link(path, action, "textlink")}
          </div>
        </article>
      ))}
    </>
  );
}
function App() {
  const [hash, setHash] = useState(location.hash),
    [menu, setMenu] = useState(""),
    [mobile, setMobile] = useState(false);
  const [saved, save] = useStored<number[]>("saved", []),
    [compare, setCompare] = useStored<number[]>("compare", []),
    [cost, setCost] = useState(assumptions);
  const [paused, pause] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [route, query = ""] = hash.slice(1).split("?"),
    [page = "home", id] = route.split("/"),
    home = !page || page === "home" || page === "advantage";
  const shelf = {
    saved,
    save: (n: number) =>
      save(saved.includes(n) ? saved.filter((x) => x !== n) : [...saved, n]),
    compare,
    toggle: (n: number) =>
      setCompare(
        compare.includes(n)
          ? compare.filter((x) => x !== n)
          : [...compare, n].slice(0, 4),
      ),
  };
  function close() {
    setMenu("");
    setMobile(false);
  }
  useEffect(() => {
    window.onhashchange = () => {
      setHash(location.hash);
      close();
    };
    window.onkeydown = (e) => {
      if (e.key === "Escape") close();
    };
    document.onpointerdown = (e) => {
      if (!(e.target as HTMLElement).closest("header")) close();
    };
  }, []);
  useLayoutEffect(() => {
    document.body.classList.toggle("paused", paused);
    if (paused) {
      document
        .querySelectorAll<HTMLElement>(".stats strong")
        .forEach(
          (el) =>
            (el.textContent = Number(el.dataset.total).toLocaleString("en-US")),
        );
      return;
    }
    const ctx = gsap.context(() => {
      gsap.utils
        .toArray<HTMLElement>(".reveal")
        .forEach((el) =>
          gsap.from(el, {
            y: 36,
            opacity: 0.2,
            duration: 0.75,
            ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top 98%", once: true },
          }),
        );
      if (home)
        gsap.utils.toArray<HTMLElement>(".stats strong").forEach((el) => {
          const total = Number(el.dataset.total);
          const value = { n: 0 };
          gsap.to(value, {
            n: total,
            duration: 1.15,
            ease: "power2.out",
            onUpdate: () => {
              el.textContent = Math.round(value.n).toLocaleString("en-US");
            },
            scrollTrigger: { trigger: el, start: "top 92%", once: true },
          });
        });
      if (home)
        gsap.to(".hero .scene", {
          yPercent: 14,
          scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
    });
    return () => ctx.revert();
  }, [route, paused]);
  useLayoutEffect(() => {
    if (page === "advantage")
      document
        .getElementById("advantage")
        ?.scrollIntoView({ behavior: paused ? "instant" : "smooth" });
    else window.scrollTo(0, 0);
    document.getElementById("main")?.focus({ preventScroll: true });
  }, [route]);
  const industry = industries[+id] || industries[0];
  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        Skip navigation
      </a>
      <header
        className={(home ? "over " : "") + (mobile ? "mobile" : "")}
        onBlur={(e) => {
          if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
            close();
        }}
        onClick={(e) => {
          if ((e.target as Element).closest("a")) close();
        }}
      >
        <Logo />
        <nav>
          {Object.entries(nav).map(([key, items]) =>
            items.length ? (
              <div key={key}>
                <button
                  aria-expanded={menu === key}
                  onClick={() => setMenu(menu === key ? "" : key)}
                >
                  {key}
                  <ChevronDown size={14} />
                </button>
                {menu === key && (
                  <aside>
                    {items.map(([path, name]) => (
                      <a key={path} href={"#" + path}>
                        {name}
                        <ArrowUpRight size={15} />
                      </a>
                    ))}
                  </aside>
                )}
              </div>
            ) : (
              <a key={key} href="#sites">
                {key}
              </a>
            ),
          )}
          <a className="mobileOnly" href="#contact">
            Get in Touch
          </a>
        </nav>
        <div className="row">
          <a
            className="saved"
            href="#saved"
            aria-label={"Saved sites " + saved.length}
          >
            <Bookmark size={20} />
            {saved.length || ""}
          </a>
          {link("contact", "Get in Touch", "btn light")}
          <button
            className="hamb"
            aria-label="Navigation"
            aria-expanded={mobile}
            onClick={() => setMobile(!mobile)}
          >
            {mobile ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main tabIndex={-1} id="main">
        {home ? (
          <>
            <Hero paused={paused} pause={() => pause(!paused)} />
            <div className="wrap" id="advantage">
              <div className="eyebrow">The regional advantage</div>
              <h2>
                North Texas, <em>in focus.</em>
              </h2>
              <div className="stats">
                {[
                  "88,400|Residents",
                  "46,920|Labor force",
                  "2,340|Active businesses",
                ].map((x) => (
                  <div key={x}>
                    <strong data-total={x.split("|")[0].replaceAll(",", "")}>
                      {x.split("|")[0]}
                    </strong>
                    <small>{x.split("|")[1]}</small>
                  </div>
                ))}
              </div>
              <p className="note">
                2025 illustrative figures · Fictional geography and inventory
              </p>
              <div className="reveal">
                <Atlas compact />
              </div>
              <Stories />
            </div>
          </>
        ) : page === "life" ? (
          <div className="wrap">
            <div className="eyebrow">Community</div>
            <h1>
              Life in <em>Redstone.</em>
            </h1>
            <Stories local />
          </div>
        ) : page === "industry" ? (
          <>
            <div className="banner">
              <Photo name={industry[1]} eager alt={industry[0]} />
              <div>
                <div className="eyebrow">Industry profile / 0{+id + 1}</div>
                <h1>{industry[0]}</h1>
              </div>
            </div>
            <div className="wrap">
              <h2>{industry[2]}</h2>
              <p>{industry[3]}</p>
              <h3>
                {metrics[4][3][+id]?.toLocaleString()} local jobs · 2025 model
              </h3>
              <h3>Sites to consider</h3>
              {sites
                .filter(
                  (s) =>
                    s.type ===
                    [
                      "Industrial land",
                      "Distribution facility",
                      "Manufacturing site",
                      "",
                      "Office",
                      "Business park",
                    ][industry[4]],
                )
                .map((s) => (
                  <div key={s.id} className="line sector-site">
                    {link("site/" + s.id, s.name, "textlink")}
                    <Actions shelf={shelf} id={s.id} />
                  </div>
                ))}
            </div>
          </>
        ) : ["map", "transport"].includes(page) ? (
          <div className="wrap">
            <div className="eyebrow">Regional atlas</div>
            <h1>
              {page === "map" ? "Interactive map" : "Freight & connections"}
            </h1>
            <Atlas transport={page === "transport"} key={page} />
          </div>
        ) : ["sites", "site", "compare", "saved"].includes(page) ? (
          <Inventory key={page} {...{ page, id, query, shelf }} />
        ) : (
          <Tools {...{ page, query, shelf, cost, setCost }} key={page} />
        )}
      </main>
      <footer>
        <Logo />
        <div>
          {link("report", "Build Your Business Case", "textlink")}
          {link("contact", "Project inquiry", "textlink")}
          <button onClick={() => pause(!paused)}>
            {paused ? "Enable" : "Pause"} motion
          </button>
        </div>
        <p>{disclosure}</p>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);

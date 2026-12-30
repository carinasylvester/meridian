import { flushSync } from "react-dom";
import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check, ArrowUpRight, Bookmark } from "lucide-react";
export function Pick({
  label,
  value,
  options,
  onChange,
  all = false,
}: {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (v: string) => void;
  all?: boolean;
}) {
  const [open, set] = useState(false),
    ref = useRef<HTMLDivElement>(null);
  const list = all ? ["", ...options] : options;
  function focus(i: number) {
    ref.current
      ?.querySelectorAll("button")
      [1 + ((i + list.length) % list.length)]?.focus();
  }
  return (
    <div
      ref={ref}
      className="pick"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) set(false);
      }}
      onKeyDown={(e) => {
        const i =
          Array.from(ref.current!.querySelectorAll("button")).indexOf(
            e.target as HTMLButtonElement,
          ) - 1;
        if (e.key === "Escape") {
          set(false);
          ref.current?.querySelector("button")?.focus();
        }
        if (["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
          e.preventDefault();
          flushSync(() => set(true));
          focus(
            e.key === "Home"
              ? 0
              : e.key === "End"
                ? -1
                : i < 0
                  ? Math.max(0, list.indexOf(value))
                  : i + (e.key === "ArrowDown" ? 1 : -1),
          );
        }
      }}
    >
      <span>{label}</span>
      <button
        type="button"
        aria-expanded={open}
        aria-label={label + " " + (value || "All")}
        onClick={() => set(!open)}
      >
        {value || "All"}
        <ChevronDown size={16} />
      </button>
      {open && (
        <div className="options">
          {list.map((x) => (
            <button
              type="button"
              key={x}
              aria-pressed={x === value}
              onClick={() => {
                onChange(x);
                set(false);
                ref.current?.querySelector("button")?.focus();
              }}
            >
              {x || "All"}
              {value === x && <Check size={15} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
export function Photo({
  name,
  alt = "",
  eager = false,
}: {
  name: string;
  alt?: string;
  eager?: boolean;
}) {
  return (
    <picture>
      <source media="(max-width:760px)" srcSet={"./" + name + "-sm.webp"} />
      <img
        loading={eager ? "eager" : "lazy"}
        src={"./" + name + ".webp"}
        alt={alt}
      />
    </picture>
  );
}
export const link = (path: string, label: string, style = "btn") => (
  <a className={style} href={"#" + path}>
    {label}
    <ArrowUpRight size={18} />
  </a>
);
export function useStored<T>(key: string, fallback: T): [T, (v: T) => void] {
  const [v, set] = useState<T>(() => {
    try {
      return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback;
    } catch {
      return fallback;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(v));
    } catch {}
  }, [v]);
  return [v, set];
}
export type Shelf = {
  saved: number[];
  save: (n: number) => void;
  compare: number[];
  toggle: (n: number) => void;
};
export function Actions({ shelf: s, id }: { shelf: Shelf; id: number }) {
  const saved = s.saved.includes(id),
    active = s.compare.includes(id);
  return (
    <div className="row">
      <button className="chip" aria-pressed={saved} onClick={() => s.save(id)}>
        <Bookmark size={15} fill={saved ? "currentColor" : "none"} />
        {saved ? "Saved" : "Save"}
      </button>
      <button
        className="chip"
        disabled={!active && s.compare.length >= 4}
        aria-pressed={active}
        onClick={() => s.toggle(id)}
      >
        {active
          ? "✓ Comparing"
          : s.compare.length >= 4
            ? "Limit of 4"
            : "+ Compare"}
      </button>
    </div>
  );
}

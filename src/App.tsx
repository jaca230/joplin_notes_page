import { useEffect, useRef, useState } from "react";
import {
  Link,
  NavLink,
  Navigate,
  useLocation,
  useSearchParams,
} from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Download,
  Moon,
  Search,
  Sun,
  X,
} from "lucide-react";
import PioneerDetector from "./components/PioneerDetector";
import {
  archive,
  dateLabel,
  keys,
  refreshed,
  search,
  sections,
  type Entry,
  type Section,
} from "./data/archive";
import { buildCsv, triggerCsvDownload } from "./utils/dataHelpers";

function highlight(text: string, terms: string[]) {
  if (!terms.length) return text;
  const pattern = terms
    .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|");
  return text
    .split(new RegExp("(" + pattern + ")", "ig"))
    .map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}

function Icon({ id }: { id: Section }) {
  const Symbol = sections[id].icon;
  return (
    <span className={"symbol " + id}>
      <Symbol size={21} />
    </span>
  );
}

function exportRows(rows: Entry[], scope: string) {
  const slides = scope === "presentations";
  const csv = buildCsv(
    ["File Name", ...(slides ? ["Slides"] : []), "Creation Date", "Link"],
    rows.map((item) => [
      item.section === "work-logs" ? item.file : item.title,
      ...(slides ? [item.slides] : []),
      item.date,
      item.url,
    ]),
  );
  triggerCsvDownload(scope + ".csv", csv);
}

function App() {
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();
  const input = useRef<HTMLInputElement>(null);
  const [dark, setDark] = useState(
    () => localStorage.getItem("theme") === "dark",
  );
  const section = keys.find((key) => pathname === "/" + key);
  const query = params.get("q") || "";
  const terms = Array.from(
    query.toLowerCase().matchAll(/"([^"]+)"|[^\s"]+/g),
    (match) => (match[1] || match[0]).trim(),
  ).filter(Boolean);
  const home = !section && !terms.length;
  const scope =
    section ||
    keys.find((k) => k === params.get("type") && (!home || k !== "manuals")) ||
    "";
  const year = scope === "manuals" || home ? "" : params.get("year") || "";
  const sort = params.get("sort") || (terms.length ? "best" : "new");
  const results = search(scope, year, terms, sort);
  const years = [
    ...new Set(
      archive
        .filter((row) => !scope || scope === row.section)
        .map((row) => row.date.slice(0, 4))
        .filter(Boolean),
    ),
  ]
    .sort()
    .reverse();

  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key === "q" && home && value.trim()) next.delete("type");
    if (key === "type") {
      next.delete("year");
      next.delete("sort");
    }
    if (key === "q" && !value.replaceAll('"', "").trim()) {
      next.delete("sort");
      if (!section) {
        next.delete("type");
        next.delete("year");
      }
    }
    setParams(next, { replace: true });
  }

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (
        event.key === "/" &&
        !event.ctrlKey &&
        !event.altKey &&
        !event.metaKey &&
        document.activeElement !== input.current
      ) {
        event.preventDefault();
        input.current?.focus();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title =
      (section ? sections[section].title : "Notes archive") +
      " | Jack Carlton";
  }, [section]);

  if (!section && pathname !== "/") return <Navigate to="/" replace />;
  const placeholder = section
    ? "Search " + sections[section].title.toLowerCase() + "…"
    : "Search work logs, presentations, and manuals…";
  return (
    <div className={dark ? "site dark" : "site"}>
      <header>
        <div className="wrap bar">
          <Link to="/" className="brand">
            <img
              src={import.meta.env.BASE_URL + "mark.svg"}
              alt=""
              width="32"
            />
            Jack Carlton
          </Link>
          <nav aria-label="Main">
            <NavLink to="/">Home</NavLink>
            {keys.map((key) => (
              <NavLink key={key} to={"/" + key}>
                {sections[key].title}
              </NavLink>
            ))}
          </nav>
          <button
            className="theme"
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            onClick={() => {
              localStorage.setItem("theme", dark ? "light" : "dark");
              setDark(!dark);
            }}
          >
            {dark ? <Sun size={19} /> : <Moon size={19} />}
          </button>
        </div>
      </header>
      <main>
        <div className="hero">
          <div className="wrap">
            <PioneerDetector />
            <h1>{section ? sections[section].title : "Notes archive"}</h1>
            <p>
              {section
                ? {
                    "work-logs":
                      "Weekly notes from my work on the PIONEER experiment.",
                    presentations:
                      "Meeting slides, progress reports, and workshop summaries.",
                    manuals:
                      "Technical guides I’ve written for the PIONEER collaboration.",
                  }[section]
                : "Work logs, presentations, and manuals for the PIONEER experiment."}
            </p>
            <div className="search" role="search">
              <Search size={21} />
              <input
                ref={input}
                aria-label={placeholder}
                placeholder={placeholder}
                value={query}
                onChange={(e) => update("q", e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") update("q", "");
                }}
              />
              {query ? (
                <button
                  aria-label="Clear search"
                  onClick={() => {
                    update("q", "");
                    input.current?.focus();
                  }}
                >
                  <X size={19} />
                </button>
              ) : (
                <kbd>/</kbd>
              )}
            </div>
          </div>
        </div>
        <div className="wrap content">
          {home && (
            <div className="cards">
              {keys.map((key) => (
                <Link key={key} to={"/" + key}>
                  <Icon id={key} />
                  <div>
                    <strong>{sections[key].title}</strong>
                    <small>
                      {archive.filter((row) => row.section === key).length}{" "}
                      {key === "work-logs"
                        ? "entries"
                        : key === "manuals"
                          ? "guides"
                          : "decks"}
                    </small>
                  </div>
                  <ArrowRight size={19} />
                </Link>
              ))}
            </div>
          )}
          <div className="toolbar">
            <h2 aria-live="polite">
              {home
                ? "Recent activity"
                : results.length +
                  (results.length === 1 ? " result" : " results")}
            </h2>
            {!section && (
              <div className="tabs">
                {["", ...keys.filter((k) => !home || k !== "manuals")].map(
                  (key) => (
                    <button
                      key={key}
                      aria-pressed={key === scope}
                      onClick={() => update("type", key)}
                    >
                      {key ? sections[key as Section].title : "All"}
                    </button>
                  ),
                )}
              </div>
            )}
            {!home && (
              <div className="filters">
                {scope !== "manuals" && (
                  <select
                    aria-label="Year"
                    value={year}
                    onChange={(e) => update("year", e.target.value)}
                  >
                    <option value="">All years</option>
                    {years.map((y) => (
                      <option key={y}>{y}</option>
                    ))}
                  </select>
                )}
                <select
                  aria-label="Sort results"
                  value={sort}
                  onChange={(e) => update("sort", e.target.value)}
                >
                  {terms.length > 0 && <option value="best">Best match</option>}
                  <option value="new">
                    {scope === "manuals" ? "Default order" : "Newest first"}
                  </option>
                  {scope !== "manuals" && (
                    <option value="old">Oldest first</option>
                  )}
                  <option value="title">Title A–Z</option>
                  <option value="reverse">Title Z–A</option>
                  {scope === "presentations" && (
                    <>
                      <option value="more">Most slides</option>
                      <option value="less">Fewest slides</option>
                    </>
                  )}
                </select>
                {section && section !== "manuals" && (
                  <button
                    disabled={!results.length}
                    onClick={() =>
                      exportRows(
                        results.map((r) => r.item),
                        section,
                      )
                    }
                  >
                    <Download size={15} />
                    Export CSV
                  </button>
                )}
              </div>
            )}
          </div>
          {!home && (
            <p className="tip">
              Use quotes for an exact phrase. Unquoted words can appear in any
              order.
            </p>
          )}
          <div className="list">
            {(home
              ? results
                  .filter(({ item }) => item.section !== "manuals")
                  .slice(0, 8)
              : results
            ).map(({ item, snippet }) => (
              <a
                key={item.url}
                href={item.url}
                target="_blank"
                rel="noreferrer"
              >
                <Icon id={item.section} />
                <div className="details">
                  <strong>{highlight(item.title, terms)}</strong>
                  {snippet && <p>{highlight(snippet, terms)}</p>}
                </div>
                {item.slides != null && (
                  <small className="slides">{item.slides} slides</small>
                )}
                {!section && (
                  <span className={"tag " + item.section}>
                    {sections[item.section].label}
                  </span>
                )}
                {item.date && (
                  <time dateTime={item.date}>{dateLabel(item.date)}</time>
                )}
                <ArrowUpRight size={17} />
              </a>
            ))}
            {!results.length && (
              <div className="empty">
                No matches found.{" "}
                <button onClick={() => setParams({})}>
                  Clear search and filters
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
      <footer className="wrap">Archive updated {refreshed}</footer>
    </div>
  );
}
export default App;

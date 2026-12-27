"use client";
import { useEffect, useState } from "react";
import {
  Radar,
  Upload,
  LayoutGrid,
  BookOpen,
  CalendarDays,
  ArrowUpRight,
  X,
  Layers,
  ChartNoAxesColumn,
  Info,
  ChevronRight,
  Files,
  Download,
} from "lucide-react";
import { analyze, plan, demo } from "./data.mjs";

const tabs = ["Overview", "Questions", "Study plan"];
const icons = [LayoutGrid, BookOpen, CalendarDays];
const blank = { topic: "", paper: "", year: "" };
async function api(path = "", options) {
  const response = await fetch("/api/papers" + path, options);
  const body = await response.json();
  if (!response.ok)
    throw Error(
      typeof body.detail === "string" ? body.detail : "Check your input.",
    );
  return body;
}
function Sweep() {
  return (
    <svg className="sweep" viewBox="0 0 420 220" aria-hidden="true">
      <defs>
        <pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="#84bba9" />
        </pattern>
        <linearGradient id="beam" x1="0" y1="1" x2="1" y2="0">
          <stop stopColor="#26b58b" stopOpacity="0" />
          <stop offset="1" stopColor="#26b58b" stopOpacity=".6" />
        </linearGradient>
      </defs>
      <rect width="420" height="220" fill="url(#dots)" opacity=".55" />
      <g
        transform="translate(235 120)"
        stroke="#65ae97"
        strokeOpacity=".5"
        fill="none"
      >
        {[32, 64, 96, 128, 160, 192].map((r) => (
          <circle key={r} r={r} />
        ))}
        <path
          d="M-200 0H200 M0 -130V130 M-130 -130L130 130 M-130 130L130 -130"
          strokeDasharray="4 4"
        />
        <path
          d="M0 0L50 -153A161 161 0 0 1 155 -44Z"
          fill="url(#beam)"
          stroke="none"
        />
        <path
          d="M0 0L155 -44"
          stroke="#07835f"
          strokeWidth="2"
          strokeOpacity="1"
        />
        {[
          [0, 0],
          [86, -25],
          [-73, -61],
          [-41, 49],
          [117, 52],
        ].map(([cx, cy]) => (
          <g key={cx} transform={"translate(" + cx + " " + cy + ")"}>
            <circle r="10" fill="#03966b" opacity=".2" />
            <circle r="5" fill="#078665" stroke="white" strokeOpacity="1" />
          </g>
        ))}
      </g>
    </svg>
  );
}
export default function Home() {
  const [saved, setSaved] = useState([]),
    [sample, setSample] = useState(true),
    [tab, setTab] = useState(0),
    [annual, setAnnual] = useState(false),
    [filter, setFilter] = useState(blank),
    [modal, setModal] = useState(""),
    [error, setError] = useState(""),
    [days, setDays] = useState(5),
    [minutes, setMinutes] = useState(90),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    api()
      .then((p) => {
        setSaved(p);
        setSample(!p.length);
      })
      .catch(() => setError("Cannot reach FastAPI. Run the local server."));
  }, []);
  const papers = sample ? demo : saved;
  const { years, questions, rows } = analyze(papers);
  const schedule = plan(rows, Number(days), Number(minutes));
  const cols = annual ? years : papers.map((p) => p.name);
  function go(i, f = blank) {
    setTab(i);
    setFilter(f);
    setError("");
    window.scrollTo(0, 0);
  }
  async function change(fn) {
    setBusy(true);
    setError("");
    try {
      await fn();
      const p = await api();
      setSaved(p);
      setSample(!p.length);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  function upload(e) {
    e.preventDefault();
    const data = new FormData(e.target);
    change(async () => {
      await api("", { method: "POST", body: data });
      setModal("");
      go(1);
    });
  }
  function save(e, q) {
    e.preventDefault();
    const data = new FormData(e.target);
    change(async () => {
      await api("/" + papers[q.i].id + "/" + q.index, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: data.get("topic").trim(),
          marks: data.get("marks") === "" ? null : Number(data.get("marks")),
        }),
      });
    });
  }
  const filtered = questions.filter(
    (q) =>
      (!filter.topic || q.topic === filter.topic) &&
      (!filter.year || q.year == filter.year) &&
      (filter.paper === "" || q.i == filter.paper),
  );
  const priority = rows.filter((r) => r.topic !== "Unsorted");
  return (
    <>
      <header>
        <nav>
          <button className="brand" onClick={() => go(0)}>
            <i>
              <Radar size={24} />
            </i>
            Exam Radar
          </button>
          <div className="tabs">
            {tabs.map((t, i) => {
              const Icon = icons[i];
              return (
                <button
                  key={t}
                  className={tab === i ? "active" : ""}
                  onClick={() => go(i)}
                >
                  <Icon />
                  {t}
                </button>
              );
            })}
          </div>
          <button
            className="primary"
            onClick={() => {
              setError("");
              setModal("Papers");
            }}
          >
            <Upload />
            Upload paper
          </button>
        </nav>
      </header>
      <main>
        <div className="row">
          <button className="source" onClick={() => setModal("Papers")}>
            <Files />
            {sample ? "Database Management Systems" : "My papers"}{" "}
            <span>{sample ? "Demo" : "Local"}</span>
            <ChevronRight />
          </button>
          {saved.length > 0 && (
            <button
              onClick={() => {
                setSample(!sample);
                go(0);
              }}
            >
              {sample ? "My papers" : "View demo"}
            </button>
          )}
        </div>
        {error && !modal && <p role="alert">{error}</p>}
        {tab === 0 ? (
          <>
            <section className="hero">
              <Sweep />
              <div className="intro">
                <small>REVISION OVERVIEW</small>
                <h1>Exam insights</h1>
                <p>
                  {papers.length} papers <b>·</b> {questions.length} questions{" "}
                  <b>·</b> {priority.length} topics <b>·</b> {years.join(" – ")}
                </p>
                <button className="dark" onClick={() => go(2)}>
                  Build study plan <ArrowUpRight />
                </button>
              </div>
            </section>
            {rows.some((r) => r.topic === "Unsorted") && (
              <button
                className="notice"
                onClick={() => go(1, { ...blank, topic: "Unsorted" })}
              >
                Review unsorted questions before planning <ChevronRight />
              </button>
            )}
            <div className="grid">
              <section>
                <div className="row">
                  <h2>
                    <Layers />
                    Topic frequency
                  </h2>
                  <div className="toggle">
                    {["Paper", "Year"].map((t, i) => (
                      <button
                        key={t}
                        className={annual === !!i ? "chosen" : ""}
                        onClick={() => setAnnual(!!i)}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <p>Select a cell to explore past questions.</p>
                <div className="scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>Topic</th>
                        {cols.map((c, i) => (
                          <th key={i} title={String(c)}>
                            {c}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r) => (
                        <tr key={r.topic}>
                          <td>
                            <button
                              onClick={() =>
                                go(1, { ...blank, topic: r.topic })
                              }
                            >
                              {r.topic}
                            </button>
                          </td>
                          {cols.map((c, i) => {
                            const n = annual
                              ? r.counts.reduce(
                                  (s, v, j) =>
                                    s + (papers[j].year === c ? v : 0),
                                  0,
                                )
                              : r.counts[i];
                            return (
                              <td key={i}>
                                <button
                                  disabled={!n}
                                  aria-label={r.topic + " " + c + " " + n}
                                  className={"cell c" + Math.min(n, 3)}
                                  onClick={() =>
                                    go(1, {
                                      ...blank,
                                      topic: r.topic,
                                      ...(annual ? { year: c } : { paper: i }),
                                    })
                                  }
                                >
                                  {n || "–"}
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="legend">
                  Questions{" "}
                  {[0, 1, 2, 3].map((i) => (
                    <span key={i}>
                      <i className={"c" + i} />
                      {i === 3 ? "3+" : i}
                    </span>
                  ))}
                </div>
              </section>
              <section>
                <div className="row">
                  <h2>
                    <ChartNoAxesColumn />
                    Study first
                  </h2>
                  <button
                    aria-label="Explain scores"
                    onClick={() => setModal("Priority scores")}
                  >
                    <Info />
                  </button>
                </div>
                <p>Ranked by historical priority</p>
                {priority.slice(0, 5).map((r, i) => (
                  <button
                    className="rank"
                    key={r.topic}
                    onClick={() => go(1, { ...blank, topic: r.topic })}
                  >
                    <em>0{i + 1}</em>
                    <div>
                      <div className="row">
                        {r.topic}
                        <strong>{r.score}</strong>
                      </div>
                      <div className="track">
                        <div style={{ width: r.score + "%" }} />
                      </div>
                    </div>
                  </button>
                ))}
                <button
                  className="link"
                  onClick={() => setModal("Priority scores")}
                >
                  View all scores <ChevronRight />
                </button>
              </section>
            </div>
            <footer>
              {papers.some((p) => p.source) && (
                <>
                  Counts include both OR options. Each exam offers 200 marks, of
                  which you answer 100. <br />
                </>
              )}
              Based on {papers.length} papers across {years.length} year(s).
              Historical patterns can’t predict your next exam.
            </footer>
          </>
        ) : tab === 1 ? (
          <section>
            <h1>Questions</h1>
            <p>
              Check the suggested topics and marks against your originals.{" "}
              {sample ? "Demo questions are read-only." : ""}
            </p>
            <div className="controls">
              {["topic", "year", "paper"].map((k) => (
                <select
                  key={k}
                  aria-label={k}
                  value={filter[k]}
                  onChange={(e) =>
                    setFilter({ ...filter, [k]: e.target.value })
                  }
                >
                  <option value="">All {k}s</option>
                  {(k === "topic"
                    ? rows.map((r) => r.topic)
                    : k === "year"
                      ? years
                      : papers.map((p) => p.name)
                  ).map((v, i) => (
                    <option key={i} value={k === "paper" ? i : v}>
                      {v}
                    </option>
                  ))}
                </select>
              ))}
              <button onClick={() => setFilter(blank)}>Reset</button>
            </div>
            {!filtered.length && <p>No matching questions.</p>}
            {years
              .slice()
              .reverse()
              .map((y) => (
                <div key={y}>
                  {filtered.some((q) => q.year === y) && <h2>{y}</h2>}
                  {filtered
                    .filter((q) => q.year === y)
                    .map((q) => (
                      <article key={papers[q.i].id + "-" + q.index}>
                        <small>
                          {papers[q.i].name} {papers[q.i].source} · Page{" "}
                          {q.page}
                        </small>
                        <h3>{q.text}</h3>
                        {q.scan && (
                          <img
                            loading="lazy"
                            style={{ width: "100%", maxWidth: 1050 }}
                            alt={"Original question: " + q.text}
                            src={"data:image/jpeg;base64," + q.scan}
                          />
                        )}
                        {sample ? (
                          q.topic + " · " + q.marks + " marks"
                        ) : (
                          <form
                            className="controls"
                            onSubmit={(e) => save(e, q)}
                          >
                            <input
                              aria-label="Topic"
                              required
                              maxLength="100"
                              name="topic"
                              defaultValue={q.topic}
                            />
                            <input
                              aria-label="Marks"
                              type="number"
                              name="marks"
                              min="0"
                              max="999"
                              placeholder="Marks"
                              defaultValue={q.marks ?? ""}
                            />
                            <button disabled={busy} className="primary">
                              Save
                            </button>
                          </form>
                        )}
                      </article>
                    ))}
                </div>
              ))}
          </section>
        ) : (
          <section>
            <h1>Study plan</h1>
            <p>
              Start with high priorities, then cycle through every labeled
              topic.
            </p>
            <div className="controls">
              <label>
                Days left{" "}
                <input
                  type="number"
                  min="1"
                  max="90"
                  value={days}
                  onChange={(e) =>
                    setDays(
                      e.target.value === ""
                        ? ""
                        : Math.max(1, Math.min(90, Math.floor(e.target.value))),
                    )
                  }
                />
              </label>
              <label>
                Daily minutes{" "}
                <select
                  value={minutes}
                  onChange={(e) => setMinutes(e.target.value)}
                >
                  {[30, 60, 90, 120, 180, 240, 360].map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
              </label>
              {schedule.length > 0 && (
                <a
                  className="primary"
                  download="exam-radar.csv"
                  href={
                    "data:text/csv;charset=utf-8," +
                    encodeURIComponent(
                      "Day,Topic,Minutes\n" +
                        schedule
                          .map(([d, t, m]) =>
                            [
                              d,
                              '"' +
                                t
                                  .replace(/^\s*[=+@-]/, "'$&")
                                  .replaceAll('"', '""') +
                                '"',
                              m,
                            ].join(","),
                          )
                          .join("\n"),
                    )
                  }
                >
                  <Download />
                  Export CSV
                </a>
              )}
            </div>
            {!schedule.length && <p>Label some questions first.</p>}
            {schedule.map(([d, t, m], i) => (
              <article className="row" key={i}>
                <small>Day {d}</small>
                {t}
                <span>{m} min</span>
              </article>
            ))}
          </section>
        )}
      </main>
      {modal && (
        <dialog
          ref={(el) => {
            if (el && !el.open) el.showModal();
          }}
          onCancel={() => setModal("")}
        >
          <div className="row">
            <h2>{modal}</h2>
            <button aria-label="Close" onClick={() => setModal("")}>
              <X />
            </button>
          </div>
          {modal === "Papers" ? (
            <>
              <p>
                Use numbered text PDFs for one subject. Each paper stays local.
                Maximum 10 MB and 60 pages. Automatic labels cover DBMS.
              </p>
              <form onSubmit={upload}>
                <input name="file" type="file" accept=".pdf" required />
                <label>
                  Exam year{" "}
                  <input
                    name="year"
                    type="number"
                    required
                    min="1900"
                    max="2100"
                    defaultValue={new Date().getFullYear()}
                  />
                </label>
                <button disabled={busy} className="primary">
                  {busy ? "Working…" : "Analyze paper"}
                </button>
              </form>
              {saved.map((p) => (
                <article className="row" key={p.id}>
                  {p.name} · {p.year}
                  <button
                    disabled={busy}
                    onClick={() =>
                      confirm("Delete this paper and its questions?") &&
                      change(async () => {
                        await api("/" + p.id, { method: "DELETE" });
                        go(0);
                      })
                    }
                  >
                    Delete
                  </button>
                </article>
              ))}
            </>
          ) : (
            <>
              <p>
                40% paper coverage + 35% marks relative to the top total + 25%
                latest-year paper coverage. Missing marks count as zero. If all
                are missing, the other weights scale up.
              </p>
              {priority.map((r) => (
                <article key={r.topic}>
                  <div className="row">
                    {r.topic}
                    <strong>{r.score}/100</strong>
                  </div>
                  <p>
                    {r.hits}/{papers.length} papers · {r.marks} marks ·{" "}
                    {Math.round(r.recent * 100)}% latest year
                  </p>
                </article>
              ))}
            </>
          )}
          {error && <p role="alert">{error}</p>}
        </dialog>
      )}
    </>
  );
}

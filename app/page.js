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
} from "lucide-react";
import Study from "./study";
import { analyze, demo } from "./data.mjs";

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
export default function Home() {
  const [saved, setSaved] = useState([]),
    [sample, setSample] = useState(true),
    [tab, setTab] = useState(0),
    [annual, setAnnual] = useState(false),
    [filter, setFilter] = useState(blank),
    [modal, setModal] = useState(""),
    [error, setError] = useState(""),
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
            {sample || papers[0]?.source
              ? "Database Management Systems"
              : "My papers"}{" "}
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
              <div className="intro">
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
        ) : (
          <Study
            key={tab + "-" + JSON.stringify(filter)}
            planning={tab === 2}
            questions={filtered}
            papers={papers}
            busy={busy}
            error={error}
            save={save}
            sample={sample}
            filters={
              <>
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
              </>
            }
          />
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

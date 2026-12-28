"use client";
import { flushSync } from "react-dom";
import {
  removeDetection,
  readPapers,
  editQuestion,
  deletePaper,
  addPaper,
} from "./library";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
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
import Landing from "./landing";
import Study from "./study";
import { analyze, demo } from "./data.mjs";

const dbms = "Database Management Systems";
const subjectOf = (p) => p.subject || dbms;
const tabs = ["Overview", "Questions", "Study plan"];
const icons = [LayoutGrid, BookOpen, CalendarDays];
const blank = { topic: "", paper: "", year: "" };
function animate(update, back = false) {
  if (
    !document.startViewTransition ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    update();
    return;
  }
  document.documentElement.dataset.direction = back ? "back" : "forward";
  document.startViewTransition(() => flushSync(update));
}
export default function Home() {
  const [saved, setSaved] = useState([]),
    [home, setHome] = useState(true),
    [subject, setSubject] = useState(dbms),
    [files, setFiles] = useState([]),
    [sample, setSample] = useState(true),
    [tab, setTab] = useState(0),
    [annual, setAnnual] = useState(false),
    [filter, setFilter] = useState(blank),
    [modal, setModal] = useState(""),
    [error, setError] = useState(""),
    [progress, setProgress] = useState(""),
    [busy, setBusy] = useState(false);
  const subjects = [...new Set(saved.map(subjectOf))];
  const papers = sample ? demo : saved.filter((p) => subjectOf(p) === subject);
  function show(route) {
    setHome(!route);
    setSubject(route?.name || dbms);
    setSample(!route?.name);
    setTab(route?.tab ?? 0);
    setFilter(route?.filter || blank);
    setAnnual(route?.annual ?? false);
    setModal("");
    setError("");
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    function restore(event) {
      const route = event.state?.radar;
      animate(
        () => show(route),
        !route || route.step < (historyStep.current || 0),
      );
      historyStep.current = route?.step || 0;
    }
    window.addEventListener("popstate", restore);
    history.scrollRestoration = "manual";
    let active = true;
    Promise.resolve()
      .then(readPapers)
      .then((data) => {
        if (!active) return;
        setSaved(data);
        const route = history.state?.radar;
        if (
          route &&
          (!route.name || data.some((p) => subjectOf(p) === route.name))
        ) {
          historyStep.current = route.step;
          show(route);
        }
      })
      .catch(() => setError("Browser storage is unavailable."));
    return () => {
      active = false;
      window.removeEventListener("popstate", restore);
    };
  }, []);
  const historyStep = useRef(0);
  function navigate(route) {
    if (route) route.step = ++historyStep.current;
    history.pushState(
      { radar: route },
      "",
      location.pathname +
        location.search +
        (route ? "#" + ["overview", "questions", "plan"][route.tab] : ""),
    );
    animate(() => show(route), !route);
  }
  function enter(name, tab = 0) {
    navigate({ name, tab });
  }
  function backHome() {
    navigate(null);
  }
  function openUpload() {
    setFiles([]);
    setError("");
    setModal("Upload papers");
  }
  const { years, questions, rows } = analyze(papers);

  const cols = annual ? years : papers.map((p) => p.name);
  function go(i, f = blank) {
    navigate({ name: sample ? null : subject, tab: i, filter: f, annual });
  }
  async function change(fn) {
    setBusy(true);
    setError("");
    try {
      await fn();
      const p = readPapers();
      setSaved(p);
      if (!p.length) setSample(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function upload(e) {
    e.preventDefault();
    const data = new FormData(e.target);
    const name = data.get("subject").trim().replace(/\s+/g, " ");
    if (!name) {
      setError("Enter a subject.");
      return;
    }
    const subjectName =
      subjects.find((s) => s.toLowerCase() === name.toLowerCase()) || name;
    setError("");
    setBusy(true);
    const additions = [],
      failed = [],
      errors = [];
    for (const entry of files) {
      try {
        setProgress("Reading " + entry.file.name);
        additions.push(
          await addPaper(entry, subjectName, (msg) => setProgress(msg)),
        );
      } catch (err) {
        failed.push(entry);
        errors.push(entry.file.name + " — " + err.message);
      }
    }
    setSaved((prev) => [...prev, ...additions]);
    setFiles(failed);
    setBusy(false);
    if (errors.length) {
      setError(additions.length + " imported. " + errors.join(" "));
      return;
    }
    if (additions.length)
      enter(
        subjectOf(additions[0]),
        additions.some((p) => p.questions.some((q) => q.topic === "Unsorted"))
          ? 1
          : 0,
      );
  }
  function save(e, q) {
    e.preventDefault();
    const data = new FormData(e.target);
    change(async () => {
      editQuestion(
        papers[q.i].id,
        q.index,
        data.get("topic").trim(),
        data.get("marks") === "" ? null : Number(data.get("marks")),
        data.get("text"),
      );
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
      {home ? (
        <Landing
          hasSaved={subjects.length > 0}
          library={() => setModal("My subjects")}
          openDemo={(i) => enter(null, i)}
          upload={openUpload}
        />
      ) : (
        <>
          <header>
            <nav>
              <div className="workspace-brand">
                <button
                  className="back-home"
                  onClick={backHome}
                  aria-label="Back to home"
                >
                  <ArrowLeft /> Home
                </button>
                <button className="brand" onClick={backHome}>
                  <i>
                    <Radar size={24} />
                  </i>
                  Exam Radar
                </button>
              </div>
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
              <button className="primary" onClick={openUpload}>
                <Upload />
                Upload paper
              </button>
            </nav>
          </header>
          <main>
            <div className="row">
              <button
                className="source"
                onClick={() => setModal("My subjects")}
              >
                <Files />
                {sample ? dbms : subject}{" "}
                <span>{sample ? "Demo" : "Local"}</span>
                <ChevronRight />
              </button>
              <button
                onClick={() => (sample ? setModal("My subjects") : enter(null))}
              >
                {sample ? "My subjects" : "View demo"}
              </button>
            </div>
            {papers.some((p) => p.scannedPages?.length > 0) && (
              <p className="scan-note">
                Scans read with English OCR. Check text, topics and marks in
                Questions.{" "}
                {papers
                  .filter((p) => p.missing?.length)
                  .map(
                    (p) =>
                      p.name +
                      " — no questions found on pages " +
                      p.missing.join(", "),
                  )
                  .join(" · ")}
              </p>
            )}
            {error && !modal && <p role="alert">{error}</p>}
            {tab === 0 ? (
              <>
                <section className="hero">
                  <div className="intro">
                    <h1>Exam insights</h1>
                    <p>
                      {papers.length} papers <b>·</b> {questions.length}{" "}
                      questions <b>·</b> {priority.length} topics <b>·</b>{" "}
                      {years.join(" – ")}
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
                                          ...(annual
                                            ? { year: c }
                                            : { paper: i }),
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
                      Counts include both OR options. Each exam offers 200
                      marks, of which you answer 100. <br />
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
                remove={(q) =>
                  change(() => removeDetection(papers[q.i].id, q.index))
                }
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
        </>
      )}
      {modal && (
        <dialog
          ref={(el) => {
            if (el && !el.open) el.showModal();
          }}
          onCancel={(e) => {
            if (busy) e.preventDefault();
            else setModal("");
          }}
        >
          <div className="row">
            <h2>{modal}</h2>
            <button
              disabled={busy}
              aria-label="Close"
              onClick={() => setModal("")}
            >
              <X />
            </button>
          </div>
          {modal === "Upload papers" ? (
            <>
              <p>
                Choose numbered PDFs or scanned exam papers. English OCR runs
                automatically on scans. Up to 10 MB and 60 pages each.
              </p>
              <p>
                PDFs are processed on this device. Results are saved only in
                this browser.
              </p>
              <form className="importer" onSubmit={upload}>
                <label>
                  Subject
                  <input
                    name="subject"
                    list="subjects"
                    required
                    maxLength={80}
                    defaultValue={!home && !sample ? subject : ""}
                    placeholder="e.g. Database Management Systems"
                  />
                </label>
                <datalist id="subjects">
                  {[...new Set([dbms, ...subjects])].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </datalist>
                <label className="picker">
                  <Upload />
                  Choose PDF files
                  <input
                    aria-label="Choose PDF files"
                    type="file"
                    accept=".pdf"
                    multiple
                    disabled={busy}
                    onChange={(e) => {
                      setFiles(
                        Array.from(e.target.files, (file) => ({
                          file,
                          year: new Date().getFullYear(),
                        })),
                      );
                      setError("");
                    }}
                  />
                </label>
                {files.map(({ file, year }, i) => (
                  <label className="fileyear" key={i}>
                    {file.name}
                    <input
                      required
                      aria-label={"Exam year for " + file.name}
                      type="number"
                      min="1900"
                      max="2100"
                      value={year}
                      onChange={(e) =>
                        setFiles(
                          files.map((f, j) =>
                            j === i ? { ...f, year: e.target.value } : f,
                          ),
                        )
                      }
                    />
                  </label>
                ))}
                <p>
                  {files.length ? "Check each exam year. " : ""}DBMS topics are
                  suggested automatically. For other subjects, assign topics in
                  Questions before planning.
                </p>
                {busy && (
                  <p role="status" aria-live="polite">
                    {progress}
                  </p>
                )}
                <button disabled={busy || !files.length} className="primary">
                  {busy ? "Analyzing…" : "Analyze papers"}
                </button>
              </form>
              {subjects.length > 0 && (
                <button
                  disabled={busy}
                  onClick={() => {
                    setModal("My subjects");
                    setError("");
                  }}
                >
                  Open my subjects
                </button>
              )}
            </>
          ) : modal === "My subjects" ? (
            <>
              {!subjects.length && (
                <p>No local papers yet. Upload a paper or explore the demo.</p>
              )}
              {subjects.map((name) => (
                <article key={name}>
                  <button className="subjectOpen" onClick={() => enter(name)}>
                    {name}
                    <ChevronRight />
                  </button>
                  {saved
                    .filter((p) => subjectOf(p) === name)
                    .map((p) => (
                      <div className="row libraryRow" key={p.id}>
                        {p.name} · {p.year}
                        <button
                          disabled={busy}
                          onClick={() =>
                            confirm("Delete this paper and its questions?") &&
                            change(async () => {
                              deletePaper(p.id);
                              if (
                                !sample &&
                                subject === name &&
                                papers.length === 1
                              )
                                backHome();
                              else go(0);
                            })
                          }
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                </article>
              ))}
              <button className="primary" onClick={openUpload}>
                Upload papers
              </button>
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

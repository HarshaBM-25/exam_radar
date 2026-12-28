import { useState } from "react";
import { ChevronRight, ChevronLeft, Download, Search, X } from "lucide-react";
import { difficulty, rank, plan } from "./data.mjs";

const moduleName = (m) => (m ? "Module " + m : "Other");
const size = 6;
function csv(tasks) {
  const safe = (value) =>
    '"' +
    String(value)
      .replace(/^\s*[=+@-]/, "'$&")
      .replaceAll('"', '""') +
    '"';
  return (
    "data:text/csv;charset=utf-8," +
    encodeURIComponent(
      [
        "Day,Module,Question,Priority,Difficulty,Appearances,Papers,Minutes,Review",
        ...tasks.map((t) =>
          [
            t.day,
            moduleName(t.module),
            t.title,
            t.label,
            difficulty[t.level],
            t.items.length,
            t.hits,
            t.minutes,
            t.review ? "Yes" : "No",
          ]
            .map(safe)
            .join(","),
        ),
      ].join("\n"),
    )
  );
}
export default function Study({
  planning,
  questions,
  papers,
  sample,
  save,
  remove,
  busy,
  filters,
  error,
}) {
  const [query, setQuery] = useState(""),
    [module, setModule] = useState(""),
    [page, setPage] = useState(0),
    [selected, setSelected] = useState(null),
    [days, setDays] = useState(5),
    [minutes, setMinutes] = useState(90),
    [day, setDay] = useState(1);
  const groups = rank(questions);
  const results = groups.filter(
    (g) =>
      (!module || g.module === +module) &&
      g.items.some((q) =>
        (q.prompt + " " + q.topic + " " + q.text)
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
  );
  const tasks = plan(groups, +days, +minutes);
  const last = Math.max(0, Math.ceil(results.length / size) - 1);
  const index = Math.min(page, last);
  const visible = planning
    ? tasks.filter((t) => t.day === day)
    : results.slice(index * size, index * size + size);
  const current = groups.find((g) => g.id === selected);
  const modules = [...new Set(groups.map((g) => g.module))].sort();
  return (
    <div className="study">
      <h1>{planning ? "Study plan" : "Questions"}</h1>
      <p>
        {planning
          ? "Up to five priorities per module. Harder and more frequent concepts get more time."
          : "Similar questions are grouped by concept. Open a row to view each paper’s question summary."}
      </p>
      {planning ? (
        <div className="controls">
          <label>
            Days left{" "}
            <input
              type="number"
              min="1"
              max="90"
              value={days}
              onChange={(e) => {
                setDays(
                  e.target.value === ""
                    ? ""
                    : Math.min(90, Math.max(1, Math.floor(e.target.value))),
                );
                setDay(1);
              }}
            />
          </label>
          <label>
            Minutes per day{" "}
            <select
              value={minutes}
              onChange={(e) => setMinutes(+e.target.value)}
            >
              {[30, 60, 90, 120, 180, 240, 360].map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>
          {!!tasks.length && (
            <a className="primary" download="exam-radar.csv" href={csv(tasks)}>
              <Download />
              Export CSV
            </a>
          )}
        </div>
      ) : (
        <div className="controls">
          <label className="search">
            <Search />
            <input
              type="search"
              aria-label="Search questions"
              placeholder="Search questions"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(0);
              }}
            />
          </label>
          <select
            aria-label="Module"
            value={module}
            onChange={(e) => {
              setModule(e.target.value);
              setPage(0);
            }}
          >
            <option value="">All modules</option>
            {modules.map((m) => (
              <option key={m} value={m}>
                {moduleName(m)}
              </option>
            ))}
          </select>
          {filters}
        </div>
      )}
      {planning && !!tasks.length && (
        <div className="days">
          {Array.from({ length: +days }, (_, i) => (
            <button
              key={i}
              aria-pressed={day === i + 1}
              onClick={() => setDay(i + 1)}
            >
              Day {i + 1}
            </button>
          ))}
        </div>
      )}
      <section className="list">
        <div className="row summary">
          <h2>
            {planning
              ? "Day " +
                day +
                " · " +
                [...new Set(visible.map((g) => moduleName(g.module)))].join(
                  ", ",
                )
              : results.length + " concepts"}
          </h2>
          <span>
            {planning
              ? visible.length + " tasks · " + minutes + " min"
              : "Highest priority first"}
          </span>
        </div>
        {visible.map((g, i) => (
          <button
            className="question"
            key={g.id}
            onClick={() => setSelected(g.id)}
          >
            <span className="ordinal">
              {String((planning ? 0 : index * size) + i + 1).padStart(2, "0")}
            </span>
            <span className="copy">
              <span>
                {g.review ? "Review · " : ""}
                {g.title}
              </span>
              <span className="meta">
                {moduleName(g.module)} · {g.items.length}× in {g.hits}{" "}
                {g.hits === 1 ? "paper" : "papers"} · {difficulty[g.level]}
                {!planning && g.marks > 0
                  ? " · Up to " + g.marks + " marks"
                  : ""}
              </span>
            </span>
            <span className={"badge b" + Math.min(3, g.hits)}>{g.label}</span>
            {planning && <strong>{g.minutes} min</strong>}
            <ChevronRight />
          </button>
        ))}
        {!visible.length && (
          <p>
            {planning
              ? "Enter a day count and label questions to create a plan."
              : "No matches. Try another filter."}
          </p>
        )}
        {!planning && last > 0 && (
          <div className="pager">
            <button disabled={!index} onClick={() => setPage(index - 1)}>
              <ChevronLeft />
              Previous
            </button>
            {index + 1} / {last + 1}
            <button
              disabled={index === last}
              onClick={() => setPage(index + 1)}
            >
              Next
              <ChevronRight />
            </button>
          </div>
        )}
      </section>
      <footer>
        Must study appears in 3+ papers, Important in 2, Practice in 1.
        Difficulty is estimated.
        {!planning ? " Counts reflect your paper and topic filters." : ""}
      </footer>
      {current && (
        <dialog
          className="details"
          ref={(el) => {
            if (el && !el.open) el.showModal();
          }}
          onCancel={() => setSelected(null)}
        >
          <div className="row">
            <h2>
              {moduleName(current.module)} · {current.label}
            </h2>
            <button aria-label="Close" onClick={() => setSelected(null)}>
              <X />
            </button>
          </div>
          <p>
            {current.items.length} appearances in {current.hits} papers ·{" "}
            {difficulty[current.level]} difficulty
          </p>
          {error && <p role="alert">{error}</p>}
          {current.items.map((q) => (
            <article key={q.i + "-" + q.index}>
              <small>
                {papers[q.i].name} · Page {q.page}{" "}
                {q.scan ? "· " + q.text.split(" ")[0] : ""} ·{" "}
                {q.marks ?? "Unknown"} marks
              </small>
              <h3>{q.prompt}</h3>
              {q.scan && (
                <details>
                  <summary>Original question and tables</summary>
                  <img
                    loading="lazy"
                    width="100%"
                    alt={q.text}
                    src={"data:image/jpeg;base64," + q.scan}
                  />
                </details>
              )}
              {!sample && (
                <details>
                  <summary>
                    {q.ocr
                      ? "Review OCR text, topic and marks"
                      : "Edit topic or marks"}
                  </summary>
                  <form className="controls" onSubmit={(e) => save(e, q)}>
                    {q.ocr && (
                      <textarea
                        aria-label="Question text"
                        name="text"
                        rows={4}
                        required
                        defaultValue={q.text}
                      />
                    )}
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
                      defaultValue={q.marks ?? ""}
                    />
                    <button disabled={busy} className="primary">
                      Save
                    </button>
                  </form>
                  {q.ocr && papers[q.i].questions.length > 1 && (
                    <button
                      disabled={busy}
                      type="button"
                      onClick={() => {
                        if (
                          confirm(
                            "Remove this detected question from the paper?",
                          )
                        ) {
                          setSelected(null);
                          remove(q);
                        }
                      }}
                    >
                      Remove incorrect detection
                    </button>
                  )}
                </details>
              )}
            </article>
          ))}
        </dialog>
      )}
    </div>
  );
}

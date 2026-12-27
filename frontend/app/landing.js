import { hosted } from "./api";
import {
  Radar,
  ArrowRight,
  ArrowUpRight,
  Play,
  Upload,
  Layers,
  BookOpen,
  CalendarDays,
  ShieldCheck,
  FileText,
  FolderOpen,
} from "lucide-react";
import { analyze, demo } from "./data.mjs";
const { rows } = analyze(demo);
const steps = [
  [Layers, "Spot patterns", "See which topics appear across papers and years."],
  [
    BookOpen,
    "Prioritize questions",
    "Compare repeated concepts, marks and difficulty.",
  ],
  [
    CalendarDays,
    "Plan your revision",
    "Turn your available time into a daily study list.",
  ],
];
function Preview() {
  return (
    <div
      className="scene"
      aria-hidden="true"
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse") return;
        const el = event.currentTarget;
        const rect = el.getBoundingClientRect();
        el.style.setProperty(
          "--tilt",
          ((event.clientX - rect.left) / rect.width - 0.5) * 10 + "deg",
        );
        el.style.setProperty(
          "--lift",
          (0.5 - (event.clientY - rect.top) / rect.height) * 9 + "deg",
        );
      }}
      onPointerLeave={(event) => {
        event.currentTarget.style.removeProperty("--tilt");
        event.currentTarget.style.removeProperty("--lift");
      }}
    >
      <div className="dots" />
      <div className="orbit">
        <div className="beam" />
        <i />
        <i />
        <i />
      </div>
      {[0, 1].map((i) => (
        <div key={i} className={"sheet sheet" + i}>
          <div>
            <FileText /> DBMS <span>20{24 + i}</span>
          </div>
          {Array.from({ length: 10 }, (_, k) => (
            <b key={k} />
          ))}
        </div>
      ))}
      <div className="heat">
        <div className="previewheading">
          <Layers /> Topic frequency <span>5 papers</span>
        </div>
        <div className="minigrid">
          <span />
          {demo.map((p) => (
            <small key={p.id}>{p.name}</small>
          ))}
          {rows.slice(0, 4).map((r, i) => (
            <div className="minirow" key={r.topic}>
              <span>{r.topic}</span>
              {r.counts.map((n, j) => (
                <b
                  key={j}
                  className={"c" + n}
                  style={{ "--delay": (i * 5 + j) * 48 + "ms" }}
                >
                  {n || "–"}
                </b>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="finding">
        <i>
          <Radar />
        </i>
        <div>
          <strong>SQL queries</strong>
          <span>Appeared in 5 of 5 papers</span>
        </div>
        <b>Must study</b>
      </div>
    </div>
  );
}
export default function Landing({ openDemo, upload, library, hasSaved }) {
  return (
    <div className="landing">
      <nav>
        <div className="brand">
          <i>
            <Radar />
          </i>
          Exam Radar
        </div>
        <div className="homeLinks">
          {hasSaved && (
            <button onClick={library}>
              <FolderOpen /> My subjects
            </button>
          )}
          <button className="primary" onClick={upload}>
            Get started <ArrowUpRight />
          </button>
        </div>
      </nav>
      <main>
        <div className="pitch">
          <div className="lead">
            <h1>
              Know what
              <br />
              to <em>study first.</em>
            </h1>
            <p>
              Turn past exam papers into ranked questions and a study plan built
              around the time you have.
            </p>
            <div className="actions">
              <button onClick={upload}>
                <Upload />
                Upload papers
              </button>
              <button onClick={() => openDemo(0)}>
                <Play />
                Try live demo
              </button>
            </div>
            <div className="privacy">
              <ShieldCheck />{" "}
              {hosted
                ? "Online PDF processing · Results saved in this browser"
                : "Your papers stay on this device."}
            </div>
          </div>
          <Preview />
        </div>
        <div className="showcase">
          <div className="row">
            <h2>Explore the demo</h2>
            <span>DBMS · 5 sample papers</span>
          </div>
          <div className="features">
            {steps.map(([Icon, title, copy], i) => (
              <button key={title} onClick={() => openDemo(i)}>
                <span>
                  <Icon />
                  <ArrowRight />
                </span>
                <strong>{title}</strong>
                <span>{copy}</span>
              </button>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

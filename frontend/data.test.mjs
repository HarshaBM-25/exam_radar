import test from "node:test";
import assert from "node:assert/strict";
import { analyze, plan, rank, demo } from "./app/data.mjs";
test("multiple sittings, missing marks, recency and alphabetical tie break", () => {
  const q = (topic) => ({ topic });
  const { rows, years } = analyze([
    { year: 2024, questions: [q("A"), q("A")] },
    { year: 2024, questions: [] },
    { year: 2025, questions: [q("C"), q("B")] },
  ]);
  assert.deepEqual(years, [2024, 2025]);
  assert.deepEqual(
    rows.map((r) => [r.topic, r.score]),
    [
      ["B", 59],
      ["C", 59],
      ["A", 21],
    ],
  );
  assert.equal(rows[2].hits, 1);
});
test("weighted marks and bounded plan", () => {
  const { rows } = analyze(demo);
  assert.equal(rows[0].score, 100);
  const tasks = plan(rank(analyze(demo).questions), 3, 95);
  for (const day of [1, 2, 3])
    assert.equal(
      tasks.filter((t) => t.day === day).reduce((s, t) => s + t.minutes, 0),
      95,
    );
  assert.deepEqual(
    plan(rank([{ topic: "Unsorted", text: "Example" }]), 1, 60),
    [],
  );
});
test("recurrence counts papers separately from question appearances", () => {
  const q = { text: "Example", concept: "x", module: 1 };
  const [g] = rank([
    { ...q, i: 0 },
    { ...q, i: 0 },
    { ...q, i: 1, text: "Variant" },
  ]);
  assert.equal(g.hits, 2);
  assert.equal(g.items.length, 3);
  assert.equal(g.label, "Important");
});
test("five priorities per module with weighted time", () => {
  const items = Array.from({ length: 5 }, (_, m) =>
    Array.from({ length: 7 }, (_, i) => ({
      text: "q" + i,
      module: m + 1,
      marks: 10 - i,
      level: i === 0 ? 3 : 1,
      i: 0,
    })),
  ).flat();
  const tasks = plan(rank(items), 5, 90);
  assert.equal(tasks.length, 25);
  for (let d = 1; d <= 5; d++) {
    const rows = tasks.filter((t) => t.day === d);
    assert.ok(rows.every((t) => t.module === d));
    assert.equal(
      rows.reduce((s, t) => s + t.minutes, 0),
      90,
    );
    assert.ok(rows[0].minutes > rows[1].minutes);
    assert.equal(rows[4].title, "q4");
  }
});

import { parsePage } from "./app/parser.mjs";
test("PDF text parsing keeps source, multiline prompts, marks and DBMS labels", () => {
  const qs = parsePage(
    "Heading\nQ1. Explain ACID\nwith an example (5 marks)\n2) Define BCNF [10]\nQ3 Explain SQL",
    "2",
    "Database Management Systems",
  );
  assert.deepEqual(
    qs.map((q) => [q.topic, q.marks]),
    [
      ["Transactions", 5],
      ["Normalization", 10],
      ["SQL queries", null],
    ],
  );
  assert.match(qs[0].text, /with an example/);
  assert.equal(
    parsePage("1. Explain ACID", 2, "Chemistry")[0].topic,
    "Unsorted",
  );
  assert.deepEqual(parsePage("", 1, "Math"), []);
});
import { grid } from "./app/grid.mjs";
test("locate question and marks columns without treating a blank sheet as a grid", () => {
  const pixels = new Uint8Array(600 * 800).fill(255);
  assert.equal(grid(pixels).rows.length, 0);
  for (const col of [35, 69, 96, 470, 490, 520, 555])
    for (let y = 200; y < 600; y++) pixels[y * 600 + col] = 0;
  for (let row = 200; row <= 600; row += 40)
    pixels.fill(0, row * 600 + 35, row * 600 + 555);
  const { rows, left, right, marks } = grid(pixels);
  assert.equal(rows.length, 11);
  for (const [edge, x] of [
    [left, 96],
    [right, 470],
    [marks, 490],
  ])
    assert.ok(Math.abs(edge.n - x) <= 1);
});

test("a repeated question in one sitting cannot earn Must study", () => {
  const q = {
    text: "Explain ACID",
    topic: "Transactions",
    marks: 5,
    year: 2025,
  };
  const group = (...ids) => rank(ids.map((i) => ({ ...q, i })))[0];
  assert.equal(group(0, 0, 0).label, "Practice");
  assert.equal(group(0, 0, 1).label, "Important");
  assert.equal(group(0, 1, 2).label, "Must study");
});

test("the demo's normalization score uses the latest year and the marks leader", () => {
  const { rows } = analyze(demo);
  const row = rows.find((r) => r.topic === "Normalization");
  assert.deepEqual(
    [row.hits, row.marks, row.recent, row.score],
    [4, 65, 0.5, 73],
  );
});

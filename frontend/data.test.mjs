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

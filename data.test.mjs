import test from "node:test";
import assert from "node:assert/strict";
import { analyze, plan, demo } from "./app/data.mjs";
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
  const tasks = plan(rows, 3, 95);
  for (const day of [1, 2, 3])
    assert.equal(
      tasks.filter((t) => t[0] === day).reduce((s, t) => s + t[2], 0),
      95,
    );
  assert.deepEqual(plan([{ topic: "Unsorted" }], 1, 60), []);
});

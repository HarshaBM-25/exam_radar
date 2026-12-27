const examples = [
  [
    "SQL queries",
    "Write a join to list students and their courses.",
    "Find the second highest salary using a subquery.",
  ],
  [
    "Normalization",
    "Decompose a relation into BCNF.",
    "Explain partial dependency with a 2NF example.",
  ],
  [
    "Transactions",
    "Explain ACID with a banking example.",
    "Compare serial and serializable schedules.",
  ],
  [
    "ER model",
    "Draw an ER diagram for a library.",
    "Describe weak entities with an example.",
  ],
  [
    "Indexing",
    "Compare dense and sparse indexes.",
    "Explain insertion into a B+ tree.",
  ],
  [
    "Relational algebra",
    "Explain selection and projection.",
    "Express a join using a Cartesian product.",
  ],
  [
    "File organization",
    "Compare sequential and heap files.",
    "Discuss sequential file access.",
  ],
  [
    "Database security",
    "Explain role-based access control.",
    "Describe SQL privileges.",
  ],
];
export const demo = ["Mar 24", "Jun 24", "Nov 24", "Apr 25", "Dec 25"].map(
  (name, i) => ({
    name,
    year: i < 3 ? 2024 : 2025,
    id: String(i),
    questions: [
      ..."21210101 32121010 13201100 20312101 33121210".split(" ")[i],
    ].flatMap((n, j) =>
      Array.from({ length: +n }, (_, k) => ({
        topic: examples[j][0],
        text:
          k === 2
            ? "Give a worked example of " + examples[j][0] + "."
            : examples[j][1 + ((i + k) % 2)],
        marks: k ? 5 : 10,
        page: j < 4 ? 1 : 2,
      })),
    ),
  }),
);
export function analyze(papers) {
  const years = [...new Set(papers.map((p) => p.year))].sort();
  const questions = papers.flatMap((p, i) =>
    p.questions.map((q, index) => ({ ...q, index, i, year: p.year })),
  );
  const rows = [...new Set(questions.map((q) => q.topic))].map((topic) => {
    const qs = questions.filter((q) => q.topic === topic);
    const counts = papers.map((_, i) => qs.filter((q) => q.i === i).length);
    const hits = counts.filter(Boolean).length;
    const marks = qs.reduce((s, q) => s + (q.marks || 0), 0);
    const recent =
      counts.filter((c, i) => c && papers[i].year === years.at(-1)).length /
      papers.filter((p) => p.year === years.at(-1)).length;
    return { topic, counts, hits, marks, recent };
  });
  const max = Math.max(
    0,
    ...rows.filter((r) => r.topic !== "Unsorted").map((r) => r.marks),
  );
  for (const r of rows)
    r.score = Math.round(
      ((40 * r.hits) / papers.length +
        (35 * r.marks) / (max || 1) +
        25 * r.recent) *
        (max ? 1 : 100 / 65),
    );
  return {
    years,
    questions,
    rows: rows.sort(
      (a, b) => b.score - a.score || a.topic.localeCompare(b.topic),
    ),
  };
}
export function plan(rows, days, minutes) {
  const topics = rows.filter((r) => r.topic !== "Unsorted");
  if (!topics.length) return [];
  const slots = Math.max(1, Math.floor(minutes / 30));
  return Array.from({ length: days * slots }, (_, i) => [
    1 + Math.floor(i / slots),
    topics[i % topics.length].topic,
    Math.floor(minutes / slots) + (i % slots < minutes % slots ? 1 : 0),
  ]);
}

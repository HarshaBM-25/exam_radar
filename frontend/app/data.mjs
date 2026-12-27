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
const modules = {
  "ER model": 1,
  "DBMS fundamentals": 1,
  "Relational model": 2,
  "Relational algebra": 2,
  Normalization: 3,
  "File organization": 3,
  "SQL queries": 4,
  Transactions: 4,
  "Concurrency control": 5,
  "Database security": 5,
  Indexing: 5,
  NoSQL: 5,
};
export const difficulty = ["", "Easy", "Medium", "Hard"];
export function rank(questions) {
  const groups = new Map();
  for (const q of questions) {
    const module = q.module ?? modules[q.topic] ?? 0;
    const prompt = q.prompt || q.text;
    const id = JSON.stringify([
      module,
      q.concept || prompt.toLowerCase().replace(/\s+/g, " ").trim(),
    ]);
    const level =
      q.level ||
      (/design|compute|decompose|write|draw/i.test(prompt)
        ? 3
        : /explain|compare|illustrate/i.test(prompt)
          ? 2
          : 1);
    if (!groups.has(id)) groups.set(id, { id, module, items: [] });
    groups.get(id).items.push({ ...q, prompt, level });
  }
  return [...groups.values()]
    .map((g) => {
      const items = g.items.sort((a, b) => b.year - a.year || b.i - a.i);
      const hits = new Set(items.map((q) => q.i)).size;
      const marks = Math.max(...items.map((q) => q.marks || 0));
      const level = Math.max(...items.map((q) => q.level));
      const label =
        hits >= 3 ? "Must study" : hits === 2 ? "Important" : "Practice";
      return {
        ...g,
        level,
        hits,
        marks,
        label,
        title:
          items.length > 1
            ? items[0].studyTitle || items[0].prompt
            : items[0].prompt,
      };
    })
    .sort(
      (a, b) =>
        b.hits - a.hits ||
        b.marks - a.marks ||
        b.items[0].year - a.items[0].year ||
        b.level - a.level ||
        a.title.localeCompare(b.title),
    );
}

// Select in rank order, keeping modules balanced even for a very short plan.
export function plan(groups, days, minutes) {
  if (!days || !minutes) return [];
  const buckets = new Map();
  for (const g of groups) {
    if (g.items.every((q) => q.topic === "Unsorted")) continue;
    if (!buckets.has(g.module)) buckets.set(g.module, []);
    const list = buckets.get(g.module);
    if (list.length < 5) list.push(g);
  }
  const lists = [...buckets.values()].sort((a, b) => a[0].module - b[0].module);
  const selected = [];
  for (let i = 0; i < 5; i++)
    for (const list of lists) if (list[i]) selected.push(list[i]);
  const tasks = selected
    .slice(0, days * minutes)
    .sort((a, b) => a.module - b.module);
  const slots = Array.from({ length: days }, () => []);
  tasks.forEach((g, i) => slots[Math.floor((i * days) / tasks.length)].push(g));
  // Spare days revisit the highest priorities.
  return slots.flatMap((list, i) => {
    const review = !list.length;
    if (review && selected.length) list.push(selected[i % selected.length]);
    const weight = (g) => g.level + Math.min(g.hits, 3);
    let remaining = minutes - list.length,
      total = list.reduce((s, g) => s + weight(g), 0);
    return list.map((g) => {
      const extra = Math.round((remaining * weight(g)) / total);
      remaining -= extra;
      total -= weight(g);
      return { ...g, day: i + 1, minutes: 1 + extra, review };
    });
  });
}

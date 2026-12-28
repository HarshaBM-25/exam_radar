import { scan, startOCR } from "./ocr.mjs";
const dbms = "Database Management Systems";
const rules = [
  ["NoSQL", /\b(nosql|mongodb|neo4j|cap theorem)/i],
  ["Concurrency control", /\b(locking|concurren|deadlock|serializ)/i],
  ["Relational algebra", /relational algebra|projection|cartesian product/i],
  [
    "DBMS fundamentals",
    /schema architecture|database approach|database independence|components? of dbms/i,
  ],
  [
    "Relational model",
    /relational model|integrity constraints|characteristics of relations/i,
  ],
  [
    "Normalization",
    /\b(normaliz|normalis|bcnf|[12345]nf|functional dependen)/i,
  ],
  ["Transactions", /\b(transaction|acid\b)/i],
  ["ER model", /\b(entity|er diagram|er model|cardinality)/i],
  ["Indexing", /\b(index|b[- ]tree|b\+ tree|hashing)/i],
  ["Database security", /\b(privilege|access control|authorization)/i],
  ["File organization", /\b(file organization|sequential file)/i],
  ["SQL queries", /\b(sql\b|join|select\b|subquery)/i],
];

export function parsePage(text, page, subject) {
  const parts = text.split(
    /^[ \t]*(?:(?:q(?:uestion)?[ \t]*\.?[ \t]*)?\d{1,3}[ \t]*[.):]|q[ \t]*\d+\b)[ \t]*/im,
  );
  return parts
    .slice(1)
    .map((body) => body.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .map((text) => {
      const match = text.match(
        /(?:[[(]\s*(\d{1,3})\s*(?:marks?)?\s*[\])]|(\d{1,3})\s*marks?)\s*$/i,
      );
      const topic =
        subject === dbms ? rules.find(([, re]) => re.test(text))?.[0] : null;
      return {
        text,
        page,
        marks: match ? Number(match[1] || match[2]) : null,
        topic: topic || "Unsorted",
      };
    });
}

export async function extract({ file, year }, name, progress = () => {}) {
  if (file.size > 10000000) throw Error("Choose a PDF under 10 MB.");
  const data = new Uint8Array(await file.arrayBuffer());
  if (String.fromCharCode(...data.slice(0, 4)) !== "%PDF")
    throw Error("Choose a valid PDF.");
  const digest = await crypto.subtle.digest("SHA-256", data);
  const id = Array.from(new Uint8Array(digest), (x) =>
    x.toString(16).padStart(2, "0"),
  ).join("");
  const subject = /^(dbms|database management systems)$/i.test(name)
    ? dbms
    : name;
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
    import.meta.url,
  ).toString();
  const task = pdfjs.getDocument({ data, isEvalSupported: false });
  const questions = [];
  let worker,
    readingScan = false;
  const scannedPages = [],
    missing = [];
  try {
    const pdf = await task.promise;
    if (pdf.numPages > 60)
      throw new RangeError("Limit each paper to 60 pages.");
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const { items } = await page.getTextContent();
      let text = "",
        y;
      for (const item of items) {
        if (typeof item.str !== "string") continue;
        const top = item.transform[5];
        if (
          y !== undefined &&
          Math.abs(top - y) > Math.max(3, item.height * 0.6)
        )
          text += "\n";
        text += item.str + (item.hasEOL ? "\n" : "");
        y = top;
      }
      let found = parsePage(text, i, subject);
      if (
        !found.length &&
        (text.trim().length < 100 ||
          (await page.getOperatorList()).fnArray.includes(
            pdfjs.OPS.paintImageXObject,
          ))
      ) {
        readingScan = true;
        const label = "OCR · Page " + i + " of " + pdf.numPages;
        progress(label + " · " + (worker ? "Reading" : "Loading English"));
        worker ??= await startOCR();
        scannedPages.push(i);
        const result = await scan(page, worker, (n, total) =>
          progress(label + " · Row " + n + " of " + total),
        );
        found = result.results
          ? result.results.map((q) => ({
              ...q,
              page: i,
              topic:
                subject === dbms
                  ? rules.find(([, re]) => re.test(q.text))?.[0] || "Unsorted"
                  : "Unsorted",
            }))
          : parsePage(result.text, i, subject);
        found.forEach((q) => (q.ocr = true));
        readingScan = false;
      }
      if (!found.length) missing.push(i);
      questions.push(...found);
      page.cleanup();
    }
  } catch (error) {
    if (readingScan)
      throw Error(
        "OCR could not read this page. Check your connection and try a smaller PDF.",
      );
    if (error instanceof RangeError) throw error;
    throw Error("Cannot read this PDF. Check for encryption or corruption.");
  } finally {
    await worker?.terminate();
    await task.destroy();
  }
  if (!questions.length)
    throw Error(
      "No questions detected. Try a clearer, upright English scan with numbered questions.",
    );
  return {
    id,
    subject,
    year: Number(year),
    name: file.name,
    questions,
    scannedPages,
    missing,
  };
}

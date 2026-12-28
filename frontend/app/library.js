import { extract } from "./parser.mjs";
const key = "exam-radar.papers.v1";
export const readPapers = () => JSON.parse(localStorage.getItem(key) || "[]");
function store(papers) {
  try {
    localStorage.setItem(key, JSON.stringify(papers));
  } catch {
    throw Error(
      "Browser storage is unavailable or full. Check your storage settings.",
    );
  }
}
export async function addPaper(entry, subject, progress) {
  const paper = await extract(entry, subject, progress);
  const papers = readPapers();
  if (papers.some((p) => p.id === paper.id))
    throw Error("This paper is already in your library.");
  store([...papers, paper]);
  return paper;
}
export function editQuestion(id, index, topic, marks, text) {
  if (!topic) throw Error("Enter a topic.");
  const papers = readPapers();
  const question = papers.find((p) => p.id === id)?.questions[index];
  if (!question) throw Error("This question is no longer available.");
  Object.assign(question, { topic, marks });
  if (question.ocr && text?.trim()) question.text = text.trim();
  store(papers);
}
export function deletePaper(id) {
  store(readPapers().filter((p) => p.id !== id));
}

export function removeDetection(id, index) {
  const papers = readPapers();
  const paper = papers.find((p) => p.id === id);
  if (!paper?.questions[index]?.ocr || paper.questions.length === 1)
    throw Error("Manage the paper from My subjects.");
  paper.questions.splice(index, 1);
  store(papers);
}

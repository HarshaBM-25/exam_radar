# Exam Radar

**Which questions should I study first if I have five days left?** Exam Radar turns past papers into a topic heatmap, a ranked question list and a revision plan you can export.

[**Try the live app**](https://exam-radar-hazel.vercel.app) · [27-second walkthrough](https://github.com/HarshaBM-25/exam_radar/raw/refs/heads/main/evidence/walkthrough.mp4) · [Codex Evidence Pack](evidence/README.md) · [Automated checks](https://github.com/HarshaBM-25/exam_radar/actions/workflows/verify.yml)

![Exam Radar landing page with upload and demo options](evidence/landing-1280.png)

## Why count papers separately?

A student may have five sittings from just two years. Three questions in a single sitting and one question in each of three sittings both produce three appearances. Only the second pattern shows repetition across exams. Exam Radar preserves both counts, links each prompt to its paper and page, and lets the student correct extraction errors before planning.

## Try it in one minute

1. Choose **Try live demo**. The sample has 49 questions from five synthetic DBMS papers.
2. Switch the heatmap from **Paper** to **Year**. SQL queries has six appearances in 2024 and five in 2025. Open the 2024 cell, then a question, to see where it came from.
3. Open **Study plan** and set **Minutes per day** to 60. Select Day 3, then **Export CSV**. Compare with the [example export](evidence/samples/demo-plan.csv). Each of the five days adds up to one hour.
4. To try extraction, download the [2024 text PDF](evidence/samples/dbms-2024-text.pdf) and [2025 scanned PDF](evidence/samples/dbms-2025-scan.pdf). Choose **Upload papers**, enter **DBMS**, select both and set the years. The [test guide](evidence/validation.md) shows what to check.

![Five sittings compared by topic, with priorities and marks-based scores](evidence/dashboard-1280.png)

## How the scores work

**Topic priority** uses three signals. Coverage is the fraction of all papers containing the topic. Marks are the topic's total divided by the highest labeled topic total. Recency is coverage within the latest year.

```text
score = round(40 × coverage + 35 × relative marks + 25 × recency)
```

In the demo, **Normalization scores 73**. It appears in four of five papers, earns 65 of the leading topic's 80 marks and appears in one of two latest-year sittings. The calculation is `round(40 × 4/5 + 35 × 65/80 + 25 × 1/2)`. Missing marks count as zero. If no labeled topic has marks, the two remaining weights scale to 100. Ties sort alphabetically.

**Question priority** uses distinct papers first, then the highest marks, latest year and estimated difficulty. A repeated prompt in at least three papers is *Must study*, two is *Important* and one is *Practice*. The counts reflect the active filters. Uploaded prompts are grouped within a module after normalizing whitespace and case. Reworded questions can remain separate.

**The planner** takes up to five ranked groups per module and skips unlabeled groups. Each selected task gets at least a minute. Remaining time within a day is weighted by estimated difficulty plus the paper count capped at three. Spare days revisit selected groups. [See the implementation](frontend/app/data.mjs).

## Architecture and privacy

```mermaid
flowchart LR
    A[PDF selected in browser] --> B[PDF.js]
    B -->|Selectable text| C[Question parser]
    B -->|Scan without parsed questions| D[English OCR worker]
    D --> C
    C --> E[Review text, topics and marks]
    E --> F[(Browser storage)]
    F --> G[Heatmap and ranked questions]
    H[Synthetic demo] --> G
    G --> I[Study plan and CSV]
```

Vercel serves a static Next.js export. The browser downloads the OCR engine and language data when needed. Documents stay on the device. Extracted records remain in that browser's site storage until removed or cleared. There is no sign-in, server database or API key. [Deployment guide](DEPLOY.md)

## Limits worth checking

- Use one sitting per PDF, up to 10 MB and 60 pages. Numbered prompts such as `Q1. Explain ACID [5]` work best. Set each year explicitly.
- English OCR may split questions, read headings as questions or misread marks. Three real sittings produced 90 detected entries against 84 reviewed questions. [Validation and corrections](evidence/validation.md)
- DBMS topics and modules use a small dictionary. Other subjects need manual labels. Difficulty is estimated from verbs. Scores describe the supplied sample and do not predict the next exam.

## Run and verify

Use Node.js 22.13+ or 24. On Linux or macOS run `./run.sh` at the repository root and open http://127.0.0.1:8000. To build and test from a checkout, run the following.

```sh
cd frontend
npm ci
node data.test.mjs
npm run build
npx playwright install chromium
npx playwright test
```

For development, use `npm run dev` inside `frontend/`. The [GitHub workflow](.github/workflows/verify.yml) repeats the production build and tests and saves a Playwright report.

## Workshop submission

[Rubric and stages](evidence/README.md) · [Model and effort records](evidence/models.md) · [Agent instructions](AGENTS.md) · [Commit history](https://github.com/HarshaBM-25/exam_radar/commits/main/)

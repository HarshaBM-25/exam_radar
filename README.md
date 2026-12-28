# Exam Radar

Use past questions to choose your first revision session. Try five synthetic DBMS papers from two years, switch the heatmap to Year, open SQL queries, then build a one-day plan and export CSV.

![Exam Radar landing page](evidence/landing-1280.png)

## One-minute walkthrough
1. Click **Try live demo** for the synthetic DBMS dashboard. No files or sign-in needed.
2. Switch Paper to Year, select a populated cell and expand a concept.
3. Open Study plan and export CSV. Click the Exam Radar logo to return home.
4. Choose **Upload papers**, enter a subject, select one or more numbered text PDFs and check each year. Use **My subjects** to return to saved work.

![Exam Radar dashboard](evidence/dashboard-1280.png)

## Deployment

Exam Radar runs entirely in the browser. Deploy [frontend/](frontend/) as a static site on Vercel. See [deployment instructions](DEPLOY.md). No server, API key or external database is needed.

## Run locally
Use Node 22.13+ or 24. Run `./run.sh` from the repository root and visit http://127.0.0.1:8000. The first run from a Git checkout installs dependencies and builds the site. For development, run `npm ci` and `npm run dev` from frontend/.

Upload each sitting as a separate PDF. PDF.js extracts selectable text and identifies numbered questions on your device. Review topic labels and marks in Questions. My subjects manages saved papers. Results persist in this browser for this site only. Clearing site storage deletes the library. The original files are not stored.

## How ranking works
Paper coverage counts a topic once per paper even if several questions mention it. The heatmap counts each question. Scores round 40 × paper coverage + 35 × topic marks / largest labeled topic total + 25 × latest-year paper coverage. Coverage ranges from zero to one. Missing marks contribute zero. When all labeled totals are zero, divide the remaining weighted sum by 0.65. Ties sort alphabetically. Unsorted questions stay outside the study plan.

## Limits
Use selectable text with numbered lines such as Q1. Explain ACID [5]. Marks should end the question. Scans, columns, subparts, optional sections and page continuations may need preprocessing. One keyword-based DBMS topic per question. Other subjects need manual labels. Incorrect boundaries require fixing the source and re-uploading. These scores describe the sample only.

## Verify
From frontend/ with dependencies installed, run

```sh
node data.test.mjs
npm run build
npx playwright install chromium
npx playwright test
```

See [Codex evidence](evidence/README.md) for earlier milestones and testing.

## Questions and study plan
The Questions tab ranks concepts by distinct papers, then highest marks, latest year and estimated difficulty. A concept in three or more papers is Must study, two is Important and one is Practice. The appearance count includes multiple subquestions in one paper. Paper, topic and year filters recalculate counts. Expand a concept to see individual variants.

Reviewed local records may include module, concept, prompt, studyTitle and level (1–3). The student collection uses manually summarized prompts with original image rows for exact tables and wording. Generic uploads fall back to normalized matching text, a DBMS topic-to-module lookup and estimated difficulty from question verbs. Unmapped topics appear in Other. Private annotations are excluded from the public demo.

The plan takes up to five concepts per module. Day slots follow module order. Extra days revisit selected concepts. Time is weighted by estimated difficulty plus distinct paper count capped at three. CSV includes each study prompt, priority, recurrence, difficulty and allocated minutes.

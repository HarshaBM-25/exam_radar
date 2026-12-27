# Exam Radar


Use past questions to choose your first revision session. Try five synthetic DBMS papers from two years, switch the heatmap to Year, open SQL queries, then build a one-day plan and export CSV.

![Exam Radar landing page](evidence/landing-1280.png)

## One-minute walkthrough
1. Click **Try live demo** for the synthetic DBMS dashboard. No files or sign-in needed.
2. Switch Paper to Year, select a populated cell and expand a concept.
3. Open Study plan and export CSV. Click the Exam Radar logo to return home.
4. Choose **Upload papers**, enter a subject, select one or more numbered text PDFs and check each year. Use **My subjects** to return to saved work.

![Exam Radar dashboard](evidence/dashboard-1280.png)

## Project layout

| Folder | Contents | Deployment root |
| --- | --- | --- |
| [frontend](frontend/) | Next.js, scoring, study planner and browser tests | Vercel • `frontend` |
| [backend](backend/) | FastAPI, PDF extraction and Python tests | Render • `backend` |
| [evidence](evidence/) | Codex workflow and screenshots | Documentation only |

See the [deployment guide](DEPLOY.md) for the environment variables and service setup. Keep `render.yaml` in the repository root.

## Run locally
On Linux with Python 3.12 and venv, run `./run.sh` from the extracted release. Visit http://127.0.0.1:8000. First setup downloads dependencies. A Git checkout also needs Node 22 and npm to build Next.js. No API key required.

Upload each sitting as a separate file. Review labels and marks under Questions. Click the subject to manage papers. Subject libraries are separate. Duplicate PDF checks span the library. Files are processed locally and extracted records persist in radar.db. The original PDFs are discarded. Use trusted PDFs only. Keep the single-user server on loopback.

## How ranking works
Paper coverage counts a topic once per paper even if several questions mention it. The heatmap counts each question. Scores round 40 × paper coverage + 35 × topic marks / largest labeled topic total + 25 × latest-year paper coverage. Coverage ranges from zero to one. Missing marks contribute zero. When all labeled totals are zero, divide the remaining weighted sum by 0.65. Ties sort alphabetically. Unsorted questions stay outside the study plan.

## Limits
Use selectable text with numbered lines such as Q1. Explain ACID [5]. Marks should end the question. Scans, columns, subparts, optional sections and page continuations may need preprocessing. One keyword-based DBMS topic per question. Other subjects need manual labels. Incorrect boundaries require fixing the source and re-uploading. These scores describe the sample only.

## Verify
After setup, from the repository root run
```sh
.venv/bin/python -m unittest discover -s backend
cd frontend
node data.test.mjs
npm run build
npx playwright install chromium
npx playwright test
```
For a release ZIP run `npm ci` in `frontend/` before frontend checks. See [Codex evidence](evidence/README.md).

## Reviewed scans
The web uploader still requires selectable text. For a local reviewed collection, install Poppler (pdftoppm) and run `.venv/bin/python backend/import_review.py`. This optional importer stores question images in SQLite. Keep the database private. The release does not contain any student scans.

In private/review.txt start each exam with @filename.pdf|Session name|2025 then add one row per subquestion such as `1 180 230 10 E Diagram design`. Fields are page, top and bottom at 610 px page width, marks, topic code from TOPICS and a short description. An optional slope follows the page number as in 2:0.029. This format assumes ten 20-mark options. Existing imports are skipped to preserve edits.

## Questions and study plan
The Questions tab ranks concepts by distinct papers, then highest marks, latest year and estimated difficulty. A concept in three or more papers is Must study, two is Important and one is Practice. The appearance count includes multiple subquestions in one paper. Paper, topic and year filters recalculate counts. Expand a concept to see individual variants.

Reviewed local records may include module, concept, prompt, studyTitle and level (1–3). The student collection uses manually summarized prompts with original image rows for exact tables and wording. Generic uploads fall back to normalized matching text, a DBMS topic-to-module lookup and estimated difficulty from question verbs. Unmapped topics appear in Other. Private annotations are excluded from the public demo.

The plan takes up to five concepts per module. Day slots follow module order. Extra days revisit selected concepts. Time is weighted by estimated difficulty plus distinct paper count capped at three. CSV includes each study prompt, priority, recurrence, difficulty and allocated minutes.

# Exam Radar

Use past questions to choose your first revision session. Try five synthetic DBMS papers from two years, switch the heatmap to Year, open SQL queries, then build a one-day plan and export CSV.

![Exam Radar dashboard](evidence/dashboard-1280.png)

## Run locally
On Linux with Python 3.12 and venv, run `./run.sh` from the extracted release. Visit http://127.0.0.1:8000. First setup downloads dependencies. A Git checkout also needs Node 22 and npm to build Next.js. No API key required.

Use Upload paper once per sitting for a single subject. Review labels and marks under Questions. Click the subject to manage papers. Delete prior papers before switching subjects. Files are processed locally and extracted records persist in radar.db. The original PDFs are discarded. Use trusted PDFs only. Keep the single-user server on loopback.

## How ranking works
Paper coverage counts a topic once per paper even if several questions mention it. The heatmap counts each question. Scores round 40 × paper coverage + 35 × topic marks / largest labeled topic total + 25 × latest-year paper coverage. Coverage ranges from zero to one. Missing marks contribute zero. When all labeled totals are zero, divide the remaining weighted sum by 0.65. Ties sort alphabetically. Unsorted questions stay outside the study plan. Sessions rotate through the ranking in roughly 30-minute blocks.

## Limits
Use selectable text with numbered lines such as Q1. Explain ACID [5]. Marks should end the question. Scans, columns, subparts, optional sections and page continuations may need preprocessing. One keyword-based DBMS topic per question. Other subjects need manual labels. Incorrect boundaries require fixing the source and re-uploading. These scores describe the sample only.

## Verify
After setup, from the repository root run
```sh
.venv/bin/python -m unittest
node data.test.mjs
npm run build
npx playwright install chromium
npx playwright test
```
For a release ZIP run npm ci before frontend checks. See [Codex evidence](evidence/README.md).

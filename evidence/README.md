# Codex Evidence Pack

[Download the project usage summary (PDF)](usage-summary.pdf) · [Recorded settings](model-settings.csv)

**Exam Radar · GFG × OpenAI workshop**

[Live application](https://exam-radar-hazel.vercel.app) · [Captioned walkthrough](walkthrough.mp4) · [Model record](models.md) · [Verified GitHub run](https://github.com/HarshaBM-25/exam_radar/actions/runs/52213494898) · [Source history](https://github.com/HarshaBM-25/exam_radar/commits/main/)

The student had only two years of papers. The first parser found no selectable text in any of the four supplied PDFs. That failure changed the project twice. A manual review established a reference set, then the Vercel release added English OCR with editable results.

## Where to check each criterion

| Workshop criterion | Weight | Inspect |
| --- | ---: | --- |
| Lifecycle coverage and depth | 30 | [Original brief](https://github.com/HarshaBM-25/exam_radar/blob/6947ef3/evidence/brief.md), [acceptance checks](brief.md), staged history below and [retrospective](validation.md#what-remains) |
| Codex capability use and fit | 25 | [AGENTS.md](../AGENTS.md), workspace isolation, terminal diagnostics, scan inspection, implementation, browser testing and release checks below |
| Model and reasoning-effort discipline | 20 | [Stage mapping and limitations](models.md) and [17 recorded turn settings](model-settings.csv) |
| Working result and engineering craft | 15 | [Live demo](https://exam-radar-hazel.vercel.app), [sample inputs and results](validation.md), [unit tests](../frontend/data.test.mjs), [browser tests](../frontend/browser.spec.js), [CI](../.github/workflows/verify.yml) |
| Problem worth solving and originality | 10 | [Student problem](brief.md), [worked score](../README.md#how-the-scores-work) and [comparison against three exam sittings](validation.md#real-paper-comparison) |

## Development record

These are summaries of the student's requests and Codex's actions. Links to earlier commits preserve the architecture that existed at each step. The current application uses only the browser.

| Stage and student request | What Codex did | Evidence and outcome |
| --- | --- | --- |
| 1. Start systematically with four or five papers and no paid key | Inspected Git before writing code. Created a separate repository to avoid an unrelated parent history. Defined five acceptance checks and data-handling rules. | [Discovery](https://github.com/HarshaBM-25/exam_radar/commit/6947ef3) |
| 2. Build the first working version | Implemented numbered-question extraction, a local SQLite library, topic ranking and a study budget. Generated a two-page synthetic PDF for the API test. | [Parser](https://github.com/HarshaBM-25/exam_radar/commit/247d2f7) · [UI and scoring](https://github.com/HarshaBM-25/exam_radar/commit/64ea1f3) · [first release](https://github.com/HarshaBM-25/exam_radar/commit/d814dbc) |
| 3. Check real DBMS papers | Ran PDF text extraction and inspected page previews. Found two model papers duplicated in a combined file and a second exam inside it. Separated real sittings and manually checked subquestions and marks. | [Review importer](https://github.com/HarshaBM-25/exam_radar/commit/ea10bfd) · 84 reviewed subquestions across three sittings |
| 4. Reduce scrolling and plan by difficulty | Converted feedback into a six-row question view, repeat counts, difficulty estimates and up to five priorities per module. Verified the daily budget. | [Planning revision](https://github.com/HarshaBM-25/exam_radar/commit/849b37d) · the private review produced 51 manually grouped concepts |
| 5. Give judges an immediate demo | Built the animated preview from the demo data and tested at 375 and 1280 pixels. The first phone run measured 386 pixels of content at 375 pixels. Clipping the radar sweep fixed the overflow. | [Onboarding](https://github.com/HarshaBM-25/exam_radar/commit/acc8cec) · [phone screenshot](landing-375.png) |
| 6. Rehearse deployment and improve navigation | Exercised Home, Back and Forward with normal and reduced motion. Tested two isolated browsers against a temporary two-service setup. | [Navigation and hosting rehearsal](https://github.com/HarshaBM-25/exam_radar/commit/487b51c) · [repository split](https://github.com/HarshaBM-25/exam_radar/commit/4dc603c) |
| 7. Simplify to Vercel only | Replaced server extraction with PDF.js, removed the API and tested upload, duplicate rejection, editing, reload and removal against static files. | [Static conversion](https://github.com/HarshaBM-25/exam_radar/commit/d4cb133) · [current library code](../frontend/app/library.js) |
| 8. Support scans | Bundled the English OCR worker. Compared detected rows to the private review, filtered short headers and footers, and added text correction and removal. | [OCR release](https://github.com/HarshaBM-25/exam_radar/commit/8d82bd8) · [measured results](validation.md) |
| 9. Audit the submission | Recovered model settings from local metadata, checked the exported CSV contents, and automated a clean build and browser suite. Recorded a walkthrough and tested both synthetic PDFs on the public site. | [CI change](https://github.com/HarshaBM-25/exam_radar/commit/7a0e70e) · [run and browser report](https://github.com/HarshaBM-25/exam_radar/actions/runs/52213494898) |

## Model and effort correction

The original notes said the exact model and effort could not be confirmed. The later audit located the session metadata. The [filtered CSV](model-settings.csv) records `gpt-6.3-astra` throughout, with 16 low-effort turns and one high-effort final review. [Read how the settings were verified](models.md).

## What is included

The PDFs in [samples](samples/) are synthetic. The [recording](walkthrough.mp4) shows the built-in demo, and [its actual export](samples/demo-plan.csv) uses 60 minutes per day. The current public build has no private collection, API key or server database. The [earlier development notes](https://github.com/HarshaBM-25/exam_radar/blob/8d82bd8/evidence/README.md) retain the chronological record of the prototypes.

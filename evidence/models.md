# Codex model and reasoning effort

[Evidence overview](README.md) · [Recorded settings, CSV](model-settings.csv) · [Commit history](https://github.com/HarshaBM-25/exam_radar/commits/main/)

All 17 recorded turns used **`gpt-6.3-astra`**. The first 16 ran at **low** effort, including the two submission audit turns. The final verification and documentation turn ran at **high** effort. No model switch was recorded.

## Stage record

The table groups local Codex turn starts by time in India (UTC+05:30). The CSV contains only the timestamp, model identifier and effort. CSV row numbers below exclude the header. Commit links point to the work associated with each interval.

| CSV rows | Work | Effort | Evidence |
| --- | --- | --- | --- |
| 1–3 | Discovery, scope, first implementation and tests | Low | [Brief](brief.md) · [first release](https://github.com/HarshaBM-25/exam_radar/commit/d814dbc) |
| 4–6 | Paper collection and manual validation | Low | [Reviewed import](https://github.com/HarshaBM-25/exam_radar/commit/ea10bfd) |
| 7–9 | Priorities, study planner, landing page and navigation | Low | [Planner](https://github.com/HarshaBM-25/exam_radar/commit/849b37d) · [navigation](https://github.com/HarshaBM-25/exam_radar/commit/487b51c) |
| 10–12 | Repository split and deployment discussion | Low | [Split](https://github.com/HarshaBM-25/exam_radar/commit/4dc603c) |
| 13–14 | Static release and OCR | Low | [Browser extraction](https://github.com/HarshaBM-25/exam_radar/commit/d4cb133) · [OCR](https://github.com/HarshaBM-25/exam_radar/commit/8d82bd8) |
| 15–16 | Submission audit, including an interrupted turn | Low | Review of repository visibility, the rubric and recorded settings |
| 17 | Final review of scoring, downloads, automation and evidence | High | [Verification commit](https://github.com/HarshaBM-25/exam_radar/commit/7a0e70e) · [browser assertions](../frontend/browser.spec.js) |

## How verification effort was allocated

The early implementation used short feedback loops. Deterministic tests checked arithmetic, and the browser tests checked complete user actions. A manual count of three exam sittings provided a reference for OCR. Keeping the original papers offline let these checks run without sending student material to a model.

The final review followed a claim across multiple files. The planner allocated time correctly in a unit test, but the browser test only checked the download name. A malformed export could have passed both. The revised test reads the downloaded CSV, checks the columns, rejects nonpositive durations and verifies 90 minutes on each of five days at both viewport sizes. The review also added checks for the score example and the distinction between appearances and papers.

## Provenance and limits

The early development notes reported the exact settings as unavailable. The submission audit recovered the settings from local Codex `turn_context` records for this workspace and matched their timestamps to the conversation stages and Git history. This supersedes those earlier notes. The CSV is a filtered metadata extract. Private paths, identifiers, prompts, student material and raw logs are excluded.

A turn can include multiple commits or no commit. The records establish the settings in use. They do not establish who chose each setting, an earlier plan to switch effort, cost savings or a controlled quality comparison. A future comparison could use the same held-out scan set for both settings and measure missed questions, false detections and marks errors. That experiment has not been run.

The deployed application runs PDF.js, Tesseract.js and deterministic scoring. It makes no Codex or hosted model calls.

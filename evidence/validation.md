# Validation and limitations

[Evidence overview](README.md) · [Live app](https://exam-radar-hazel.vercel.app) · [Automated run](https://github.com/HarshaBM-25/exam_radar/actions/runs/52213494898)

## Reproduce the upload check

Use a fresh browser profile so previously imported files do not trigger duplicate detection. Both samples below were created for this test.

| Download | Enter year | Expected path | Expected questions |
| --- | ---: | --- | ---: |
| [DBMS text PDF](samples/dbms-2024-text.pdf) | 2024 | PDF.js text | 4 |
| [DBMS scan PDF](samples/dbms-2025-scan.pdf) | 2025 | English OCR on page 1 | 4 |

1. Open **Upload papers**, enter **DBMS**, select both files and enter the years. Click **Analyze papers**.
2. In **Questions**, find the ER diagram and ACID prompts. Each appears twice across two papers and carries the **Important** label.
3. Open the ACID prompt. Check the two paper names, page 1 and five marks each. Expand the scanned entry to review its text or marks.
4. Reload, open **My subjects** and check that the library persists. Uploading the same file again should report a duplicate.

**Observed on the public Vercel site** during the submission audit, steps 1–3 produced eight questions in six groups. The two shared prompts, page numbers and marks matched the fixtures. The clean browser was restricted to GET requests to the site. Reload, edits, deletion and duplicate rejection were exercised separately in the automated suite.

## Real-paper comparison

The four student PDFs were scans. The 11-page compilation contained two exams and copies of two model papers. Only the three distinct exam sittings were used for the comparison. The winter sitting was assigned to the year in which it ended. Each paper offered ten 20-mark options of which a student answers five. Historical marks include alternative questions.

The manual reference was prepared before automatic browser OCR. Each subquestion was counted once. The table records the final grid detector's output before corrections.

| Sitting | Manually reviewed | OCR entries | Difference | Entries with a detected mark |
| --- | ---: | ---: | ---: | ---: |
| Jun/Jul 2024 | 28 | 32 | +4 | 20 |
| Dec 2024/Jan 2025 | 30 | 32 | +2 | 24 |
| Jun/Jul 2025 | 26 | 26 | 0 | 25 |
| **Total** | **84** | **90** | **+6** | **69** |

Six excess entries is a net difference. It cannot establish how many questions were missed, split or duplicated. The 2025 paper had matching row counts on all three pages. Comparing its marks in order gave **24 matches out of 26**. That result applies only to this paper. The older papers had misaligned rows, so no overall accuracy percentage is claimed.

## How failures changed the implementation

| Observation | Action | Check |
| --- | --- | --- |
| Text extraction returned no content from the supplied scans. | Render scanned pages locally and load the English worker on demand. | [Image-only PDF test](../frontend/browser.spec.js) |
| Whole-page OCR mixed question text with grading columns. A header and footer became extra questions. | [Locate grid lines](../frontend/app/grid.mjs), check that horizontal lines cross the grading area and [read question and marks cells separately](../frontend/app/ocr.mjs). | On the 2025 paper the first count was 28. The revised count was 26. |
| Older papers still produced extra records. | Allow review of text, topic and marks and removal of incorrect detections. | Edit a generated scan, reload, then remove the spurious row in the browser test. |
| A filename check alone could miss a broken export. | Read the downloaded file and check all five daily totals. | Both desktop and phone runs expect 90 minutes each day. The [walkthrough CSV](samples/demo-plan.csv) demonstrates a separate 60-minute setting. |

## Release checks

[GitHub Actions run 52213494898](https://github.com/HarshaBM-25/exam_radar/actions/runs/52213494898) completed a clean npm install, unit tests, static build, browser installation, Playwright checks and report upload. The [workflow](../.github/workflows/verify.yml) runs on main pushes and pull requests. It retains the Playwright report for 14 days.

The same tests passed locally on Node 22.20.0. The eight [unit tests](../frontend/data.test.mjs) cover score weighting, ties, missing marks, recurrence, module selection, time allocation, parsing and grid detection. The seven [browser cases](../frontend/browser.spec.js) include two viewport widths, a batch import, both motion preferences, editing and duplicates, and a synthetic scan. See [local commands](../README.md#run-and-verify).

## What remains

- Exact matching after case and whitespace normalization misses paraphrases. The 51 concepts from the private review were grouped manually. Automatic upload results can differ.
- Student scans vary more than the controlled fixtures. An evaluation on new, manually labeled papers should match question boundaries before measuring marks or topic accuracy.
- The planner respects the available minutes. Its difficulty estimates come from question verbs. No improvement in exam results has been measured.

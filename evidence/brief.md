# Discovery and acceptance criteria

[Original planning note](https://github.com/HarshaBM-25/exam_radar/blob/6947ef3/evidence/brief.md) · [Evidence overview](README.md)

A student has several sittings from just two years and limited revision time. A topic may be asked three times in one sitting or once in each of three sittings. The student needs to see that difference, inspect the original question text and decide what fits into each day.

## Acceptance checks

| Student need | How to check it in the release |
| --- | --- |
| Analyze a PDF and correct errors | Upload a numbered PDF, open a question, edit the topic or marks and reload. English scans also support OCR text corrections. |
| Distinguish frequency from recurrence | In the sample heatmap, SQL has 11 appearances in five sittings. Switch to Year for the 6 and 5 split. |
| Understand priorities | Compare Normalization with the [worked example](../README.md#how-the-scores-work). |
| Check where a result came from | Open a heatmap cell, then a question. Its source includes paper name, page and detected marks. |
| Revise within a time limit | Export a plan for five days of 90 minutes. Each day must sum to exactly 90 minutes. |
| Evaluate without credentials | The [live demo](https://exam-radar-hazel.vercel.app) uses five synthetic papers and requires no sign-in or API key. |

## How the scope changed

The initial local prototype used FastAPI and SQLite. Real papers were image-only, so a text-only uploader could not handle them. The final version processes text and scans in the browser and keeps extracted records in site storage. The [OCR comparison](validation.md) describes remaining limitations.

The tool describes the sample. It does not claim that a missing topic is due to appear or that a high score predicts the next exam.

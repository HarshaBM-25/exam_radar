# Codex Evidence Pack

This is a stage summary for one Codex session. The environment identifies the assistant as GPT-6-based Codex. The exact model variant and reasoning-effort setting were unavailable for every stage. No model switches or effort changes were verified. No model runs inside the app.

| Stage | Codex work and cost decision | Evidence |
|---|---|---|
| Discovery | Inspected workspace. Isolated project from unrelated parent Git history. Scoped to two years and several sittings. | 6947ef3, brief.md, AGENTS.md |
| Backend | Used deterministic local extraction to avoid per-paper inference cost. Wrote synthetic PDF integration test. | 247d2f7, server.py, test_server.py |
| Interface and logic | Separated scoring and scheduling from rendering. Used arithmetic tests for repeated sittings and time budgets. | 64ea1f3, app/data.mjs, data.test.mjs |
| Debugging | Traced a stalled sandbox test to the async client wait. Repeated outside sandbox. Switched slow frontend installation to cached Next 16.3.4. | requirements.txt, package-lock.json |
| Verification | Built static export and ran Playwright against temporary FastAPI and SQLite with headless Brave. Inspected desktop screenshot. | browser.spec.js, dashboard-1280.png, dashboard-375.png |
| Release | Packaged static UI with Python launcher. Excluded student data. | run.sh, README.md |

## Observed results
- Python unittest passed 1 integration test covering invalid input, duplicate PDF, two pages, correction persistence and deletion. TestClient warned about the httpx adapter being deprecated.
- Node passed 2 tests covering scores, missing marks, ties, time budgets and unclassified topics.
- Next.js 16.3.4 webpack export completed. Playwright passed 2 tests in 4.9 seconds with 1280 and 375 px viewports. The browser checks used demo data and verified the CSV filename. Upload was exercised at API level.

## Retrospective
The two-year constraint made per-sitting evidence more useful than long-term trends. The largest remaining uncertainty is real PDF layout. For each provided paper, compare detected and actual question counts, matched marks and correct topic suggestions before correction. Record only aggregate results here. No student papers were available for this run. Attach any original session exports showing model and effort settings separately after checking for private data.

## Real-paper validation follow-up
Same Codex environment, effort setting unavailable. Four scanned PDFs yielded zero text pages via pdftotext. Page inspection revealed a bundled winter sitting and repeated practice sections. Local Tesseract OCR lost marks and table structure. Manually reviewed row boundaries, labels and marks replaced OCR guesses. This measures reviewed ingestion, not automated classification accuracy.

Three exam sessions produced 28, 30 and 26 subquestions. Each passed the ten-option check at 20 marks per option. Winter grouped by ending year. Model papers excluded. Fixed skew on one page after inspecting a clipped row. Production build, Python test, two Node checks and both Playwright viewport checks passed again. A separate local browser run saw 3 sessions, 9 topics and decoded 84 question images. No original papers, annotations or database in the release.

## Usability iteration
Feedback on excessive scrolling led to six concept rows per page and on-demand sources. The previous rotating topic list became a module-based schedule. Private review of 84 question summaries produced 51 concept groups. Browser checks at 375 and 1280 pixels verified five days with five tasks and 90 minutes each, plus opening a source scan. Four Node tests cover grouping, priority selection, scores and time budgets. Same Codex environment, effort setting unavailable.

## Presentation and onboarding
The landing illustration uses the demo heatmap data, CSS motion and pointer tilt with a reduced-motion fallback. Separate entry points support a read-only demo or a subject-specific upload. Existing reviewed DBMS records keep their original IDs.

A first build caught an unclosed JSX expression. The first mobile run measured 386 px of content in a 375 px viewport. Clipping the rotating beam to its orbit resolved the overflow. After rebuilding, Python unittest passed 1 test, Node passed 4, and Playwright passed 3 in 14.8 seconds including a synthetic two-file import, subject persistence after reload, and demo export at both widths. Screenshots are from the isolated browser test library. Codex runtime unchanged, effort setting unavailable.

## Navigation and deployment rehearsal
Added a visible Home action, browser history and directional View Transitions with a reduced-motion path. Split hosted processing from local SQLite. Built both frontend variants in separate directories. Ran Python unittest (1 pass), Node (4 passes), browser.spec.js (5 passes including both history modes), and hosted.spec.js (1 pass). The hosted check used static HTTP on port 8126 and FastAPI on 8127. It checked /health, absence of the local library API, synthetic upload, reload and a clean second browser. No public deployment was verified. Same model environment, effort setting unavailable.

## Repository split
Moved Next.js and browser tests to frontend/ and Python to backend/. Updated the launcher, Render root directory, Vercel configuration location and deployment guide. The new frontend build, four Node tests, one backend test and five local browser tests passed. The hosted browser test also passed using the previously built static export with the relocated API. Model environment unchanged, effort setting unavailable.

## Vercel-only release
This stage supersedes the earlier two-service setup. Removed the Python API, Render configuration and hosted test server. Added PDF.js with a self-hosted worker, browser-only library operations and a static preview. No changes to priority weights.

From frontend/ the production export completed, node data.test.mjs passed five tests and Playwright passed six against static files. The batch test generated two text PDFs with Chromium, imported them and checked persistence across reload. It observed no non-GET requests or parser API calls. The separate DBMS test verified two questions, a marks correction, duplicate rejection and deletion. An npm ci dry run also resolved the updated lockfile. These are local results. The public deployment was not verified. Codex environment unchanged, effort setting unavailable.

## English OCR and final validation

Used Codex to inspect the original PDF layout, build an on-device English OCR fallback, compare extracted records with the private review and test a production export using Playwright. Model environment unchanged, exact reasoning effort unavailable. The browser downloads OCR assets only for pages needing recognition. No external OCR service or API key is involved.

The initial run on the 2025 scan read a module header and page footer as questions. Added checks for grading-column dividers and short header/footer text. Tested the separated sittings on loopback with external requests blocked.

| Sitting | Reviewed questions | OCR entries | Entries with detected marks |
| --- | ---: | ---: | ---: |
| Jun/Jul 2024 | 28 | 32 | 20 |
| Dec 2024/Jan 2025 | 30 | 32 | 24 |
| Jun/Jul 2025 | 26 | 26 | 25 |

Counts measure extraction volume only. On the 2025 paper, 24 of 26 marks matched the manually recorded scores in order. The other scans included spurious or split rows. Review detected text and marks, remove stray rows and check missing questions before using rankings. The original scans and recognized text remain outside the repository.

Final local checks passed. The static build completed, Node passed six tests and Playwright passed seven in 33 seconds. A synthetic image-only PDF exercised OCR, correction, reload and removal with no upload requests.

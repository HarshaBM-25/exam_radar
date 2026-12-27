# Discovery and acceptance criteria
A student with four or five papers across two years needs to decide where to spend limited revision time. Count papers separately so two sittings in a year stay visible. No forecast claims.

1. Upload a numbered text PDF, review topics and marks, correct mistakes and persist locally.
2. Inspect yearly counts and trace a cell to question text, paper and page.
3. Rank with explainable frequency, marks and recency. Show sample size.
4. Schedule revision before an exam and export within a daily budget.
5. Demonstrate the full flow without credentials or real papers.

## Architecture decision
Static Next.js export served by FastAPI on loopback with SQLite for one local student. Avoid cloud storage, keys and model variability. A DBMS dictionary seeds suggestions. Other subjects require manual tagging. Scanned papers need OCR outside this release. Evaluate on synthetic fixtures first, then compare question boundaries, marks and topics against student papers when available.

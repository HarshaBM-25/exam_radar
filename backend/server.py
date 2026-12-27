from pathlib import Path
import hashlib
import io
import json
import os
import re
import sqlite3
from contextlib import closing

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from pypdf import PdfReader

app = FastAPI()
DB = os.getenv("RADAR_DB", "radar.db")
topics = {
    "SQL queries": "sql|join|select|subquery",
    "Normalization": "normaliz|normalis|bcnf|[123]nf|functional dependen",
    "Transactions": "transaction|acid|serializ|deadlock",
    "ER model": "entity|er diagram|er model|cardinality",
    "Indexing": "index|b.tree|b\\+ tree|hashing",
    "Relational algebra": "relational algebra|projection|cartesian product",
    "Database security": "privilege|access control|authorization",
    "File organization": "file organization|sequential file",
}


def parse(pages):
    result = []
    for page, text in enumerate(pages, 1):
        parts = re.split(r"(?im)^\s*(?:(?:q(?:uestion)?\s*\.?\s*)?\d{1,3}\s*[.):]|q\s*\d+\b)\s*", text)
        for part in parts[1:]:
            body = " ".join(part.split())
            if not body:
                continue
            match = re.search(r"(?i)(?:[\[(]\s*(\d{1,3})\s*(?:marks?)?\s*[\])]|(\d{1,3})\s*marks?)\s*$", body)
            marks = int(match[1] or match[2]) if match else None
            label = next((k for k, v in topics.items() if re.search(r"\b(?:" + v + ")", body, re.I)), "Unsorted")
            result.append(dict(page=page, text=body, topic=label, marks=marks))
    return result


def run(sql, args=()):
    with closing(sqlite3.connect(DB)) as db, db:
        db.execute("CREATE TABLE IF NOT EXISTS papers (id TEXT PRIMARY KEY, data TEXT)")
        return db.execute(sql, args).fetchall()


@app.get("/api/papers")
def papers():
    return [json.loads(row[0]) for row in run("SELECT data FROM papers ORDER BY rowid")]


def extract(file: UploadFile = File(), year: int = Form(ge=1900, le=2100),
           subject: str = Form("Database Management Systems", max_length=80)):
    subject = " ".join(subject.split())
    if not subject:
        raise HTTPException(400, "Enter a subject.")
    if subject.casefold() in ("dbms", "database management systems"):
        subject = "Database Management Systems"
    raw = file.file.read(10_000_001)
    if len(raw) > 10_000_000 or not raw.startswith(b"%PDF"):
        raise HTTPException(400, "Choose a PDF under 10 MB.")
    try:
        pdf = PdfReader(io.BytesIO(raw))
        if len(pdf.pages) > 60:
            raise HTTPException(400, "Limit each paper to 60 pages.")
        questions = parse(p.extract_text() or "" for p in pdf.pages)
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(400, "Cannot read this PDF. Check for encryption or corruption.")
    if not questions:
        raise HTTPException(400, "No numbered questions found. Use a text PDF or run OCR first.")
    if subject != "Database Management Systems":
        for question in questions:
            question["topic"] = "Unsorted"
    key = hashlib.sha256(raw).hexdigest()
    return dict(id=key, subject=subject, name=file.filename, year=year, questions=questions)


@app.post("/api/papers")
def upload(file: UploadFile = File(), year: int = Form(ge=1900, le=2100),
           subject: str = Form("Database Management Systems", max_length=80)):
    paper = extract(file, year, subject)
    key = paper["id"]
    try:
        run("INSERT INTO papers VALUES (?,?)", (key, json.dumps(paper)))
    except sqlite3.IntegrityError:
        raise HTTPException(409, "This paper is already in your library.")
    return paper


class Edit(BaseModel):
    topic: str = Field(min_length=1, max_length=100, pattern=r"\S")
    marks: int | None = Field(ge=0, le=999)


@app.put("/api/papers/{key}/{index}")
def edit(key: str, index: int, edit: Edit):
    paper = next((p for p in papers() if p["id"] == key), None)
    if not paper or not 0 <= index < len(paper["questions"]):
        raise HTTPException(404, "Question unavailable.")
    paper["questions"][index].update(edit.model_dump())
    run("UPDATE papers SET data=? WHERE id=?", (json.dumps(paper), key))
    return paper


@app.delete("/api/papers/{key}")
def remove(key: str):
    run("DELETE FROM papers WHERE id=?", (key,))


app.mount("/", StaticFiles(directory=Path(__file__).resolve().parents[1] / "frontend" / "out", html=True, check_dir=False))

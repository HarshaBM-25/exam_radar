"""Import manually reviewed, table-based exams from private/review.txt."""
import base64
import hashlib
import io
import json
import subprocess
from pathlib import Path

from PIL import Image

from server import run

TOPICS = dict(D="DBMS fundamentals", E="ER model", A="Relational algebra",
              R="Relational model", N="Normalization", S="SQL & JDBC",
              C="Concurrency control", M="NoSQL", T="Transactions")


def crop(image, top, bottom, slope=0):
    # Coordinates use a 610 px reference width. Follow the table's slight skew.
    scale = image.width / 610
    if not 0 <= top < bottom <= image.height / scale:
        raise ValueError("Question outside page")
    if slope:
        image = image.transform(image.size, Image.Transform.AFFINE,
            (1, 0, 0, slope, 1, -75 * scale * slope), Image.Resampling.BICUBIC)
    buf = io.BytesIO()
    image.crop((0, int(max(0, top-6)*scale), image.width,
                min(image.height, int((bottom+6)*scale)))).save(buf, "JPEG", quality=90)
    return base64.b64encode(buf.getvalue()).decode()


def reviewed(block):
    header, *rows = block.splitlines()
    filename, name, year = header.split("|")
    path = Path("private") / filename
    questions = []
    previous = None
    number, part, total = 1, 0, 0
    for row in rows:
        page, start, end, marks, code, title = row.split(maxsplit=5)
        page, _, tilt = page.partition(":")
        if page != previous:
            data = subprocess.check_output(["pdftoppm", "-f", page, "-l", page,
                "-singlefile", "-scale-to", "1800", "-png", str(path)])
            image = Image.open(io.BytesIO(data)).convert("RGB")
            previous = page
        questions.append(dict(page=int(page), marks=int(marks), topic=TOPICS[code],
            text=f"Q{number}{chr(97+part)} · {title}", scan=crop(image, int(start), int(end), float(tilt or 0))))
        part += 1
        total += int(marks)
        if total == 20:
            number, part, total = number+1, 0, 0
    if number != 11 or part:
        raise ValueError("Expected ten complete 20-mark options")
    key = hashlib.sha256(path.read_bytes()+rows[0].split()[0].encode()).hexdigest()
    return dict(id=key, year=int(year), name=name, source=filename, questions=questions)


if __name__ == "__main__":
    for block in Path("private/review.txt").read_text().split("@")[1:]:
        paper = reviewed(block)
        run("INSERT OR IGNORE INTO papers VALUES (?,?)", (paper["id"], json.dumps(paper)))
        print(paper["name"], len(paper["questions"]))

import tempfile
import unittest
from fastapi.testclient import TestClient
from fpdf import FPDF
import server


class Papers(unittest.TestCase):
    def test_flow(self):
        with tempfile.TemporaryDirectory() as folder:
            server.DB = folder + "/test.db"
            client = TestClient(server.app)
            path = "/api/papers"
            pdf = FPDF()
            pdf.set_font("Helvetica", size=12)
            for line in ["Q1. Explain ACID [5]", "2) Explain BCNF"]:
                pdf.add_page()
                pdf.cell(text=line)
            def send(data):
                return client.post(path, data={"year": 2025}, files={"file": ("paper.pdf", data)})
            self.assertEqual(send(b"broken").status_code, 400)
            raw = bytes(pdf.output())
            paper = send(raw).json()
            self.assertEqual(send(raw).status_code, 409)
            a, b = paper["questions"]
            self.assertEqual((a["topic"], a["marks"]), ("Transactions", 5))
            self.assertEqual((b["page"], b["marks"]), (2, None))
            url = path + "/" + paper["id"]
            client.put(url + "/1", json={"topic": "Forms", "marks": 3})
            self.assertEqual(client.get(path).json()[0]["questions"][1]["topic"], "Forms")
            client.delete(url)
            self.assertEqual(client.get(path).json(), [])

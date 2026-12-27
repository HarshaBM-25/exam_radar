const { test, expect } = require("@playwright/test");
const { execFileSync } = require("node:child_process");
test("Hosted upload stays in one browser", async ({
  page,
  browser,
  request,
}) => {
  const url = "http://127.0.0.1:8127";
  expect((await request.get(url + "/health")).status()).toBe(200);
  expect((await request.get(url + "/api/papers")).status()).toBe(404);
  await page.goto("/");
  await page.getByRole("button", { name: "Upload papers" }).click();
  await page.locator("input[name=subject]").fill("DBMS");
  const buffer = execFileSync("../.venv/bin/python", [
    "-c",
    `from fpdf import FPDF
import sys
p=FPDF()
p.add_page()
p.set_font("Helvetica",size=12)
p.cell(text="Q1. Explain ACID [5]")
sys.stdout.buffer.write(bytes(p.output()))`,
  ]);
  await page
    .locator("input[type=file]")
    .setInputFiles({ name: "sample.pdf", mimeType: "application/pdf", buffer });
  await page.getByText("Analyze papers").click();
  await expect(page.locator(".intro")).toContainText("1 papers");
  await page.reload();
  await expect(page.locator(".intro")).toContainText("1 papers");
  const second = await browser.newPage();
  await second.goto("http://127.0.0.1:8126");
  await second.getByText("Try live demo").click();
  await expect(second.locator(".intro")).toContainText("5 papers");
  expect(
    await second.evaluate(() => localStorage.getItem("exam-radar.papers.v1")),
  ).toBeNull();
  await second.close();
});

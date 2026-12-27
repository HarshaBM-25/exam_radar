const { test, expect } = require("@playwright/test");
for (const width of [1280, 375]) {
  test("Explore and export at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.waitForTimeout(2400);
    await page.screenshot({
      path: "../private/landing-" + width + ".png",
      fullPage: true,
    });
    expect(
      await page.evaluate(() => document.body.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.getByRole("button", { name: "Try live demo" }).click();
    await page.locator(".toggle button").last().click();
    await expect(page.locator("th")).toHaveCount(3);
    await page.locator(".toggle button").first().click();
    await expect(page.locator("th")).toHaveCount(6);
    expect(
      await page.evaluate(() => document.body.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.screenshot({
      path: "../private/dashboard-" + width + ".png",
      fullPage: true,
    });
    await page.locator(".cell").first().click();
    await expect(page.locator(".question")).toHaveCount(2);
    await page.locator(".question").first().click();
    await expect(page.locator("dialog article")).toHaveCount(1);
    await page.keyboard.press("Escape");
    await page.getByText("Study plan", { exact: true }).click();
    const download = page.waitForEvent("download");
    await page.getByText("Export CSV").click();
    expect((await download).suggestedFilename()).toBe("exam-radar.csv");
  });
}
test("landing shortcuts and subject-specific batch import", async ({
  page,
  request,
}) => {
  const { execFileSync } = require("node:child_process");
  const pdf = (i) =>
    execFileSync("../.venv/bin/python", [
      "-c",
      `from fpdf import FPDF
import sys
p=FPDF()
p.add_page()
p.set_font("Helvetica",size=12)
p.cell(text="Q1. Explain ACID ${i} [5]")
sys.stdout.buffer.write(bytes(p.output()))`,
    ]);
  const subject = "Physics " + Date.now();
  try {
    await page.goto("/");
    await page.getByText("Prioritize questions").click();
    await expect(
      page.getByRole("heading", { name: "Questions", exact: true }),
    ).toBeVisible();
    await page.locator(".brand").click();
    await page.getByRole("button", { name: "Upload papers" }).click();
    await page.locator("input[name=subject]").fill(subject);
    await page.locator("input[type=file]").setInputFiles(
      [1, 2].map((i) => ({
        name: i + ".pdf",
        mimeType: "application/pdf",
        buffer: pdf(i),
      })),
    );
    await page.locator(".fileyear input").first().fill("2023");
    await page.getByRole("button", { name: "Analyze papers" }).click();
    await expect(page.locator(".source")).toContainText(subject);
    await expect(page.locator(".question")).toHaveCount(2);
    await page.reload();
    await expect(page.locator(".source")).toContainText(subject);
    await page.getByRole("button", { name: "Back to home" }).click();
    await page.getByText("My subjects").click();
    await page.getByText(subject).click();
    await expect(page.locator(".intro")).toContainText("2 papers");
    await expect(page.locator(".intro")).toContainText("2023");
  } finally {
    for (const p of await (await request.get("/api/papers")).json())
      if (p.subject === subject) await request.delete("/api/papers/" + p.id);
  }
});
for (const reducedMotion of ["reduce", "no-preference"]) {
  test("History and home with motion " + reducedMotion, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto("/");
    await page.getByRole("button", { name: "Try live demo" }).click();
    await page.locator(".tabs button").nth(1).click();
    await expect(page.locator(".study h1")).toHaveText("Questions");
    await page.goBack();
    await expect(page.locator(".intro h1")).toHaveText("Exam insights");
    await page.goBack();
    await expect(page.locator(".landing")).toBeVisible();
    await page.goForward();
    await page.getByRole("button", { name: "Back to home" }).click();
    await expect(page.locator(".landing")).toBeVisible();
  });
}

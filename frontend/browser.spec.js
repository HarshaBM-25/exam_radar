const { readFile } = require("node:fs/promises");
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
    // Three 2024 sittings contain six SQL questions. The 2025 pair has five.
    await expect(page.locator("tbody tr").first().locator(".cell")).toHaveText([
      "6",
      "5",
    ]);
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
    const file = await download;
    expect(file.suggestedFilename()).toBe("exam-radar.csv");
    const csv = await readFile(await file.path(), "utf8");
    const [header, ...records] = csv.trim().split(/\r?\n/);
    expect(header).toBe(
      "Day,Module,Question,Priority,Difficulty,Appearances,Papers,Minutes,Review",
    );
    const totals = {};
    for (const record of records) {
      // Read from both ends so commas in question text stay inside the field.
      const day = record.match(/^"(\d+)",/)[1];
      const minutes = Number(record.match(/,"(\d+)","(?:Yes|No)"$/)[1]);
      expect(minutes).toBeGreaterThan(0);
      totals[day] = (totals[day] || 0) + minutes;
    }
    expect(totals).toEqual({ 1: 90, 2: 90, 3: 90, 4: 90, 5: 90 });
  });
}
test("landing shortcuts and subject-specific batch import", async ({
  page,
}) => {
  const sent = [];
  page.on("request", (req) => {
    if (
      req.method() !== "GET" ||
      req.url().includes("/api/") ||
      req.url().endsWith("/parse")
    )
      sent.push(req.url());
  });
  const files = [];
  for (const i of [1, 2]) {
    await page.setContent("<p>Q1. Explain ACID " + i + " [5]</p>");
    files.push({
      name: i + ".pdf",
      mimeType: "application/pdf",
      buffer: await page.pdf(),
    });
  }
  const subject = "Physics " + Date.now();
  await page.goto("/");
  await page.getByText("Prioritize questions").click();
  await expect(
    page.getByRole("heading", { name: "Questions", exact: true }),
  ).toBeVisible();
  await page.locator(".brand").click();
  await page.getByRole("button", { name: "Upload papers" }).click();
  await page.locator("input[name=subject]").fill(subject);
  await page.locator("input[type=file]").setInputFiles(files);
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
  expect(sent).toEqual([]);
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
test("local DBMS records support edits, duplicate rejection and removal", async ({
  page,
}) => {
  await page.setContent(
    "<p>Q1. Explain ACID [5]</p><p>Q2. Describe SQL joins (10 marks)</p>",
  );
  const file = {
    name: "dbms.pdf",
    mimeType: "application/pdf",
    buffer: await page.pdf(),
  };
  await page.goto("/");
  async function submit() {
    await page.locator("input[name=subject]").fill("DBMS");
    await page.locator("input[type=file]").setInputFiles(file);
    await page.getByRole("button", { name: "Analyze papers" }).click();
  }
  await page.getByRole("button", { name: "Upload papers" }).click();
  await submit();
  await expect(page.locator(".intro")).toContainText("2 questions");
  await page.locator(".tabs button").nth(1).click();
  await page.locator(".question").filter({ hasText: "ACID" }).click();
  await expect(page.locator("dialog article small")).toContainText("5 marks");
  await page.getByText("Edit topic or marks").click();
  await expect(page.locator("input[name=topic]")).toHaveValue("Transactions");
  await page.locator("input[name=marks]").fill("8");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.locator("dialog article small")).toContainText("8 marks");
  await page.keyboard.press("Escape");
  await page.locator("header .primary").click();
  await submit();
  await expect(page.locator("dialog [role=alert]")).toContainText(
    "already in your library",
  );
  await page.getByText("Open my subjects").click();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByText("Delete", { exact: true }).click();
  await expect(page.locator(".landing")).toBeVisible();
  await page.reload();
  await expect(page.getByText("My subjects")).toHaveCount(0);
  expect(
    await page.evaluate(() =>
      JSON.parse(localStorage.getItem("exam-radar.papers.v1")),
    ),
  ).toEqual([]);
});
test("English image-only exam uses on-device OCR and supports corrections", async ({
  page,
}) => {
  test.setTimeout(90000);
  const requests = [];
  page.on("request", (r) => {
    if (r.method() !== "GET" || r.url().startsWith("https:"))
      requests.push(r.url());
  });
  await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 1400;
    c.height = 700;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = "#000";
    ctx.font = "48px Arial";
    ctx.fillText("Q1. Explain database transactions.", 60, 160);
    ctx.fillText("Q2. Describe normalization.", 60, 300);
    const img = new Image();
    img.src = c.toDataURL();
    img.style.width = "700px";
    document.body.appendChild(img);
    return img.decode();
  });
  const file = {
    name: "scan.pdf",
    mimeType: "application/pdf",
    buffer: await page.pdf(),
  };
  await page.goto("/");
  await page.getByRole("button", { name: "Upload papers" }).click();
  await page.locator("input[name=subject]").fill("DBMS");
  await page.locator("input[type=file]").setInputFiles(file);
  await page.getByText("Analyze papers").click();
  await expect(page.locator(".scan-note")).toBeVisible({ timeout: 60000 });
  await page.locator(".tabs button").nth(1).click();
  await expect(page.locator(".question")).toHaveCount(2);
  await page.locator(".question").first().click();
  await page.getByText("Review OCR text, topic and marks").click();
  await page.getByLabel("Question text").fill("Explain ACID with examples.");
  await page.getByRole("button", { name: "Save" }).click();
  await page.reload();
  await expect(
    page
      .locator(".question")
      .filter({ hasText: "Explain ACID with examples." }),
  ).toHaveCount(1);
  await page
    .locator(".question")
    .filter({ hasText: "Explain ACID with examples." })
    .click();
  await page.getByText("Review OCR text, topic and marks").click();
  page.once("dialog", (d) => d.accept());
  await page.getByText("Remove incorrect detection").click();
  await expect(page.locator(".question")).toHaveCount(1);
  expect(requests).toEqual([]);
});

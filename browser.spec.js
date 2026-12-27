const { test, expect } = require("@playwright/test");
for (const width of [1280, 375]) {
  test("Explore and export at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.locator(".toggle button").last().click();
    await expect(page.locator("th")).toHaveCount(3);
    await page.locator(".toggle button").first().click();
    await expect(page.locator("th")).toHaveCount(6);
    expect(
      await page.evaluate(() => document.body.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.screenshot({
      path: "private/dashboard-" + width + ".png",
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

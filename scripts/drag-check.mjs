import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  page.setDefaultTimeout(6000);
  await page.goto("http://127.0.0.1:3000");
  await page.getByText("Play now").click();
  await page.waitForSelector(".handle");
  const drag = async (name, x) =>
    page
      .locator("aside .tile")
      .filter({ hasText: name })
      .first()
      .dragTo(page.locator(".stage"), {
        targetPosition: { x, y: 300 },
        steps: 14,
      });
  await drag("Fire", 220);
  await drag("Water", 670);
  await page.waitForTimeout(650);
  assert.equal(await page.locator(".piece").count(), 2);
  await page
    .locator(".piece")
    .first()
    .dragTo(page.locator(".piece").last(), { steps: 12 });
  await page.waitForSelector(".result");
  assert.match(await page.locator(".result").innerText(), /Steam/);
  console.log("Independent placement and overlap OK");
} finally {
  await browser.close();
}

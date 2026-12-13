import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "msedge", headless: true });
const url = "http://127.0.0.1:3000";
const errors = [];
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 900 },
      hasTouch: width === 390,
    });
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    page.setDefaultTimeout(12000);
    const start = Date.now();
    await page.goto(url);
    const press = async (l) => (width === 390 ? l.tap() : l.click());
    const item = (name) =>
      page.locator("aside button").filter({ hasText: name }).first();
    await press(page.getByRole("button", { name: "Play now" }));
    await page.locator(".handle").waitFor();
    for (let i = 0; i < 10; i++) {
      await press(item("Fire"));
      await press(item("Water"));
      await page.locator(".result").filter({ hasText: "Steam" }).waitFor();
      if (await page.locator(".win").isVisible())
        await press(page.getByText("Keep playing"));
      if (i === 0) {
        console.log(width, "first ms", Date.now() - start);
        assert(Date.now() - start < 30000);
      }
      await page.waitForTimeout(550);
    }
    await page.reload();
    await page
      .locator(".daily .tile,aside .tile")
      .filter({ hasText: "Steam" })
      .first()
      .waitFor();
    assert(
      await page.evaluate(async () =>
        (await (await fetch("/api/me")).json()).book.some(
          (e) => e.name === "Steam",
        ),
      ),
    );
    assert.equal(
      await page.locator("body").evaluate((el) => el.scrollWidth),
      width,
    );
    console.log(width, "10 crafts, reload OK");
    await page.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}

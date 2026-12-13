import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const open = async (width) => {
    const page = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 900 },
      hasTouch: true,
    });
    await page.goto("http://127.0.0.1:3000");
    await page.getByRole("button", { name: "Play now" }).tap();
    await page.waitForSelector(".daily");
    return page;
  };
  const a = await open(1440),
    b = await open(390);
  const daily = (p) => p.locator(".daily .tile").innerText();
  assert.equal(await daily(a), await daily(b));
  const mix = async (p) => {
    await p.locator(".daily .tile").tap();
    await p.locator("aside .tile").filter({ hasText: "Water" }).first().tap();
    await p.waitForSelector(".result");
    if (await p.locator(".win").isVisible())
      await p.getByText("Keep playing").tap();
  };
  await mix(a);
  await b.getByText(/\+ \? = Cloud/).waitFor({ timeout: 10000 });
  await mix(b);
  await b.getByText(/\+ Water = Cloud/).waitFor({ timeout: 10000 });
  console.log(
    await daily(a),
    "two sessions hidden then solved",
    await b.locator(".clues").innerText(),
  );
} finally {
  await browser.close();
}

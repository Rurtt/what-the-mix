import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });
  page.setDefaultTimeout(10000);
  await page.goto("http://127.0.0.1:3000");
  await page.getByRole("button", { name: "Play now" }).tap();
  await page.waitForSelector(".handle");
  const tap = async (name) =>
    page.locator("aside .tile").filter({ hasText: name }).first().tap();
  for (const pair of [
    ["Fire", "Stone"],
    ["Water", "Water"],
    ["Spark", "Fire"],
    ["Fire", "Fire"],
    ["Stone", "Stone"],
  ]) {
    for (const name of pair) await tap(name);
    await page.waitForSelector(".result");
    if (await page.locator(".win").isVisible()) break;
  }
  await page.waitForSelector(".win");
  console.log(await page.locator(".win").innerText());
  await page.getByText("Keep playing").tap();
  await page.reload();
  await page.locator(".stage>.mint").filter({ hasText: "Queued" }).waitFor();
  console.log("queued after reload");
  await page.locator("aside a").first().click();
  assert.match(await page.locator(".detail").innerText(), /Discovered by/);
} finally {
  await browser.close();
}

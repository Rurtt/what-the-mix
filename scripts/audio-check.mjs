import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--autoplay-policy=user-gesture-required"],
});
const url = "http://127.0.0.1:3000";
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });
  const live = await browser.newPage({
    viewport: { width: 1920, height: 1080 },
  });
  for (const p of [live, page]) {
    p.setDefaultTimeout(10000);
    await p.addInitScript(() => {
      window.counts = { notes: 0, samples: 0 };
      for (const [obj, key] of [
        [OscillatorNode, "notes"],
        [AudioBufferSourceNode, "samples"],
      ]) {
        const start = obj.prototype.start;
        obj.prototype.start = function (...args) {
          window.counts[key]++;
          return start.apply(this, args);
        };
      }
    });
  }
  const counts = (p) => p.evaluate(() => window.counts);
  await live.goto(url + "/live");
  await live.waitForSelector(".story");
  await page.goto(url);
  await page.getByRole("button", { name: "Play now" }).tap();
  await page.waitForSelector(".daily");
  await page.waitForFunction(() => window.counts.samples >= 2);
  assert.equal((await counts(page)).samples, 2);
  await page.reload();
  await page.waitForSelector(".daily");
  const craft = async () => {
    for (const name of ["Fire", "Water"])
      await page.locator("aside .tile").filter({ hasText: name }).first().tap();
    await page.waitForSelector(".result");
    await page.waitForTimeout(800);
  };
  assert.deepEqual(await counts(page), { notes: 0, samples: 0 });
  await craft();
  const played = await counts(page);
  assert.equal(played.samples, 2);
  await page.getByLabel("Mute", { exact: true }).tap();
  await craft();
  assert.deepEqual(await counts(page), played);
  await page.getByLabel("Unmute").tap();
  await page.route("**/audio/**", (r) => r.abort());
  await craft();
  const fallback = await counts(page);
  assert.equal(fallback.samples, 2);
  assert(fallback.notes > played.notes);
  assert.deepEqual(await counts(live), { notes: 0, samples: 0 });
  console.log({ played, fallback, live: await counts(live) });
} finally {
  await browser.close();
}

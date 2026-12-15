import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
// Network fixtures keep automated players out of the active world.
const browser = await chromium.launch({ channel: "msedge" });
const origin = "http://127.0.0.1:" + (process.env.SANDBOX_PORT || "3000");
const snap = process.env.SANDBOX_SCREENSHOTS;
const errors = [];
try {
  for (const width of [1440, 390, 1920]) {
    const page = await browser.newPage({
      viewport: {
        width,
        height: width === 390 ? 844 : width === 1440 ? 900 : 1080,
      },
      hasTouch: width === 390,
      reducedMotion: width === 1920 ? "reduce" : "no-preference",
    });
    page.setDefaultTimeout(7000);
    page.on("pageerror", (e) => errors.push(e.message));
    const sound = {
      version: 1,
      samples: ["fire", "water"],
      pitch: [1, 1],
      timing: [0, 0.36],
      motif: [2, 3, 4],
    };
    const items = [
      ["Fire", "🔥"],
      ["Water", "💧"],
      ["Stone", "🪨"],
      ["Spark", "⚡"],
      ["Steam", "💨"],
      ["Wave", "🌊"],
      ["Life", "🧬"],
      ["Lava", "🌋"],
      ["Dragon", "🐉"],
      ["Ice", "🧊"],
      ["Cloud", "☁️"],
      ["Robot", "🤖"],
      ["Rainbow", "🌈"],
      ["Snow", "❄️"],
      ["Moon", "🌙"],
      ["Lava Cat", "😼"],
      ["Ice Dragon", "🐲"],
    ].map(([name, emoji], i) => ({
      name,
      emoji,
      id: i + 1,
      slug: name.toLowerCase().replace(" ", "-"),
      sound,
      depth: i < 4 ? 0 : 2,
    }));
    let uses = [];
    let mintJob;
    let showName = false;
    let nameSave;
    let freeLeft = 15;
    let calls = 0,
      fail = false,
      ownsDaily = false,
      full = false,
      first = false;
    const day = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
    const profile = () => ({
      day,
      expiresAt: new Date(Date.now() + 36000000).toISOString(),
      handle: "OrbitFox",
      showName,
      mint: mintJob && { id: 5, name: "Steam" },
      uses,
      inviteCode: "00000000-0000-4000-8000-000000000123",
      creditedToday: 2,
      bonus: 10,
      wallet: "0xDemo",
      accountKind: mintJob && mintJob.status !== "held" ? "google" : "guest",
      freeLeft,
      pack: 0,
      book: full
        ? items.filter((i) => ownsDaily || i.id !== 9)
        : items.slice(0, calls ? 5 : 4),
      globalIngredient: full ? items[8] : null,
    });
    await page.route("**/api/**", async (route) => {
      const endpoint = new URL(route.request().url()).pathname;
      const reply = (json) => route.fulfill({ json });
      if (endpoint === "/api/network") return route.fulfill({ status: 503 });
      if (endpoint === "/api/auth/nonce")
        return reply({ origin, nonce: "local-fixture" });
      if (endpoint === "/api/auth/verify") return reply({ ok: true });
      if (endpoint === "/api/me") return reply(profile());
      if (endpoint === "/api/mint/5") return reply(mintJob);
      if (endpoint === "/api/me/name") {
        const status = await nameSave.promise;
        if (status === 204) showName = route.request().postDataJSON().show;
        return route.fulfill({ status });
      }
      if (endpoint === "/api/daily/discoveries")
        return reply({
          day,
          elementId: full ? 9 : null,
          count: full ? 1 : 0,
          items: full
            ? [{ result: items[16], handle: null, solved: false }]
            : [],
        });
      if (endpoint === "/api/feed")
        return reply({ items: [], totals: { players: 0, items: 0, nfts: 0 } });
      if (endpoint === "/api/combine") {
        calls++;
        if (calls === 1 || calls === 3) {
          const { aId, bId } = route.request().postDataJSON();
          assert.deepEqual([aId, bId].sort(), [1, 2]);
        }
        const charged = calls === 1 || first;
        if (!fail && charged) freeLeft--;
        if (fail)
          return reply({ ok: false, code: "FIZZLED", freeLeft, pack: 0 });
        return reply({
          ok: true,
          charged,
          element: items[4],
          worldFirst: first,
          freeLeft,
          pack: 0,
        });
      }
      return reply({ status: "queued", enabled: false });
    });
    async function shot(label) {
      if (snap) {
        await page.waitForTimeout(460);
        await page.screenshot({
          path: snap + "/" + width + "-" + label + ".png",
          animations: "disabled",
        });
      }
    }
    const press = async (l) => (width === 390 ? l.tap() : l.click());
    const shelf = (name) =>
      page.locator("aside .tile").filter({ hasText: name }).first();
    const chip = (name) =>
      page.locator(".piece .tile").filter({ hasText: name }).first();
    const pieces = page.locator(".piece");
    await page.goto(origin);
    await page.waitForSelector("footer");
    assert.equal(await page.title(), "WHAT THE MIX?!");
    assert.equal(
      await page.locator("header .brand").innerText(),
      "WHAT THE MIX?!",
    );
    await shot("opening");
    await press(page.getByText("Play now"));
    await page.waitForSelector(".handle");
    await press(page.locator(".handle"));
    await page.getByText("KUB unavailable · free play open").waitFor();
    await page.getByText("2/5 today · 10 bonus left").waitFor();
    await page.getByRole("button", { name: "Copy invite link" }).waitFor();
    await page.getByRole("heading", { name: "Profile", exact: true }).waitFor();
    await page.getByRole("button", { name: "Copy wallet address" }).waitFor();
    const nickname = page.getByRole("checkbox", {
      name: "Public nickname",
    });
    assert.equal(await nickname.isChecked(), false);
    const close = page.getByRole("button", { name: "Close", exact: true });
    async function saveAcrossReopen(status) {
      nameSave = Promise.withResolvers();
      const pending = page.waitForRequest("**/api/me/name");
      await press(nickname);
      await pending;
      await press(close);
      await press(page.locator(".handle"));
      const disabled = await nickname.isDisabled();
      nameSave.resolve(status);
      assert(disabled, "nickname stays disabled across panel remount");
      await page.locator("dialog input:enabled").waitFor();
    }
    await saveAcrossReopen(204);
    assert.equal(await nickname.isChecked(), true);
    await saveAcrossReopen(503);
    await page.getByText("Couldn’t save. Try again.").waitFor();
    assert.equal(await nickname.isChecked(), true);
    assert.equal(await nickname.isEnabled(), true);
    await shot("nickname");
    await press(close);
    assert(
      await page
        .locator("header")
        .evaluate((el) => el.scrollWidth <= el.clientWidth),
      "header fits",
    );
    const board = page.locator(".stage");
    async function drag(name, x, y) {
      const rect = await board.boundingBox();
      const el = shelf(name);
      if (width !== 390)
        return el.dragTo(board, {
          targetPosition: { x: x * rect.width, y: y * rect.height },
          steps: 14,
        });
      const start = await el.boundingBox(),
        client = await page.context().newCDPSession(page);
      const point = {
        x: start.x + start.width / 2,
        y: start.y + start.height / 2,
      };
      await client.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [point],
      });
      await client.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [
          { x: rect.x + rect.width * x, y: rect.y + rect.height * y },
        ],
      });
      await client.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
      await client.detach();
    }
    await drag("Fire", 0.24, 0.25);
    await drag("Water", 0.72, 0.32);
    await drag("Stone", 0.22, 0.71);
    await drag("Spark", 0.74, 0.78);
    assert.equal(await pieces.count(), 4, "four free placements");
    assert.equal(calls, 0);
    for (const tile of [shelf("Stone"), chip("Stone")]) {
      assert(
        await tile.locator("svg[data-stone]").isVisible(),
        "Stone icon visible",
      );
    }
    await shot("placing");
    const stone = await chip("Stone").boundingBox();
    await drag("Fire", 0.5, 0.9);
    assert.equal(await pieces.count(), 5);
    await page
      .locator(".piece")
      .last()
      .dragTo(page.locator("aside"), { steps: 10 });
    assert.equal(await pieces.count(), 4);
    assert.equal(calls, 0);
    await chip("Fire").dragTo(chip("Water"), { steps: 12 });
    await chip("Steam").waitFor();
    assert.equal(await pieces.count(), 3);
    assert.deepEqual(await chip("Stone").boundingBox(), stone);
    const quota = () => page.locator(".quota").innerText();
    assert.equal(calls, 1);
    assert.match(await quota(), /^14\s*\/15/);
    fail = true;
    await press(chip("Spark"));
    await press(chip("Steam"));
    await page.getByRole("alert").waitFor();
    assert.equal(await pieces.count(), 3);
    assert.equal(calls, 2);
    assert.match(await quota(), /^14\s*\/15/, "refund");
    fail = false;
    full = true;
    await board.click({ position: { x: 8, y: 10 } });
    await press(shelf("Fire"));
    await press(shelf("Water"));
    await page.waitForSelector(".daily");
    await page.waitForSelector(".result");
    assert.equal(await pieces.count(), 4);
    await page.getByText(/Dragon \+ \?/).waitFor();
    await page.getByText(/Borrowed today/).waitFor();
    assert.equal(
      await page
        .locator("aside .tile")
        .getByText("Dragon", { exact: true })
        .count(),
      0,
      "borrowed ingredient stays out of book",
    );
    await shot("playing");
    const x = chip("Stone");
    await x.focus();
    await page.keyboard.press("Delete");
    await x.waitFor({ state: "detached" });
    assert.equal(await pieces.count(), 3);
    await page
      .getByRole("button", { name: "Clear board", exact: true })
      .click();
    assert.equal(await pieces.count(), 0);
    assert.equal(calls, 3);
    assert.match(await quota(), /^14\s*\/15/, "free repeat");
    await page.getByRole("searchbox").fill("lava");
    assert.equal(await page.locator("aside .tile").count(), 2);
    await page.getByRole("searchbox").fill("");
    assert.equal(
      await page.locator("body").evaluate((node) => node.scrollWidth),
      width,
    );
    ownsDaily = true;
    first = true;
    mintJob = { status: "failed", enabled: true };
    await press(shelf("Fire"));
    await press(shelf("Water"));
    await page.waitForSelector(".win");
    await page.locator(".win h2").filter({ hasText: "WORLD FIRST" }).waitFor();
    assert.equal(await page.locator(".win p").count(), 0);
    assert.equal(await page.locator(".win .claimNft").count(), 0);
    async function checkMint(selector, expected) {
      const label = page.locator(selector);
      await label.filter({ hasNotText: "Checking mint" }).waitFor();
      assert.equal(await label.innerText(), expected);
      assert.equal(await label.locator("a").count(), 0);
    }
    await checkMint(
      ".win .mint",
      (process.env.NEXT_PUBLIC_KUB_CHAIN_ID === "96"
        ? "KUB Mainnet"
        : "KUB Testnet") + " · Mint failed",
    );
    const keep = page.getByText("Keep playing");
    const bounds = await keep.boundingBox();
    assert(bounds && bounds.y + bounds.height <= page.viewportSize().height);
    await shot("world-first");
    await keep.click();
    await checkMint(".tools .mint", "Steam · Mint failed");
    await page.getByText(/In your book/).waitFor();
    assert.equal(
      await page
        .locator("aside .tile")
        .getByText("Dragon", { exact: true })
        .count(),
      1,
      "owned daily ingredient stays in book",
    );
    await page.getByRole("searchbox").fill("Dragon");
    assert.equal(
      await page.locator("aside .tile").count(),
      2,
      "Dragon and Ice Dragon searchable",
    );
    await page.getByRole("searchbox").fill("");
    if (width === 390) {
      await press(page.locator("button.bookTitle"));
      const library = page.locator(".library");
      const box = await library.boundingBox();
      const client = await page.context().newCDPSession(page);
      for (const offset of [0, 20, 60, 100, 150]) {
        await client.send("Input.dispatchTouchEvent", {
          type: offset ? "touchMove" : "touchStart",
          touchPoints: [{ x: box.x + 45, y: box.y + 172 - offset }],
        });
      }
      await client.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
      await client.detach();
      await page.waitForFunction(
        () => document.querySelector(".library").scrollTop > 0,
      );
    }
    first = false;
    mintJob = undefined;
    full = false;
    for (const gesture of ["tap", "drag"]) {
      await page.evaluate(() => localStorage.clear());
      await page.reload();
      const fire = page.locator(".examples .tile").first();
      const before = calls;
      if (gesture === "tap") {
        await press(fire);
        await page.waitForSelector(".handle");
        assert.equal(
          await pieces.count(),
          2,
          "both examples stay on canvas after first tap",
        );
        await press(chip("Water"));
      } else {
        await fire.dragTo(page.locator(".examples .tile").last(), {
          steps: 10,
        });
      }
      await chip("Steam").waitFor();
      assert.equal(await pieces.count(), 1);
      assert.equal(calls, before + 1);
    }
    mintJob = { status: "held", enabled: false };
    await page.reload();
    await checkMint(".tools .mint", "Steam · Sign in with Google to claim");
    uses = [{ id: 16, name: "Lava Cat", emoji: "😼", count: 14 }];
    mintJob = { status: "queued", enabled: false };
    await page.reload();
    await checkMint(".tools .mint", "Steam · Queued");
    const news = page.locator(".news");
    await news.waitFor();
    assert.match(await news.innerText(), /14 new mixes/);
    assert(
      await page.locator("body").evaluate((el) => el.scrollWidth <= innerWidth),
    );
    await shot("news");
    await news.getByRole("button", { name: "Dismiss" }).click();
    await news.waitFor({ state: "detached" });
    await page.reload();
    await page.waitForSelector(".handle");
    assert.equal(await news.count(), 0);
    if (width === 390) {
      await page.addInitScript(() => {
        Object.defineProperty(window, "localStorage", {
          get() {
            throw new DOMException("Blocked", "SecurityError");
          },
        });
      });
      await page.reload();
      await page.waitForSelector(".handle");
      await news.waitFor();
      assert.match(await news.innerText(), /14 new mixes/);
    }
    console.log(
      width,
      "drag, touch, selective fuse, refund, daily, delete, clear, search, world first, failed and queued mints, preview gestures, return to book and news passed",
    );
    await page.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}

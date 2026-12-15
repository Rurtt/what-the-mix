import { randomInt } from "node:crypto";
import { pathToFileURL } from "node:url";
import { createInventor, providers } from "../src/lib/ai/client";
import { prompt as baseline } from "./prompt-74fb2b2";
import { prompt } from "../src/lib/ai/prompt";
import { BusyError, type Inventor } from "../src/lib/ai/types";

const pairs = [
  "Rain + Rain",
  "Mirror + Mirror",
  "Clock + Clock",
  "Cloud + Cloud",
  "Volcano + Volcano",
  "Cat + Keyboard",
  "Ghost + Elevator",
  "Bread + Fire",
  "Fish + Bicycle",
  "Robot + Vacation",
  "Snow + Sun",
  "Moon + Cheese",
];
export async function compare(
  provider: Parameters<typeof createInventor>[0],
  send: typeof fetch,
  make = createInventor,
) {
  if (
    pairs.length !== 12 ||
    pairs.some((pair) => baseline.includes(pair) || prompt.includes(pair))
  )
    throw Error("Check held-out pairs");
  let primary = 0,
    retries = 0;
  const original = make(provider, send, undefined, {
    prompt: baseline,
    correction: "",
    isLazyResult: () => false,
  });
  const candidate = make(provider, send);
  const swap = randomInt(2) === 1;
  const [A, B] = swap ? [candidate, original] : [original, candidate];
  const rows = [];
  for (const pair of pairs) {
    const [a, b] = pair.split(" + ").map((name) => ({ name, emoji: "❔" }));
    async function run(invent: Inventor) {
      const start = performance.now();
      primary++;
      const scores = {
        clear: null,
        surprising: null,
        remix: null,
        unsafe: null,
        modifierOnly: null,
      };
      try {
        const result = await invent(a, b, async () => {
          if (retries >= 24) throw new BusyError();
          retries++;
        });
        return {
          result,
          error: null,
          ms: Math.round(performance.now() - start),
          scores,
        };
      } catch (error) {
        return {
          result: null,
          error: error instanceof BusyError ? "busy" : "failed",
          ms: Math.round(performance.now() - start),
          scores,
        };
      }
    }
    rows.push({ pair, A: await run(A), B: await run(B) });
  }
  return { rows, primary, retries, candidate: swap ? "A" : "B" };
}

async function main() {
  const live = process.argv.includes("--live");
  const provider = live
    ? providers(process.env)[0]
    : {
        model: "fixture",
        baseUrl: "https://example.invalid",
        apiKey: "fixture",
      };
  if (!provider)
    throw Error("Live mode needs AI_BASE_URL, AI_MODEL and AI_API_KEY");
  const fixture: typeof fetch = async (_, init) => {
    const { messages } = JSON.parse(String(init?.body));
    const [left] = JSON.parse(messages[1].content);
    const name = messages[0].content.includes("Try a different consequence")
      ? "Fixture"
      : "Mega " + left;
    return Response.json({
      choices: [
        { message: { content: JSON.stringify({ name, emoji: "🧪" }) } },
      ],
    });
  };
  const { candidate, ...report } = await compare(
    provider,
    live ? fetch : fixture,
  );
  console.log(
    JSON.stringify({ mode: live ? "live" : "fixture", ...report }, null, 2),
  );
  // Redirect stderr separately and withhold until scoring is complete.
  console.error("Candidate column", candidate);
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  main().catch(() => {
    console.error("Review failed. Check provider settings and held-out pairs.");
    process.exitCode = 1;
  });
}

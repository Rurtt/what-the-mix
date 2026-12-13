import env from "@next/env";
import { appendFile } from "node:fs/promises";
import { getDb } from "../src/lib/db/client";
import { getInventor } from "../src/lib/ai/client";
import { BusyError } from "../src/lib/ai/types";
import { resolveRecipe } from "../src/lib/combine/combine";
import { warmPairs } from "../src/lib/ai/warm";
import { setTimeout as sleep } from "node:timers/promises";
env.loadEnvConfig(process.cwd());
function option(key: string, fallback: number) {
  const index = process.argv.indexOf(key),
    n = index < 0 ? fallback : Number(process.argv[index + 1]);
  if (!Number.isSafeInteger(n) || n < 1) throw Error("Invalid " + key);
  return n;
}
const daily = process.argv.includes("--daily"),
  rpm = option("--rpm", 10),
  db = await getDb(),
  invent = getInventor();
const pairs = await warmPairs(
  db,
  new Date(),
  daily,
  daily ? 5 : option("--limit", 300),
);
let last = 0;
for (const p of pairs) {
  await sleep(Math.max(0, last + 60000 / rpm - Date.now()));
  last = Date.now();
  try {
    const { element } = await resolveRecipe(
      db,
      { invent, now: () => new Date() },
      p.a,
      p.b,
    );
    const line = [p.left_name, p.right_name, element.name, element.emoji].join(
      ",",
    );
    await appendFile("warm-review.csv", line + "\n");
    console.log(line);
  } catch (e) {
    if (e instanceof BusyError) {
      console.warn("AI budget or rate limit reached");
      break;
    }
    throw e;
  }
}

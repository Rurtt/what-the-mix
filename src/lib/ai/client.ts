import { GAME } from "@/config/game";
import { InventError, BusyError, type Inventor } from "./types";
import { prompt, correction } from "./prompt";
import { isLazyResult } from "./surprise";
import { parseInvention } from "./validate";
import { fakeInventor } from "./fake";
type Provider = { model: string; apiKey: string; baseUrl: string };
export function createInventor(
  env: Provider,
  fetchFn = fetch,
  timeoutMs: number = GAME.AI_TIMEOUT_MS,
  rules = { prompt, correction, isLazyResult },
): Inventor {
  return async (a, b, beforeRetry) => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const deadline = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        controller.abort();
        reject(new InventError());
      }, timeoutMs);
    });
    try {
      for (let attempt = 0; attempt < 2; attempt++) {
        if (attempt) await Promise.race([beforeRetry?.(), deadline]);
        const r = await Promise.race([
          fetchFn(env.baseUrl.replace(/\/$/, "") + "/chat/completions", {
            method: "POST",
            signal: controller.signal,
            headers: {
              Authorization: "Bearer " + env.apiKey,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model: env.model,
              // Flash-Lite answers by loose word association without this.
              // Other providers may reject the field.
              ...(env.model.startsWith("gemini-") && {
                reasoning_effort: "low",
              }),
              messages: [
                {
                  role: "system",
                  content:
                    attempt && rules.correction
                      ? rules.prompt + "\n" + rules.correction
                      : rules.prompt,
                },
                { role: "user", content: JSON.stringify([a.name, b.name]) },
              ],
            }),
          }),
          deadline,
        ]);
        if (r.status === 429) throw new BusyError();
        if (!r.ok) throw new InventError();
        const body = await Promise.race([r.json(), deadline]);
        const parsed = parseInvention(body?.choices?.[0]?.message?.content);
        if (parsed && !rules.isLazyResult(a.name, b.name, parsed.name))
          return parsed;
      }
      throw new InventError();
    } catch (e) {
      if (e instanceof BusyError) throw e;
      throw new InventError("Invention failed");
    } finally {
      clearTimeout(timer);
    }
  };
}
/** Try each provider in order. All of them share one AI_TIMEOUT_MS deadline. */
export function createFailover(list: Provider[], fetchFn = fetch): Inventor {
  return async (a, b, beforeRetry) => {
    const end = Date.now() + GAME.AI_TIMEOUT_MS;
    let failure = new InventError("AI is not configured");
    for (const [i, provider] of list.entries()) {
      // Every extra provider call counts against the shared daily budget.
      if (i) await beforeRetry?.();
      const left = end - Date.now();
      if (left <= 0) break;
      const limit =
        i === list.length - 1 ? left : Math.min(left, GAME.AI_FAILOVER_MS);
      try {
        return await createInventor(provider, fetchFn, limit)(
          a,
          b,
          beforeRetry,
        );
      } catch (e) {
        if (!(e instanceof InventError)) throw e;
        failure = e;
      }
    }
    throw failure;
  };
}
/** AI_API_KEY, then AI_API_KEY_2 to _9. Backups reuse the main URL and model unless they set their own. */
export function providers(env: Record<string, string | undefined>): Provider[] {
  const { AI_BASE_URL: mainUrl, AI_MODEL: mainModel } = env;
  if (!mainUrl || mainUrl === "fake") return [];
  return ["", "_2", "_3", "_4", "_5", "_6", "_7", "_8", "_9"].flatMap((n) => {
    const apiKey = env["AI_API_KEY" + n],
      ownUrl = env["AI_BASE_URL" + n],
      // A different provider needs its own model name.
      model = env["AI_MODEL" + n] || (ownUrl && n ? undefined : mainModel);
    return apiKey && model
      ? [{ baseUrl: ownUrl || mainUrl, model, apiKey }]
      : [];
  });
}
export function getInventor(): Inventor {
  const list = providers(process.env);
  if (list.length) return createFailover(list);
  // Never persist placeholders in the shared world. Fail lazily so cached
  // recipes still work and unknown pairs follow normal refund handling.
  if (process.env.DATABASE_URL || process.env.NODE_ENV === "production")
    return async () => {
      throw new InventError("AI is not configured");
    };
  return fakeInventor;
}

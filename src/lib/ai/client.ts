import { GAME } from "@/config/game";
import { InventError, BusyError, type Inventor } from "./types";
import { prompt } from "./prompt";
import { parseInvention } from "./validate";
import { fakeInventor } from "./fake";
export function createInventor(
  env: { model: string; apiKey: string; baseUrl: string },
  fetchFn = fetch,
): Inventor {
  return async (a, b, beforeRetry) => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const deadline = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        controller.abort();
        reject(new InventError());
      }, GAME.AI_TIMEOUT_MS);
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
                { role: "system", content: prompt },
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
        if (parsed) return parsed;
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
export function getInventor(): Inventor {
  const {
    AI_BASE_URL: baseUrl,
    AI_MODEL: model,
    AI_API_KEY: apiKey,
  } = process.env;
  if (baseUrl && baseUrl !== "fake" && model && apiKey)
    return createInventor({ baseUrl, model, apiKey });
  // Never persist placeholders in the shared world. Fail lazily so cached
  // recipes still work and unknown pairs follow normal refund handling.
  if (process.env.DATABASE_URL || process.env.NODE_ENV === "production")
    return async () => {
      throw new InventError("AI is not configured");
    };
  return fakeInventor;
}

import { expect, test, vi } from "vitest";
import { compare } from "../scripts/review-recipes";

test("offline comparison caps attempts, counts failures and hides provider errors", async () => {
  const send = vi.fn(async () =>
    Response.json({ choices: [{ message: { content: "{}" } }] }),
  );
  const provider = {
    apiKey: "private-test-key",
    model: "fixture",
    baseUrl: "https://example.test",
  };
  const report = await compare(provider, send);
  expect(report.rows).toHaveLength(12);
  expect(report.primary).toBe(24);
  expect(report.retries).toBe(24);
  expect(send).toHaveBeenCalledTimes(48);
  expect(report.rows.every((row) => row.A.error && row.B.error)).toBe(true);
  expect(JSON.stringify(report)).not.toContain(provider.apiKey);
});

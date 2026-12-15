import { test, expect, vi } from "vitest";
import { networkFor, kub } from "@/lib/chain/kub";
import { settings } from "@/lib/chain/pack";
test("default rehearsal, explicit production, unknown chains fail closed", () => {
  expect(networkFor(undefined).id).toBe(25925);
  expect(networkFor("96").id).toBe(96);
  expect(() => networkFor("1")).toThrow();
});
test("charge exactly 0.004 USDT and bind checkout to active chain", () => {
  try {
    for (const [key, v] of Object.entries({
      USDT_ADDRESS: "0x" + "1".repeat(40),
      PACK_CHECKOUT: "0x" + "2".repeat(40),
      PACK_TREASURY: "0x" + "3".repeat(40),
      ENABLE_USDT: "true",
      PACK_PRICE_UNITS: "1000000",
    }))
      vi.stubEnv(key, v);
    expect(() => settings()).toThrow();
    vi.stubEnv("PACK_PRICE_UNITS", "4000");
    expect(settings().amount).toBe("4000");
    expect(settings().scope.startsWith(kub.id + ":")).toBe(true);
  } finally {
    vi.unstubAllEnvs();
  }
});

import { test, expect } from "vitest";
import { validMemo, MEMO } from "@/lib/chain/foil";
test("requires exact signed memo and successful execution", () => {
  const tx = {
    meta: { err: null },
    transaction: {
      message: {
        accountKeys: [{ pubkey: "abc", signer: true }],
        instructions: [{ programId: MEMO, parsed: "proof" }],
      },
    },
  };
  expect(validMemo(tx, "abc", "proof")).toBe(true);
  expect(validMemo(tx, "abc", "other")).toBe(false);
  expect(validMemo(tx, "bob", "proof")).toBe(false);
  expect(validMemo({ ...tx, meta: { err: 1 } }, "abc", "proof")).toBe(false);
});

import { test, expect } from "vitest";
import { kub } from "@/lib/chain/kub";
import { loginMessage } from "@/lib/auth/message";
test("chain 96 login invalidates testnet signatures", () => {
  expect(kub.id).toBe(96);
  expect(
    loginMessage({ address: "0x01", origin: "local", nonce: "nonce" }),
  ).toContain("KUB Mainnet 96");
});

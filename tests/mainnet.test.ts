import { test, expect } from "vitest";
import { kub } from "@/lib/chain/kub";
import { loginMessage } from "@/lib/auth/message";
test("login binds active chain", () => {
  expect([96, 25925]).toContain(kub.id);
  expect(
    loginMessage({ address: "0x01", origin: "local", nonce: "nonce" }),
  ).toContain(kub.name + " " + kub.id);
});

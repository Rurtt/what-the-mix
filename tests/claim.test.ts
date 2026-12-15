import { test, expect, vi } from "vitest";
import { claimWithGoogle } from "@/lib/client/claim";
const signer = {
  address: "0x0000000000000000000000000000000000000001" as const,
  signMessage: async () => "0x" as const,
  idToken: "t",
};
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
function deps(over: Partial<Parameters<typeof claimWithGoogle>[0]> = {}) {
  return {
    getSigner: vi.fn(async () => signer),
    link: vi.fn(async () => ({ linked: true })),
    login: vi.fn(async () => {}),
    isGuest: () => true,
    timeoutMs: 20,
    ...over,
  };
}
test("slow link after Google connects is not a timeout", async () => {
  const d = deps({
    link: vi.fn(async () => {
      await wait(50);
      return { linked: true };
    }),
  });
  expect(await claimWithGoogle(d)).toBe("linked");
});
test("slow Google popup times out and never links", async () => {
  const d = deps({
    getSigner: vi.fn(async () => {
      await wait(50);
      return signer;
    }),
  });
  expect(await claimWithGoogle(d)).toBe("timeout");
  await wait(60);
  expect(d.link).not.toHaveBeenCalled();
  expect(d.login).not.toHaveBeenCalled();
});
test("409 from link means an earlier click already linked", async () => {
  const d = deps({
    link: vi.fn(async () => {
      throw Error("Link conflict");
    }),
  });
  expect(await claimWithGoogle(d)).toBe("already_linked");
});
test("google_has_progress passes through", async () => {
  const d = deps({
    link: vi.fn(async () => ({
      linked: false,
      reason: "google_has_progress" as const,
    })),
  });
  expect(await claimWithGoogle(d)).toBe("google_has_progress");
});
test("non-guest logs in instead of linking", async () => {
  const d = deps({ isGuest: () => false });
  expect(await claimWithGoogle(d)).toBe("logged_in");
  expect(d.login).toHaveBeenCalledWith(signer);
  expect(d.link).not.toHaveBeenCalled();
});
test("other failures are reported as failed", async () => {
  const d = deps({
    getSigner: vi.fn(async () => {
      throw Error("popup closed");
    }),
  });
  expect(await claimWithGoogle(d)).toBe("failed");
});

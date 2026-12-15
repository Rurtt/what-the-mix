import { test, expect, vi } from "vitest";
import { getWeb3AuthSigner, fromProvider } from "@/lib/auth/web3authSigner";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { hexToString, verifyMessage } from "viem";
test("without ID fails immediately", async () => {
  vi.stubEnv("NEXT_PUBLIC_WEB3AUTH_CLIENT_ID", "");
  await expect(getWeb3AuthSigner()).rejects.toThrow();
  vi.unstubAllEnvs();
});
test("reject different chain, verify EOA personal sign", async () => {
  const account = privateKeyToAccount(generatePrivateKey());
  const signer = await fromProvider({
    request: async ({ method, params }) =>
      method === "eth_chainId"
        ? "0x60"
        : method === "eth_accounts"
          ? [account.address]
          : account.signMessage({
              message: hexToString(params![0] as `0x${string}`),
            }),
  });
  const signature = await signer.signMessage("guest is separate");
  expect(
    await verifyMessage({
      address: account.address,
      signature,
      message: "guest is separate",
    }),
  ).toBe(true);
  await expect(
    fromProvider({ request: async () => "0x6545" }),
  ).rejects.toThrow();
});

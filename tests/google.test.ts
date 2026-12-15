import { kub } from "@/lib/chain/kub";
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
        ? "0x" + kub.id.toString(16)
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
    fromProvider({ request: async () => (kub.id === 96 ? "0x6545" : "0x60") }),
  ).rejects.toThrow();
});
test("getWeb3AuthSigner result carries idToken from getAuthTokenInfo", async () => {
  const account = privateKeyToAccount(generatePrivateKey());
  const getAuthTokenInfo = vi.fn(async () => ({ idToken: "id.token.jwt" }));
  const configured = vi.fn();
  vi.doMock("@web3auth/modal", () => ({
    WALLET_CONNECTORS: { AUTH: "auth" },
    WEB3AUTH_NETWORK: {
      SAPPHIRE_MAINNET: "sapphire_mainnet",
      SAPPHIRE_DEVNET: "sapphire_devnet",
    },
    Web3Auth: class {
      constructor(options: unknown) {
        configured(options);
      }
      connected = true;
      connection = {
        ethereumProvider: {
          request: async ({ method }: { method: string }) =>
            method === "eth_chainId"
              ? "0x" + kub.id.toString(16)
              : [account.address],
        },
      };
      init = async () => {};
      getAuthTokenInfo = getAuthTokenInfo;
    },
  }));
  vi.stubEnv("NEXT_PUBLIC_WEB3AUTH_CLIENT_ID", "client");
  vi.stubGlobal("location", { origin: "http://127.0.0.1:3000" });
  vi.resetModules();
  const { getWeb3AuthSigner: fresh } =
    await import("@/lib/auth/web3authSigner");
  const signer = await fresh();
  expect(configured).toHaveBeenCalledWith(
    expect.objectContaining({
      clientId: "client",
      web3AuthNetwork:
        kub.id === 25925 ? "sapphire_devnet" : "sapphire_mainnet",
      defaultChainId: "0x" + kub.id.toString(16),
    }),
  );
  expect(signer.address).toBe(account.address);
  expect(signer.idToken).toBe("id.token.jwt");
  expect(getAuthTokenInfo).toHaveBeenCalled();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.doUnmock("@web3auth/modal");
});

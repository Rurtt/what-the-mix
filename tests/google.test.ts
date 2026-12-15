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
    CONNECTOR_STATUS: {},
    CONNECTOR_EVENTS: {},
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

test("waits for auth connector after init, then opens Google exactly once", async () => {
  const { EventEmitter } = await import("node:events");
  const original = vi.fn(async () => {
    throw Error("popup closed");
  });
  const connector = Object.assign(new EventEmitter(), {
    status: "not_ready",
    connect: original,
  });
  const init = vi.fn(async () => {});
  const connectTo = vi.fn(async () => ({
    ethereumProvider: {
      request: async ({ method }: { method: string }) =>
        method === "eth_chainId"
          ? "0x" + kub.id.toString(16)
          : ["0x0000000000000000000000000000000000000001"],
    },
  }));
  vi.doMock("@web3auth/modal", () => ({
    WALLET_CONNECTORS: { AUTH: "auth" },
    WEB3AUTH_NETWORK: {
      SAPPHIRE_DEVNET: "sapphire_devnet",
      SAPPHIRE_MAINNET: "sapphire_mainnet",
    },
    CONNECTOR_STATUS: { NOT_READY: "not_ready", READY: "ready" },
    CONNECTOR_EVENTS: { READY: "ready", ERRORED: "errored" },
    Web3Auth: class {
      init = init;
      getConnector = () => connector;
      connectTo = connectTo;
      getAuthTokenInfo = async () => ({ idToken: "fixture" });
    },
  }));
  vi.stubEnv("NEXT_PUBLIC_WEB3AUTH_CLIENT_ID", "client");
  vi.stubGlobal("location", { origin: "http://localhost:3000" });
  vi.resetModules();
  try {
    const { getWeb3AuthSigner } = await import("@/lib/auth/web3authSigner");
    const login = getWeb3AuthSigner();
    await vi.waitFor(() => expect(init).toHaveBeenCalledOnce());
    expect(connectTo).not.toHaveBeenCalled();
    connector.status = "ready";
    connector.emit("ready");
    expect((await login).idToken).toBe("fixture");
    expect(connector.connect).toBe(original);
    expect(connectTo).toHaveBeenCalledExactlyOnceWith("auth", {
      authConnection: "google",
    });
    expect(
      connector.listenerCount("ready") + connector.listenerCount("errored"),
    ).toBe(0);
    vi.resetModules();
    const retry = await import("@/lib/auth/web3authSigner");
    connectTo.mockImplementationOnce(() => {
      void connector.connect();
      return new Promise(() => {});
    });
    await expect(retry.getWeb3AuthSigner()).rejects.toThrow("popup closed");
    expect(connector.connect).toBe(original);
  } finally {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.doUnmock("@web3auth/modal");
  }
});

test.each([false, true])(
  "waits for provider when cached connected flag is %s without launching another popup",
  async (cached) => {
    const { EventEmitter } = await import("node:events");
    const auth = Object.assign(new EventEmitter(), { status: "not_ready" });
    const connectTo = vi.fn();
    class Wallet extends EventEmitter {
      connected = cached;
      get connection() {
        return auth.status === "connected" ? this.restored : null;
      }
      restored = {
        ethereumProvider: {
          request: async ({ method }: { method: string }) =>
            method === "eth_chainId"
              ? "0x" + kub.id.toString(16)
              : ["0x0000000000000000000000000000000000000001"],
        },
      };
      getConnector = () => auth;
      connectTo = connectTo;
      getAuthTokenInfo = async () => ({ idToken: "restored" });
      async init() {
        setTimeout(() => {
          auth.status = "ready";
          auth.emit("ready");
          auth.status = "connecting";
          setTimeout(() => {
            auth.status = "connected";
            this.connected = true;
            this.emit("connected");
          }, 20);
        }, 5);
      }
    }
    vi.doMock("@web3auth/modal", () => ({
      Web3Auth: Wallet,
      WALLET_CONNECTORS: { AUTH: "auth" },
      WEB3AUTH_NETWORK: {
        SAPPHIRE_DEVNET: "sapphire_devnet",
        SAPPHIRE_MAINNET: "sapphire_mainnet",
      },
      CONNECTOR_STATUS: {
        NOT_READY: "not_ready",
        READY: "ready",
        CONNECTING: "connecting",
        CONNECTED: "connected",
      },
      CONNECTOR_EVENTS: {
        READY: "ready",
        CONNECTED: "connected",
        ERRORED: "errored",
        REHYDRATION_ERROR: "rehydration_error",
      },
    }));
    vi.stubEnv("NEXT_PUBLIC_WEB3AUTH_CLIENT_ID", "client");
    vi.stubGlobal("location", { origin: "http://localhost:3000" });
    vi.resetModules();
    try {
      const { getWeb3AuthSigner } = await import("@/lib/auth/web3authSigner");
      expect((await getWeb3AuthSigner()).idToken).toBe("restored");
      expect(connectTo).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllEnvs();
      vi.unstubAllGlobals();
      vi.doUnmock("@web3auth/modal");
    }
  },
);

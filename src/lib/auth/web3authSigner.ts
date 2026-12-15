import { isAddress, isHex, toHex } from "viem";
import type { Signer } from "./guestWallet";
import { kub, testnet } from "../chain/kub";
type Provider = {
  request: (args: { method: string; params?: string[] }) => Promise<unknown>;
};
export async function fromProvider(provider: Provider): Promise<Signer> {
  if (Number(await provider.request({ method: "eth_chainId" })) !== kub.id)
    throw Error(kub.name + " required");
  const accounts = await provider.request({ method: "eth_accounts" });
  if (!Array.isArray(accounts) || !isAddress(accounts[0]))
    throw Error("Missing wallet");
  const address = accounts[0];
  return {
    address,
    async signMessage(message) {
      const result = await provider.request({
        method: "personal_sign",
        params: [toHex(message), address],
      });
      if (!isHex(result)) throw Error("Signature rejected");
      return result;
    },
  };
}
let connectionPromise: ReturnType<typeof connectWallet> | undefined;
function connection() {
  return (connectionPromise ??= connectWallet().catch((error) => {
    connectionPromise = undefined;
    throw error;
  }));
}
export async function paymentProvider() {
  return (await connection()).provider;
}
let initPromise: ReturnType<typeof initWallet> | undefined;
function initialised() {
  return (initPromise ??= initWallet().catch((error) => {
    initPromise = undefined;
    throw error;
  }));
}
/** Load and init Web3Auth before the tap, so the Google popup opens directly from the user's gesture (Safari blocks late popups). */
export function prewarm() {
  if (process.env.NEXT_PUBLIC_WEB3AUTH_CLIENT_ID)
    void initialised().catch(() => undefined);
}
async function initWallet() {
  const clientId = process.env.NEXT_PUBLIC_WEB3AUTH_CLIENT_ID;
  if (!clientId) throw Error("Google disabled");
  const {
    Web3Auth,
    WALLET_CONNECTORS,
    WEB3AUTH_NETWORK,
    CONNECTOR_STATUS,
    CONNECTOR_EVENTS,
  } = await import("@web3auth/modal");
  const wallet = new Web3Auth({
    clientId,
    // The client ID is a Devnet project; demo Mainnet build can force Devnet auth.
    web3AuthNetwork:
      testnet || process.env.NEXT_PUBLIC_WEB3AUTH_NETWORK === "sapphire_devnet"
      ? WEB3AUTH_NETWORK.SAPPHIRE_DEVNET
      : WEB3AUTH_NETWORK.SAPPHIRE_MAINNET,
    defaultChainId: toHex(kub.id),
    chains: [
      {
        chainNamespace: "eip155",
        chainId: toHex(kub.id),
        rpcTarget: kub.rpcUrls.default.http[0],
        displayName: kub.name,
        blockExplorerUrl: kub.blockExplorers.default.url,
        ticker: kub.nativeCurrency.symbol,
        tickerName: kub.nativeCurrency.name,
        decimals: 18,
        logo: location.origin + "/icon.svg",
      },
    ],
    multiInjectedProviderDiscovery: false,
  });
  const init = AbortSignal.timeout(15000);
  await wallet.init({ signal: init });
  init.throwIfAborted();
  return { wallet, WALLET_CONNECTORS, CONNECTOR_STATUS, CONNECTOR_EVENTS };
}
async function connectWallet() {
  const { wallet, WALLET_CONNECTORS, CONNECTOR_STATUS, CONNECTOR_EVENTS } =
    await initialised();
  const signal = AbortSignal.timeout(15000);
  // Modal init returns while the in-app connector is still loading its iframe.
  let connection = wallet.connection;
  // Cached connector names can set connected before a provider exists.
  if (!connection?.ethereumProvider) {
    const auth = wallet.getConnector(WALLET_CONNECTORS.AUTH);
    if (!auth) throw Error("Google connector unavailable");
    if (auth.status === CONNECTOR_STATUS.NOT_READY) {
      await new Promise<void>((resolve, reject) => {
        const cleanup = () => {
          auth.removeListener(CONNECTOR_EVENTS.READY, ready);
          auth.removeListener(CONNECTOR_EVENTS.ERRORED, failed);
          signal.removeEventListener("abort", failed);
        };
        const ready = () => {
          cleanup();
          resolve();
        };
        const failed = () => {
          cleanup();
          reject(Error("Google connector failed to initialize"));
        };
        auth.on(CONNECTOR_EVENTS.READY, ready);
        auth.on(CONNECTOR_EVENTS.ERRORED, failed);
        signal.addEventListener("abort", failed, { once: true });
      });
    }
    // A cached session starts reconnecting immediately after READY. The wallet
    // publishes CONNECTED once its primary provider is available.
    if (
      !wallet.connection?.ethereumProvider &&
      (auth.status === CONNECTOR_STATUS.CONNECTING ||
        auth.status === CONNECTOR_STATUS.CONNECTED)
    ) {
      await new Promise<void>((resolve, reject) => {
        const cleanup = () => {
          wallet.removeListener(CONNECTOR_EVENTS.CONNECTED, restored);
          wallet.removeListener(CONNECTOR_EVENTS.ERRORED, failed);
          wallet.removeListener(CONNECTOR_EVENTS.REHYDRATION_ERROR, failed);
          signal.removeEventListener("abort", failed);
        };
        const restored = () => {
          cleanup();
          resolve();
        };
        const failed = () => {
          cleanup();
          reject(Error("Google session restore failed"));
        };
        signal.throwIfAborted();
        wallet.on(CONNECTOR_EVENTS.CONNECTED, restored);
        wallet.on(CONNECTOR_EVENTS.ERRORED, failed);
        wallet.on(CONNECTOR_EVENTS.REHYDRATION_ERROR, failed);
        signal.addEventListener("abort", failed, { once: true });
      });
    }
    connection = wallet.connection;
    if (!connection?.ethereumProvider && auth.status !== CONNECTOR_STATUS.READY)
      throw Error("Google connector unavailable");

    if (!connection?.ethereumProvider) {
      // SDK 11.5 connectTo listens for ERRORED but drops the connector promise.
      // Observe both failure paths on this instance only, including popup cancellation.
      const original = auth.connect;
      try {
        connection = await new Promise<
          Awaited<ReturnType<typeof wallet.connectTo>>
        >((resolve, reject) => {
          auth.connect = (params) => {
            const pending = original.call(auth, params);
            void pending.catch(reject);
            return pending;
          };
          wallet
            .connectTo(WALLET_CONNECTORS.AUTH, { authConnection: "google" })
            .then(resolve, reject);
        });
      } finally {
        auth.connect = original;
      }
    }
  }
  const provider = connection?.ethereumProvider;
  if (!provider) throw Error("No EOA");
  return { provider, wallet };
}
/** Google signer plus the Web3Auth idToken the server verifies to mark the account google. */
export async function getWeb3AuthSigner(): Promise<
  Signer & { idToken: string }
> {
  const { provider, wallet } = await connection();
  const signer = await fromProvider({
    request: (args) => provider.request(args),
  });
  const { idToken } = await wallet.getAuthTokenInfo();
  if (!idToken) throw Error("Missing Google token");
  return { ...signer, idToken };
}

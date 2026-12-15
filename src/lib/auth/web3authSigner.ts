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
async function connectWallet() {
  const clientId = process.env.NEXT_PUBLIC_WEB3AUTH_CLIENT_ID;
  if (!clientId) throw Error("Google disabled");
  const { Web3Auth, WALLET_CONNECTORS, WEB3AUTH_NETWORK } =
    await import("@web3auth/modal");
  const wallet = new Web3Auth({
    clientId,
    web3AuthNetwork: testnet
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
  await wallet.init({ signal: AbortSignal.timeout(10000) });
  const connection = wallet.connected
    ? wallet.connection
    : await wallet.connectTo(WALLET_CONNECTORS.AUTH, {
        authConnection: "google",
      });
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

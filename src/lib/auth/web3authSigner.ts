import { isAddress, isHex, toHex } from "viem";
import type { Signer } from "./guestWallet";
type Provider = {
  request: (args: { method: string; params?: string[] }) => Promise<unknown>;
};
export async function fromProvider(provider: Provider): Promise<Signer> {
  if (Number(await provider.request({ method: "eth_chainId" })) !== 25925)
    throw Error("KUB testnet required");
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
export async function getWeb3AuthSigner(): Promise<Signer> {
  const clientId = process.env.NEXT_PUBLIC_WEB3AUTH_CLIENT_ID;
  if (!clientId) throw Error("Google disabled");
  const { Web3Auth, WALLET_CONNECTORS, WEB3AUTH_NETWORK } =
    await import("@web3auth/modal");
  const wallet = new Web3Auth({
    clientId,
    web3AuthNetwork: WEB3AUTH_NETWORK.SAPPHIRE_DEVNET,
    defaultChainId: "0x6545",
    chains: [
      {
        chainNamespace: "eip155",
        chainId: "0x6545",
        rpcTarget: "https://rpc-testnet.bitkubchain.io",
        displayName: "KUB Testnet",
        blockExplorerUrl: "https://testnet.kubscan.com",
        ticker: "tKUB",
        tickerName: "Test KUB",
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
  return fromProvider({ request: (args) => provider.request(args) });
}

import { formatUnits, defineChain, keccak256, toBytes } from "viem";
export const mainnet = defineChain({
  id: 96,
  name: "KUB Mainnet",
  nativeCurrency: { name: "KUB", symbol: "KUB", decimals: 18 },
  rpcUrls: {
    default: {
      http: ["https://rpc.bitkubchain.io", "https://rpc.kubchain.io"],
    },
  },
  blockExplorers: {
    default: { name: "KUB Scan", url: "https://www.kubscan.com" },
  },
});
export const rehearsal = defineChain({
  id: 25925,
  name: "KUB Testnet",
  nativeCurrency: { name: "Test KUB", symbol: "tKUB", decimals: 18 },
  rpcUrls: { default: { http: ["https://rpc-testnet.bitkubchain.io"] } },
  blockExplorers: {
    default: { name: "KUB Scan", url: "https://testnet.kubscan.com" },
  },
});
export const itemKey = (slug: string) => keccak256(toBytes(slug));

export function networkFor(id: string | undefined) {
  if (id === undefined || id === "25925") return rehearsal;
  if (id === "96") return mainnet;
  throw Error("Unknown KUB network");
}
export const kub = networkFor(process.env.NEXT_PUBLIC_KUB_CHAIN_ID);
export const testnet = kub.id === 25925;
export const explorer = kub.blockExplorers.default.url;
export const solCluster = testnet ? "devnet" : "mainnet-beta";
export const solEndpoint = "https://api." + solCluster + ".solana.com";
export const solGenesis = testnet
  ? "EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG"
  : "5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d";
export const packUnits = "4000";
export const packPrice = formatUnits(BigInt(packUnits), 6);
export const currency = testnet ? "mock USDT" : "USDT";

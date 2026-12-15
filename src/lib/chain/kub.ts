import { defineChain, keccak256, toBytes } from "viem";
export const kub = defineChain({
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

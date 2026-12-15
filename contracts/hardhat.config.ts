import toolbox from "@nomicfoundation/hardhat-toolbox-viem";
import { defineConfig, configVariable } from "hardhat/config";
import { createRequire } from "node:module";
export default defineConfig({
  plugins: [toolbox],
  solidity: {
    version: "0.8.28",
    path: createRequire(import.meta.url).resolve("solc/soljson.js"),
    settings: {
      evmVersion: "istanbul",
      optimizer: { enabled: true, runs: 200 },
    },
  },
  networks: {
    kubMainnet: {
      type: "http",
      chainId: 96,
      url: "https://rpc.bitkubchain.io",
      accounts: [configVariable("MINTER_PRIVATE_KEY")],
    },
    kubTestnet: {
      type: "http",
      chainId: 25925,
      url: "https://rpc-testnet.bitkubchain.io",
      accounts: [configVariable("TESTNET_MINTER_PRIVATE_KEY")],
    },
  },
});

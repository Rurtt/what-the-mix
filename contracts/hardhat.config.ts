import toolbox from "@nomicfoundation/hardhat-toolbox-viem";
import { defineConfig, configVariable } from "hardhat/config";
import { createRequire } from "node:module";
export default defineConfig({
  plugins: [toolbox],
  solidity: {
    version: "0.8.28",
    path: createRequire(import.meta.url).resolve("solc/soljson.js"),
    settings: { evmVersion: "cancun", optimizer: { enabled: true, runs: 200 } },
  },
  networks: {
    kubTestnet: {
      type: "http",
      chainId: 25925,
      url: "https://rpc-testnet.bitkubchain.io",
      accounts: [configVariable("MINTER_PRIVATE_KEY")],
    },
  },
});

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const dir = "../src/lib/chain/";
mkdirSync(dir, { recursive: true });
const { abi } = JSON.parse(
  readFileSync("artifacts/contracts/Discovery.sol/Discovery.json", "utf8"),
);
writeFileSync(
  dir + "discoveryAbi.ts",
  "export const discoveryAbi=" + JSON.stringify(abi, null, 2) + " as const;\n",
);

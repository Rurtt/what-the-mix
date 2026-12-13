import { network } from "hardhat";
if (
  process.env.ENABLE_TESTNET_MINT !== "true" ||
  !process.env.NEXT_PUBLIC_APP_URL
)
  throw Error("Testnet deployment disabled");
const { viem } = await network.create("kubTestnet");
if ((await (await viem.getPublicClient()).getChainId()) !== 25925)
  throw Error("Only KUB testnet allowed");
const [minter] = await viem.getWalletClients();
const addr = minter.account.address;
const token = await viem.deployContract("Discovery", [
  addr,
  addr,
  new URL("/api/nft/", process.env.NEXT_PUBLIC_APP_URL).href,
]);
console.log(token.address);

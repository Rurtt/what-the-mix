import { network } from "hardhat";
import { isAddress, zeroAddress, erc20Abi } from "viem";
const id = process.env.NEXT_PUBLIC_KUB_CHAIN_ID ?? "25925",
  name = process.env.DEPLOY_TARGET;
if (
  (id !== "25925" && id !== "96") ||
  !name ||
  process.env["APPROVE_DEPLOY_" + id] !== name ||
  !(
    name === "Discovery" ||
    name === "PackCheckout" ||
    (name === "MockUSDT" && id === "25925")
  )
)
  throw Error("Explicit chain and single contract approval required");
const { viem } = await network.create(
  id === "25925" ? "kubTestnet" : "kubMainnet",
);
const client = await viem.getPublicClient();
if ((await client.getChainId()) !== Number(id)) throw Error("Wrong chain");
const [admin] = await viem.getWalletClients();
const gasPrice = await client.getGasPrice();
if (gasPrice <= 0n) throw Error("Missing gas quote");
const options = { type: "legacy" as const, gasPrice };
function address(raw?: string) {
  if (!raw || !isAddress(raw) || raw === zeroAddress)
    throw Error("Missing address");
  return raw;
}
if (name === "Discovery") {
  const url = new URL("/api/nft/", process.env.NEXT_PUBLIC_APP_URL);
  if (
    url.protocol !== "https:" ||
    url.hostname === "localhost" ||
    /\.(example|invalid|test)$/.test(url.hostname)
  )
    throw Error("Real HTTPS metadata required");
  console.log(
    (
      await viem.deployContract(
        "Discovery",
        [admin.account.address, admin.account.address, url.href],
        options,
      )
    ).address,
  );
} else if (name === "MockUSDT") {
  console.log(
    (
      await viem.deployContract(
        "MockUSDT",
        [address(process.env.TESTNET_BUYER)],
        options,
      )
    ).address,
  );
} else {
  const token = address(process.env.USDT_ADDRESS),
    treasury = address(process.env.PACK_TREASURY);
  if (
    process.env.PACK_PRICE_UNITS !== "4000" ||
    (await client.readContract({
      address: token,
      abi: erc20Abi,
      functionName: "decimals",
    })) !== 6
  )
    throw Error("Require 0.004 USDT with six decimals");
  if (
    id === "25925" &&
    (address(process.env.TESTNET_BUYER).toLowerCase() ===
      treasury.toLowerCase() ||
      (await client.readContract({
        address: token,
        abi: erc20Abi,
        functionName: "symbol",
      })) !== "mUSDT")
  )
    throw Error("Use mock asset and distinct treasury");
  console.log(
    (
      await viem.deployContract(
        "PackCheckout",
        [token, treasury, BigInt(process.env.PACK_PRICE_UNITS)],
        options,
      )
    ).address,
  );
}

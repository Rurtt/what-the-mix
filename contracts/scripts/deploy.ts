import { network } from "hardhat";
import { isAddress, zeroAddress } from "viem";
const name = process.env.DEPLOY_TARGET;
if (
  (name !== "Discovery" && name !== "PackCheckout") ||
  process.env.APPROVE_DEPLOY_96 !== name
)
  throw Error("Explicit single-contract approval required");
const { viem } = await network.create("kubMainnet");
const client = await viem.getPublicClient();
if ((await client.getChainId()) !== 96) throw Error("Wrong chain");
const [admin] = await viem.getWalletClients();
const gasPrice = await client.getGasPrice();
if (gasPrice <= 0n) throw Error("Missing gas quote");
const options = { gasPrice, type: "legacy" as const };
if (name === "Discovery") {
  const base = new URL("/api/nft/", process.env.NEXT_PUBLIC_APP_URL);
  if (base.protocol !== "https:") throw Error("HTTPS required");
  console.log(
    (
      await viem.deployContract(
        "Discovery",
        [admin.account.address, admin.account.address, base.href],
        options,
      )
    ).address,
  );
} else {
  const {
    USDT_ADDRESS: token,
    PACK_TREASURY: treasury,
    PACK_PRICE_UNITS: price,
  } = process.env;
  if (
    !token ||
    !isAddress(token) ||
    !treasury ||
    !isAddress(treasury) ||
    treasury === zeroAddress ||
    !price ||
    BigInt(price) <= 0n ||
    !(await client.getCode({ address: token }))
  )
    throw Error("Unverified checkout settings");
  console.log(
    (
      await viem.deployContract(
        "PackCheckout",
        [token, treasury, BigInt(price)],
        options,
      )
    ).address,
  );
}

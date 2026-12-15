import { test } from "node:test";
import assert from "node:assert/strict";
import { network } from "hardhat";
import { keccak256, toBytes } from "viem";
test("fixed treasury, allowance and order replay", async () => {
  const { viem } = await network.create();
  const [buyer, treasury] = await viem.getWalletClients();
  const asset = await viem.deployContract("TestAsset");
  const shop = await viem.deployContract("PackCheckout", [
    asset.address,
    treasury.account.address,
    25n,
  ]);
  const args = [keccak256(toBytes("order"))] as const;
  await assert.rejects(shop.write.buy(args));
  const rpc = await viem.getPublicClient();
  const approval = await rpc.getTransactionReceipt({
    hash: await asset.write.approve([shop.address, 50n]),
  });
  const purchase = await rpc.getTransactionReceipt({
    hash: await shop.write.buy(args),
  });
  console.log(
    "Local ERC20 approval and purchase gas",
    approval.gasUsed,
    purchase.gasUsed,
  );
  await assert.rejects(shop.write.buy(args));
  assert.equal(await asset.read.balanceOf([treasury.account.address]), 25n);
  assert.equal(
    (await shop.getEvents.PackPurchased({}, { fromBlock: 0n })).length,
    1,
  );
});

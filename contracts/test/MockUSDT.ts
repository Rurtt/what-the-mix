import { test } from "node:test";
import assert from "node:assert/strict";
import { network } from "hardhat";
import { keccak256, toBytes } from "viem";
test("six decimals, empty return, zero reset and one USDT checkout", async () => {
  const { viem } = await network.create();
  const [buyer, treasury] = await viem.getWalletClients();
  const token = await viem.deployContract("MockUSDT", [buyer.account.address]);
  assert.equal(await token.read.decimals(), 6);
  for (const name of ["approve", "transfer", "transferFrom"]) {
    const fn = token.abi.find((i) => i.type === "function" && i.name === name);
    assert.ok(fn && fn.type === "function" && fn.outputs.length === 0);
  }
  const shop = await viem.deployContract("PackCheckout", [
    token.address,
    treasury.account.address,
    1000000n,
  ]);
  await token.write.approve([shop.address, 1n]);
  await assert.rejects(token.write.approve([shop.address, 1000000n]));
  await token.write.approve([shop.address, 0n]);
  await token.write.approve([shop.address, 1000000n]);
  await shop.write.buy([keccak256(toBytes("mock-order"))]);
  assert.equal(
    await token.read.balanceOf([treasury.account.address]),
    1000000n,
  );
  assert.equal(
    await token.read.allowance([buyer.account.address, shop.address]),
    0n,
  );
});

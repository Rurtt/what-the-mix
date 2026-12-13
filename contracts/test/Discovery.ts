import { test } from "node:test";
import assert from "node:assert/strict";
import { network } from "hardhat";
import { keccak256, toBytes, getAddress } from "viem";
test("exclusive discovery, attribution, transfer and URI", async () => {
  const { viem } = await network.create();
  const [admin, minter, alice, bob] = await viem.getWalletClients();
  const token = await viem.deployContract("Discovery", [
    admin.account.address,
    minter.account.address,
    "https://test.invalid/api/nft/",
  ]);
  const [key, a, b] = ["steam", "water", "fire"].map((v) =>
    keccak256(toBytes(v)),
  );
  const args = [alice.account.address, key, "Steam", a, b] as const;
  await assert.rejects(
    token.write.mintDiscovery(args),
    /AccessControlUnauthorizedAccount/,
  );
  await token.write.mintDiscovery(args, { account: minter.account });
  await assert.rejects(
    token.write.mintDiscovery(args, { account: minter.account }),
    /AlreadyDiscovered/,
  );
  assert.equal(await token.read.tokenOfItem([key]), 1n);
  assert.equal(
    await token.read.tokenURI([1n]),
    "https://test.invalid/api/nft/1",
  );
  assert.equal(await token.read.supportsInterface(["0x2a55205a"]), false);
  await token.write.transferFrom(
    [alice.account.address, bob.account.address, 1n],
    { account: alice.account },
  );
  assert.equal(await token.read.ownerOf([1n]), getAddress(bob.account.address));
  const events = await token.getEvents.Discovered({}, { fromBlock: 0n });
  assert.equal(events.length, 1);
  assert.deepEqual(events[0].args, {
    tokenId: 1n,
    itemKey: key,
    discoverer: getAddress(alice.account.address),
    itemName: "Steam",
    parentA: a,
    parentB: b,
  });
  await token.write.setBaseURI(["https://new.invalid/"]);
  assert.equal(await token.read.tokenURI([1n]), "https://new.invalid/1");
});

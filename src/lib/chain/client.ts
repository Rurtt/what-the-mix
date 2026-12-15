import {
  parseEventLogs,
  type Address,
  type Hex,
  encodeFunctionData,
  keccak256,
  isAddress,
  TransactionReceiptNotFoundError,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { kub } from "./kub";
import { discoveryAbi as abi } from "./discoveryAbi";
import { processMintQueue, type MintArgs, type ChainClient } from "./mintQueue";
import type { HolderReader } from "../combine/rewards";
import type { Db } from "../db/client";
import { rpc as client } from "./rpc";
import { discoveryScope, selectedMint, mintsAll } from "./scope";
export async function verifyDiscovery(
  hash: Hex,
  key: Hex,
  token: bigint,
  to: Address,
) {
  const target = await contract();
  const [receipt, id, owner] = await Promise.all([
    client.getTransactionReceipt({ hash }),
    client.readContract({
      ...target,
      functionName: "tokenOfItem",
      args: [key],
    }),
    client.readContract({ ...target, functionName: "ownerOf", args: [token] }),
  ]);
  const event = parseEventLogs({
    abi,
    eventName: "Discovered",
    logs: receipt.logs,
  }).find(
    (e) =>
      e.address.toLowerCase() === target.address.toLowerCase() &&
      e.args.tokenId === token &&
      e.args.itemKey === key &&
      e.args.discoverer.toLowerCase() === to.toLowerCase(),
  );
  if (!event || receipt.status !== "success" || id !== token)
    throw Error("Discovery mismatch");
  return owner.toLowerCase();
}
async function contract() {
  const address = process.env.DISCOVERY_CONTRACT_ADDRESS;
  if (!address || !isAddress(address) || (await client.getChainId()) !== kub.id)
    throw Error(kub.name + " unavailable");
  if (!(await client.getCode({ address })))
    throw Error("Missing discovery code");
  return { address, abi };
}
export const holders: HolderReader = async (ids) => {
  const target = await contract();
  const block = (await client.getBlockNumber({ cacheTime: 0 })) - 1n;
  const wallets = new Map<number, string>();
  await Promise.all(
    ids.map(async (id) =>
      wallets.set(
        id,
        await client.readContract({
          ...target,
          functionName: "ownerOf",
          args: [BigInt(id)],
          blockNumber: block,
        }),
      ),
    ),
  );
  return { block, wallets };
};
async function connect(): Promise<ChainClient> {
  const target = await contract();
  const account = privateKeyToAccount(
    (kub.id === 25925
      ? process.env.TESTNET_MINTER_PRIVATE_KEY
      : process.env.MINTER_PRIVATE_KEY) as `0x${string}`,
  );
  const role = await client.readContract({
    ...target,
    functionName: "MINTER_ROLE",
  });
  if (
    !(await client.readContract({
      ...target,
      functionName: "hasRole",
      args: [role, account.address],
    }))
  )
    throw Error("Not minter");
  const scope = discoveryScope(),
    selected = selectedMint(),
    all = mintsAll();
  if (!scope || !(selected || all)) throw Error("Mint disabled");
  const data = (a: MintArgs) =>
    encodeFunctionData({
      abi,
      functionName: "mintDiscovery",
      args: [a.to, a.itemKey, a.itemName, a.parentA, a.parentB],
    });
  let gas = 0n,
    gasPrice = 0n,
    nonce = 0;
  return {
    scope,
    selected: selected ?? undefined,
    all,
    async verify(hash, key, token, to) {
      await verifyDiscovery(hash, key, token, to);
    },
    tokenOfItem: (key) =>
      client.readContract({
        ...target,
        functionName: "tokenOfItem",
        args: [key],
      }),
    sponsorBalanceWei: () => client.getBalance({ address: account.address }),
    async maximumFeeWei(args) {
      gas =
        ((await client.estimateGas({
          account,
          to: target.address,
          data: data(args),
        })) *
          12n) /
        10n;
      gasPrice = await client.getGasPrice();
      nonce = await client.getTransactionCount({
        address: account.address,
        blockTag: "pending",
      });
      return gas * gasPrice;
    },
    async signMint(args) {
      if (!gas || !gasPrice) throw Error("No quote");
      const rawTx = await account.signTransaction({
        chainId: kub.id,
        type: "legacy",
        nonce,
        gas,
        gasPrice,
        to: target.address,
        data: data(args),
      });
      return { rawTx, nonce, hash: keccak256(rawTx) };
    },
    async broadcast(rawTx) {
      try {
        await client.sendRawTransaction({ serializedTransaction: rawTx });
      } catch (e) {
        if (!/already known/i.test(String(e))) throw e;
      }
    },
    async receipt(hash) {
      try {
        return (await client.getTransactionReceipt({ hash })).status;
      } catch (e) {
        if (e instanceof TransactionReceiptNotFoundError) return "pending";
        throw e;
      }
    },
  };
}
export async function advance(db: Db) {
  if (
    !(selectedMint() || mintsAll()) ||
    !(kub.id === 25925
      ? process.env.TESTNET_MINTER_PRIVATE_KEY
      : process.env.MINTER_PRIVATE_KEY)
  )
    return;
  try {
    await processMintQueue(db, await connect(), new Date());
  } catch {
    /* Retry on the next poll. */
  }
}

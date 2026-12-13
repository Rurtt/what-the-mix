import {
  createPublicClient,
  http,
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
const client = createPublicClient({
  chain: kub,
  transport: http(undefined, { timeout: 4000, retryCount: 0 }),
});
async function contract() {
  const address = process.env.DISCOVERY_CONTRACT_ADDRESS;
  if (!address || !isAddress(address) || (await client.getChainId()) !== kub.id)
    throw Error("Testnet unavailable");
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
    process.env.MINTER_PRIVATE_KEY as `0x${string}`,
  );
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
      return { rawTx, hash: keccak256(rawTx) };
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
    process.env.ENABLE_TESTNET_MINT !== "true" ||
    !process.env.MINTER_PRIVATE_KEY
  )
    return;
  try {
    await processMintQueue(db, await connect(), new Date());
  } catch {
    /* Retry on the next poll. */
  }
}

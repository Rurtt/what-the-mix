import { kub, currency, packUnits } from "@/lib/chain/kub";
import {
  erc20Abi,
  encodeFunctionData,
  formatEther,
  formatUnits,
  isHash,
  toHex,
  type Address,
  type Hex,
} from "viem";
import { paymentProvider, fromProvider } from "../auth/web3authSigner";
import { rpc } from "../chain/rpc";
import { shopAbi, steps } from "../chain/shop";
type Order = {
  token: Address;
  shop: Address;
  amount: string;
  order: Hex;
  buyer: Address;
};
export async function purchase(walletId: string, status: (v: string) => void) {
  const key = "wtm-pending-pack:" + kub.id + ":" + walletId.toLowerCase();
  const pending = localStorage.getItem(key);
  let proof: { order: Hex; hash: Hex };
  if (pending) proof = JSON.parse(pending);
  else {
    const provider = await paymentProvider();
    const account = async () =>
      (await fromProvider({ request: (args) => provider.request(args) }))
        .address;
    const wallet = await account();
    const res = await fetch("/api/pack/order", { method: "POST" });
    if (!res.ok) throw Error("Checkout unavailable");
    const { token, shop, amount, order, buyer }: Order = await res.json();
    if (
      wallet.toLowerCase() !== buyer.toLowerCase() ||
      (await rpc.getChainId()) !== kub.id
    )
      throw Error("Sign in with your payment wallet first");
    const asset = { address: token, abi: erc20Abi },
      price = BigInt(amount);
    const [decimals, balance, allowance] = await Promise.all([
      rpc.readContract({ ...asset, functionName: "decimals" }),
      rpc.readContract({ ...asset, functionName: "balanceOf", args: [wallet] }),
      rpc.readContract({
        ...asset,
        functionName: "allowance",
        args: [wallet, shop],
      }),
    ]);
    if (decimals !== 6 || amount !== packUnits)
      throw Error("Unexpected pack price");
    if (balance < price) throw Error("Insufficient USDT");
    const display = formatUnits(price, decimals) + " " + currency;
    async function send(to: Address, data: Hex, label: string) {
      const estimate = await rpc.estimateGas({ account: wallet, to, data });
      const gas = (estimate * 12n) / 10n,
        gasPrice = await rpc.getGasPrice();
      if (
        !gasPrice ||
        !gas ||
        (await rpc.getBalance({ address: wallet })) < gas * gasPrice
      )
        throw Error("Insufficient KUB for gas");
      if (
        !confirm(
          [
            label,
            kub.name + " · " + to,
            "Estimated gas fee " +
              formatEther(estimate * gasPrice) +
              " " +
              kub.nativeCurrency.symbol,
            "Maximum " +
              formatEther(gas * gasPrice) +
              " " +
              kub.nativeCurrency.symbol,
          ].join("\n"),
        )
      )
        throw Error("Cancelled");
      if ((await account()).toLowerCase() !== buyer.toLowerCase())
        throw Error("Wallet changed");
      const hash = await provider.request({
        method: "eth_sendTransaction",
        params: [
          {
            from: wallet,
            to,
            data,
            chainId: toHex(kub.id),
            type: "0x0",
            gas: toHex(gas),
            gasPrice: toHex(gasPrice),
          },
        ],
      });
      if (typeof hash !== "string" || !isHash(hash))
        throw Error("Missing hash");
      return hash;
    }
    async function mined(hash: Hex) {
      status("Waiting for KUB confirmation…");
      const receipt = await rpc.waitForTransactionReceipt({
        hash,
        pollingInterval: 12000,
        timeout: 180000,
      });
      if (receipt.status !== "success") {
        localStorage.removeItem(key);
        throw Error("Transaction reverted");
      }
    }
    for (const value of steps(allowance, price)) {
      const hash = await send(
        token,
        encodeFunctionData({
          abi: erc20Abi,
          functionName: "approve",
          args: [shop, value],
        }),
        (value ? "Approve " + display : "Reset USDT allowance") +
          " for " +
          shop,
      );
      await mined(hash);
    }
    const hash = await send(
      shop,
      encodeFunctionData({ abi: shopAbi, functionName: "buy", args: [order] }),
      "Buy 100 combines for " + display,
    );
    proof = { hash, order };
    localStorage.setItem(key, JSON.stringify(proof));
    await mined(hash);
  }
  const result = await fetch("/api/pack/verify", {
    method: "POST",
    body: JSON.stringify(proof),
  });
  if (!result.ok) {
    const receipt = await rpc
      .getTransactionReceipt({ hash: proof.hash })
      .catch(() => null);
    if (receipt?.status === "reverted") localStorage.removeItem(key);
    throw Error("Payment unverified. Retry verification before buying again.");
  }
  localStorage.removeItem(key);
  return proof.hash;
}

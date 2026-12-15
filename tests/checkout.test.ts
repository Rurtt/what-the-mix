import { kub } from "@/lib/chain/kub";
import { test, expect, vi, afterEach } from "vitest";
import { purchase } from "@/lib/client/checkout";
const buyer = "0x" + "1".repeat(40);
const request = vi.fn(),
  receipt = vi.fn();
vi.mock("@/lib/auth/web3authSigner", () => ({
  paymentProvider: async () => ({ request }),
  fromProvider: async () => ({ address: buyer }),
}));
vi.mock("@/lib/chain/rpc", () => ({
  rpc: {
    getChainId: async () => kub.id,
    getGasPrice: async () => 30_000_000_000n,
    getBalance: async () => 10n ** 18n,
    estimateGas: async () => 50000n,
    waitForTransactionReceipt: async () => receipt(),
    readContract: async ({ functionName }: { functionName: string }) =>
      ({ decimals: 6, balanceOf: 1000000n, allowance: 0n })[
        functionName as "decimals"
      ],
  },
}));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});
test.each([false, true])(
  "cancel or reverted approval blocks purchase %s",
  async (confirm) => {
    vi.stubGlobal("localStorage", { getItem: () => null, removeItem: vi.fn() });
    vi.stubGlobal("confirm", () => confirm);
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json({
          buyer,
          amount: "1000000",
          shop: "0x" + "2".repeat(40),
          token: "0x" + "3".repeat(40),
          order: "0x" + "1".repeat(64),
        }),
      ),
    );
    request.mockResolvedValue("0x" + "a".repeat(64));
    receipt.mockResolvedValue({ status: "reverted" });
    await expect(purchase(buyer, vi.fn())).rejects.toThrow(
      confirm ? "Transaction reverted" : "Cancelled",
    );
    expect(request).toHaveBeenCalledTimes(confirm ? 1 : 0);
    expect(fetch).toHaveBeenCalledTimes(1);
  },
);

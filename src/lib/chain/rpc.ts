import { createPublicClient, http, fallback } from "viem";
import { kub } from "./kub";
const transports = kub.rpcUrls.default.http.map((url) => {
  let retryAt = 0;
  return http(url, {
    batch: true,
    timeout: 7000,
    retryCount: 0,
    onFetchRequest() {
      if (Date.now() < retryAt) throw Error("RPC cooling down");
    },
    onFetchResponse(response) {
      if ([403, 429].includes(response.status)) retryAt = Date.now() + 60000;
    },
  });
});
export const rpc = createPublicClient({
  chain: kub,
  pollingInterval: 12000,
  transport: fallback(transports, { retryCount: 0 }),
});
export async function checkNetwork() {
  const chainId = await rpc.getChainId();
  if (chainId !== kub.id) throw Error("Wrong KUB network");
  const [block, gasPrice] = await Promise.all([
    rpc.getBlockNumber(),
    rpc.getGasPrice(),
  ]);
  if (!block || !gasPrice) throw Error("Missing KUB data");
  return { chainId, block: String(block), gasPrice: String(gasPrice) };
}

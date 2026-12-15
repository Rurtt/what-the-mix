import { parseAbi } from "viem";
export const shopAbi = parseAbi([
  "function buy(bytes32 orderId)",
  "function token() view returns(address)",
  "function price() view returns(uint256)",
  "function treasury() view returns(address)",
  "event PackPurchased(bytes32 indexed orderId,address indexed buyer,uint256 amount)",
]);
export const steps = (allowance: bigint, price: bigint) =>
  allowance >= price ? [] : allowance ? [0n, price] : [price];

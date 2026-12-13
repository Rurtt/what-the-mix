import type { Address } from "viem";
export function loginMessage({
  address,
  origin,
  nonce,
}: {
  address: Address;
  origin: string;
  nonce: string;
}) {
  return [
    "Sign in to Fusecade",
    origin,
    address.toLowerCase(),
    "KUB Testnet 25925",
    nonce,
  ].join("\n");
}

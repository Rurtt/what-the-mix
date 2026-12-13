import type { Address } from "viem";
import { APP_NAME } from "@/config/game";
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
    `Sign in to ${APP_NAME}`,
    origin,
    address.toLowerCase(),
    "KUB Testnet 25925",
    nonce,
  ].join("\n");
}

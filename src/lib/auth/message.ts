import { kub } from "@/lib/chain/kub";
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
    kub.name + " " + kub.id,
    nonce,
  ].join("\n");
}

import { kub, testnet } from "./kub";
import { isAddress, zeroAddress } from "viem";
export function discoveryScope() {
  const address = process.env.DISCOVERY_CONTRACT_ADDRESS;
  return address && isAddress(address) && address !== zeroAddress
    ? kub.id + ":" + address.toLowerCase()
    : null;
}
// Demo mode: mint every WORLD FIRST in this scope, guests included.
export function mintsAll() {
  return (
    !!discoveryScope() &&
    (testnet
      ? process.env.ENABLE_TESTNET_MINT
      : process.env.ENABLE_MAINNET_MINT) === "true" &&
    process.env.MINT_ALL_DISCOVERIES === "true"
  );
}
export function selectedMint() {
  const id = Number(process.env.APPROVED_MINT_ELEMENT_ID);
  return discoveryScope() &&
    (testnet
      ? process.env.ENABLE_TESTNET_MINT
      : process.env.ENABLE_MAINNET_MINT) === "true" &&
    Number.isSafeInteger(id) &&
    id > 0
    ? id
    : null;
}

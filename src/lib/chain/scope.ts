import { isAddress, zeroAddress } from "viem";
export function discoveryScope() {
  const address = process.env.DISCOVERY_CONTRACT_ADDRESS;
  return address && isAddress(address) && address !== zeroAddress
    ? "96:" + address.toLowerCase()
    : null;
}
export function selectedMint() {
  const id = Number(process.env.APPROVED_MINT_ELEMENT_ID);
  return discoveryScope() &&
    process.env.ENABLE_MAINNET_MINT === "true" &&
    Number.isSafeInteger(id) &&
    id > 0
    ? id
    : null;
}

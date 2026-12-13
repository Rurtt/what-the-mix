import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import type { Address, Hex } from "viem";
import { loginMessage } from "./message";
export type Signer = {
  address: Address;
  signMessage(message: string): Promise<Hex>;
};
export function getGuestSigner(): Signer {
  const key =
    (localStorage.getItem("guest_key") as Hex | null) ?? generatePrivateKey();
  const user = privateKeyToAccount(key);
  localStorage.setItem("guest_key", key);
  return {
    address: user.address,
    signMessage: (message) => user.signMessage({ message }),
  };
}
export async function login(signer: Signer) {
  const res = await fetch("/api/auth/nonce", { method: "POST" });
  if (!res.ok) throw Error("Login unavailable");
  const { nonce, origin } = await res.json();
  const address = signer.address;
  const signature = await signer.signMessage(
    loginMessage({ address, origin, nonce }),
  );
  const response = await fetch("/api/auth/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ address, nonce, signature }),
  });
  if (!response.ok) throw Error("Signature rejected");
}

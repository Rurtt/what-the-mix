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
async function signedNonce(signer: Signer) {
  const res = await fetch("/api/auth/nonce", { method: "POST" });
  if (!res.ok) throw Error("Login unavailable");
  const { nonce, origin } = await res.json();
  const address = signer.address;
  const signature = await signer.signMessage(
    loginMessage({ address, origin, nonce }),
  );
  return { address, nonce, signature };
}
export async function login(signer: Signer & { idToken?: string }) {
  const body = await signedNonce(signer);
  const code = new URLSearchParams(window.location.search).get("invite");
  const invite =
    code &&
    /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(
      code,
    )
      ? code
      : undefined;
  const response = await fetch("/api/auth/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...body, idToken: signer.idToken, invite }),
  });
  if (!response.ok) throw Error("Signature rejected");
}
/** Moves the current guest's progress onto the Google wallet (swap only). */
export async function linkGoogle(
  signer: Signer & { idToken: string },
): Promise<{ linked: boolean; reason?: "google_has_progress" }> {
  const body = await signedNonce(signer);
  const response = await fetch("/api/auth/link", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...body, idToken: signer.idToken }),
  });
  if (response.status === 409) throw Error("Link conflict");
  if (!response.ok) throw Error("Link failed");
  return response.json();
}

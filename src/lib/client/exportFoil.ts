import { kub, solEndpoint, solCluster } from "@/lib/chain/kub";
import {
  Connection,
  PublicKey,
  Transaction,
  TransactionInstruction,
} from "@solana/web3.js";
import { Buffer } from "buffer";
type Phantom = {
  connect(): Promise<{ publicKey: PublicKey }>;
  signAndSendTransaction(t: Transaction): Promise<{ signature: string }>;
};
export async function exportFoil(element: number) {
  const session = await fetch("/api/me").then((r) => r.json());
  const key = "wtm-foil-" + kub.id + ":" + session.wallet + ":" + element;
  const pending = localStorage.getItem(key);
  let proof: { nonce: string; signature: string };
  if (pending) proof = JSON.parse(pending);
  else {
    const provider = (window as Window & { phantom?: { solana: Phantom } })
      .phantom?.solana;
    if (!provider) throw Error("Open in Phantom");
    const { publicKey } = await provider.connect();
    const response = await fetch("/api/foil/challenge", {
      method: "POST",
      body: JSON.stringify({ element, signer: publicKey.toBase58() }),
    });
    if (!response.ok) throw Error("Check ownership or Solana availability");
    const { memo, nonce } = await response.json();
    const connection = new Connection(solEndpoint, "confirmed");
    const { blockhash } = await connection.getLatestBlockhash();
    const tx = new Transaction({
      feePayer: publicKey,
      recentBlockhash: blockhash,
    }).add(
      new TransactionInstruction({
        programId: new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr"),
        keys: [{ pubkey: publicKey, isSigner: true, isWritable: false }],
        data: Buffer.from(memo),
      }),
    );
    const fee = (await connection.getFeeForMessage(tx.compileMessage())).value;
    if (
      fee === null ||
      !confirm(
        "Publish KUB proof on Solana " +
          solCluster +
          "? Estimated fee " +
          fee +
          " lamports.",
      )
    )
      throw Error("Cancelled");
    const { signature } = await provider.signAndSendTransaction(tx);
    proof = { nonce, signature };
    localStorage.setItem(key, JSON.stringify(proof));
  }
  for (let i = 0; i < 10; i++) {
    const response = await fetch("/api/foil/verify", {
      method: "POST",
      body: JSON.stringify(proof),
    });
    if (response.ok) {
      localStorage.removeItem(key);
      return proof.signature;
    }
    if (response.status === 410) {
      localStorage.removeItem(key);
      throw Error("Challenge expired. Request a new proof.");
    }
    if (response.status !== 425)
      throw Error("Proof rejected. Check wallet and ownership.");
    await new Promise((resolve) => setTimeout(resolve, 12000));
  }
  throw Error("Pending. Retry verification.");
}

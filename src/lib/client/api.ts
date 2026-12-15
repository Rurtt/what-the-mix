import type { ElementView, CombineResult } from "../combine/combine";
import type { Use } from "../uses";
export type Me = {
  uses: Use[];
  day: string;
  expiresAt: string;
  globalIngredient: ElementView | null;
  proofs?: { id: number; name: string }[];
  mint?: { id: number; name: string };
  handle: string;
  showName: boolean;
  wallet: string;
  freeLeft: number;
  accountKind: "guest" | "google";
  badge?: { name: string; foil: boolean };
  checkout?: boolean;
  inviteCode?: string;
  bonus?: number;
  creditedToday?: number;
  paid: number;
  pack: number;
  book: ElementView[];
  simulatedEarningsSatang: number;
  receipt?: { team: number; a: number; b: number; result: number };
};
export async function saveShowName(show: boolean) {
  const r = await fetch("/api/me/name", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ show }),
  });
  if (r.status !== 204) throw Error("Couldn’t save. Try again.");
}
export async function profile(): Promise<Me> {
  const r = await fetch("/api/me", { cache: "no-store" });
  if (!r.ok)
    throw Error(r.status === 401 ? "Session expired" : "Could not load book");
  return r.json();
}
export async function fuse(
  aId: number,
  bId: number,
  allowPack: boolean,
  usePaid = false,
): Promise<CombineResult & { freeLeft: number; pack: number }> {
  const r = await fetch("/api/combine", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ aId, bId, allowPack, usePaid }),
  });
  if (r.status === 401) throw Error("Session expired");
  if (r.status === 400) throw Error("Invalid pair");
  return r.json();
}

import type { Signer } from "../auth/guestWallet";

type GoogleSigner = Signer & { idToken: string };
export type ClaimOutcome =
  | "linked"
  | "google_has_progress"
  | "logged_in"
  | "already_linked"
  | "timeout"
  | "failed";

/**
 * Sign in with Google: link a guest session (swap) or log in.
 * The timeout covers only the Web3Auth popup. Once Google answers, the server
 * steps always finish, so the screen never says "timed out" while a link succeeds.
 */
export async function claimWithGoogle(d: {
  getSigner: () => Promise<GoogleSigner>;
  link: (
    s: GoogleSigner,
  ) => Promise<{ linked: boolean; reason?: "google_has_progress" }>;
  login: (s: GoogleSigner) => Promise<void>;
  isGuest: () => boolean;
  timeoutMs: number;
}): Promise<ClaimOutcome> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timedOut = new Promise<"timeout">((resolve) => {
    timer = setTimeout(() => resolve("timeout"), d.timeoutMs);
  });
  try {
    const signer = await Promise.race([d.getSigner(), timedOut]);
    clearTimeout(timer);
    if (signer === "timeout") return "timeout";
    if (!d.isGuest()) {
      await d.login(signer);
      return "logged_in";
    }
    const r = await d.link(signer);
    return r.linked ? "linked" : "google_has_progress";
  } catch (e) {
    // 409: the row is already google, e.g. an earlier click finished the swap.
    if (e instanceof Error && e.message === "Link conflict")
      return "already_linked";
    return "failed";
  } finally {
    clearTimeout(timer);
  }
}

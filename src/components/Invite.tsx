import { Link2, UserPlus } from "lucide-react";
import { useState } from "react";
import type { Me } from "@/lib/client/api";
export function Invite({ me }: { me: Me }) {
  const [feedback, setFeedback] = useState("");
  if (!me.inviteCode) return null;
  async function share(copyOnly = false) {
    const url = new URL("/", location.origin);
    url.searchParams.set("invite", me.inviteCode!);
    setFeedback("");
    try {
      if (!copyOnly && navigator.share) {
        await navigator.share({
          title: "What the Mix?!",
          text: "Can you discover a new recipe?",
          url: url.href,
        });
        return;
      }
      await navigator.clipboard.writeText(url.href);
      setFeedback("Invite link copied");
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setFeedback(url.href);
    }
  }
  return (
    <section className="invite">
      <h3>Invite friends</h3>
      <p>+5 mixes per friend’s first mix</p>
      <div className="inviteActions">
        <button type="button" onClick={() => share(true)}>
          <Link2 size={18} />
          Copy invite link
        </button>
        {typeof navigator !== "undefined" &&
          typeof navigator.share === "function" && (
            <button
              type="button"
              aria-label="Share invite link"
              onClick={() => share()}
            >
              <UserPlus size={19} />
            </button>
          )}
      </div>
      <small>
        {me.creditedToday ?? 0}/5 today · {me.bonus ?? 0} bonus left
      </small>
      {feedback && <small role="status">{feedback}</small>}
    </section>
  );
}

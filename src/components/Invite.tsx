import { useState } from "react";
import type { Me } from "@/lib/client/api";
export function Invite({ me }: { me: Me }) {
  const [feedback, setFeedback] = useState("");
  if (!me.inviteCode) return null;
  async function share() {
    const url = new URL("/", location.origin);
    url.searchParams.set("invite", me.inviteCode!);
    try {
      if (navigator.share) {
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
      <h3>Invite friends · +5 each</h3>
      <p>
        Earn 5 combines when a new friend makes their first mix. Up to 5 friends
        per day, resetting at midnight in Bangkok.
      </p>
      <strong>
        {me.creditedToday ?? 0}/5 today · {me.bonus ?? 0} bonus combines left
      </strong>
      <small>Bonus combines are used after daily free combines.</small>
      <button type="button" onClick={share}>
        Share invite link
      </button>
      {feedback && <small role="status">{feedback}</small>}
    </section>
  );
}

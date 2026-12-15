import { useState, useEffect, useRef, useCallback } from "react";
import { cues } from "../audio/playback";
import { loadSeen, newsLine, saveSeen } from "./news";
import { preference, savePreference } from "./preferences";
import { profile, fuse, saveShowName, type Me } from "./api";
import { getGuestSigner, login, type Signer } from "../auth/guestWallet";
import type { Hints } from "../daily/discoveries";
const copy = {
  FIZZLED: "The machine fizzled. Your combine was refunded.",
  OUT_OF_COMBINES: "Out of combines. You get 30 more at midnight (Bangkok).",
  TOO_FAST: "Slow down a little.",
  AI_BUSY: "The machine is resting. Your combine was refunded.",
  OWNER_UNAVAILABLE: "Holder check failed. Your combine was refunded.",
  NOT_OWNED: "Item unavailable. Check today’s ingredient.",
};
export function useGame() {
  const [nameSave, setNameSave] = useState<"idle" | "saving" | "failed">(
    "idle",
  );
  const [news, setNews] = useState<string | null>(null);
  const newsWallet = useRef<string | null>(null);
  const [me, setMe] = useState<Me | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [usePaid, setPaid] = useState(false),
    [allowPack, optIn] = useState(false);
  const lock = useRef(false),
    seq = useRef(0);
  const refresh = useCallback(async () => {
    const key = ++seq.current;
    try {
      const data = await profile();
      if (key === seq.current) {
        if (newsWallet.current !== data.wallet) {
          setPaid(false);
          newsWallet.current = data.wallet;
          setNews(newsLine(data.uses, loadSeen(data.wallet)));
          saveSeen(data.wallet, data.uses);
        }
        setMe(data);
        return data;
      }
    } catch (e) {
      if (e instanceof Error && e.message === "Session expired") {
        setMe(null);
        setNameSave("idle");
        setNews(null);
        savePreference("playing", null);
      } else setError("Book offline. Try again.");
    }
  }, []);
  useEffect(() => {
    // If storage is blocked, try an existing session cookie.
    if (preference("playing") !== null) queueMicrotask(refresh);
  }, [refresh]);
  async function setShowName(show: boolean) {
    if (nameSave === "saving") return;
    setNameSave("saving");
    try {
      await saveShowName(show);
      setMe((current) => current && { ...current, showName: show });
      await refresh();
      setNameSave("idle");
    } catch {
      setNameSave("failed");
    }
  }
  async function start(signer?: Signer) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      await login(signer ?? getGuestSigner());
      savePreference("playing", "1");
      return await refresh();
    } catch {
      setError("Couldn’t sign in. Check browser storage and try again.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  async function combine(a: number, b: number) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      const [r] = await Promise.all([
        fuse(a, b, allowPack, usePaid),
        new Promise((resolve) => setTimeout(resolve, 425)),
      ]);
      setMe((m) => m && { ...m, freeLeft: r.freeLeft, pack: r.pack });
      if (!r.ok) {
        setError(copy[r.code]);
        return;
      }
      if (r.charged) setPaid(false);
      cues.result(crypto.randomUUID(), r.element.sound);
      return r;
    } catch {
      setError("Result unconfirmed. Check your book or retry the same pair.");
    } finally {
      void refresh();
      lock.current = false;
      setBusy(false);
    }
  }
  const [strip, setStrip] = useState<Hints | null>(null);
  useEffect(() => {
    if (!me) return;
    let active = true;
    const resume = () => {
      if (!document.hidden) void refresh();
    };
    const badgeCheck = me.badge ? setInterval(resume, 60000) : undefined;
    const reset = setTimeout(
      resume,
      Math.max(200, Date.parse(me.expiresAt) - Date.now() + 50),
    );
    const poll = async () => {
      try {
        const data: Hints = await (
          await fetch("/api/daily/discoveries")
        ).json();
        if (
          !active ||
          Date.now() >= Date.parse(me.expiresAt) ||
          data.day !== me.day
        )
          return;
        if (data.elementId !== (me.globalIngredient?.id ?? null))
          return resume();
        setStrip(data);
      } catch {}
    };
    void poll();
    const t = setInterval(poll, 3000);
    document.addEventListener("visibilitychange", resume);
    return () => {
      active = false;
      clearInterval(badgeCheck);
      clearTimeout(reset);
      clearInterval(t);
      document.removeEventListener("visibilitychange", resume);
    };
  }, [me, refresh]);
  const hints =
    me && strip?.day === me.day && strip.elementId === me.globalIngredient?.id
      ? strip
      : null;
  return {
    refresh,
    start,
    me,
    busy,
    error,
    combine,
    usePaid,
    setPaid,
    allowPack,
    optIn,
    hints,
    setShowName,
    nameSave,
    news,
    dismissNews: () => setNews(null),
  };
}

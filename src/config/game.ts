export const APP_NAME = "WHAT THE MIX?!";
export const GAME = {
  FREE_GUEST: 15,
  FREE_GOOGLE: 25,
  PACK_SIZE: 100,
  PACK_PRICE_THB: 20,
  INPUT_SHARE_SATANG: 1,
  RESULT_SHARE_SATANG: 2,
  REWARD_MIN_DEPTH: 3,
  SOUND_BANK_SIZE: 32,
  COMBINES_PER_SECOND: 2,
  AI_CALLS_PER_DAY: 2000,
  AI_TIMEOUT_MS: 8000,
  AI_FAILOVER_MS: 5000,
  RESERVATION_TTL_MS: 60_000,
  DAILY_DISCOVERY_LIMIT: 5,
  MINT_LEASE_MS: 30_000,
  MINT_MAX_ATTEMPTS: 5,
  SFX_SECONDS: 2,
} as const;
export const START_ITEMS = [
  { slug: "fire", name: "Fire", emoji: "🔥" },
  { slug: "water", name: "Water", emoji: "💧" },
  { slug: "stone", name: "Stone", emoji: "🪨" },
  { slug: "spark", name: "Spark", emoji: "⚡" },
] as const;

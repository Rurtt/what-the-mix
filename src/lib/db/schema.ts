import { sql } from "drizzle-orm";
import {
  pgTable as table,
  type AnyPgColumn,
  uuid,
  serial,
  integer as int,
  text,
  boolean,
  timestamp,
  date,
  bigint,
  numeric,
  jsonb,
  check,
  primaryKey,
  index,
} from "drizzle-orm/pg-core";
const id = () => serial().primaryKey(),
  time = () => timestamp({ withTimezone: true }),
  count = () => int().notNull().default(0),
  flag = () => boolean().notNull().default(false);
export const players = table(
  "players",
  {
    id: id(),
    wallet: text().unique().notNull(),
    handle: text().notNull(),
    show_name: flag(),
    pack_balance: count(),
    paid_balance: count(),
    invite_code: uuid().defaultRandom().unique().notNull(),
    invited_by: int().references((): AnyPgColumn => players.id),
    invite_processed: flag(),
    bonus_balance: count(),
    badge_id: int(),
    rate_second: bigint({ mode: "number" }),
    rate_count: count(),
    account_kind: text().notNull().default("guest"),
  },
  (t) => [
    check("no_self_invite", sql`invited_by is null or invited_by<>id`),
    check("bonus_balance_ok", sql`bonus_balance>=0`),
    check("pack_balance_ok", sql`${t.pack_balance}>=0`),
    check("account_kind_ok", sql`${t.account_kind} in ('guest','google')`),
  ],
);
const player = () =>
  int()
    .notNull()
    .references(() => players.id);
export const elements = table(
  "elements",
  {
    id: id(),
    slug: text().unique().notNull(),
    name: text().notNull(),
    emoji: text().notNull(),
    depth: count(),
    is_start: flag(),
    discovered_by: int().references(() => players.id),
    discovered_at: time(),
    discovery_recipe_id: int().references((): AnyPgColumn => recipes.id),
    discovery_day: date(),
    craft_count: count(),
    token_id: int().unique(),
    sound_recipe: jsonb(),
  },
  (t) => [
    index("wins").on(t.discovery_day, t.discovered_at),
    index("latest").on(t.discovered_at),
  ],
);
const element = () =>
  int()
    .notNull()
    .references(() => elements.id);
export const recipes = table(
  "recipes",
  { id: id(), a_id: element(), b_id: element(), result_id: element() },
  (t) => [
    check("ordered", sql`${t.a_id}<=${t.b_id}`),
    unique().on(t.a_id, t.b_id),
  ],
);
import { unique } from "drizzle-orm/pg-core";
const recipe = () =>
  int()
    .notNull()
    .references(() => recipes.id);
export const book = table(
  "player_elements",
  {
    player_id: player(),
    element_id: element(),
    earned_at: time().notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.player_id, t.element_id] })],
);
export const solved = table(
  "player_recipes",
  { player_id: player(), recipe_id: recipe() },
  (t) => [primaryKey({ columns: [t.player_id, t.recipe_id] })],
);
export const daily = table(
  "daily_usage",
  { player_id: player(), day: date().notNull(), free_used: count() },
  (t) => [
    primaryKey({ columns: [t.player_id, t.day] }),
    check("free_ok", sql`free_used>=0`),
  ],
);
export const reservations = table(
  "combine_reservations",
  {
    id: text().primaryKey(),
    player_id: player(),
    source: text().notNull(),
    day: date().notNull(),
    expires_at: time().notNull(),
    status: text().notNull().default("pending"),
  },
  (t) => [
    check(
      "valid_spend",
      sql`source in ('free','pack','paid','bonus') and status in ('pending','settled','refunded')`,
    ),
    index("pending")
      .on(t.player_id, t.expires_at)
      .where(sql`status='pending'`),
  ],
);
export const splits = table(
  "pack_splits",
  {
    player_id: player(),
    recipe_id: recipe(),
    payer_wallet: text().notNull(),
    day: date().notNull(),
    borrowed_a: flag(),
    borrowed_b: flag(),
    snapshot_block: bigint({ mode: "bigint" }),
    team_satang: int().notNull(),
    a_wallet: text(),
    b_wallet: text(),
    result_wallet: text(),
    a_satang: count(),
    b_satang: count(),
    result_satang: count(),
    created_at: time().defaultNow().notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.player_id, t.recipe_id] }),
    check(
      "conserve",
      sql`least(team_satang,a_satang,b_satang,result_satang)>=0 and team_satang+a_satang+b_satang+result_satang=20`,
    ),
  ],
);
export const jobs = table(
  "mint_jobs",
  {
    element_id: element().primaryKey(),
    to_wallet: text().notNull(),
    scope: text(),
    pending_nonce: int(),
    status: text().notNull().default("queued"),
    attempts: count(),
    last_error: text(),
    raw_tx: text(),
    tx_hash: text(),
    token_id: int(),
    sent_at: time(),
    created_at: time().defaultNow(),
    reserved_fee_wei: numeric(),
    budget_day: date(),
  },
  () => [
    check("mint_status", sql`status in ('queued','sent','done','failed')`),
  ],
);
export const draws = table("global_ingredients", {
  day: date().primaryKey(),
  element_id: element(),
  chosen_at: time().notNull(),
});
export const nonces = table("auth_nonces", {
  nonce: text().primaryKey(),
  expires_at: time().notNull(),
  used_at: time(),
});
export const ai = table("ai_usage", {
  day: date().primaryKey(),
  count: count(),
});
export const fees = table("mint_usage", {
  day: date().primaryKey(),
  reserved_wei: numeric().notNull(),
});
export const locks = table("locks", {
  name: text().primaryKey(),
  lease_until: time().notNull(),
  owner: text().notNull(),
});

export const orders = table("orders", {
  id: text().primaryKey(),
  player_id: player(),
  scope: text().notNull(),
  amount: text().notNull(),
  proof: text().unique(),
});
export const foils = table("foils", {
  nonce: text().primaryKey(),
  player_id: player(),
  element_id: element(),
  scope: text().notNull(),
  signer: text().notNull(),
  memo: text().notNull(),
  expires_at: time().notNull(),
  signature: text().unique(),
});

export const referralDays = table(
  "referral_days",
  { player_id: player(), day: date().notNull(), credited: count() },
  (t) => [primaryKey({ columns: [t.player_id, t.day] })],
);

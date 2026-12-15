import { rewardInvite } from "./referrals";
import { discoveryScope } from "../chain/scope";
import { eq, sql, inArray } from "drizzle-orm";
import { GAME } from "@/config/game";
import { type Db, rows, type Tx } from "../db/client";
import {
  elements,
  recipes,
  book,
  solved,
  jobs,
  splits,
  reservations,
  players,
} from "../db/schema";
import { checkRate, refundCombine, reserveCombine, settle } from "./quota";
import {
  shares,
  HolderError,
  type HolderReader,
  type Element,
} from "./rewards";
import {
  type Invention,
  type Inventor,
  BusyError,
  InventError,
} from "../ai/types";
import { canonicalSlug } from "../ai/slug";
import { bangkokDay } from "../time";
import { makeSoundRecipe, type SoundRecipe } from "../audio/recipe";
export type ElementView = Pick<
  Element,
  "id" | "slug" | "name" | "emoji" | "depth"
> & { sound: SoundRecipe };
export function view({
  id,
  slug,
  name,
  emoji,
  depth,
  sound_recipe,
}: Element): ElementView {
  return {
    id,
    slug,
    name,
    emoji,
    depth,
    sound:
      (sound_recipe as SoundRecipe) ?? makeSoundRecipe({ id, name, emoji }, []),
  };
}
type Code =
  | "OUT_OF_COMBINES"
  | "NOT_OWNED"
  | "TOO_FAST"
  | "FIZZLED"
  | "AI_BUSY"
  | "OWNER_UNAVAILABLE";
export type CombineResult =
  | {
      ok: true;
      element: ElementView;
      charged: boolean;
      worldFirst: boolean;
      newToMe: boolean;
    }
  | { ok: false; code: Code };
type Deps = { invent: Inventor; now: () => Date; holders: HolderReader };
const fail = (code: Code): CombineResult => ({ ok: false, code });
export const pair = (x: number, y: number) => [Math.min(x, y), Math.max(x, y)];
async function lookup(db: Tx, a: number, b: number) {
  return (
    await db
      .select({ recipeId: recipes.id, element: elements })
      .from(recipes)
      .innerJoin(elements, eq(recipes.result_id, elements.id))
      .where(sql`a_id=${a} and b_id=${b}`)
  )[0];
}
export async function saveRecipe(
  db: Db,
  x: Element,
  y: Element,
  item: Invention,
) {
  const [a_id, b_id] = pair(x.id, y.id),
    slug = canonicalSlug(item.name);
  return db.transaction(async (tx) => {
    await tx
      .insert(elements)
      .values({
        name: item.name,
        emoji: item.emoji,
        slug,
        depth: Math.max(x.depth, y.depth) + 1,
      })
      .onConflictDoNothing();
    const [result] = await tx
      .select()
      .from(elements)
      .where(eq(elements.slug, slug));
    if (!result.sound_recipe)
      await tx
        .update(elements)
        .set({ sound_recipe: makeSoundRecipe(result, [x, y]) })
        .where(sql`id=${result.id} and sound_recipe is null`);
    await tx
      .insert(recipes)
      .values({ a_id, b_id, result_id: result.id })
      .onConflictDoNothing();
    return lookup(tx, a_id, b_id);
  });
}
async function inputs(db: Db, a: number, b: number) {
  const all = await db
    .select()
    .from(elements)
    .where(inArray(elements.id, [a, b]));
  return [a, b].map((id) => all.find((e) => e.id === id)!);
}
export async function resolveRecipe(
  db: Db,
  deps: Pick<Deps, "invent" | "now">,
  x: number,
  y: number,
) {
  const [a, b] = pair(x, y);
  const saved = await lookup(db, a, b);
  if (saved) return saved;
  const day = bangkokDay(deps.now());
  const [left, right] = await inputs(db, a, b);
  async function debit() {
    if (
      !(
        await rows(
          db,
          sql`insert into ai_usage(day,count) values(${day},1) on conflict(day) do update set count=ai_usage.count+1 where ai_usage.count<${GAME.AI_CALLS_PER_DAY} returning day`,
        )
      ).length
    )
      throw new BusyError();
  }
  await debit();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const invented = await Promise.race([
      deps.invent(left, right, debit),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new InventError()), GAME.AI_TIMEOUT_MS);
      }),
    ]);
    return saveRecipe(db, left, right, invented);
  } finally {
    clearTimeout(timer);
  }
}
import { getDailyIngredient } from "../daily/ingredient";
class Duplicate extends Error {}
export async function combine(
  db: Db,
  deps: Deps,
  input: {
    playerId: number;
    aId: number;
    bId: number;
    allowPack?: boolean;
    usePaid?: boolean;
  },
): Promise<CombineResult> {
  const { playerId: player_id } = input,
    now = deps.now();
  if (!(await checkRate(db, player_id, now))) return fail("TOO_FAST");
  const [a, b] = pair(input.aId, input.bId);
  const owned = await db
    .select()
    .from(book)
    .where(sql`player_id=${player_id} and element_id in (${a},${b})`);
  const { globalIngredient } = await getDailyIngredient(db, now);
  const [borrowed_a, borrowed_b] = [a, b].map(
    (id) => !owned.some((row) => row.element_id === id),
  );
  if (
    (borrowed_a && a !== globalIngredient?.id) ||
    (borrowed_b && b !== globalIngredient?.id)
  )
    return fail("NOT_OWNED");
  const repeat = (item: Element): CombineResult => ({
    ok: true,
    element: view(item),
    charged: false,
    worldFirst: false,
    newToMe: false,
  });
  const known = await lookup(db, a, b);
  if (
    known &&
    (
      await db
        .select()
        .from(solved)
        .where(sql`player_id=${player_id} and recipe_id=${known.recipeId}`)
    ).length
  )
    return repeat(known.element);
  const r = await reserveCombine(
    db,
    player_id,
    now,
    input.allowPack,
    input.usePaid,
  );
  if (!r) return fail("OUT_OF_COMBINES");
  let staged: CombineResult | undefined;
  try {
    const { recipeId: recipe_id, element } =
      known ??
      (await resolveRecipe(db, { invent: deps.invent, now: () => now }, a, b));
    const [player] = await db
      .select()
      .from(players)
      .where(eq(players.id, player_id));
    const [left, right] = await inputs(db, a, b);
    const unchanged =
      (borrowed_a && element.id === a) || (borrowed_b && element.id === b);
    const scope = discoveryScope();
    const inputsForSplit = [left, right, element];
    if (r.source === "pack" && scope) {
      const confirmed = await db
        .select()
        .from(jobs)
        .where(
          sql`scope=${scope} and status='done' and element_id in (${left.id},${right.id},${element.id})`,
        );
      for (const item of inputsForSplit)
        item.token_id =
          confirmed.find((j) => j.element_id === item.id)?.token_id ?? null;
    }
    const split =
      r.source === "pack"
        ? await shares(
            deps.holders,
            player.wallet,
            left,
            right,
            element,
            unchanged,
          )
        : null;
    const element_id = element.id;
    return await db.transaction(async (tx) => {
      if (!(await settle(tx, r, deps.now()))) throw new InventError();
      if (
        !(
          await tx
            .insert(solved)
            .values({ player_id, recipe_id })
            .onConflictDoNothing()
            .returning()
        ).length
      )
        throw new Duplicate();
      await rewardInvite(tx, player_id, deps.now());
      const won = await tx
        .update(elements)
        .set({
          discovered_by: player_id,
          discovered_at: now,
          discovery_recipe_id: recipe_id,
          discovery_day: r.day,
        })
        .where(sql`id=${element_id} and not is_start and discovered_by is null`)
        .returning();
      const fresh = unchanged
        ? []
        : await tx
            .insert(book)
            .values({ player_id, element_id })
            .onConflictDoNothing()
            .returning();
      await tx
        .update(elements)
        .set({ craft_count: sql`craft_count+1` })
        .where(eq(elements.id, element_id));
      if (split)
        await tx.insert(splits).values({
          player_id,
          recipe_id,
          payer_wallet: player.wallet,
          day: r.day,
          borrowed_a,
          borrowed_b,
          ...split,
        });
      if (won.length)
        await tx.insert(jobs).values({
          element_id,
          to_wallet: player.wallet,
          scope: discoveryScope(),
        });
      return (staged = {
        ok: true as const,
        charged: true,
        worldFirst: !!won.length,
        newToMe: !!fresh.length,
        element: view(element),
      });
    });
  } catch (error) {
    await refundCombine(db, player_id, r);
    // A timeout at COMMIT can hide a successful settlement. Verify durable status before promising a refund.
    const [persisted] = await db
      .select({ status: reservations.status })
      .from(reservations)
      .where(eq(reservations.id, r.id));
    if (persisted?.status === "settled" && staged) return staged;
    if (persisted?.status !== "refunded")
      throw Error("Combine status unconfirmed");
    if (error instanceof Duplicate)
      return repeat((await lookup(db, a, b)).element);
    return fail(
      error instanceof BusyError
        ? "AI_BUSY"
        : error instanceof HolderError
          ? "OWNER_UNAVAILABLE"
          : "FIZZLED",
    );
  }
}

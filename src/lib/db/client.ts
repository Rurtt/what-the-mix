import { mkdir } from "node:fs/promises";
import { drizzle } from "drizzle-orm/neon-serverless";
import { Pool } from "@neondatabase/serverless";
import { drizzle as local } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { PGlite } from "@electric-sql/pglite";
import { backfill } from "../audio/backfill";
import { START_ITEMS } from "@/config/game";
import { elements } from "./schema";
import type { SQL } from "drizzle-orm";
export type Db = ReturnType<typeof drizzle>;
export type Tx = Pick<
  Db,
  "execute" | "insert" | "update" | "select" | "delete"
>;
export async function rows<T extends Record<string, unknown>>(
  db: Tx,
  q: SQL,
): Promise<T[]> {
  return (await db.execute(q)).rows as T[];
}
export async function starters(db: Tx) {
  await db
    .insert(elements)
    .values(START_ITEMS.map((s) => ({ ...s, is_start: true })))
    .onConflictDoNothing();
  await backfill(db);
}
export async function embedded(path?: string) {
  const db = local(new PGlite(path));
  await migrate(db, { migrationsFolder: "drizzle" });
  const adapter = db as unknown as Db;
  await starters(adapter);
  return adapter;
}
const shared = globalThis as typeof globalThis & { arcade?: Promise<Db> };
async function connect(): Promise<Db> {
  if (process.env.DATABASE_URL)
    return drizzle(new Pool({ connectionString: process.env.DATABASE_URL }));
  if (process.env.NODE_ENV === "production")
    throw Error("Missing DATABASE_URL");
  await mkdir(".data", { recursive: true });
  const db = await embedded(
    process.env.ARCADE_REHEARSAL === "true" ? ".data/rehearsal" : ".data/world",
  );
  const { seedDatabase } = await import("../combine/seed");
  await seedDatabase(db);
  return db;
}
export function getDb() {
  return (shared.arcade ??= connect());
}

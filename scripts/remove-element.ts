import env from "@next/env";
import { sql } from "drizzle-orm";
import { getDb, rows } from "../src/lib/db/client";
env.loadEnvConfig(process.cwd());
const slug = process.argv[2];
if (!slug) throw Error("Missing slug");
await (
  await getDb()
).transaction(async (tx) => {
  const [e] = await rows<{ id: number }>(
    tx,
    sql`select id from elements where slug=${slug} and not is_start and discovered_by is null for update`,
  );
  if (!e) throw Error("Unknown or protected item");
  await tx.execute(
    sql`delete from recipes where ${e.id} in (a_id,b_id,result_id)`,
  );
  await tx.execute(sql`delete from elements where id=${e.id}`);
});

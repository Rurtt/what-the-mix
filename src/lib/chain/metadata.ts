import { kub } from "./kub";
import { discoveryScope } from "./scope";
import { sql } from "drizzle-orm";
import { rows, type Db } from "../db/client";
type Item = {
  name: string;
  emoji: string;
  a: string;
  b: string;
  depth: number;
};
export async function minted(db: Db, id: number) {
  const scope = discoveryScope();
  if (!scope && process.env.NODE_ENV === "production") return undefined;
  return (
    await rows<Item>(
      db,
      sql`select e.name,e.emoji,a.name a,b.name b,e.depth from elements e join recipes r on r.id=e.discovery_recipe_id join elements a on a.id=r.a_id join elements b on b.id=r.b_id where ${scope ? sql`exists(select 1 from mint_jobs j where j.element_id=e.id and j.scope=${scope} and j.status='done' and j.token_id=${id})` : sql`e.token_id=${id}`}`,
    )
  )[0];
}
function xml(s: string) {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("'", "&apos;")
    .replaceAll('"', "&quot;");
}
export function svg(e: Pick<Item, "name" | "emoji">) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><rect width="600" height="600" fill="#07060D"/><circle cx="300" cy="245" r="180" stroke="#21E6FF" fill="#12101F"/><g text-anchor="middle" fill="#21E6FF" font-family="sans-serif"><text x="300" y="307" font-size="160">${xml(e.emoji)}</text><text x="300" y="498" font-size="${Math.min(38, 510 / e.name.length)}">${xml(e.name)}</text></g></svg>`;
}
export function metadata(e: Item, url: string, id: number) {
  return {
    name: e.name,
    description: "First discovery on " + kub.name,
    image: new URL("/api/nft/" + id + "/image", url).href,
    attributes: [
      { trait_type: "Recipe", value: e.a + " + " + e.b },
      { trait_type: "Depth", value: e.depth },
    ],
  };
}

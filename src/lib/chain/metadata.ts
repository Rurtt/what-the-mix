import { sql } from "drizzle-orm";
import { rows, type Db } from "../db/client";
type Item = {
  name: string;
  emoji: string;
  handle: string;
  a: string;
  b: string;
  depth: number;
};
export async function minted(db: Db, id: number) {
  return (
    await rows<Item>(
      db,
      sql`select e.name,e.emoji,p.handle,a.name a,b.name b,e.depth from elements e join players p on p.id=e.discovered_by join recipes r on r.id=e.discovery_recipe_id join elements a on a.id=r.a_id join elements b on b.id=r.b_id where e.token_id=${id}`,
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
    description: "First discovery on KUB Testnet",
    image: new URL("/api/nft/" + id + "/image", url).href,
    attributes: [
      { trait_type: "Discoverer", value: e.handle },
      { trait_type: "Recipe", value: e.a + " + " + e.b },
      { trait_type: "Depth", value: e.depth },
    ],
  };
}

import { BookOpen, Search, ChevronUp, Info } from "lucide-react";
import { useState, type ReactNode } from "react";
import type { ElementView } from "@/lib/combine/combine";
export function Book({
  badge,
  items,
  tile,
  discarding,
}: {
  badge?: { name: string; foil: boolean };
  items: ElementView[];
  discarding?: boolean;
  tile: (item: ElementView) => ReactNode;
}) {
  const [search, filter] = useState(""),
    [full, toggle] = useState(false);
  const found = items.filter((e) =>
    e.name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  return (
    <aside
      className={(full ? "expanded" : "") + (discarding ? " discarding" : "")}
    >
      <h2 className="bookTitle">
        <BookOpen size={19} /> Item book <b>{items.length}</b>
      </h2>
      <button
        className="bookTitle"
        onClick={() => toggle(!full)}
        aria-expanded={full}
      >
        <BookOpen size={19} /> Item book <b>{items.length}</b>
        <ChevronUp />
      </button>
      <label className="search">
        <Search size={17} />
        <input
          type="search"
          placeholder="Search items"
          aria-label="Search items"
          value={search}
          onChange={(e) => filter(e.target.value)}
        />
      </label>
      <div className="library">
        {found.map((item) => (
          <div
            key={item.id}
            className={
              badge?.name === item.name
                ? badge.foil
                  ? "foil equipped"
                  : "equipped"
                : ""
            }
          >
            {badge?.name === item.name && (
              <small>{badge.foil ? "✦ Foil · " : ""}Owner badge</small>
            )}
            {tile(item)}
            {item.depth > 0 && (
              <a title={"Inspect " + item.name} href={"/item/" + item.slug}>
                <Info size={15} />
              </a>
            )}
          </div>
        ))}
        {!found.length && <small>No items found</small>}
      </div>
    </aside>
  );
}

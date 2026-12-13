import { useState, useEffect, type ReactNode } from "react";
import type { Me } from "@/lib/client/api";
import { LivingDiscovery } from "./LivingDiscovery";
import type { Hints } from "@/lib/daily/discoveries";
export function GlobalIngredient({
  me,
  tile,
  hints,
}: {
  me: Me;
  tile: ReactNode;
  hints: Hints | null;
}) {
  const [now, tick] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const left = Math.ceil((Date.parse(me.expiresAt) - now) / 60000);
  const item = me.globalIngredient;
  if (left <= 0 || !item) return null;
  return (
    <section className="daily">
      <div>
        {tile}
        <div>
          <b>
            <a href={"/item/" + item.slug} title={"Inspect " + item.name}>
              Global Ingredient
            </a>{" "}
            · {Math.floor(left / 60)}h {left % 60}m
          </b>
          <small>
            {me.book.some((e) => e.id === item.id)
              ? "In your book"
              : "Borrowed today"}{" "}
            · Normal combine cost applies
          </small>
        </div>
      </div>
      <LivingDiscovery name={item.name} hints={hints} />
    </section>
  );
}

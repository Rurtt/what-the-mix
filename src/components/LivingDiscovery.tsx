import type { Hints } from "@/lib/daily/discoveries";
export function LivingDiscovery({
  name,
  hints,
}: {
  name: string;
  hints: Hints | null;
}) {
  return (
    <div className="clues">
      {hints?.count ? (
        <>
          <b>{hints.count} today</b>
          {hints.items.map((e) => (
            <span key={e.result.id}>
              {name} + {e.partner?.name ?? "?"} = {e.result.name}
              {e.handle && ` · by ${e.handle}`}
            </span>
          ))}
        </>
      ) : (
        <span>Try mixing {name} with an item from your book.</span>
      )}
    </div>
  );
}

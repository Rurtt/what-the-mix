import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as PE,
} from "react";
import { Eraser, Trash2, Move, MousePointer2, Plus } from "lucide-react";
import { GAME, START_ITEMS } from "@/config/game";
import { makeSoundRecipe } from "@/lib/audio/recipe";
import type { ElementView as Item } from "@/lib/combine/combine";
import type { useGame } from "@/lib/client/useGame";
import {
  dropPiece,
  freeSpot,
  replacePair,
  type Point,
} from "@/lib/client/sandbox";
import { Book } from "./Book";
import { GlobalIngredient } from "./GlobalIngredient";
import { LoginPanel } from "./LoginPanel";
import { WorldFirst, Mint } from "./WorldFirst";
import { Toast } from "./Toast";
import { News } from "./News";

const starters = START_ITEMS.map((e, i) => ({
  ...e,
  id: i + 1,
  depth: 0,
  sound: makeSoundRecipe({ ...e, id: i + 1 }, []),
}));
type Piece = Point & { item: Item; key: number; loanDay?: string };
type Source = { item: Item; piece?: Piece };
type Drag = Point & Source & { target?: number; discard: boolean };
type Pending = Point & { items: Item[]; keys: number[] };

function position(p: Point) {
  return { "--x": p.x + "cqw", "--y": p.y + "cqh" } as CSSProperties;
}
function face(item: Item) {
  return (
    <>
      <span aria-hidden>{item.emoji}</span>
      <strong>{item.name}</strong>
    </>
  );
}

function center(node: DOMRect, area: DOMRect) {
  return {
    x: node.left + node.width / 2 - area.left,
    y: node.top + node.height / 2 - area.top,
  };
}

function Gesture() {
  return (
    <svg className="gesture" viewBox="0 0 132 66" aria-hidden>
      <path
        d="M7 33C32 33 36 15 64 15S101 33 122 33"
        fill="none"
        stroke="currentColor"
        strokeDasharray="3 5"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="m115 26 9 7-10 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path fill="currentColor" d="M61 3h6v8h8v6h-8v8h-6v-8h-8v-6h8z" />
      <path fill="#f1fcff" d="M45 3h4v4h-4zm32 20h4v4h-4z" />
      <g transform="translate(53 32)">
        <MousePointer2
          size={26}
          fill="currentColor"
          stroke="var(--bg)"
          strokeWidth={1.5}
        />
      </g>
    </svg>
  );
}

export function Board({ game }: { game: ReturnType<typeof useGame> }) {
  const { busy, me, error, combine, start } = game;
  const [pieces, place] = useState<Piece[]>([]);
  const [selection, select] = useState<number>();
  const [last, setLast] = useState<number>();
  const [pending, setPending] = useState<Pending>();
  const [drag, setDrag] = useState<Drag>();
  const [win, celebrate] = useState<Item>();
  const stage = useRef<HTMLDivElement>(null);
  const counter = useRef(0);
  const down = useRef<(Point & { id: number }) | null>(null);
  useEffect(() => {
    function dismiss(event: KeyboardEvent) {
      if (event.key === "Escape") {
        select(undefined);
        down.current = null;
        setDrag(undefined);
      }
    }
    window.addEventListener("keydown", dismiss);
    return () => window.removeEventListener("keydown", dismiss);
  }, []);
  const visible = !me
    ? []
    : pieces.filter(
        (p) =>
          !p.loanDay ||
          p.loanDay === me?.day ||
          me?.book.some((e) => e.id === p.item.id),
      );
  const selected = visible.find((p) => p.key === selection);

  function make(item: Item, point: Point): Piece {
    const loanDay =
      me?.globalIngredient?.id === item.id &&
      !me.book.some((e) => e.id === item.id)
        ? me.day
        : undefined;
    return { ...point, item, key: ++counter.current, loanDay };
  }
  function remove(key: number) {
    place(visible.filter((p) => p.key !== key));
    if (key === selection) select(undefined);
  }
  function hit(x: number, y: number, except?: number) {
    const nodes =
      stage.current?.querySelectorAll<HTMLElement>("[data-piece]") ?? [];
    for (const el of Array.from(nodes).reverse()) {
      const key = Number(el.dataset.piece);
      if (key === except) continue;
      const rect = el.getBoundingClientRect();
      if (
        x >= rect.left - 5 &&
        x <= rect.right + 5 &&
        y >= rect.top - 5 &&
        y <= rect.bottom + 5
      )
        return key;
    }
  }
  function locationOfTap(button: HTMLElement) {
    const area = stage.current!.getBoundingClientRect();
    const occupied = Array.from(
      stage.current!.querySelectorAll(".piece"),
      (el) => {
        const rect = el.getBoundingClientRect();
        return {
          ...center(rect, area),
          width: rect.width,
          height: rect.height,
        };
      },
    );
    return freeSpot(area, occupied, Math.min(210, button.offsetWidth + 12));
  }

  async function mix(a: Source, b: Source, point: Point) {
    const keys = [a.piece, b.piece].flatMap((p) => (p ? [p.key] : []));
    setLast(undefined);
    setPending({ ...point, items: [a.item, b.item], keys });
    select(undefined);
    try {
      const result = await combine(a.item.id, b.item.id);
      if (!result) return;
      const created = make(result.element, point);
      place(replacePair(visible, keys, created));
      setLast(created.key);
      if (result.worldFirst) celebrate(result.element);
    } finally {
      setPending(undefined);
    }
  }

  // A first gesture on the starter shelf is also a guest entry point.
  // Resolve preview IDs against the signed-in book before using them.
  async function add(item: Item, point: Point, arm: boolean) {
    const owned = me
      ? item
      : (await start())?.book.find((e) => e.slug === item.slug);
    if (!owned) return;
    const piece = make(owned, point);
    place(dropPiece(visible, piece));
    select(arm ? piece.key : undefined);
  }

  async function selectExample(item: Item) {
    const player = await start();
    if (!player || !stage.current) return;
    // Keep both examples in reach for the second tap, including on wide screens.
    const spread = Math.min(28, 11000 / stage.current.clientWidth);
    const pair = starters.slice(0, 2).flatMap((preview, i) => {
      const owned = player.book.find((e) => e.slug === preview.slug);
      return owned
        ? [make(owned, { x: 50 + (i ? spread : -spread), y: 44 })]
        : [];
    });
    place(pair);
    select(pair.find((p) => p.item.slug === item.slug)?.key);
  }

  function tile(item: Item, piece?: Piece, example = false) {
    const source = { item, piece };
    function tap(button: HTMLButtonElement) {
      if (busy) return;
      if (example) {
        void selectExample(item);
        return;
      }
      if (piece && selected?.key === piece.key) {
        select(undefined);
        return;
      }
      if (selected) {
        void mix(
          { item: selected.item, piece: selected },
          source,
          piece ?? selected,
        );
        return;
      }
      if (piece) {
        select(piece.key);
        return;
      }
      void add(item, locationOfTap(button), true);
    }
    async function release(e: PE<HTMLButtonElement>) {
      const d = down.current;
      if (!d || d.id !== e.pointerId || !stage.current) return;
      down.current = null;
      setDrag(undefined);
      const x = e.clientX,
        y = e.clientY;
      if (Math.hypot(x - d.x, y - d.y) < 6) {
        if (!drag) tap(e.currentTarget);
        return;
      }
      const rect = stage.current.getBoundingClientRect();
      if (piece && document.elementFromPoint(x, y)?.closest("aside")) {
        remove(piece.key);
        return;
      }
      if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom)
        return;
      const target = hit(x, y, piece?.key ?? (example ? -item.id : undefined));
      const other = visible.find((p) => p.key === target);
      if (other) {
        await mix(source, { item: other.item, piece: other }, other);
        return;
      }
      if (!me && target !== undefined && target < 0) {
        const partner = starters[-target - 1];
        const player = await start();
        const left = player?.book.find((e) => e.slug === item.slug),
          right = player?.book.find((e) => e.slug === partner.slug);
        if (left && right)
          await mix({ item: left }, { item: right }, { x: 50, y: 50 });
        return;
      }
      const point = {
        x: (100 * (x - rect.left)) / rect.width,
        y: (100 * (y - rect.top)) / rect.height,
      };
      if (!piece) {
        await add(item, point, false);
        return;
      }
      place(dropPiece(visible, { ...piece, ...point }));
      select(undefined);
    }
    return (
      <button
        type="button"
        className="tile"
        disabled={busy}
        aria-label={item.name}
        data-starter={item.depth === 0 ? true : undefined}
        aria-pressed={piece ? selection === piece.key : undefined}
        data-piece={example ? -item.id : undefined}
        onClick={(e) => {
          if (e.detail === 0) tap(e.currentTarget);
        }}
        onKeyDown={(e) => {
          if (piece && ["Delete", "Backspace"].includes(e.key)) {
            e.preventDefault();
            remove(piece.key);
          }
        }}
        onPointerDown={(e) => {
          if (e.button !== 0 || !e.isPrimary || busy) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          down.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
        }}
        onPointerMove={(e) => {
          const d = down.current,
            x = e.clientX,
            y = e.clientY;
          if (!d || d.id !== e.pointerId || Math.hypot(x - d.x, y - d.y) < 6)
            return;
          const target = hit(
            x,
            y,
            piece?.key ?? (example ? -item.id : undefined),
          );
          const discard =
            !!piece && !!document.elementFromPoint(x, y)?.closest("aside");
          setDrag({ ...source, x, y, target, discard });
        }}
        onPointerUp={release}
        onLostPointerCapture={(e) => {
          if (e.pointerId === down.current?.id) {
            down.current = null;
            setDrag(undefined);
          }
        }}
      >
        {face(item)}
      </button>
    );
  }

  return (
    <>
      <div className="arena">
        {me?.globalIngredient && (
          <GlobalIngredient
            me={me}
            hints={game.hints}
            tile={tile(me.globalIngredient)}
          />
        )}
        {game.news && <News text={game.news} close={game.dismissNews} />}
        <div
          className="stage"
          ref={stage}
          aria-label="Crafting canvas"
          onPointerDown={(e) => {
            if (e.target === e.currentTarget) select(undefined);
          }}
        >
          {!me ? (
            <div className="intro">
              <div className="examples">
                {tile(starters[0], undefined, true)}
                <Gesture />
                {tile(starters[1], undefined, true)}
              </div>
              <h1>Drag together or tap two items</h1>
              <LoginPanel start={start} busy={busy} />
            </div>
          ) : !visible.length && !pending ? (
            <div className="hint">
              <Move size={24} />
              <span>Drag items here or tap two to combine</span>
            </div>
          ) : null}
          {visible.map((p) => (
            <div
              className={[
                "piece",
                p.key === last ? "result" : "",
                drag?.piece?.key === p.key ? "moving" : "",
                drag?.target === p.key ? "over" : "",
                pending?.keys.includes(p.key) ? "merging" : "",
              ].join(" ")}
              data-piece={p.key}
              key={p.key}
              style={position(p)}
            >
              {tile(p.item, p)}
            </div>
          ))}
          {pending && (
            <div className="fusing" style={position(pending)} role="status">
              <span>{pending.items[0].emoji}</span>
              <Plus size={14} />
              <span>{pending.items[1].emoji}</span>
              <strong>Fusing…</strong>
            </div>
          )}
        </div>
        <div className="sr-only" role="status">
          {!pending && visible.find((p) => p.key === last)?.item.name}
        </div>
        {me && (
          <div className="tools">
            {me.mint && <Mint key={me.mint.id} {...me.mint} />}
            {me.accountKind === "guest" &&
              me.freeLeft === 0 &&
              process.env.NEXT_PUBLIC_WEB3AUTH_CLIENT_ID && (
                <button
                  className="claim"
                  onClick={game.claim}
                  disabled={game.claiming}
                >
                  Sign in with Google for {GAME.FREE_GOOGLE - GAME.FREE_GUEST}{" "}
                  more today.
                </button>
              )}
            {selected && (
              <button
                className="discard"
                aria-label={"Remove " + selected.item.name}
                onClick={() => remove(selected.key)}
                disabled={busy}
              >
                <Trash2 size={16} /> Remove
              </button>
            )}
            {visible.length > 0 && (
              <button
                className="reset"
                aria-label="Clear board"
                disabled={busy}
                onClick={() => {
                  select(undefined);
                  place([]);
                }}
              >
                <Eraser size={17} />
                Clear board
              </button>
            )}
          </div>
        )}
        {win && (
          <WorldFirst
            item={win}
            close={() => celebrate(undefined)}
            guest={me?.accountKind === "guest"}
            claim={game.claim}
            claiming={game.claiming}
          />
        )}
        <Toast message={error} />
      </div>
      <Book
        badge={me?.badge}
        items={
          me?.book.filter((e) => e.id !== me.globalIngredient?.id) ?? starters
        }
        tile={(item) => tile(item)}
        discarding={drag?.discard}
      />
      {drag && (
        <div
          aria-hidden
          className={"drag tile" + (drag.target !== undefined ? " ready" : "")}
          style={{ left: drag.x, top: drag.y }}
        >
          {drag.discard ? (
            <>
              <Trash2 size={20} />
              Remove
            </>
          ) : (
            <>
              {face(drag.item)}
              {drag.target !== undefined && <Plus size={14} />}
            </>
          )}
        </div>
      )}
    </>
  );
}

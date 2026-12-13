import { useRef, useState, type PointerEvent as PE } from "react";
import { Plus, RotateCcw } from "lucide-react";
import { makeSoundRecipe } from "@/lib/audio/recipe";
import { START_ITEMS } from "@/config/game";
import type { ElementView as Item } from "@/lib/combine/combine";
import type { useGame } from "@/lib/client/useGame";
import { GlobalIngredient } from "./GlobalIngredient";
import { WorldFirst, Mint } from "./WorldFirst";
import { Book } from "./Book";
import { LoginPanel } from "./LoginPanel";
import { Toast } from "./Toast";
type Piece = { item: Item; x: number; y: number };
const starters = START_ITEMS.map((e, i) => ({
  ...e,
  id: i + 1,
  sound: makeSoundRecipe({ ...e, id: i + 1 }, []),
  depth: 0,
}));
function Scene() {
  return (
    <div className="scene" aria-hidden>
      <svg viewBox="0 0 1000 240" preserveAspectRatio="none">
        {Array.from({ length: 82 }, (_, i) => {
          const h = 14 + ((i * 47) % 67) * (0.25 + Math.abs(41 - i) / 36);
          return (
            <g key={i} transform={`translate(${i * 12.5},${160 - h})`}>
              <path d={`M0 ${h}V0h10v${h}`} fill="#111535" stroke="#34406e" />
              {i % 3 === 1 && <path d="M5 0v-16" stroke="#476398" />}
              <path
                d={`M3 4v${Math.floor(h * 0.65)}`}
                stroke="#459ac0"
                strokeDasharray="2 5"
              />
            </g>
          );
        })}
        <path d="M0 160H1000" stroke="var(--neon)" />
        {Array.from({ length: 41 }, (_, i) => (
          <path
            key={i}
            d={`M${i * 25} 160L${(i - 20) * 75 + 500} 240`}
            stroke="#315686"
          />
        ))}
        {[163, 168, 177, 192, 214, 239].map((y) => (
          <path key={y} d={`M0 ${y}h1000`} stroke="#315686" />
        ))}
      </svg>
    </div>
  );
}
export function Board({ game }: { game: ReturnType<typeof useGame> }) {
  const { busy, me, error, combine, start } = game;
  const [win, celebrate] = useState<Item | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [pieces, place] = useState<Piece[]>([]),
    [result, setResult] = useState<Item | null>(null),
    [drag, setDrag] = useState<Piece | null>(null);
  const [pair, setPair] = useState<Item[]>([]);
  const down = useRef<Piece | null>(null);
  const active = busy && me;
  const chosen = pieces[0];
  async function mix(a: Item, b: Item) {
    setPair([a, b]);
    const r = await combine(a.id, b.id);
    if (r) {
      place([]);
      setResult(r.element);
      if (r.worldFirst) celebrate(r.element);
    }
  }
  function tile(item: Item, index = -1) {
    function tap() {
      if (!me || busy) return;
      if (index >= 0 && pieces.length === 2) {
        void mix(pieces[0].item, pieces[1].item);
        return;
      }
      if (index >= 0 && chosen) {
        place([]);
        return;
      }
      if (chosen) {
        void mix(chosen.item, item);
        return;
      }
      setResult(null);
      place([{ item, x: 50, y: 51 }]);
    }
    function release(e: PE<HTMLButtonElement>) {
      const d = down.current;
      down.current = null;
      setDrag(null);
      if (!d || !stage.current) return;
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 7) {
        tap();
        return;
      }
      const rect = stage.current.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100,
        y = ((e.clientY - rect.top) / rect.height) * 100;
      if (x < 0 || x > 100 || y < 0 || y > 100) return;
      const resting = result ? [{ item: result, x: 50, y: 51 }] : pieces;
      const others = resting.filter((_, i) => i !== index);
      const target = others.find(
        (p) =>
          (Math.abs(x - p.x) * rect.width) / 100 <
            e.currentTarget.offsetWidth * 0.8 + 30 &&
          (Math.abs(y - p.y) * rect.height) / 100 < 100,
      );
      if (target) {
        void mix(target.item, item);
        return;
      }
      const point = {
        item,
        x: Math.min(83, Math.max(17, x)),
        y: Math.min(80, Math.max(36, y)),
      };
      place([...others.slice(-1), point]);
      setResult(null);
    }
    return (
      <button
        className="tile"
        disabled={!me || busy}
        onClick={(e) => {
          if (e.detail === 0) tap();
        }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          down.current = { item, x: e.clientX, y: e.clientY };
        }}
        onPointerMove={(e) => {
          const d = down.current;
          if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 7)
            setDrag({ item, x: e.clientX, y: e.clientY });
        }}
        onPointerUp={release}
        onPointerCancel={() => {
          down.current = null;
          setDrag(null);
        }}
      >
        <span>{item.emoji}</span>
        {item.name}
      </button>
    );
  }
  const title = !me
    ? "Fuse two items"
    : active
      ? "Fusing…"
      : chosen
        ? pieces.length === 2
          ? "Bring them together"
          : "Pick one more"
        : result
          ? result.name
          : "Pick two items";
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
        <div className="stage" ref={stage}>
          <Scene />
          <div className="target" aria-hidden>
            <div />
            <i />
            <b />
          </div>
          <div className="instructions">
            <h1>{title}</h1>
            <p>
              {!me
                ? "Drag or tap two items to discover what they make."
                : active
                  ? "Finding your recipe…"
                  : chosen
                    ? pieces.length === 2
                      ? "Drag one onto the other or tap either item."
                      : "Tap another item or drop it here."
                    : result
                      ? result.id === me?.globalIngredient?.id &&
                        !me.book.some((e) => e.id === result.id)
                        ? "Borrowed today. Tap it to keep mixing."
                        : "In your book. Tap it to keep mixing."
                      : "Tap or drag from your item book."}
            </p>
          </div>
          {!me ? (
            <>
              <div className="preview">
                {tile(starters[0])}
                <Plus size={38} />
                {tile(starters[1])}
              </div>
              <LoginPanel start={start} busy={busy} />
            </>
          ) : active ? (
            <div className="fusing" role="status">
              {pair.map((e, i) => (
                <span key={i}>{e.emoji}</span>
              ))}
            </div>
          ) : (
            <>
              {chosen ? (
                pieces.map((piece, i) => (
                  <div
                    className="piece"
                    key={i}
                    style={{ left: piece.x + "%", top: piece.y + "%" }}
                  >
                    {tile(piece.item, i)}
                  </div>
                ))
              ) : result ? (
                <div className="piece result">{tile(result, 0)}</div>
              ) : (
                <div className="empty">
                  <Plus size={44} />
                </div>
              )}
              {(chosen || result) && (
                <button
                  className="reset"
                  aria-label="Clear board"
                  onClick={() => {
                    place([]);
                    setResult(null);
                  }}
                >
                  <RotateCcw size={17} />
                </button>
              )}
            </>
          )}
          {win && <WorldFirst item={win} close={() => celebrate(null)} />}
          {me?.mint && <Mint key={me.mint.id} {...me.mint} />}
          <Toast message={error} />
        </div>
      </div>
      <Book
        items={
          me?.book.filter((e) => e.id !== me.globalIngredient?.id) ?? starters
        }
        tile={tile}
      />
      {drag && (
        <div className="drag" style={{ left: drag.x, top: drag.y }}>
          {drag.item.emoji}
        </div>
      )}
    </>
  );
}

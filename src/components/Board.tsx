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
  const [chosen, setChosen] = useState<Piece | null>(null),
    [result, setResult] = useState<Item | null>(null),
    [drag, setDrag] = useState<Piece | null>(null);
  const down = useRef<(Piece & { onBoard: boolean }) | null>(null);
  const active = busy && me;
  async function select(item: Item, x = 50, y = 48) {
    if (!me || busy) return;
    setResult(null);
    if (!chosen) {
      setChosen({ item, x, y });
      return;
    }
    const r = await combine(chosen.item.id, item.id);
    if (r) {
      setChosen(null);
      setResult(r.element);
      if (r.worldFirst) celebrate(r.element);
    }
  }
  function tile(item: Item, onBoard = false) {
    async function release(e: PE<HTMLButtonElement>) {
      const d = down.current;
      down.current = null;
      setDrag(null);
      if (!d || !stage.current) return;
      const rect = stage.current.getBoundingClientRect();
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 7) {
        if (onBoard && chosen) setChosen(null);
        else void select(item);
        return;
      }
      const x = ((e.clientX - rect.left) / rect.width) * 100,
        y = ((e.clientY - rect.top) / rect.height) * 100;
      if (x < 0 || x > 100 || y < 0 || y > 100) return;
      const point = {
        item,
        x: Math.min(82, Math.max(18, x)),
        y: Math.min(80, Math.max(20, y)),
      };
      if (onBoard || (!chosen && !result)) {
        setChosen(point);
        setResult(null);
        return;
      }
      if (result) {
        setChosen(point);
        setResult(null);
        if (
          Math.abs(x - 50) * rect.width < 10500 &&
          Math.abs(y - 48) * rect.height < 9500
        ) {
          const r = await combine(result.id, item.id);
          if (r) {
            setChosen(null);
            setResult(r.element);
            if (r.worldFirst) celebrate(r.element);
          }
        }
        return;
      }
      if (chosen) void select(item, x, y);
    }
    return (
      <button
        className="tile"
        disabled={!me || busy}
        onClick={(e) => {
          if (e.detail === 0) void select(item);
        }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          down.current = { item, x: e.clientX, y: e.clientY, onBoard };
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
        ? "Pick one more"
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
                    ? "Tap another item or drop it here."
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
            <div className="fusing">
              <i />
              <i />
            </div>
          ) : (
            <>
              {chosen ? (
                <div
                  className="piece"
                  style={{ left: chosen.x + "%", top: chosen.y + "%" }}
                >
                  {tile(chosen.item, true)}
                </div>
              ) : result ? (
                <div className="piece result">{tile(result, true)}</div>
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
                    setChosen(null);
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

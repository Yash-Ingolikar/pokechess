import { fileOf, kingDangerSquares, rankOf, type GameState, type Move, type Piece, type Square } from '@pokechess/engine';
import { useRef } from 'react';
import { LINES } from '../theme';
import { TokenG } from './Token';

export interface Blast {
  key: number;
  piece: Piece;
  sq: Square;
  /** ms to wait before blasting off */
  delay?: number;
}

/** Greninja's hit and run: the piece darts to `to` and back to `from`. */
export interface HitRun {
  key: number;
  id: string;
  from: Square;
  to: Square;
}

interface Props {
  state: GameState;
  flipped: boolean;
  selected: Square | null;
  moves: Move[];
  lastMove: Move | null;
  checkSquare: Square | null;
  blasts: Blast[];
  hitRun?: HitRun | null;
  interactive: boolean;
  onSquare: (sq: Square) => void;
  onDex: (sq: Square) => void;
}

const S = 100;

export function Board({ state, flipped, selected, moves, lastMove, checkSquare, blasts, hitRun, interactive, onSquare, onDex }: Props) {
  const xy = (sq: Square) => {
    const f = fileOf(sq);
    const r = rankOf(sq);
    return flipped ? { x: (7 - f) * S, y: r * S } : { x: f * S, y: (7 - r) * S };
  };
  const press = useRef<{ t: number; sq: Square; fired: boolean } | null>(null);

  const selPiece = selected !== null ? state.board[selected] : null;

  // Squares next to (or within dash range of) the selected King that it may not enter because they are attacked.
  const danger: Square[] = selPiece?.kind === 'k' ? kingDangerSquares(state, selected!) : [];

  const byTarget = new Map<Square, Move[]>();
  for (const m of moves) byTarget.set(m.to, [...(byTarget.get(m.to) ?? []), m]);
  const hasHitRun = moves.some((m) => m.hitAndRun);

  const pieces: { p: Piece; sq: Square }[] = [];
  state.board.forEach((p, sq) => p && pieces.push({ p, sq }));
  pieces.sort((a, b) => (a.p.id < b.p.id ? -1 : 1));

  const startPress = (sq: Square) => {
    const t = window.setTimeout(() => {
      if (press.current && press.current.sq === sq && state.board[sq]) {
        press.current.fired = true;
        onDex(sq);
      }
    }, 550);
    press.current = { t, sq, fired: false };
  };
  const endPress = () => {
    if (press.current) window.clearTimeout(press.current.t);
  };

  const squares = [];
  for (let sq = 0; sq < 64; sq++) {
    const { x, y } = xy(sq);
    const light = (fileOf(sq) + rankOf(sq)) % 2 === 1;
    squares.push(
      <rect key={sq} x={x} y={y} width={S} height={S} className={light ? 'sq-light' : 'sq-dark'} />,
    );
  }

  const coords = [];
  for (let i = 0; i < 8; i++) {
    const file = flipped ? 7 - i : i;
    const rank = flipped ? i : 7 - i;
    coords.push(
      <text key={`f${i}`} x={i * S + 6} y={8 * S - 7} className="coord">
        {String.fromCharCode(97 + file)}
      </text>,
      <text key={`r${i}`} x={6} y={i * S + 18} className="coord">
        {rank + 1}
      </text>,
    );
  }

  return (
    <svg className="board" viewBox={`0 0 ${8 * S} ${8 * S}`} role="grid" aria-label="Chess board">
      <defs>
        <radialGradient id="checkGlow">
          <stop offset="0%" stopColor="#ff3b3b" stopOpacity="0.95" />
          <stop offset="60%" stopColor="#ff3b3b" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#ff3b3b" stopOpacity="0" />
        </radialGradient>
      </defs>
      {squares}
      {lastMove &&
        [lastMove.from, lastMove.hitAndRun ? lastMove.to : lastMove.to].map((s, i) => {
          const { x, y } = xy(s);
          return <rect key={`lm${i}`} x={x} y={y} width={S} height={S} className="last-move" />;
        })}
      {danger.map((s) => {
        const { x, y } = xy(s);
        const m = S * 0.34;
        return (
          <g key={`d${s}`}>
            <rect x={x} y={y} width={S} height={S} className="danger" />
            <path d={`M${x + m} ${y + m} L${x + S - m} ${y + S - m} M${x + S - m} ${y + m} L${x + m} ${y + S - m}`} className="danger-x" />
          </g>
        );
      })}
      {selected !== null && (() => {
        const { x, y } = xy(selected);
        return <rect x={x + 3} y={y + 3} width={S - 6} height={S - 6} className="selected" rx={10} />;
      })()}
      {checkSquare !== null && (() => {
        const { x, y } = xy(checkSquare);
        return <circle cx={x + S / 2} cy={y + S / 2} r={S * 0.62} fill="url(#checkGlow)" />;
      })()}
      {coords}

      {/* captured pieces, drawn under the others so an attacker that arrives stays visible */}
      {blasts.map((b) => {
        const { x, y } = xy(b.sq);
        return (
          <g key={`blast${b.key}`} transform={`translate(${x + S / 2} ${y + S / 2})`} pointerEvents="none">
            <g className="blast" style={{ animationDelay: `${b.delay ?? 0}ms` }}>
              <g transform="scale(0.88)">
                <TokenG kind={b.piece.kind} stage={b.piece.stage} color={b.piece.color} />
              </g>
            </g>
            <path className="twinkle" style={{ animationDelay: `${b.delay ?? 0}ms` }} d="M0 -16 L4 -4 L16 0 L4 4 L0 16 L-4 4 L-16 0 L-4 -4 Z" fill="#fff6c2" />
          </g>
        );
      })}

      {pieces.map(({ p, sq }) => {
        const { x, y } = xy(sq);
        const token = (
          <g className={`piece-inner${sq === selected ? ' lifted' : ''}`} transform="scale(0.88)">
            <TokenG kind={p.kind} stage={p.stage} color={p.color} />
          </g>
        );
        let body = token;
        if (hitRun && hitRun.id === p.id && hitRun.from === sq) {
          const a = xy(hitRun.from);
          const b = xy(hitRun.to);
          body = (
            <g key={hitRun.key} className="hitrun-anim" style={{ ['--dx' as string]: `${b.x - a.x}px`, ['--dy' as string]: `${b.y - a.y}px` }}>
              {token}
            </g>
          );
        }
        return (
          <g key={p.id} className="piece" style={{ transform: `translate(${x + S / 2}px, ${y + S / 2}px)` }}>
            {body}
          </g>
        );
      })}

      {/* move hints, drawn above pieces so captures are visible */}
      {selPiece &&
        [...byTarget.entries()].map(([to, ms]) => {
          const { x, y } = xy(to);
          const cx = x + S / 2;
          const cy = y + S / 2;
          const m = ms.find((mm) => !mm.hitAndRun) ?? ms[0];
          if (m.type === 'capture' || m.type === 'enpassant') {
            return <circle key={`h${to}`} cx={cx} cy={cy} r={44} className="hint-capture" />;
          }
          if (m.type === 'power') {
            const gold = m.power === 'quick-attack';
            const color = gold ? '#ffcb3b' : LINES[m.piece].typeColor;
            return (
              <g key={`h${to}`}>
                <circle cx={cx} cy={cy} r={24} fill={color} opacity={0.35} className="hint-glow" />
                <circle cx={cx} cy={cy} r={14} fill={color} stroke="#1e2a4a" strokeWidth={3} />
              </g>
            );
          }
          return <circle key={`h${to}`} cx={cx} cy={cy} r={14} className="hint-move" />;
        })}
      {selected !== null && hasHitRun && (() => {
        const { x, y } = xy(selected);
        return <circle cx={x + S / 2} cy={y + S / 2} r={46} className="hint-gold" />;
      })()}

      {/* hit targets */}
      {Array.from({ length: 64 }, (_, sq) => {
        const { x, y } = xy(sq);
        return (
          <rect
            key={`t${sq}`}
            x={x}
            y={y}
            width={S}
            height={S}
            fill="transparent"
            className={interactive ? 'hit' : undefined}
            onPointerDown={() => startPress(sq)}
            onPointerUp={endPress}
            onPointerLeave={endPress}
            onClick={() => {
              if (press.current?.fired) {
                press.current = null;
                return;
              }
              onSquare(sq);
            }}
            onContextMenu={(e) => {
              e.preventDefault();
              if (state.board[sq]) onDex(sq);
            }}
          />
        );
      })}
    </svg>
  );
}

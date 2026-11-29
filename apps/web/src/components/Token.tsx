import type { Color, Kind, Stage } from '@pokechess/engine';
import { ClassicPiece } from '../classic';
import { Face } from '../faces';
import { usePieceStyle, type PieceStyle } from '../settings';
import { faceOf } from '../theme';

const GLYPH: Record<Kind, string> = { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' };

/** A piece token in a -50..50 box: face, chess badge, and 1 to 3 stage stars. */
function Stars({ stage, x, y }: { stage: Stage; x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: stage }).map((_, i) => (
        <path
          key={i}
          transform={`translate(${-i * 9} ${-i * 2}) scale(0.55)`}
          d="M0 -10 L3 -3 L10 -3 L4 2 L6 10 L0 5 L-6 10 L-4 2 L-10 -3 L-3 -3 Z"
          fill="#ffcb3b"
          stroke="#1e2a4a"
          strokeWidth={2.5}
        />
      ))}
    </g>
  );
}

/** Classic theme: the chess piece is the main picture, the Pokémon sits in a small corner badge. */
function ClassicToken({ kind, stage, color }: { kind: Kind; stage: Stage; color: Color }) {
  const dark = color === 'b';
  return (
    <g>
      <g transform="translate(4 4) scale(0.9)">
        <ClassicPiece kind={kind} color={color} />
      </g>
      <g transform="translate(-31 -31)">
        <circle r={17} fill={dark ? '#2b3150' : '#fff8e8'} stroke={dark ? '#0e1430' : '#1e2a4a'} strokeWidth={3} />
        <g transform="scale(0.3)">
          <Face id={faceOf(kind, stage)} shiny={dark} />
        </g>
      </g>
      <Stars stage={stage} x={36} y={-36} />
    </g>
  );
}

export function TokenG({ style: forced, ...props }: { kind: Kind; stage: Stage; color: Color; style?: PieceStyle }) {
  const current = usePieceStyle();
  return (forced ?? current) === 'classic' ? <ClassicToken {...props} /> : <PokemonToken {...props} />;
}

function PokemonToken({ kind, stage, color }: { kind: Kind; stage: Stage; color: Color }) {
  const dark = color === 'b';
  return (
    <g>
      <circle r={46} fill={dark ? '#2b3150' : '#fff8e8'} stroke={dark ? '#0e1430' : '#1e2a4a'} strokeWidth={4} />
      <circle r={40.5} fill="none" stroke={dark ? '#ffcb3b' : '#e2483d'} strokeWidth={2} opacity={0.75} />
      <g transform="scale(0.8)">
        <Face id={faceOf(kind, stage)} shiny={dark} />
      </g>
      <g transform="translate(31 31)">
        <circle r={14} fill={dark ? '#0e1430' : '#1e2a4a'} stroke={dark ? '#ffcb3b' : '#fff8e8'} strokeWidth={2.5} />
        <text y={6.5} textAnchor="middle" fontSize={19} fill={dark ? '#ffcb3b' : '#fff8e8'} fontFamily="'Segoe UI Symbol','Noto Sans Symbols 2','DejaVu Sans',sans-serif">
          {GLYPH[kind]}
        </text>
      </g>
      <Stars stage={stage} x={34} y={-34} />
    </g>
  );
}

export function Token({ kind, stage, color, size = 56, title, style }: { kind: Kind; stage: Stage; color: Color; size?: number; title?: string; style?: PieceStyle }) {
  return (
    <svg width={size} height={size} viewBox="-50 -50 100 100" role="img" aria-label={title}>
      {title && <title>{title}</title>}
      <TokenG kind={kind} stage={stage} color={color} style={style} />
    </svg>
  );
}

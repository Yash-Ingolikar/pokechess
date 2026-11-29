import type { Color, Kind, Stage } from '@pokechess/engine';
import { Face } from '../faces';
import { faceOf } from '../theme';

const GLYPH: Record<Kind, string> = { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' };

/** A piece token in a -50..50 box: face, chess badge, and 1 to 3 stage stars. */
export function TokenG({ kind, stage, color }: { kind: Kind; stage: Stage; color: Color }) {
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
      <g transform="translate(34 -34)">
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
    </g>
  );
}

export function Token({ kind, stage, color, size = 56, title }: { kind: Kind; stage: Stage; color: Color; size?: number; title?: string }) {
  return (
    <svg width={size} height={size} viewBox="-50 -50 100 100" role="img" aria-label={title}>
      {title && <title>{title}</title>}
      <TokenG kind={kind} stage={stage} color={color} />
    </svg>
  );
}

/** Classic chess piece silhouettes in a -50..50 box, drawn for the "Classic pieces" theme. */
import type { Color, Kind } from '@pokechess/engine';

const BASE = 'M-24 28 h48 a4 4 0 0 1 4 4 v6 h-56 v-6 a4 4 0 0 1 4 -4 Z';

const PATHS: Record<Kind, { d: string[]; balls?: [number, number, number][]; details?: string[] }> = {
  p: { d: ['M-14 28 Q-14 6 -7 -4 L7 -4 Q14 6 14 28 Z', BASE], balls: [[0, -16, 12]] },
  r: {
    d: ['M-20 -34 h8 v7 h8 v-7 h8 v7 h8 v-7 h8 v16 l-6 6 v32 l6 6 v4 h-40 v-4 l6 -6 v-32 l-6 -6 Z', BASE],
    details: ['M-14 -12 h28'],
  },
  n: {
    d: ['M-18 28 L-15 10 Q-10 0 0 -6 Q-10 -2 -18 -4 Q-26 -8 -22 -16 L-6 -30 L-4 -42 L6 -32 Q24 -24 22 2 L20 28 Z', BASE],
    balls: [],
    details: ['M-8 -22 l3 0'],
  },
  b: {
    d: ['M0 -32 Q-17 -16 -12 4 Q-11 10 -8 12 L-14 28 L14 28 L8 12 Q11 10 12 4 Q17 -16 0 -32 Z', BASE],
    balls: [[0, -36, 6]],
    details: ['M6 -18 L-4 -6', 'M-11 12 h22'],
  },
  q: {
    d: ['M-24 -14 L-16 18 L16 18 L24 -14 L12 2 L10 -22 L4 0 L0 -28 L-4 0 L-10 -22 L-12 2 Z', 'M-18 18 h36 l-2 10 h-32 Z', BASE],
    balls: [[-24, -16, 4.5], [-10, -24, 4.5], [0, -31, 4.5], [10, -24, 4.5], [24, -16, 4.5]],
  },
  k: {
    d: ['M-3 -46 h6 v6 h6 v6 h-6 v8 h-6 v-8 h-6 v-6 h6 Z', 'M-22 -16 Q0 -30 22 -16 L14 18 L-14 18 Z', 'M-18 18 h36 l-2 10 h-32 Z', BASE],
  },
};

export function ClassicPiece({ kind, color }: { kind: Kind; color: Color }) {
  const fill = color === 'w' ? '#fffdf6' : '#262b44';
  const stroke = color === 'w' ? '#1e2a4a' : '#0b0f22';
  const detail = color === 'w' ? '#1e2a4a' : '#ffcb3b';
  const shape = PATHS[kind];
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {shape.d.map((d, i) => (
        <path key={i} d={d} fill={fill} stroke={stroke} strokeWidth={4} />
      ))}
      {shape.balls?.map(([x, y, r], i) => (
        <circle key={`b${i}`} cx={x} cy={y} r={r} fill={fill} stroke={stroke} strokeWidth={4} />
      ))}
      {shape.details?.map((d, i) => (
        <path key={`d${i}`} d={d} fill="none" stroke={detail} strokeWidth={3} />
      ))}
    </g>
  );
}

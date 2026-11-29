/**
 * Original flat fan-art faces, drawn in SVG in a -50..50 box. Not traced from official art.
 * White pieces use normal colours; Black pieces use "shiny" colour variants.
 */
import type { ReactElement } from 'react';
import type { FaceId } from './theme';

const INK = '#1e2a4a';
const SW = 2.6; // outline width

interface Pal {
  [k: string]: string;
}

const PALETTES: Record<FaceId, { normal: Pal; shiny: Pal }> = {
  pawniard: { normal: { head: '#d4434f', face: '#34313f', blade: '#d5dbe3', eye: '#ffd23f' }, shiny: { head: '#3d6fb5', face: '#2b2a35', blade: '#f2c94c', eye: '#ff6b6b' } },
  bisharp: { normal: { head: '#c93a46', face: '#34313f', blade: '#f2c94c', guard: '#d5dbe3', eye: '#ffd23f' }, shiny: { head: '#3a64a8', face: '#26252f', blade: '#e9eef5', guard: '#f2c94c', eye: '#ff6b6b' } },
  kingambit: { normal: { head: '#b8303c', face: '#2f2c38', blade: '#f2c94c', beard: '#eef1f6', eye: '#ffd23f' }, shiny: { head: '#2f5799', face: '#24232c', blade: '#e9eef5', beard: '#f2c94c', eye: '#ff6b6b' } },
  torchic: { normal: { body: '#ff9a3c', crest: '#ffd23f', beak: '#ffcf33', cheek: '#ffe9a8' }, shiny: { body: '#ffd15c', crest: '#ff9a3c', beak: '#ff8a33', cheek: '#fff3c4' } },
  combusken: { normal: { body: '#f47a2c', crest: '#ffd23f', beak: '#ffcf33', cheek: '#fff0d0' }, shiny: { body: '#e7c35a', crest: '#f47a2c', beak: '#d9a020', cheek: '#fff6dd' } },
  blaziken: { normal: { body: '#d83a2e', mane: '#f3e2c0', beak: '#ffcf33', eye: '#4aa3ff' }, shiny: { body: '#4a4a55', mane: '#f2c94c', beak: '#ffcf33', eye: '#ff6b6b' } },
  froakie: { normal: { body: '#7fc6ff', bubble: '#f4f8ff', eye: '#ffd23f', dark: '#3b78c4' }, shiny: { body: '#9db3c8', bubble: '#ffffff', eye: '#ffd23f', dark: '#5f7891' } },
  frogadier: { normal: { body: '#4a93e0', bubble: '#f4f8ff', eye: '#ffd23f', dark: '#2a5ea8' }, shiny: { body: '#8a9fb6', bubble: '#ffffff', eye: '#ffd23f', dark: '#566c84' } },
  greninja: { normal: { body: '#2e4f9e', tongue: '#ff7fa8', eye: '#ff4d5a', face: '#f4e8c8' }, shiny: { body: '#2a2a33', tongue: '#ff7fa8', eye: '#ffd23f', face: '#cfd6e2' } },
  gastly: { normal: { ball: '#2b2140', gas: '#a46bff', eye: '#ffffff', mouth: '#ff6f8f' }, shiny: { ball: '#2b2140', gas: '#ff7fd0', eye: '#ffffff', mouth: '#ff6f8f' } },
  haunter: { normal: { body: '#8b55e0', eye: '#ffffff', tongue: '#ff6f8f', dark: '#5d34a3' }, shiny: { body: '#c37ad6', eye: '#ffffff', tongue: '#ff6f8f', dark: '#8a4c9e' } },
  gengar: { normal: { body: '#6e47b8', eye: '#ff3b4f', teeth: '#ffffff', dark: '#4a2d82' }, shiny: { body: '#a3a6bd', eye: '#ff3b4f', teeth: '#ffffff', dark: '#6c6f88' } },
  pichu: { normal: { body: '#ffe066', ear: '#2b2b33', cheek: '#ff8fa3' }, shiny: { body: '#ffc23d', ear: '#2b2b33', cheek: '#ff7a8f' } },
  pikachu: { normal: { body: '#ffd21f', ear: '#2b2b33', cheek: '#ff4d4d' }, shiny: { body: '#ffb31f', ear: '#2b2b33', cheek: '#ff4d4d' } },
  raichu: { normal: { body: '#ff9a2f', ear: '#7a4a24', inner: '#ffd23f', cheek: '#ffe14d' }, shiny: { body: '#ffc76b', ear: '#8c5a2a', inner: '#ffe9a8', cheek: '#fff1a8' } },
  ash: { normal: { cap: '#e2483d', panel: '#ffffff', hair: '#22202a', skin: '#ffd6ad', mark: '#2f9e5b' }, shiny: { cap: '#2c3a66', panel: '#d9dde8', hair: '#22202a', skin: '#e9bf96', mark: '#7c8bbf' } },
  kalosash: { normal: { cap: '#e2483d', panel: '#ffffff', brim: '#22202a', hair: '#22202a', skin: '#ffd6ad', mark: '#22202a' }, shiny: { cap: '#3b2f5c', panel: '#cfd3e2', brim: '#141219', hair: '#22202a', skin: '#e9bf96', mark: '#141219' } },
  championash: { normal: { cap: '#ffffff', panel: '#2f6fd6', brim: '#e2483d', hair: '#22202a', skin: '#ffd6ad', star: '#ffcb3b' }, shiny: { cap: '#30364f', panel: '#5b4bb8', brim: '#9a2f3a', hair: '#22202a', skin: '#e9bf96', star: '#ffcb3b' } },
};

const o = { stroke: INK, strokeWidth: SW, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

function Eye({ x, y, r = 5.5, iris = INK, white = '#fff', look = 0 }: { x: number; y: number; r?: number; iris?: string; white?: string; look?: number }) {
  return (
    <g>
      <ellipse cx={x} cy={y} rx={r} ry={r * 1.15} fill={white} {...o} />
      <circle cx={x + look} cy={y + 0.6} r={r * 0.62} fill={iris} />
      <circle cx={x + look + r * 0.22} cy={y - r * 0.25} r={r * 0.24} fill="#fff" />
    </g>
  );
}

function AngryEye({ x, y, flip = false, iris = INK, white = '#fff' }: { x: number; y: number; flip?: boolean; iris?: string; white?: string }) {
  const s = flip ? -1 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${s} 1)`}>
      <path d="M-7 -3 L7 1 L5 6 L-6 5 Z" fill={white} {...o} />
      <circle cx={1.5} cy={3} r={2.6} fill={iris} />
    </g>
  );
}

type Draw = (p: Pal) => ReactElement;

const FACES: Record<FaceId, Draw> = {
  pawniard: (p) => (
    <g>
      <path d="M0 -40 L9 -20 L-9 -20 Z" fill={p.blade} {...o} />
      <circle cx={0} cy={2} r={26} fill={p.head} {...o} />
      <path d="M-20 0 Q0 -10 20 0 L16 18 Q0 26 -16 18 Z" fill={p.face} {...o} />
      <AngryEye x={-8} y={4} iris={INK} white={p.eye} />
      <AngryEye x={8} y={4} flip iris={INK} white={p.eye} />
    </g>
  ),
  bisharp: (p) => (
    <g>
      <path d="M-14 -22 Q0 -54 14 -22 Q0 -30 -14 -22 Z" fill={p.blade} {...o} />
      <circle cx={0} cy={2} r={27} fill={p.head} {...o} />
      <path d="M-21 -2 Q0 -12 21 -2 L17 14 Q0 20 -17 14 Z" fill={p.face} {...o} />
      <path d="M-18 14 L0 30 L18 14 Q0 22 -18 14 Z" fill={p.guard} {...o} />
      <AngryEye x={-8} y={2} white={p.eye} />
      <AngryEye x={8} y={2} flip white={p.eye} />
    </g>
  ),
  kingambit: (p) => (
    <g>
      <path d="M-24 -18 L-20 -42 L-8 -26 L0 -46 L8 -26 L20 -42 L24 -18 Q0 -26 -24 -18 Z" fill={p.blade} {...o} />
      <circle cx={0} cy={2} r={27} fill={p.head} {...o} />
      <path d="M-21 -4 Q0 -14 21 -4 L17 10 Q0 16 -17 10 Z" fill={p.face} {...o} />
      <path d="M-22 10 Q-26 30 -10 38 L0 24 L10 38 Q26 30 22 10 Q0 20 -22 10 Z" fill={p.beard} {...o} />
      <AngryEye x={-8} y={0} white={p.eye} />
      <AngryEye x={8} y={0} flip white={p.eye} />
    </g>
  ),
  torchic: (p) => (
    <g>
      <path d="M-4 -26 Q-14 -44 -2 -40 Q0 -50 6 -40 Q16 -44 6 -26 Z" fill={p.crest} {...o} />
      <circle cx={0} cy={4} r={30} fill={p.body} {...o} />
      <ellipse cx={-17} cy={12} rx={7} ry={5} fill={p.cheek} opacity={0.8} />
      <ellipse cx={17} cy={12} rx={7} ry={5} fill={p.cheek} opacity={0.8} />
      <circle cx={-10} cy={-2} r={4.6} fill={INK} />
      <circle cx={10} cy={-2} r={4.6} fill={INK} />
      <circle cx={-8.8} cy={-3.6} r={1.6} fill="#fff" />
      <circle cx={11.2} cy={-3.6} r={1.6} fill="#fff" />
      <path d="M-8 8 L0 4 L8 8 L0 15 Z" fill={p.beak} {...o} />
    </g>
  ),
  combusken: (p) => (
    <g>
      <path d="M-18 -18 Q-34 -34 -22 -44 Q-16 -30 -6 -24 Z" fill={p.crest} {...o} />
      <path d="M18 -18 Q34 -34 22 -44 Q16 -30 6 -24 Z" fill={p.crest} {...o} />
      <circle cx={0} cy={4} r={29} fill={p.body} {...o} />
      <path d="M-24 14 Q0 34 24 14 Q16 30 0 33 Q-16 30 -24 14 Z" fill={p.cheek} {...o} />
      <AngryEye x={-10} y={-2} />
      <AngryEye x={10} y={-2} flip />
      <path d="M-7 8 L0 4 L7 8 L0 17 Z" fill={p.beak} {...o} />
    </g>
  ),
  blaziken: (p) => (
    <g>
      <path d="M-26 -10 Q-46 10 -34 40 Q-24 26 -20 8 Z" fill={p.mane} {...o} />
      <path d="M26 -10 Q46 10 34 40 Q24 26 20 8 Z" fill={p.mane} {...o} />
      <path d="M-14 -22 Q-20 -46 -4 -42 L-2 -24 Z" fill={p.mane} {...o} />
      <path d="M14 -22 Q20 -46 4 -42 L2 -24 Z" fill={p.mane} {...o} />
      <circle cx={0} cy={2} r={27} fill={p.body} {...o} />
      <path d="M-26 -4 Q-12 -12 0 -4 Q12 -12 26 -4 L20 8 Q0 2 -20 8 Z" fill={p.mane} {...o} />
      <AngryEye x={-10} y={0} iris={p.eye} />
      <AngryEye x={10} y={0} flip iris={p.eye} />
      <path d="M-8 10 L0 6 L8 10 L0 22 Z" fill={p.beak} {...o} />
    </g>
  ),
  froakie: (p) => (
    <g>
      <path d="M-30 18 Q-36 36 -18 38 Q-10 44 0 38 Q10 44 18 38 Q36 36 30 18 Z" fill={p.bubble} {...o} />
      <ellipse cx={0} cy={6} rx={30} ry={24} fill={p.body} {...o} />
      <path d="M-30 4 Q0 -6 30 4" fill="none" stroke={p.dark} strokeWidth={3} />
      <circle cx={-14} cy={-14} r={11} fill={p.body} {...o} />
      <circle cx={14} cy={-14} r={11} fill={p.body} {...o} />
      <Eye x={-14} y={-14} r={7} white={p.eye} />
      <Eye x={14} y={-14} r={7} white={p.eye} />
      <path d="M-10 14 Q0 20 10 14" fill="none" {...o} />
    </g>
  ),
  frogadier: (p) => (
    <g>
      <path d="M-16 -26 Q-20 -42 -8 -40 Q0 -50 8 -40 Q20 -42 16 -26 Q0 -32 -16 -26 Z" fill={p.bubble} {...o} />
      <ellipse cx={0} cy={4} rx={27} ry={27} fill={p.body} {...o} />
      <path d="M-22 18 Q0 34 22 18 Q14 32 0 32 Q-14 32 -22 18 Z" fill={p.bubble} {...o} />
      <path d="M-20 -6 L-4 -2 L-6 4 L-18 3 Z" fill={p.eye} {...o} />
      <path d="M20 -6 L4 -2 L6 4 L18 3 Z" fill={p.eye} {...o} />
      <circle cx={-10} cy={0.5} r={2.4} fill={INK} />
      <circle cx={10} cy={0.5} r={2.4} fill={INK} />
      <path d="M-8 12 L8 12" {...o} />
    </g>
  ),
  greninja: (p) => (
    <g>
      <path d="M-6 -26 L-18 -46 L-2 -30 Z" fill={p.body} {...o} />
      <path d="M6 -26 L18 -46 L2 -30 Z" fill={p.body} {...o} />
      <circle cx={0} cy={0} r={27} fill={p.body} {...o} />
      <path d="M-20 -8 Q0 -16 20 -8 L16 4 Q0 0 -16 4 Z" fill={p.face} {...o} />
      <path d="M-17 -6 L-4 -3 L-6 2 L-15 1 Z" fill={p.eye} stroke={INK} strokeWidth={1.6} />
      <path d="M17 -6 L4 -3 L6 2 L15 1 Z" fill={p.eye} stroke={INK} strokeWidth={1.6} />
      <path d="M-30 18 Q0 30 30 18 Q36 26 30 30 Q0 40 -30 30 Q-38 24 -30 18 Z" fill={p.tongue} {...o} />
      <path d="M26 28 Q40 34 44 46 Q32 42 24 34 Z" fill={p.tongue} {...o} />
    </g>
  ),
  gastly: (p) => (
    <g>
      <circle cx={0} cy={2} r={38} fill={p.gas} opacity={0.35} />
      <path d="M-34 -6 Q-44 -20 -30 -22 M34 -6 Q44 -20 30 -22 M-30 24 Q-42 30 -34 40 M30 24 Q42 30 34 40" fill="none" stroke={p.gas} strokeWidth={5} strokeLinecap="round" opacity={0.7} />
      <circle cx={0} cy={2} r={25} fill={p.ball} {...o} />
      <path d="M-18 -10 L-4 -4 Q-6 6 -14 4 Q-20 0 -18 -10 Z" fill={p.eye} />
      <path d="M18 -10 L4 -4 Q6 6 14 4 Q20 0 18 -10 Z" fill={p.eye} />
      <circle cx={-9} cy={-1} r={2} fill={INK} />
      <circle cx={9} cy={-1} r={2} fill={INK} />
      <path d="M-14 10 Q0 24 14 10 Q0 14 -14 10 Z" fill={p.mouth} />
      <path d="M-9 11.5 L-7 16 L-5 12 M9 11.5 L7 16 L5 12" fill="#fff" stroke="#fff" strokeWidth={1.4} />
    </g>
  ),
  haunter: (p) => (
    <g>
      <path d="M-28 -2 L-34 -30 L-18 -22 L-10 -40 L0 -26 L10 -40 L18 -22 L34 -30 L28 -2 Q30 26 0 32 Q-30 26 -28 -2 Z" fill={p.body} {...o} />
      <path d="M-18 -10 L-4 -6 Q-6 4 -13 3 Q-19 0 -18 -10 Z" fill={p.eye} {...o} />
      <path d="M18 -10 L4 -6 Q6 4 13 3 Q19 0 18 -10 Z" fill={p.eye} {...o} />
      <circle cx={-9} cy={-2} r={2.2} fill={INK} />
      <circle cx={9} cy={-2} r={2.2} fill={INK} />
      <path d="M-16 10 Q0 28 16 10 Q0 15 -16 10 Z" fill={p.dark} {...o} />
      <path d="M-4 16 Q2 30 8 18 Q2 20 -4 16 Z" fill={p.tongue} {...o} />
    </g>
  ),
  gengar: (p) => (
    <g>
      <path d="M-30 -8 L-34 -34 L-20 -24 L-14 -36 L-6 -26 L0 -34 L6 -26 L14 -36 L20 -24 L34 -34 L30 -8 Q34 30 0 32 Q-34 30 -30 -8 Z" fill={p.body} {...o} />
      <path d="M-20 -10 L-5 -4 Q-8 4 -14 3 Q-20 0 -20 -10 Z" fill={p.eye} {...o} />
      <path d="M20 -10 L5 -4 Q8 4 14 3 Q20 0 20 -10 Z" fill={p.eye} {...o} />
      <circle cx={-11} cy={-2} r={1.8} fill={INK} />
      <circle cx={11} cy={-2} r={1.8} fill={INK} />
      <path d="M-22 8 Q0 30 22 8 Q0 14 -22 8 Z" fill={p.teeth} {...o} />
      <path d="M-14 11 L-12 16 M-6 13 L-5 19 M2 13 L2 19 M10 12 L9 17" stroke={INK} strokeWidth={1.4} />
    </g>
  ),
  pichu: (p) => (
    <g>
      <path d="M-14 -16 L-42 -30 Q-40 -8 -22 0 Z" fill={p.body} {...o} />
      <path d="M-42 -30 L-34 -26 L-34 -14 Q-40 -18 -42 -30 Z" fill={p.ear} />
      <path d="M14 -16 L42 -30 Q40 -8 22 0 Z" fill={p.body} {...o} />
      <path d="M42 -30 L34 -26 L34 -14 Q40 -18 42 -30 Z" fill={p.ear} />
      <circle cx={0} cy={6} r={26} fill={p.body} {...o} />
      <circle cx={-15} cy={14} r={6} fill={p.cheek} />
      <circle cx={15} cy={14} r={6} fill={p.cheek} />
      <Eye x={-9} y={2} r={5} />
      <Eye x={9} y={2} r={5} />
      <path d="M-5 13 Q-2 16 0 13 Q2 16 5 13" fill="none" {...o} strokeWidth={2} />
    </g>
  ),
  pikachu: (p) => (
    <g>
      <path d="M-12 -18 L-24 -48 Q-6 -36 -2 -22 Z" fill={p.body} {...o} />
      <path d="M-24 -48 L-20 -36 L-14 -38 Q-18 -46 -24 -48 Z" fill={p.ear} {...o} strokeWidth={1.4} />
      <path d="M12 -18 L24 -48 Q6 -36 2 -22 Z" fill={p.body} {...o} />
      <path d="M24 -48 L20 -36 L14 -38 Q18 -46 24 -48 Z" fill={p.ear} {...o} strokeWidth={1.4} />
      <ellipse cx={0} cy={4} rx={29} ry={26} fill={p.body} {...o} />
      <circle cx={-19} cy={12} r={6.5} fill={p.cheek} {...o} strokeWidth={1.6} />
      <circle cx={19} cy={12} r={6.5} fill={p.cheek} {...o} strokeWidth={1.6} />
      <Eye x={-10} y={-1} r={5} />
      <Eye x={10} y={-1} r={5} />
      <circle cx={0} cy={6} r={1.3} fill={INK} />
      <path d="M-6 11 Q-3 15 0 11 Q3 15 6 11" fill="none" {...o} strokeWidth={2} />
    </g>
  ),
  raichu: (p) => (
    <g>
      <path d="M-16 -14 Q-46 -34 -40 -2 Q-30 -6 -22 0 Z" fill={p.ear} {...o} />
      <path d="M-18 -12 Q-38 -24 -36 -6 Q-28 -8 -22 -4 Z" fill={p.inner} />
      <path d="M-40 -2 Q-44 4 -38 8" fill="none" {...o} />
      <path d="M16 -14 Q46 -34 40 -2 Q30 -6 22 0 Z" fill={p.ear} {...o} />
      <path d="M18 -12 Q38 -24 36 -6 Q28 -8 22 -4 Z" fill={p.inner} />
      <path d="M40 -2 Q44 4 38 8" fill="none" {...o} />
      <ellipse cx={0} cy={6} rx={28} ry={26} fill={p.body} {...o} />
      <ellipse cx={0} cy={18} rx={16} ry={10} fill="#fff4dc" opacity={0.85} />
      <circle cx={-19} cy={12} r={6} fill={p.cheek} {...o} strokeWidth={1.6} />
      <circle cx={19} cy={12} r={6} fill={p.cheek} {...o} strokeWidth={1.6} />
      <AngryEye x={-10} y={0} />
      <AngryEye x={10} y={0} flip />
      <path d="M-6 12 Q0 19 6 12" fill="#c2413b" {...o} strokeWidth={2} />
    </g>
  ),
  ash: (p) => <AshFace p={p} variant="ash" />,
  kalosash: (p) => <AshFace p={p} variant="kalos" />,
  championash: (p) => <AshFace p={p} variant="champion" />,
};

function AshFace({ p, variant }: { p: Pal; variant: 'ash' | 'kalos' | 'champion' }) {
  return (
    <g>
      {/* spiky hair behind */}
      <path d="M-28 -4 L-36 6 L-28 8 L-32 20 L-22 14 L-20 -4 Z M28 -4 L36 6 L28 8 L32 20 L22 14 L20 -4 Z" fill={p.hair} {...o} />
      <ellipse cx={0} cy={8} rx={23} ry={25} fill={p.skin} {...o} />
      {/* fringe */}
      <path d="M-22 -4 L-14 6 L-10 -2 L-4 8 L2 -2 L8 6 L12 -2 L20 4 L22 -6 Z" fill={p.hair} {...o} />
      {/* cap dome */}
      <path d="M-27 -6 Q-28 -40 0 -40 Q28 -40 27 -6 Z" fill={p.cap} {...o} />
      <path d="M-12 -38 Q0 -42 12 -38 L10 -10 L-10 -10 Z" fill={p.panel} {...o} />
      {variant === 'ash' && <path d="M-5 -26 Q0 -32 5 -26 Q0 -18 -5 -26 Z" fill={p.mark} />}
      {variant === 'kalos' && <path d="M-6 -30 L6 -30 L0 -18 Z" fill={p.mark} />}
      {variant === 'champion' && (
        <path d="M0 -34 L3 -26 L11 -26 L5 -21 L7 -13 L0 -18 L-7 -13 L-5 -21 L-11 -26 L-3 -26 Z" fill={p.star} stroke={INK} strokeWidth={1.4} />
      )}
      {/* brim */}
      <path d="M-30 -8 Q0 -16 30 -8 Q34 -2 26 -1 Q0 -8 -26 -1 Q-34 -2 -30 -8 Z" fill={p.brim ?? p.cap} {...o} />
      {/* eyes */}
      <ellipse cx={-9} cy={10} rx={3.3} ry={4.4} fill="#3a2418" />
      <ellipse cx={9} cy={10} rx={3.3} ry={4.4} fill="#3a2418" />
      <circle cx={-8} cy={8.6} r={1.2} fill="#fff" />
      <circle cx={10} cy={8.6} r={1.2} fill="#fff" />
      {/* signature cheek marks */}
      <path d="M-17 16 L-14 18 L-17 20 M17 16 L14 18 L17 20" fill="none" stroke="#a5583a" strokeWidth={1.6} strokeLinecap="round" />
      <path d={variant === 'champion' ? 'M-8 22 Q0 30 8 22 Q0 25 -8 22 Z' : 'M-6 22 Q0 27 6 22'} fill={variant === 'champion' ? '#fff' : 'none'} {...o} strokeWidth={2} />
    </g>
  );
}

export function Face({ id, shiny }: { id: FaceId; shiny: boolean }) {
  const pal = PALETTES[id][shiny ? 'shiny' : 'normal'];
  return FACES[id](pal);
}

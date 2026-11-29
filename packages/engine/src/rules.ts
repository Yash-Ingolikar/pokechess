import { squareName } from './board';
import type { Kind, Move, PowerId, Stage } from './types';

/** Plain-language rules for each piece and stage. The Rulebook screen is built from this. */
export interface StageRule {
  stage: Stage;
  summary: string;
  power?: PowerId;
  /** A position (extended FEN) and a square to select, used to draw a demo board with real engine highlights. */
  demo?: { fen: string; square: string };
}

export const PIECE_RULES: Record<Kind, StageRule[]> = {
  p: [
    { stage: 1, summary: 'Moves like a chess pawn: 1 square forward (2 on its first move), captures 1 square diagonally forward.' },
    {
      stage: 2,
      power: 'pawn-rush',
      summary: 'May also slide 2 squares straight forward from anywhere. It cannot jump, and still captures only 1 square diagonally.',
      demo: { fen: '4k3/8/8/8/8/3P+4/8/4K3 w - - 0 1', square: 'd3' },
    },
    {
      stage: 3,
      power: 'pawn-rush',
      summary: 'May slide up to 3 squares straight forward. Reaching the last rank by any move promotes.',
      demo: { fen: '4k3/8/8/8/8/3P*4/8/4K3 w - - 0 1', square: 'd3' },
    },
  ],
  n: [
    { stage: 1, summary: 'Moves like a chess knight: an L-shape, jumping over anything.' },
    {
      stage: 2,
      power: 'flame-leap',
      summary: 'May also jump exactly 2 squares in any straight or diagonal direction, over any piece in between.',
      demo: { fen: '7k/8/8/2ppp3/2pN+p3/2ppp3/8/4K3 w - - 0 1', square: 'd4' },
    },
    {
      stage: 3,
      power: 'flame-step',
      summary: 'May also step 1 square in any direction, so it reaches every square within 2.',
      demo: { fen: '7k/8/8/8/3N*4/8/8/4K3 w - - 0 1', square: 'd4' },
    },
  ],
  b: [
    { stage: 1, summary: 'Moves like a chess bishop: any distance diagonally.' },
    {
      stage: 2,
      power: 'colour-hop',
      summary: 'May also step 1 square forward, back or sideways, which switches it to the other square colour.',
      demo: { fen: '4k3/8/8/8/3B+4/8/8/4K3 w - - 0 1', square: 'd4' },
    },
    {
      stage: 3,
      summary: 'Hit and run: after a normal bishop capture it may choose to hop straight back to the square it started from, in the same move. Not allowed if that would leave your King in check.',
      demo: { fen: '4k3/8/1r6/8/3B*4/8/8/4K3 w - - 0 1', square: 'd4' },
    },
  ],
  r: [
    { stage: 1, summary: 'Moves like a chess rook: any distance in a straight line.' },
    {
      stage: 2,
      power: 'ghost-phase',
      summary: 'May slide in a straight line up to the first piece it meets (any piece, either colour, any distance), phase through it, and land on the empty square just past it.',
      demo: { fen: '4k3/8/3p4/8/1n1R+2P1/8/3B4/4K3 w - - 0 1', square: 'd4' },
    },
    {
      stage: 3,
      power: 'ghost-phase',
      summary: 'Phases through the first piece in a line and may land 1 or 2 squares past it. Both squares past that piece must be empty for the longer hop.',
      demo: { fen: '4k3/8/3p4/8/1n1R*2P1/8/3B4/4K3 w - - 0 1', square: 'd4' },
    },
  ],
  q: [
    { stage: 1, summary: 'Moves like a chess queen: any distance in a straight line or diagonal.' },
    {
      stage: 2,
      power: 'zigzag',
      summary: 'May also jump like a knight, onto empty squares only. Knight jumps never give check.',
      demo: { fen: 'k7/8/8/8/3Q+4/8/8/4K3 w - - 0 1', square: 'd4' },
    },
    {
      stage: 3,
      power: 'quick-attack',
      summary: 'Quick Attack home: may jump to any empty square next to her own King, from anywhere, every turn.',
      demo: { fen: 'k7/7Q*/8/8/8/8/3P4/4K3 w - - 0 1', square: 'h7' },
    },
  ],
  k: [
    { stage: 1, summary: 'Moves like a chess king: 1 square in any direction. Castling works as in chess.' },
    {
      stage: 2,
      power: 'ash-dash',
      summary: 'May move up to 2 squares in a straight or diagonal line. Never through or onto an attacked square, never through pieces. Ash still captures only 1 square away.',
      demo: { fen: '4k3/8/8/8/3K+4/8/8/6r1 w - - 0 1', square: 'd4' },
    },
    {
      stage: 3,
      power: 'ash-dash',
      summary: 'May move up to 3 squares in a line, with the same limits.',
      demo: { fen: '4k3/8/8/8/3K*4/8/8/6r1 w - - 0 1', square: 'd4' },
    },
  ],
};

export const BASIC_RULES: string[] = [
  'PokeChess is chess. Checkmate wins. Stalemate, threefold repetition, the 50-move rule and insufficient material are draws.',
  'A piece evolves on its own captures: its 1st capture makes it Stage 2, its 2nd makes it Stage 3. Further captures do nothing.',
  'Evolution is permanent, and the new power can be used from that piece\'s next turn.',
  'Golden rule: evolved powers never capture. A power move only lands on an empty square.',
  'Powers never give check: a power move that would leave the enemy King in check (even by discovery) is not allowed. Only normal chess moves attack squares.',
  'Chess law still wins: no move or power may leave your own King in check.',
  'A pawn on the last rank promotes to a Queen, Rook, Bishop or Knight line, always at Stage 1.',
  'Castling and en passant work as in chess. En passant only applies to a pawn\'s normal 2-square first move.',
  'Flagging (running out of time) loses, unless your opponent has only their King left, which is a draw.',
];

const LETTER: Record<Kind, string> = { p: '', n: 'N', b: 'B', r: 'R', q: 'Q', k: 'K' };

/** Compact move text for the move list, e.g. "Nf3", "Bxe5↩", "Qd4~f5⚡". */
export function moveText(m: Move): string {
  if (m.type === 'castle') return m.to % 8 === 6 ? 'O-O' : 'O-O-O';
  const from = squareName(m.from);
  const to = squareName(m.to);
  const piece = LETTER[m.piece];
  let s: string;
  if (m.type === 'capture' || m.type === 'enpassant') s = `${piece || from[0]}x${to}`;
  else if (m.type === 'power') s = `${piece}${from}~${to}`;
  else s = `${piece}${to}`;
  if (m.hitAndRun) s += '↩';
  if (m.promotion) s += `=${LETTER[m.promotion]}`;
  return s;
}

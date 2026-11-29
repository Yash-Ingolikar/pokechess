import type { Board, Color, GameState, Kind, Piece, Square, Stage } from './types';

export const fileOf = (sq: Square) => sq & 7;
export const rankOf = (sq: Square) => sq >> 3;
export const sqAt = (file: number, rank: number): Square => rank * 8 + file;
export const onBoard = (file: number, rank: number) => file >= 0 && file < 8 && rank >= 0 && rank < 8;
export const opposite = (c: Color): Color => (c === 'w' ? 'b' : 'w');

/** "e4" -> square index */
export function sq(name: string): Square {
  const f = name.charCodeAt(0) - 97;
  const r = Number(name[1]) - 1;
  if (!onBoard(f, r) || name.length !== 2) throw new Error(`Bad square: ${name}`);
  return sqAt(f, r);
}

/** square index -> "e4" */
export function squareName(s: Square): string {
  return String.fromCharCode(97 + fileOf(s)) + (rankOf(s) + 1);
}

export const isLightSquare = (s: Square) => (fileOf(s) + rankOf(s)) % 2 === 1;

export function stageFor(captures: number): Stage {
  return captures >= 2 ? 3 : captures === 1 ? 2 : 1;
}

export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

/**
 * FEN with one PokeChess extension: a piece letter may be followed by `+` (Stage 2, 1 capture)
 * or `*` (Stage 3, 2 captures). Example: `N+` is a white Combusken.
 */
export function fromFen(fen: string): GameState {
  const [placement, turn = 'w', castling = '-', ep = '-', half = '0', full = '1'] = fen.trim().split(/\s+/);
  const board: Board = new Array(64).fill(null);
  const rows = placement.split('/');
  if (rows.length !== 8) throw new Error(`Bad FEN: ${fen}`);
  const counters: Record<string, number> = {};
  rows.forEach((row, i) => {
    const rank = 7 - i;
    let file = 0;
    for (let j = 0; j < row.length; j++) {
      const ch = row[j];
      if (/\d/.test(ch)) {
        file += Number(ch);
        continue;
      }
      const color: Color = ch === ch.toUpperCase() ? 'w' : 'b';
      const kind = ch.toLowerCase() as Kind;
      if (!'pnbrqk'.includes(kind)) throw new Error(`Bad piece ${ch} in FEN`);
      let captures = 0;
      if (row[j + 1] === '+') {
        captures = 1;
        j++;
      } else if (row[j + 1] === '*') {
        captures = 2;
        j++;
      }
      const key = `${color}${kind}`;
      counters[key] = (counters[key] ?? 0) + 1;
      board[sqAt(file, rank)] = {
        id: `${color}-${kind}-${String.fromCharCode(97 + file)}${rank + 1}`,
        color,
        kind,
        stage: stageFor(captures),
        captures,
      };
      file++;
    }
    if (file !== 8) throw new Error(`Bad FEN row ${row}`);
  });
  const state: GameState = {
    board,
    turn: turn === 'b' ? 'b' : 'w',
    castling: {
      wk: castling.includes('K'),
      wq: castling.includes('Q'),
      bk: castling.includes('k'),
      bq: castling.includes('q'),
    },
    ep: ep === '-' ? null : sq(ep),
    halfmove: Number(half),
    fullmove: Number(full),
    keys: [],
  };
  state.keys = [positionKey(state)];
  return state;
}

function pieceChar(p: Piece): string {
  const c = p.color === 'w' ? p.kind.toUpperCase() : p.kind;
  return c + (p.stage === 3 ? '*' : p.stage === 2 ? '+' : '');
}

export function toFen(state: GameState): string {
  const rows: string[] = [];
  for (let rank = 7; rank >= 0; rank--) {
    let row = '';
    let empty = 0;
    for (let file = 0; file < 8; file++) {
      const p = state.board[sqAt(file, rank)];
      if (!p) {
        empty++;
        continue;
      }
      if (empty) row += empty;
      empty = 0;
      row += pieceChar(p);
    }
    if (empty) row += empty;
    rows.push(row);
  }
  const c = state.castling;
  const castling = (c.wk ? 'K' : '') + (c.wq ? 'Q' : '') + (c.bk ? 'k' : '') + (c.bq ? 'q' : '') || '-';
  const ep = state.ep === null ? '-' : squareName(state.ep);
  return `${rows.join('/')} ${state.turn} ${castling} ${ep} ${state.halfmove} ${state.fullmove}`;
}

/** Identifies a position for repetition. Stages are part of the position. */
export function positionKey(state: GameState): string {
  return toFen(state).split(' ').slice(0, 4).join(' ');
}

export function newGame(): GameState {
  return fromFen(START_FEN);
}

export function findKing(board: Board, color: Color): Square {
  for (let i = 0; i < 64; i++) {
    const p = board[i];
    if (p && p.kind === 'k' && p.color === color) return i;
  }
  return -1;
}

export type Color = 'w' | 'b';
export type Kind = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
export type Stage = 1 | 2 | 3;

/** A square index 0..63. index = rank * 8 + file, where rank 0 is White's back rank and file 0 is the a-file. */
export type Square = number;

export interface Piece {
  /** Stable id, kept through promotion, so the UI can animate the same token. */
  id: string;
  color: Color;
  kind: Kind;
  stage: Stage;
  /** Captures made by this piece since it entered the board in its current form. */
  captures: number;
}

export type Board = (Piece | null)[];

export interface CastlingRights {
  wk: boolean;
  wq: boolean;
  bk: boolean;
  bq: boolean;
}

export interface GameState {
  board: Board;
  turn: Color;
  castling: CastlingRights;
  /** Square a pawn can capture onto en passant, or null. */
  ep: Square | null;
  /** Half-moves since the last capture or pawn move, for the 50-move rule. */
  halfmove: number;
  fullmove: number;
  /** Position keys since the last irreversible move, for threefold repetition. */
  keys: string[];
}

/**
 * Evolved powers. Every power is non-capturing and needs an empty landing square.
 * Hit and run is not listed here: it is a capture with `hitAndRun: true`.
 */
export type PowerId =
  | 'pawn-rush' //      Bisharp / Kingambit: 2 or 3 squares straight forward
  | 'flame-leap' //     Combusken: jump exactly 2 squares in any of 8 directions
  | 'flame-step' //     Blaziken: 1 square in any direction
  | 'colour-hop' //     Frogadier: 1 square orthogonally, switching square colour
  | 'ghost-phase' //    Haunter / Gengar: pass through an adjacent piece
  | 'zigzag' //         Pikachu: knight jump
  | 'quick-attack' //   Raichu: jump to any empty square beside own King
  | 'ash-dash'; //      Kalos / Champion Ash: 2 or 3 squares in a line, never through attacked squares

export type MoveType = 'move' | 'capture' | 'power' | 'castle' | 'enpassant';

export interface Move {
  from: Square;
  /** Target square: where the piece goes, or the square it captures on. */
  to: Square;
  type: MoveType;
  color: Color;
  piece: Kind;
  stage: Stage;
  power?: PowerId;
  /** Greninja: capture on `to`, then hop back to `from` in the same move. */
  hitAndRun?: boolean;
  promotion?: Exclude<Kind, 'p' | 'k'>;
  /** Kind of the piece captured, if any. */
  captured?: Kind;
  capturedStage?: Stage;
  /** A pawn's normal two-square first move (the only move that allows en passant). */
  double?: boolean;
}

export type GameStatus =
  | { kind: 'playing'; check: boolean }
  | { kind: 'checkmate'; winner: Color }
  | { kind: 'stalemate' }
  | { kind: 'repetition' }
  | { kind: 'fifty-move' }
  | { kind: 'insufficient' };

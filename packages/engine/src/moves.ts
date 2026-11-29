import { fileOf, findKing, onBoard, opposite, positionKey, rankOf, sqAt, stageFor } from './board';
import type { Board, Color, GameState, GameStatus, Kind, Move, Piece, PowerId, Square } from './types';

const ORTHO: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const DIAG: [number, number][] = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const ALL_DIRS = [...ORTHO, ...DIAG];
const KNIGHT: [number, number][] = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
const PROMOTIONS = ['q', 'r', 'b', 'n'] as const;

function step(from: Square, df: number, dr: number, n = 1): Square | null {
  const f = fileOf(from) + df * n;
  const r = rankOf(from) + dr * n;
  return onBoard(f, r) ? sqAt(f, r) : null;
}

/**
 * Is `target` attacked by `by`? Only normal chess capture patterns attack.
 * Evolved powers never capture, so they never attack and never give check.
 */
export function isAttacked(board: Board, target: Square, by: Color): boolean {
  // Pawns
  const pawnDr = by === 'w' ? -1 : 1; // look back towards the attacking pawn
  for (const df of [-1, 1]) {
    const s = step(target, df, pawnDr);
    if (s !== null) {
      const p = board[s];
      if (p && p.color === by && p.kind === 'p') return true;
    }
  }
  // Knights
  for (const [df, dr] of KNIGHT) {
    const s = step(target, df, dr);
    if (s !== null) {
      const p = board[s];
      if (p && p.color === by && p.kind === 'n') return true;
    }
  }
  // King
  for (const [df, dr] of ALL_DIRS) {
    const s = step(target, df, dr);
    if (s !== null) {
      const p = board[s];
      if (p && p.color === by && p.kind === 'k') return true;
    }
  }
  // Sliders
  for (const [dirs, kinds] of [
    [ORTHO, ['r', 'q']],
    [DIAG, ['b', 'q']],
  ] as const) {
    for (const [df, dr] of dirs) {
      for (let n = 1; n < 8; n++) {
        const s = step(target, df, dr, n);
        if (s === null) break;
        const p = board[s];
        if (!p) continue;
        if (p.color === by && (kinds as readonly Kind[]).includes(p.kind)) return true;
        break;
      }
    }
  }
  return false;
}

export function inCheck(state: GameState, color: Color = state.turn): boolean {
  const k = findKing(state.board, color);
  return k >= 0 && isAttacked(state.board, k, opposite(color));
}

function base(p: Piece, from: Square, to: Square): Pick<Move, 'from' | 'to' | 'color' | 'piece' | 'stage'> {
  return { from, to, color: p.color, piece: p.kind, stage: p.stage };
}

function pushPawnMove(out: Move[], m: Move) {
  const lastRank = m.color === 'w' ? 7 : 0;
  if (rankOf(m.to) === lastRank && m.type !== 'castle') {
    for (const promotion of PROMOTIONS) out.push({ ...m, promotion });
  } else {
    out.push(m);
  }
}

/** Moves that follow the piece's movement patterns, before checking that the King is safe. */
export function pseudoMovesFrom(state: GameState, from: Square): Move[] {
  const { board } = state;
  const p = board[from];
  if (!p) return [];
  const out: Move[] = [];
  const enemy = opposite(p.color);

  const power = (to: Square, id: PowerId) => out.push({ ...base(p, from, to), type: 'power', power: id });
  const capture = (to: Square) => {
    const t = board[to]!;
    out.push({ ...base(p, from, to), type: 'capture', captured: t.kind, capturedStage: t.stage });
  };
  const slide = (dirs: [number, number][]) => {
    for (const [df, dr] of dirs) {
      for (let n = 1; n < 8; n++) {
        const s = step(from, df, dr, n);
        if (s === null) break;
        const t = board[s];
        if (!t) {
          out.push({ ...base(p, from, s), type: 'move' });
          continue;
        }
        if (t.color === enemy) {
          capture(s);
          // Greninja (Stage 3 bishop): hit and run, optional second version of the capture.
          if (p.kind === 'b' && p.stage === 3) {
            out.push({ ...base(p, from, s), type: 'capture', captured: t.kind, capturedStage: t.stage, hitAndRun: true });
          }
        }
        break;
      }
    }
  };

  switch (p.kind) {
    case 'p': {
      const dr = p.color === 'w' ? 1 : -1;
      const startRank = p.color === 'w' ? 1 : 6;
      const one = step(from, 0, dr);
      if (one !== null && !board[one]) {
        pushPawnMove(out, { ...base(p, from, one), type: 'move' });
        const two = step(from, 0, dr, 2);
        if (rankOf(from) === startRank && two !== null && !board[two]) {
          out.push({ ...base(p, from, two), type: 'move', double: true });
        }
        // Bisharp: up to 2 forward. Kingambit: up to 3 forward. Slides, never jumps, never captures.
        if (p.stage >= 2) {
          const max = p.stage === 3 ? 3 : 2;
          for (let n = 2; n <= max; n++) {
            const s = step(from, 0, dr, n);
            if (s === null || board[s]) break;
            if (n === 2 && rankOf(from) === startRank) continue; // already the normal double step
            pushPawnMove(out, { ...base(p, from, s), type: 'power', power: 'pawn-rush' });
          }
        }
      }
      for (const df of [-1, 1]) {
        const s = step(from, df, dr);
        if (s === null) continue;
        const t = board[s];
        if (t && t.color === enemy) {
          pushPawnMove(out, { ...base(p, from, s), type: 'capture', captured: t.kind, capturedStage: t.stage });
        } else if (!t && s === state.ep) {
          const victim = board[sqAt(fileOf(s), rankOf(from))];
          out.push({ ...base(p, from, s), type: 'enpassant', captured: 'p', capturedStage: victim?.stage ?? 1 });
        }
      }
      break;
    }
    case 'n': {
      for (const [df, dr] of KNIGHT) {
        const s = step(from, df, dr);
        if (s === null) continue;
        const t = board[s];
        if (!t) out.push({ ...base(p, from, s), type: 'move' });
        else if (t.color === enemy) capture(s);
      }
      if (p.stage >= 2) {
        // Combusken: jump exactly 2 squares in any straight or diagonal direction.
        for (const [df, dr] of ALL_DIRS) {
          const s = step(from, df, dr, 2);
          if (s !== null && !board[s]) power(s, 'flame-leap');
        }
      }
      if (p.stage === 3) {
        // Blaziken: also 1 square in any direction.
        for (const [df, dr] of ALL_DIRS) {
          const s = step(from, df, dr);
          if (s !== null && !board[s]) power(s, 'flame-step');
        }
      }
      break;
    }
    case 'b': {
      slide(DIAG);
      if (p.stage >= 2) {
        // Frogadier: 1 square orthogonally, which switches square colour.
        for (const [df, dr] of ORTHO) {
          const s = step(from, df, dr);
          if (s !== null && !board[s]) power(s, 'colour-hop');
        }
      }
      break;
    }
    case 'r': {
      slide(ORTHO);
      if (p.stage >= 2) {
        // Haunter: slide like a rook up to the first piece in a line (any kind, either colour, at any
        // distance) and phase through it, landing on the empty square just past it.
        // Gengar: may land 1 or 2 squares past it. It passes through exactly one piece, so the
        // square just past it must be empty for the 2-square landing too.
        for (const [df, dr] of ORTHO) {
          let n = 1;
          let first = step(from, df, dr, n);
          while (first !== null && !board[first]) first = step(from, df, dr, ++n);
          if (first === null) continue; // no piece in this line
          const land1 = step(from, df, dr, n + 1);
          if (land1 === null || board[land1]) continue;
          power(land1, 'ghost-phase');
          if (p.stage === 3) {
            const land2 = step(from, df, dr, n + 2);
            if (land2 !== null && !board[land2]) power(land2, 'ghost-phase');
          }
        }
      }
      break;
    }
    case 'q': {
      slide(ORTHO);
      slide(DIAG);
      if (p.stage >= 2) {
        // Pikachu: knight jumps, non-capturing.
        for (const [df, dr] of KNIGHT) {
          const s = step(from, df, dr);
          if (s !== null && !board[s]) power(s, 'zigzag');
        }
      }
      if (p.stage === 3) {
        // Raichu: jump to any empty square next to her own King.
        const k = findKing(board, p.color);
        if (k >= 0) {
          for (const [df, dr] of ALL_DIRS) {
            const s = step(k, df, dr);
            if (s !== null && !board[s]) power(s, 'quick-attack');
          }
        }
      }
      break;
    }
    case 'k': {
      for (const [df, dr] of ALL_DIRS) {
        const s = step(from, df, dr);
        if (s === null) continue;
        const t = board[s];
        if (!t) out.push({ ...base(p, from, s), type: 'move' });
        else if (t.color === enemy) capture(s);
      }
      // Castling, as in chess.
      const rights = state.castling;
      const homeRank = p.color === 'w' ? 0 : 7;
      if (from === sqAt(4, homeRank) && !isAttacked(board, from, enemy)) {
        const canK = p.color === 'w' ? rights.wk : rights.bk;
        const canQ = p.color === 'w' ? rights.wq : rights.bq;
        const rookOk = (file: number) => {
          const r = board[sqAt(file, homeRank)];
          return !!r && r.kind === 'r' && r.color === p.color;
        };
        if (
          canK && rookOk(7) &&
          !board[sqAt(5, homeRank)] && !board[sqAt(6, homeRank)] &&
          !isAttacked(board, sqAt(5, homeRank), enemy) && !isAttacked(board, sqAt(6, homeRank), enemy)
        ) {
          out.push({ ...base(p, from, sqAt(6, homeRank)), type: 'castle' });
        }
        if (
          canQ && rookOk(0) &&
          !board[sqAt(1, homeRank)] && !board[sqAt(2, homeRank)] && !board[sqAt(3, homeRank)] &&
          !isAttacked(board, sqAt(3, homeRank), enemy) && !isAttacked(board, sqAt(2, homeRank), enemy)
        ) {
          out.push({ ...base(p, from, sqAt(2, homeRank)), type: 'castle' });
        }
      }
      // Kalos Ash: up to 2 squares in a line. Champion Ash: up to 3. Never through or onto an
      // attacked square, never through pieces, never capturing.
      if (p.stage >= 2) {
        const max = p.stage === 3 ? 3 : 2;
        const without = board.slice();
        without[from] = null; // Ash can't hide behind himself on a line he's moving along
        for (const [df, dr] of ALL_DIRS) {
          for (let n = 1; n <= max; n++) {
            const s = step(from, df, dr, n);
            if (s === null || board[s] || isAttacked(without, s, enemy)) break;
            if (n >= 2) power(s, 'ash-dash');
          }
        }
      }
      break;
    }
  }
  return out;
}

/** Applies a move without checking legality. Returns a new state; the input is not changed. */
export function applyMove(state: GameState, m: Move): GameState {
  const board = state.board.slice();
  const mover = board[m.from];
  if (!mover) throw new Error('No piece on the from-square');
  const castling = { ...state.castling };
  let piece: Piece = { ...mover };

  let capturedSq: Square | null = null;
  if (m.type === 'capture') capturedSq = m.to;
  if (m.type === 'enpassant') capturedSq = sqAt(fileOf(m.to), rankOf(m.from));

  if (capturedSq !== null) {
    const victim = board[capturedSq];
    board[capturedSq] = null;
    // A captured rook on its home corner takes that castling right with it.
    if (victim?.kind === 'r') clearRookRight(castling, capturedSq);
    piece.captures += 1;
    piece.stage = stageFor(piece.captures);
  }

  board[m.from] = null;
  const finalSq = m.hitAndRun ? m.from : m.to;

  if (m.promotion) {
    piece = { ...piece, kind: m.promotion, stage: 1, captures: 0 };
  }
  board[finalSq] = piece;

  if (m.type === 'castle') {
    const rank = rankOf(m.from);
    const kingSide = fileOf(m.to) === 6;
    const rookFrom = sqAt(kingSide ? 7 : 0, rank);
    const rookTo = sqAt(kingSide ? 5 : 3, rank);
    board[rookTo] = board[rookFrom];
    board[rookFrom] = null;
  }

  if (mover.kind === 'k') {
    if (mover.color === 'w') castling.wk = castling.wq = false;
    else castling.bk = castling.bq = false;
  }
  if (mover.kind === 'r') clearRookRight(castling, m.from);

  const irreversible = mover.kind === 'p' || capturedSq !== null;
  const next: GameState = {
    board,
    turn: opposite(state.turn),
    castling,
    ep: m.double ? sqAt(fileOf(m.from), (rankOf(m.from) + rankOf(m.to)) / 2) : null,
    halfmove: irreversible ? 0 : state.halfmove + 1,
    fullmove: state.fullmove + (state.turn === 'b' ? 1 : 0),
    keys: [],
  };
  const key = positionKey(next);
  next.keys = irreversible ? [key] : [...state.keys, key];
  return next;
}

function clearRookRight(c: GameState['castling'], s: Square) {
  if (s === 0) c.wq = false;
  if (s === 7) c.wk = false;
  if (s === 56) c.bq = false;
  if (s === 63) c.bk = false;
}

/** All moves for the side to move that don't leave its own King in check. */
export function legalMoves(state: GameState): Move[] {
  const out: Move[] = [];
  for (let s = 0; s < 64; s++) {
    const p = state.board[s];
    if (p && p.color === state.turn) out.push(...legalMovesFrom(state, s));
  }
  return out;
}

export function legalMovesFrom(state: GameState, from: Square): Move[] {
  const p = state.board[from];
  if (!p || p.color !== state.turn) return [];
  const seen = new Set<string>();
  return pseudoMovesFrom(state, from).filter((m) => {
    // A square reachable by both a normal move and a power is offered once, as the normal move.
    const key = `${m.to}|${m.promotion ?? ''}|${m.hitAndRun ? 1 : 0}`;
    if (seen.has(key)) return false;
    const next = applyMove(state, m);
    if (inCheck(next, p.color)) return false;
    // Golden rule: evolved powers never give check. A power move (or Greninja's hop back) that
    // would leave the opponent's King attacked, directly or by discovery, is not allowed.
    if ((m.type === 'power' || m.hitAndRun) && inCheck(next, opposite(p.color))) return false;
    seen.add(key);
    return true;
  });
}

export interface MoveRequest {
  from: Square;
  to: Square;
  promotion?: Move['promotion'];
  hitAndRun?: boolean;
}

/** Finds the legal move matching a request, or null. */
/**
 * Squares the King on `from` could reach by its own pattern (1 square, or up to 2 / 3 in a line once
 * evolved, never through pieces, captures only 1 away) but may not go to because the enemy attacks them.
 * Used to show the player where the King cannot step.
 */
export function kingDangerSquares(state: GameState, from: Square): Square[] {
  const p = state.board[from];
  if (!p || p.kind !== 'k') return [];
  const without = state.board.slice();
  without[from] = null;
  const enemy = opposite(p.color);
  const legal = new Set(legalMovesFrom(state, from).map((m) => m.to));
  const out: Square[] = [];
  for (const [df, dr] of ALL_DIRS) {
    for (let n = 1; n <= p.stage; n++) {
      const to = step(from, df, dr, n);
      if (to === null) break;
      const occ = state.board[to];
      if (occ && (occ.color === p.color || n > 1)) break;
      if (!legal.has(to) && isAttacked(without, to, enemy)) out.push(to);
      if (occ) break;
    }
  }
  return out;
}

export function findMove(state: GameState, req: MoveRequest): Move | null {
  return (
    legalMovesFrom(state, req.from).find(
      (m) =>
        m.to === req.to &&
        (m.promotion ?? undefined) === (req.promotion ?? (m.promotion ? 'q' : undefined)) &&
        !!m.hitAndRun === !!req.hitAndRun,
    ) ?? null
  );
}

/** Plays a move if legal. Throws if it isn't. */
export function play(state: GameState, req: MoveRequest): GameState {
  const m = findMove(state, req);
  if (!m) throw new Error(`Illegal move ${JSON.stringify(req)}`);
  return applyMove(state, m);
}

export function insufficientMaterial(board: Board): boolean {
  const pieces = board.filter((p): p is Piece => !!p && p.kind !== 'k');
  if (pieces.length === 0) return true;
  // King and one knight or one bishop against a lone King can never mate, powers or not,
  // because powers never attack.
  return pieces.length === 1 && (pieces[0].kind === 'n' || pieces[0].kind === 'b');
}

/** True when `color` has only its King left (used for "flag against a lone King is a draw"). */
export function hasOnlyKing(board: Board, color: Color): boolean {
  return board.every((p) => !p || p.color !== color || p.kind === 'k');
}

export function getStatus(state: GameState): GameStatus {
  const check = inCheck(state);
  if (legalMoves(state).length === 0) {
    return check ? { kind: 'checkmate', winner: opposite(state.turn) } : { kind: 'stalemate' };
  }
  if (insufficientMaterial(state.board)) return { kind: 'insufficient' };
  const current = state.keys[state.keys.length - 1];
  if (state.keys.filter((k) => k === current).length >= 3) return { kind: 'repetition' };
  if (state.halfmove >= 100) return { kind: 'fifty-move' };
  return { kind: 'playing', check };
}

/** Did this move evolve the piece that made it? Returns the new stage, or null. */
export function evolutionOf(before: GameState, m: Move): 2 | 3 | null {
  const p = before.board[m.from];
  if (!p || !m.captured || m.promotion) return null;
  const stage = stageFor(p.captures + 1);
  return stage > p.stage ? (stage as 2 | 3) : null;
}

/** Number of leaf positions at a depth. Used to check the move generator against known chess counts. */
export function perft(state: GameState, depth: number): number {
  if (depth === 0) return 1;
  const moves = legalMoves(state);
  if (depth === 1) return moves.length;
  let n = 0;
  for (const m of moves) n += perft(applyMove(state, m), depth - 1);
  return n;
}

import {
  applyMove,
  evolutionOf,
  fromFen,
  getStatus,
  hasOnlyKing,
  moveText,
  newGame,
  squareName,
  type Color,
  type GameState,
  type GameStatus,
  type Move,
  PIECE_RULES,
} from '@pokechess/engine';
import { CRY_TEXT, faceOf, nameOf, pick, POWER_LOG, POWER_NAMES, SIDE_NAME } from './theme';

export interface Preset {
  id: string;
  label: string;
  /** Starting time per side in ms, or null for no clock. */
  base: number | null;
  inc: number;
}

export const PRESETS: Preset[] = [
  { id: 'none', label: 'No clock', base: null, inc: 0 },
  { id: '3+2', label: '3+2', base: 3 * 60_000, inc: 2_000 },
  { id: '5+0', label: '5+0', base: 5 * 60_000, inc: 0 },
  { id: '5+5', label: '5+5', base: 5 * 60_000, inc: 5_000 },
  { id: '10+0', label: '10+0', base: 10 * 60_000, inc: 0 },
];

export interface LogLine {
  text: string;
  tone?: 'evolve' | 'capture' | 'check' | 'power' | 'end';
}

export interface Entry {
  state: GameState;
  move: Move | null;
  san: string;
  log: LogLine[];
}

export interface Result {
  winner: Color | null;
  title: string;
  detail: string;
}

export interface Evolution {
  key: number;
  from: string;
  to: string;
  color: Color;
  kind: Move['piece'];
  stage: 2 | 3;
}

export function initialEntries(): Entry[] {
  // `?fen=...` starts from a custom position (extended FEN, see the engine). Handy for testing powers.
  let state = newGame();
  try {
    const fen = new URLSearchParams(window.location.search).get('fen');
    if (fen) state = fromFen(fen);
  } catch {
    /* bad FEN: fall back to the normal start */
  }
  return [{ state, move: null, san: '', log: [{ text: 'A wild chess game appeared!' }] }];
}

/** Battle-log lines for one move. */
export function describe(before: GameState, m: Move, after: GameState): LogLine[] {
  const lines: LogLine[] = [];
  const name = nameOf(m.piece, m.stage);
  const to = squareName(m.to);
  const side = SIDE_NAME[m.color];
  if (m.type === 'castle') {
    lines.push({ text: `${side}'s ${name} hid in the castle. Classic.` });
  } else if (m.captured) {
    const victim = nameOf(m.captured, m.capturedStage ?? 1);
    lines.push({ text: `${name} took ${victim} on ${to}. ${victim} fainted!`, tone: 'capture' });
    if ((m.capturedStage ?? 1) > 1) lines.push({ text: 'It\'s super effective!', tone: 'capture' });
    if (m.hitAndRun) lines.push({ text: `${name} used hit and run and was back home before anyone blinked.`, tone: 'power' });
    if (m.type === 'enpassant') lines.push({ text: 'En passant! Google it.' });
  } else if (m.type === 'power' && m.power) {
    lines.push({ text: pick(POWER_LOG[m.power]).replace('{name}', name), tone: 'power' });
  } else {
    lines.push({ text: `${name} moved to ${to}. ${CRY_TEXT[faceOf(m.piece, m.stage)]}` });
  }
  const evo = evolutionOf(before, m);
  if (evo) {
    lines.push({ text: `What? ${name} is evolving!`, tone: 'evolve' });
    lines.push({ text: `${name} evolved into ${nameOf(m.piece, evo)}!`, tone: 'evolve' });
    const rule = PIECE_RULES[m.piece][evo - 1];
    lines.push({ text: `New power${rule.power ? `, ${POWER_NAMES[rule.power]}` : ', Hit and run'}: ${rule.summary}`, tone: 'evolve' });
    if (m.piece === 'k' && evo === 3) lines.push({ text: 'It only took 25 years.', tone: 'evolve' });
  }
  if (m.promotion) {
    lines.push({ text: `${name} reached the last rank and became ${nameOf(m.promotion, 1)}! Back to Stage 1, though.`, tone: 'evolve' });
  }
  const status = getStatus(after);
  if (status.kind === 'playing' && status.check) {
    lines.push({ text: `${SIDE_NAME[after.turn]}'s Ash is in trouble! Check!`, tone: 'check' });
  }
  return lines;
}

export function resultFromStatus(status: GameStatus, state: GameState): Result | null {
  switch (status.kind) {
    case 'checkmate': {
      const loser = state.turn;
      const ash = state.board.find((p) => p && p.kind === 'k' && p.color === loser);
      return {
        winner: status.winner,
        title: `${SIDE_NAME[status.winner]} wins by checkmate`,
        detail: `${SIDE_NAME[loser]}'s ${ash ? nameOf('k', ash.stage) : 'Ash'} blacked out!`,
      };
    }
    case 'stalemate':
      return { winner: null, title: 'Draw by stalemate', detail: 'Nobody can move. Everybody is sad. Even Pikachu.' };
    case 'repetition':
      return { winner: null, title: 'Draw by repetition', detail: 'Same position three times. This is turning into an anime filler arc.' };
    case 'fifty-move':
      return { winner: null, title: 'Draw by the 50-move rule', detail: 'Fifty moves with no capture or pawn move. The audience fell asleep.' };
    case 'insufficient':
      return { winner: null, title: 'Draw: not enough pieces to mate', detail: 'Nobody has the firepower to finish this.' };
    default:
      return null;
  }
}

export function timeoutResult(flagged: Color, state: GameState): Result {
  const other: Color = flagged === 'w' ? 'b' : 'w';
  if (hasOnlyKing(state.board, other)) {
    return { winner: null, title: 'Draw: time ran out', detail: `${SIDE_NAME[flagged]} ran out of time, but ${SIDE_NAME[other]} only has Ash left.` };
  }
  return { winner: other, title: `${SIDE_NAME[other]} wins on time`, detail: `${SIDE_NAME[flagged]}'s clock hit zero. Should have used a Quick Claw.` };
}

export function step(entries: Entry[], m: Move): Entry[] {
  const before = entries[entries.length - 1].state;
  const after = applyMove(before, m);
  return [...entries, { state: after, move: m, san: moveText(m), log: describe(before, m, after) }];
}

export function formatClock(ms: number): string {
  const clamped = Math.max(0, ms);
  if (clamped < 10_000) return (clamped / 1000).toFixed(1);
  const s = Math.ceil(clamped / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

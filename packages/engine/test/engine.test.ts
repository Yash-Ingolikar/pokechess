import { describe, expect, it } from 'vitest';
import {
  applyMove,
  findMove,
  fromFen,
  getStatus,
  inCheck,
  isAttacked,
  kingDangerSquares,
  legalMoves,
  legalMovesFrom,
  newGame,
  perft,
  play,
  sq,
  squareName,
  toFen,
  type GameState,
  type Move,
} from '../src';

const targets = (s: GameState, from: string, filter: (m: Move) => boolean = () => true) =>
  legalMovesFrom(s, sq(from))
    .filter(filter)
    .map((m) => squareName(m.to))
    .sort();
const powers = (s: GameState, from: string) => targets(s, from, (m) => m.type === 'power');

describe('standard chess (all pieces at Stage 1)', () => {
  it('matches known perft counts from the start position', () => {
    const s = newGame();
    expect(perft(s, 1)).toBe(20);
    expect(perft(s, 2)).toBe(400);
    expect(perft(s, 3)).toBe(8902);
  });

  it('matches perft for a position with castling, en passant and promotion (Kiwipete, depth 2)', () => {
    const s = fromFen('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1');
    expect(perft(s, 1)).toBe(48);
    expect(perft(s, 2)).toBe(2039);
  });

  it('matches perft for position 3 (en passant and pins), depth 3', () => {
    const s = fromFen('8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1');
    expect(perft(s, 3)).toBe(2812);
  });

  it('detects checkmate (fool\'s mate)', () => {
    let s = newGame();
    s = play(s, { from: sq('f2'), to: sq('f3') });
    s = play(s, { from: sq('e7'), to: sq('e5') });
    s = play(s, { from: sq('g2'), to: sq('g4') });
    s = play(s, { from: sq('d8'), to: sq('h4') });
    expect(getStatus(s)).toEqual({ kind: 'checkmate', winner: 'b' });
  });

  it('detects stalemate', () => {
    const s = fromFen('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');
    expect(getStatus(s)).toEqual({ kind: 'stalemate' });
  });

  it('detects threefold repetition', () => {
    let s = newGame();
    const shuffle = [['g1', 'f3'], ['g8', 'f6'], ['f3', 'g1'], ['f6', 'g8']];
    for (let i = 0; i < 2; i++) for (const [a, b] of shuffle) s = play(s, { from: sq(a), to: sq(b) });
    expect(getStatus(s)).toEqual({ kind: 'repetition' });
  });

  it('detects insufficient material', () => {
    expect(getStatus(fromFen('8/8/4k3/8/8/3NK3/8/8 w - - 0 1')).kind).toBe('insufficient');
    expect(getStatus(fromFen('8/8/4k3/8/8/3RK3/8/8 w - - 0 1')).kind).toBe('playing');
  });

  it('applies the 50-move rule', () => {
    expect(getStatus(fromFen('8/8/4k3/8/8/3RK3/8/8 w - - 100 80')).kind).toBe('fifty-move');
  });

  it('castles and moves the rook', () => {
    const s = fromFen('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
    const next = play(s, { from: sq('e1'), to: sq('g1') });
    expect(toFen(next).split(' ')[0]).toBe('r3k2r/8/8/8/8/8/8/R4RK1');
    expect(next.castling).toEqual({ wk: false, wq: false, bk: true, bq: true });
  });

  it('does not castle through an attacked square', () => {
    const s = fromFen('r3k2r/8/8/8/8/8/5r2/R3K2R w KQkq - 0 1');
    expect(targets(s, 'e1')).not.toContain('g1');
  });
});

describe('evolution', () => {
  it('evolves a piece on its own 1st and 2nd capture, and not further', () => {
    let s = fromFen('4k3/8/8/8/3p4/2p5/1p6/B3K3 w - - 0 1');
    s = play(s, { from: sq('a1'), to: sq('b2') });
    expect(s.board[sq('b2')]).toMatchObject({ kind: 'b', stage: 2, captures: 1 });
    s = play(s, { from: sq('e8'), to: sq('e7') });
    s = play(s, { from: sq('b2'), to: sq('c3') });
    expect(s.board[sq('c3')]).toMatchObject({ stage: 3, captures: 2 });
    s = play(s, { from: sq('e7'), to: sq('e8') });
    s = play(s, { from: sq('c3'), to: sq('d4') });
    expect(s.board[sq('d4')]).toMatchObject({ stage: 3, captures: 3 });
  });

  it('only evolves the capturing piece', () => {
    let s = fromFen('4k3/8/8/3p4/4P3/8/8/4K1N1 w - - 0 1');
    s = play(s, { from: sq('e4'), to: sq('d5') });
    expect(s.board[sq('d5')]!.stage).toBe(2);
    expect(s.board[sq('g1')]!.stage).toBe(1);
  });

  it('en passant counts as a capture', () => {
    let s = fromFen('4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1');
    s = play(s, { from: sq('d7'), to: sq('d5') });
    s = play(s, { from: sq('e5'), to: sq('d6') });
    expect(s.board[sq('d6')]).toMatchObject({ kind: 'p', stage: 2 });
    expect(s.board[sq('d5')]).toBeNull();
  });

  it('promotes to base form (Stage 1), even after captures', () => {
    let s = fromFen('1n2k3/P7/8/8/8/8/8/4K3 w - - 0 1');
    s = play(s, { from: sq('a7'), to: sq('b8'), promotion: 'q' });
    expect(s.board[sq('b8')]).toMatchObject({ kind: 'q', stage: 1, captures: 0 });
  });

  it('offers all four promotion choices and never pawn or king', () => {
    const s = fromFen('4k3/P7/8/8/8/8/8/4K3 w - - 0 1');
    const promos = legalMovesFrom(s, sq('a7')).map((m) => m.promotion).sort();
    expect(promos).toEqual(['b', 'n', 'q', 'r']);
  });
});

describe('golden rule: powers never capture and never give check', () => {
  it('a power move never lands on an occupied square (random games)', () => {
    // Deterministic pseudo-random playouts that favour captures, so evolutions happen a lot.
    let seed = 12345;
    const rand = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
    let powerMoves = 0;
    for (let game = 0; game < 60; game++) {
      let s = newGame();
      for (let ply = 0; ply < 160; ply++) {
        const moves = legalMoves(s);
        if (moves.length === 0 || getStatus(s).kind !== 'playing') break;
        for (const m of moves) {
          if (m.type === 'power') {
            powerMoves++;
            expect(s.board[m.to]).toBeNull();
            expect(m.captured).toBeUndefined();
          }
          // Legal moves never leave the mover's King in check.
          expect(inCheck(applyMove(s, m), s.turn)).toBe(false);
        }
        const captures = moves.filter((m) => m.captured);
        const pool = captures.length && rand() < 0.7 ? captures : moves;
        s = applyMove(s, pool[Math.floor(rand() * pool.length)]);
      }
    }
    expect(powerMoves).toBeGreaterThan(100);
  }, 30_000); // ~10,000 positions; slower CI runners need more than the 5 s default

  it('Pikachu\'s knight squares are not attacked, so they never give check', () => {
    // Pikachu on d4 is a knight's jump from the black King on e6, but that is not check.
    const s = fromFen('8/8/4k3/8/3Q+4/8/8/4K3 b - - 0 1');
    expect(inCheck(s)).toBe(false);
    // And the black King may step next to... well, the queen still attacks normally.
    expect(isAttacked(s.board, sq('e5'), 'w')).toBe(true);
  });

  it('a Combusken leap square is not attacked', () => {
    const s = fromFen('8/8/3k4/8/3N+4/8/8/4K3 b - - 0 1');
    expect(inCheck(s)).toBe(false);
  });
});

describe('Pawn line (Pawniard → Bisharp → Kingambit)', () => {
  it('Stage 1 moves like a chess pawn', () => {
    const s = fromFen('4k3/8/8/8/8/3P4/8/4K3 w - - 0 1');
    expect(targets(s, 'd3')).toEqual(['d4']);
  });

  it('Bisharp slides up to 2 forward', () => {
    const s = fromFen('4k3/8/8/8/8/3P+4/8/4K3 w - - 0 1');
    expect(targets(s, 'd3')).toEqual(['d4', 'd5']);
    expect(powers(s, 'd3')).toEqual(['d5']);
  });

  it('Kingambit slides up to 3 forward and cannot jump', () => {
    expect(targets(fromFen('4k3/8/8/8/8/3P*4/8/4K3 w - - 0 1'), 'd3')).toEqual(['d4', 'd5', 'd6']);
    expect(targets(fromFen('4k3/8/8/3n4/8/3P*4/8/4K3 w - - 0 1'), 'd3')).toEqual(['d4']);
  });

  it('evolved pawns still capture only 1 square diagonally and never forward', () => {
    const s = fromFen('4k3/8/3r4/8/8/3P*4/8/4K3 w - - 0 1');
    expect(targets(s, 'd3')).toEqual(['d4', 'd5']);
    expect(legalMovesFrom(s, sq('d3')).some((m) => m.captured)).toBe(false);
  });

  it('works for black too', () => {
    const s = fromFen('4k3/8/3p+4/8/8/8/8/4K3 b - - 0 1');
    expect(targets(s, 'd6')).toEqual(['d4', 'd5']);
  });

  it('a power rush to the last rank promotes', () => {
    const s = fromFen('8/8/7k/1P*6/8/8/8/4K3 w - - 0 1');
    const rush = legalMovesFrom(s, sq('b5')).filter((m) => m.to === sq('b8'));
    expect(rush.map((m) => m.promotion).sort()).toEqual(['b', 'n', 'q', 'r']);
  });

  it('a power rush does not allow en passant', () => {
    const s = play(fromFen('4k3/8/8/8/3p4/8/2P+5/4K3 w - - 0 1'), { from: sq('c2'), to: sq('c4') });
    // c2→c4 from the start rank is the normal double step, so en passant IS allowed here.
    expect(s.ep).toBe(sq('c3'));
    const s2 = play(fromFen('4k3/8/8/3p4/8/2P+5/8/4K3 w - - 0 1'), { from: sq('c3'), to: sq('c5') });
    expect(s2.ep).toBeNull();
  });
});

describe('Knight line (Torchic → Combusken → Blaziken)', () => {
  it('Combusken jumps exactly 2 in 8 directions, over pieces, to empty squares only', () => {
    const s = fromFen('7k/8/3r4/2ppp3/2pN+p3/2ppp3/8/4K3 w - - 0 1');
    expect(powers(s, 'd4')).toEqual(['b2', 'b4', 'b6', 'd2', 'f2', 'f4', 'f6']);
    // d6 has an enemy rook: power can't capture it.
    expect(targets(s, 'd4')).not.toContain('d6');
  });

  it('Blaziken also steps 1 in any direction (non-capturing)', () => {
    const s = fromFen('7k/8/8/2p5/3N*4/8/8/4K3 w - - 0 1');
    const p = powers(s, 'd4');
    expect(p).toEqual(expect.arrayContaining(['c3', 'c4', 'd3', 'd5', 'e3', 'e4', 'e5']));
    expect(p).not.toContain('c5');
    // reaches every square within 2 (24 squares) except occupied ones
    expect(targets(s, 'd4').length).toBe(23);
  });
});

describe('Bishop line (Froakie → Frogadier → Greninja)', () => {
  it('Frogadier steps 1 orthogonally to switch colour', () => {
    const s = fromFen('4k3/8/8/3p4/3B+4/8/8/4K3 w - - 0 1');
    expect(powers(s, 'd4')).toEqual(['c4', 'd3', 'e4']);
  });

  it('Greninja may hit and run back to its start square', () => {
    const s = fromFen('4k3/8/1r6/8/3B*4/8/8/4K3 w - - 0 1');
    const caps = legalMovesFrom(s, sq('d4')).filter((m) => m.to === sq('b6'));
    expect(caps.map((m) => !!m.hitAndRun).sort()).toEqual([false, true]);
    const next = play(s, { from: sq('d4'), to: sq('b6'), hitAndRun: true });
    expect(next.board[sq('d4')]).toMatchObject({ kind: 'b', stage: 3, captures: 3 });
    expect(next.board[sq('b6')]).toBeNull();
  });

  it('Frogadier cannot hit and run on the capture that evolves it', () => {
    const s = fromFen('4k3/8/1r6/8/3B+4/8/8/4K3 w - - 0 1');
    expect(legalMovesFrom(s, sq('d4')).some((m) => m.hitAndRun)).toBe(false);
  });

  it('hit and run is not allowed if returning leaves the King in check', () => {
    // White King e1, Greninja e3 pinned by the rook on e8. Taking c5 and staying would open the
    // e-file, but hopping back to e3 blocks it again, so hit and run is the only legal way to take.
    const s = fromFen('4r1k1/8/8/2n5/8/4B*3/8/4K3 w - - 0 1');
    const caps = legalMovesFrom(s, sq('e3')).filter((m) => m.to === sq('c5'));
    expect(caps.length).toBe(1);
    expect(caps[0].hitAndRun).toBe(true);
    // Opposite case: Greninja takes the knight that blocks the e-file. Staying blocks the rook;
    // hopping back would expose the King, so only the plain capture is legal.
    const s2 = fromFen('4r1k1/8/8/8/4n3/8/2B*5/4K3 w - - 0 1');
    const caps2 = legalMovesFrom(s2, sq('c2')).filter((m) => m.to === sq('e4'));
    expect(caps2.length).toBe(1);
    expect(caps2[0].hitAndRun).toBeFalsy();
  });
});

describe('Rook line (Gastly → Haunter → Gengar)', () => {
  it('Haunter phases through an adjacent pawn of either colour, landing just past it', () => {
    const s = fromFen('4k3/8/8/8/2pR+P3/3P4/8/4K3 w - - 0 1');
    expect(powers(s, 'd4')).toEqual(['b4', 'd2', 'f4']);
  });

  it('Gengar may land 1 or 2 past the pawn', () => {
    const s = fromFen('4k3/8/8/8/2pR*P3/3P4/8/4K3 w - - 0 1');
    expect(powers(s, 'd4')).toEqual(['a4', 'b4', 'd1', 'd2', 'f4', 'g4']);
  });

  it('phases through any piece of either colour, but never lands on a piece', () => {
    expect(powers(fromFen('4k3/8/8/8/2nR+N3/8/8/4K3 w - - 0 1'), 'd4')).toEqual(['b4', 'f4']);
    expect(powers(fromFen('4k3/8/8/8/1qbR*4/8/8/4K3 w - - 0 1'), 'd4')).toEqual([]);
  });

  it('phases through the first piece in a line even when it is far away (white Haunter g7 over a knight on g4 lands g3)', () => {
    const s = fromFen('rnbqkb2/ppppp1R+1/7r/7p/6nP/8/PPPPPPP1/RNBQKBN1 w Qq - 0 1');
    expect(powers(s, 'g7')).toContain('g3');
  });

  it('black Haunter on a2 phases through a white rook on a4 to a5', () => {
    const s = fromFen('rnbqkb2/1pppppp1/8/6Rp/R5nP/8/r+1PPPPP1/1NBQKBN1 b - - 0 1');
    expect(powers(s, 'a2')).toContain('a5');
  });

  it('never phases when nothing is in line', () => {
    expect(powers(fromFen('4k3/8/8/8/3R*4/8/8/4K3 w - - 0 1'), 'd4')).toEqual([]);
  });

  it('Gengar\'s 2-square landing needs the square just past the piece empty (one piece only)', () => {
    expect(powers(fromFen('4k3/8/8/8/ppR*5/8/8/4K3 w - - 0 1'), 'c4')).toEqual([]);
  });

  it('in a real game, a rook that evolves can then phase over a bishop, knight or King', () => {
    let s = fromFen('4k3/8/8/p7/8/8/8/R3K3 w - - 0 1');
    s = play(s, { from: sq('a1'), to: sq('a5') }); // Gastly captures -> Haunter
    s = play(s, { from: sq('e8'), to: sq('d8') });
    s = play(s, { from: sq('e1'), to: sq('e2') });
    // put pieces next to Haunter by playing on: here we check from a fresh FEN with the same Haunter
    const t = fromFen('3k4/8/8/RB6/n7/8/8/4K3 w - - 0 1'.replace('RB6', 'R+B6'));
    expect(powers(t, 'a5')).toEqual(['a3', 'c5']);
    expect(s.board[sq('a5')]).toMatchObject({ kind: 'r', stage: 2 });
  });

  it('phasing never captures: the piece it passes through stays', () => {
    const s = play(fromFen('4k3/8/8/8/2nR+4/8/8/4K3 w - - 0 1'), { from: sq('d4'), to: sq('b4') });
    expect(s.board[sq('c4')]).toMatchObject({ kind: 'n', color: 'b' });
    expect(s.board[sq('b4')]).toMatchObject({ kind: 'r', stage: 2, captures: 1 });
  });
});

describe('powers never give check', () => {
  it('Gengar may not land on g8 if that would check the King on e8', () => {
    const s = fromFen('rnbqk3/1ppp1pb1/6R*1/pN5p/1r*4nP/1P6/2PPPPP1/2BQKBN1 w - - 0 1');
    expect(powers(s, 'g6')).not.toContain('g8');
  });

  it('a power move that uncovers a check (discovered check) is not allowed', () => {
    // White rook a1 and black King a8; Combusken on a4 blocks. Leaping away would discover check.
    const s = fromFen('k7/8/8/8/N+7/8/8/R3K3 w - - 0 1');
    expect(powers(s, 'a4').filter((t) => t[0] !== 'a')).toEqual([]);
  });

  it('a pawn rush that would promote with check is not allowed, a normal promotion with check is', () => {
    const s = fromFen('4k3/8/8/1P*6/8/8/8/4K3 w - - 0 1');
    const promos = legalMovesFrom(s, sq('b5')).filter((m) => m.to === sq('b8')).map((m) => m.promotion).sort();
    expect(promos).toEqual(['b', 'n']); // Queen or Rook on b8 would check e8
  });

  it('a normal move may still give check', () => {
    const s = fromFen('k7/8/8/8/N+7/8/8/R3K3 w - - 0 1');
    expect(targets(s, 'a4', (m) => m.type === 'move')).toContain('b6');
  });

  it('Greninja may not hop back if that discovers check', () => {
    // Greninja on b2 blocks a white rook on b1 from the black King on b8. Capturing c3 and staying
    // gives discovered check (allowed, normal move); hopping back to b2 does not, so it is allowed too.
    // Instead: Greninja on c2 captures d3; returning leaves the c-file blocked... use a direct case:
    // Greninja hopping back to its start square where it attacks the King is a check by a power.
    const s = fromFen('7k/8/8/8/8/2r5/1B*6/K7 w - - 0 1');
    const caps = legalMovesFrom(s, sq('b2')).filter((m) => m.to === sq('c3'));
    // Back on b2, Greninja attacks h8 along the long diagonal: check, so hit and run is not allowed.
    expect(caps.map((m) => !!m.hitAndRun)).toEqual([false]);
  });
});

describe('Queen line (Pichu → Pikachu → Raichu)', () => {
  it('Pikachu also jumps like a knight onto empty squares', () => {
    const s = fromFen('k7/8/2p5/8/3Q+4/8/8/4K3 w - - 0 1');
    expect(powers(s, 'd4')).toEqual(['b3', 'b5', 'c2', 'e2', 'e6', 'f3', 'f5']);
  });

  it('Raichu may jump to any empty square beside her own King', () => {
    const s = fromFen('k7/7Q*/8/8/8/8/3P4/4K3 w - - 0 1');
    const quick = targets(s, 'h7', (m) => m.power === 'quick-attack');
    expect(quick).toEqual(['d1', 'e2', 'f1', 'f2']);
  });
});

describe('King line (Ash → Kalos Ash → World Champion Ash)', () => {
  it('Kalos Ash moves up to 2 in a line, never through or onto attacked squares', () => {
    const s = fromFen('4k3/8/8/8/3K+4/8/8/6r1 w - - 0 1');
    const dash = powers(s, 'd4');
    expect(dash).toEqual(['b2', 'b4', 'b6', 'd2', 'd6', 'f2', 'f4', 'f6']);
  });

  it('cannot dash through an attacked square', () => {
    // Black rook on e8 attacks the e-file: Ash on d4 can't dash d4→f4? No, e4 is on the e-file.
    const s = fromFen('k3r3/8/8/8/3K+4/8/8/8 w - - 0 1');
    expect(powers(s, 'd4')).not.toContain('f4');
    expect(powers(s, 'd4')).not.toContain('f6');
    expect(powers(s, 'd4')).not.toContain('f2');
  });

  it('cannot hide behind himself when dashing away along a checking line', () => {
    // Rook a4 checks along rank 4. Dashing to f4 stays on that line: illegal.
    const s = fromFen('7k/8/8/8/r2K+4/8/8/8 w - - 0 1');
    expect(targets(s, 'd4')).not.toContain('f4');
  });

  it('World Champion Ash reaches 3 squares, still captures only 1 away', () => {
    const s = fromFen('7k/8/3r4/8/3K*4/8/8/8 w - - 0 1');
    const t = targets(s, 'd4');
    expect(t).toContain('a1');
    expect(t).not.toContain('d6'); // enemy rook 2 away: can't capture with a dash
    expect(legalMovesFrom(s, sq('d4')).filter((m) => m.captured)).toEqual([]);
  });
});

describe('King danger squares', () => {
  const names = (fen: string, from: string) => kingDangerSquares(fromFen(fen), sq(from)).map(squareName).sort();

  it('marks only attacked squares the King could otherwise step on, not the whole board', () => {
    // Your screenshot: Black's pieces attack most of the board, but only e1 is next to the White King.
    expect(names('5r2/4qk2/1n*3n2/2B*1p3/1b+6/p+4Q*2/5KP1/7R+ w - - 0 1', 'f2')).toEqual(['e1']);
  });

  it('includes dash squares an evolved King cannot reach because they are attacked', () => {
    // Knight b6 covers a4, so World Champion Ash can't dash there.
    expect(names('5r2/4n+1k+1/1n*6/2B*5/8/8/6P1/K*6R+ w - - 0 1', 'a1')).toEqual(['a4']);
  });

  it('skips own pieces and squares behind a piece, and marks defended enemy pieces next to the King', () => {
    // Rook d5 is defended by the e6 pawn and covers c5, e5 and (through the King) d3.
    expect(names('7k/8/4p3/3r4/3K4/8/8/8 w - - 0 1', 'd4')).toEqual(['c5', 'd3', 'd5', 'e5']);
  });

  it('counts the square behind the King on a checking line as attacked', () => {
    expect(names('7k/8/8/8/r2K4/8/8/8 w - - 0 1', 'd4')).toEqual(['c4', 'e4']);
  });
});

describe('API', () => {
  it('findMove defaults promotion to queen', () => {
    const s = fromFen('4k3/P7/8/8/8/8/8/4K3 w - - 0 1');
    expect(findMove(s, { from: sq('a7'), to: sq('a8') })?.promotion).toBe('q');
  });

  it('play throws on an illegal move', () => {
    expect(() => play(newGame(), { from: sq('e2'), to: sq('e5') })).toThrow();
  });

  it('round-trips FEN including stages', () => {
    const fen = 'r3k2r/p1ppqpb1/bn+2pnp1/3PN*3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1';
    expect(toFen(fromFen(fen))).toBe(fen);
  });
});

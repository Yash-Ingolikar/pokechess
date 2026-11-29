import {
  evolutionOf,
  findKing,
  getStatus,
  legalMovesFrom,
  opposite,
  PIECE_RULES,
  type Color,
  type Move,
  type Square,
} from '@pokechess/engine';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { sound } from './audio';
import { music } from './music';
import { Board, type Blast, type HitRun } from './components/Board';
import { Rulebook } from './components/Rulebook';
import { Token } from './components/Token';
import {
  formatClock,
  initialEntries,
  PRESETS,
  resultFromStatus,
  step,
  timeoutResult,
  type Entry,
  type Evolution,
  type Preset,
  type Result,
} from './game';
import { PIECE_STYLES, setPieceStyle, usePieceStyle, type PieceStyle } from './settings';
import { DEX, DISCLAIMER, faceOf, GAME_NAME, LINES, nameOf, POWER_NAMES, SIDE_NAME } from './theme';

type Pending = { kind: 'promotion'; moves: Move[] } | { kind: 'hitrun'; moves: Move[] } | null;
type Confirm = 'resign' | 'draw' | 'new' | null;

export function App() {
  const [screen, setScreen] = useState<'setup' | 'game'>('setup');
  const [preset, setPreset] = useState<Preset>(PRESETS[0]);
  const [rulebook, setRulebook] = useState(false);
  const [gameId, setGameId] = useState(0);

  // Menu music when the site opens (starts on the first click if the browser blocks autoplay).
  useEffect(() => {
    music.setVolume(sound.volume);
    music.start('menu');
  }, []);

  return (
    <div className="app">
      <Header onRules={() => setRulebook(true)} onHome={screen === 'game' ? () => setScreen('setup') : undefined} />
      {screen === 'setup' ? (
        <Setup preset={preset} setPreset={setPreset} onStart={() => {
            setGameId((g) => g + 1);
            setScreen('game');
            music.start('battle');
          }} onRules={() => setRulebook(true)} />
      ) : (
        <Game key={gameId} preset={preset} onChangeClock={() => setScreen('setup')} />
      )}
      <footer className="disclaimer">{DISCLAIMER}</footer>
      {rulebook && <Rulebook onClose={() => setRulebook(false)} />}
    </div>
  );
}

function Header({ onRules, onHome }: { onRules: () => void; onHome?: () => void }) {
  const [muted, setMuted] = useState(sound.muted);
  const [vol, setVol] = useState(sound.volume);
  const [musicMuted, setMusicMuted] = useState(music.muted);
  return (
    <header className="topbar">
      <button className="logo" onClick={onHome} disabled={!onHome} aria-label={GAME_NAME}>
        <span className="logo-poke">Poke</span>
        <span className="logo-chess">Chess</span>
      </button>
      <div className="topbar-tools">
        <PieceStylePicker />
        <button className="btn ghost" onClick={onRules} aria-label="Open the rulebook">
          <span aria-hidden>?</span> Rulebook
        </button>
        {music.available && (
          <button
            className={`btn ghost icon music-btn${musicMuted ? ' off' : ''}`}
            aria-label={musicMuted ? 'Turn music on' : 'Turn music off'}
            aria-pressed={!musicMuted}
            title={musicMuted ? 'Music off' : 'Music on'}
            onClick={() => {
              music.setMuted(!musicMuted);
              setMusicMuted(!musicMuted);
            }}
          >
            🎵
          </button>
        )}
        <button
          className="btn ghost icon"
          title={muted ? 'Sound effects off' : 'Sound effects on'}
          aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          aria-pressed={muted}
          onClick={() => {
            sound.setMuted(!muted);
            setMuted(!muted);
          }}
        >
          {muted ? '🔇' : '🔊'}
        </button>
        <input
          className="volume"
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={vol}
          aria-label="Volume"
          onChange={(e) => {
            const v = Number(e.target.value);
            sound.setVolume(v);
            music.setVolume(v);
            setVol(v);
            if (muted && v > 0) {
              sound.setMuted(false);
              setMuted(false);
            }
          }}
        />
      </div>
    </header>
  );
}

function StyleChoice() {
  const style = usePieceStyle();
  return (
    <div className="style-choice" role="radiogroup" aria-label="Piece theme">
      {PIECE_STYLES.map((s) => (
        <button key={s.id} role="radio" aria-checked={style === s.id} className={`preset style-opt${style === s.id ? ' on' : ''}`} onClick={() => setPieceStyle(s.id)}>
          <StylePreview id={s.id} />
          <span className="preset-sub">{s.id === 'pokemon' ? 'Pokémon faces with a small chess badge' : 'Chess pieces with the Pokémon in the corner. Easiest to learn.'}</span>
        </button>
      ))}
    </div>
  );
}

function StylePreview({ id }: { id: PieceStyle }) {
  // Preview shows the given style regardless of the current setting.
  return (
    <>
      <span className="style-tokens" aria-hidden>
        <Token kind="q" stage={2} color="w" size={48} style={id} />
        <Token kind="n" stage={1} color="b" size={48} style={id} />
      </span>
      <span className="style-label">{PIECE_STYLES.find((s) => s.id === id)!.label}</span>
    </>
  );
}

function PieceStylePicker() {
  const style = usePieceStyle();
  return (
    <label className="style-picker">
      <span className="sr-only">Piece theme</span>
      <select value={style} onChange={(e) => setPieceStyle(e.target.value as PieceStyle)} aria-label="Piece theme">
        {PIECE_STYLES.map((s) => (
          <option key={s.id} value={s.id}>
            {s.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function Setup({ preset, setPreset, onStart, onRules }: { preset: Preset; setPreset: (p: Preset) => void; onStart: () => void; onRules: () => void }) {
  return (
    <main className="setup">
      <section className="setup-hero">
        <div className="hero-tokens" aria-hidden>
          <Token kind="q" stage={2} color="w" size={92} />
          <Token kind="k" stage={1} color="w" size={76} />
          <Token kind="r" stage={3} color="b" size={92} />
          <Token kind="n" stage={3} color="b" size={76} />
        </div>
        <h1 className="setup-title">Chess, but every piece evolves.</h1>
        <p className="setup-lede">
          Each piece is a Pokémon. Its first capture evolves it, its second maxes it out, and every evolution unlocks a new way to move. Powers never
          capture, so checkmate still works like chess.
        </p>
      </section>

      <section className="setup-card" aria-labelledby="clock-h">
        <h2 id="clock-h">Pick a clock</h2>
        <div className="presets" role="radiogroup" aria-label="Clock">
          {PRESETS.map((p) => (
            <button key={p.id} role="radio" aria-checked={p.id === preset.id} className={`preset${p.id === preset.id ? ' on' : ''}`} onClick={() => setPreset(p)}>
              <span className="preset-label">{p.label}</span>
              <span className="preset-sub">
                {p.base === null ? 'Take your time. Undo allowed.' : `${p.base / 60000} min each${p.inc ? `, +${p.inc / 1000}s a move` : ''}`}
              </span>
            </button>
          ))}
        </div>
        <h2 className="setup-sub">Pick a look</h2>
        <StyleChoice />
        <div className="setup-actions">
          <button className="btn primary big" onClick={onStart}>
            Start battle
          </button>
          <button className="btn" onClick={onRules}>
            Read the rulebook
          </button>
        </div>
        <p className="setup-note">Two players, one screen. White moves first.</p>
      </section>
    </main>
  );
}

function Game({ preset, onChangeClock }: { preset: Preset; onChangeClock: () => void }) {
  const timed = preset.base !== null;
  const [entries, setEntries] = useState<Entry[]>(initialEntries);
  const [selected, setSelected] = useState<Square | null>(null);
  const [pending, setPending] = useState<Pending>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [autoFlip, setAutoFlip] = useState(false);
  const [manualFlip, setManualFlip] = useState(false);
  const [blasts, setBlasts] = useState<Blast[]>([]);
  const [evo, setEvo] = useState<Evolution | null>(null);
  const [hitRun, setHitRun] = useState<HitRun | null>(null);
  const [dex, setDex] = useState<Square | null>(null);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [clocks, setClocks] = useState<Record<Color, number>>({ w: preset.base ?? 0, b: preset.base ?? 0 });
  const [turnStart, setTurnStart] = useState<number | null>(null);
  const [now, setNow] = useState(() => performance.now());
  const keyRef = useRef(0);
  const lastBeep = useRef<number>(-1);

  const current = entries[entries.length - 1];
  const state = current.state;
  const status = useMemo(() => getStatus(state), [state]);
  const flipped = autoFlip ? state.turn === 'b' : manualFlip;
  const over = result !== null;

  const moves = useMemo(() => (selected === null || over ? [] : legalMovesFrom(state, selected)), [state, selected, over]);

  // Decode the Pokémon voice clips now, so the first move plays on time.
  useEffect(() => sound.preload(), []);

  // Clock
  const running = timed && turnStart !== null && !over;
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setNow(performance.now()), 100);
    return () => window.clearInterval(id);
  }, [running]);
  const shown: Record<Color, number> = { ...clocks };
  if (running && turnStart !== null) shown[state.turn] = clocks[state.turn] - (now - turnStart);

  useEffect(() => {
    if (!running) return;
    const left = shown[state.turn];
    if (left <= 0) {
      setClocks((c) => ({ ...c, [state.turn]: 0 }));
      const r = timeoutResult(state.turn, state);
      setResult(r);
      setShowResult(true);
      sound.gameOver(r.winner !== null);
      return;
    }
    if (left < 10_000) {
      const sec = Math.ceil(left / 1000);
      if (sec !== lastBeep.current) {
        lastBeep.current = sec;
        sound.lowTime();
      }
    }
  });

  const commit = useCallback(
    (m: Move) => {
      const before = state;
      const next = step(entries, m);
      const after = next[next.length - 1].state;
      setEntries(next);
      setSelected(null);
      setPending(null);

      // Clock: charge the mover, add increment, start the other side.
      if (timed) {
        const t = performance.now();
        if (turnStart !== null) {
          setClocks((c) => ({ ...c, [m.color]: c[m.color] - (t - turnStart) + preset.inc }));
        }
        // Clocks start once White has made the first move.
        setTurnStart(t);
        setNow(t);
        lastBeep.current = -1;
      }

      // Captured piece blasts off.
      if (m.captured) {
        const capSq = m.type === 'enpassant' ? m.to + (m.color === 'w' ? -8 : 8) : m.to;
        const victim = before.board[capSq];
        if (victim) {
          const key = ++keyRef.current;
          // For hit and run, the victim waits until Greninja reaches it.
          const delay = m.hitAndRun ? 300 : 0;
          setBlasts((b) => [...b, { key, piece: victim, sq: capSq, delay }]);
          window.setTimeout(() => setBlasts((b) => b.filter((x) => x.key !== key)), 1300 + delay);
        }
        if (m.hitAndRun) {
          const mover = before.board[m.from];
          if (mover) {
            const hk = ++keyRef.current;
            setHitRun({ key: hk, id: mover.id, from: m.from, to: m.to });
            window.setTimeout(() => setHitRun((h) => (h && h.key === hk ? null : h)), 900);
          }
        }
      }

      // Sound: a board sound, then the piece's voice. An evolving piece skips its old voice:
      // the evolution jingle plays, then the new form calls out with its capture voice.
      const face = faceOf(m.piece, m.stage);
      const evoStage = evolutionOf(before, m);
      if (m.captured) sound.capture();
      else if (m.type === 'power') sound.power();
      else sound.move();
      if (!evoStage) sound.voice(face, m.captured ? 'capture' : 'move', 0.08);

      if (evoStage) {
        const key = ++keyRef.current;
        setEvo({ key, from: nameOf(m.piece, m.stage), to: nameOf(m.piece, evoStage), color: m.color, kind: m.piece, stage: evoStage });
        sound.evolve(0.15);
        sound.voice(faceOf(m.piece, evoStage), 'capture', 0.9);
        window.setTimeout(() => setEvo((e) => (e && e.key === key ? null : e)), 5000);
      }

      const st = getStatus(after);
      const r = resultFromStatus(st, after);
      if (r) {
        setResult(r);
        window.setTimeout(() => setShowResult(true), evoStage ? 1500 : 500);
        window.setTimeout(() => sound.gameOver(r.winner !== null), 300);
      } else if (st.kind === 'playing' && st.check) {
        window.setTimeout(() => sound.check(), 250);
      }
    },
    [entries, state, timed, turnStart, preset.inc],
  );

  const onSquare = (sq: Square) => {
    if (over || pending) return;
    const piece = state.board[sq];
    if (selected !== null) {
      const options = moves.filter((m) => m.to === sq);
      if (options.length > 0) {
        if (options.some((m) => m.promotion)) return setPending({ kind: 'promotion', moves: options });
        if (options.some((m) => m.hitAndRun)) return setPending({ kind: 'hitrun', moves: options });
        return commit(options[0]);
      }
    }
    if (piece && piece.color === state.turn && sq !== selected) setSelected(sq);
    else setSelected(null);
  };

  const undo = () => {
    if (entries.length <= 1) return;
    setEntries((e) => e.slice(0, -1));
    setSelected(null);
    setPending(null);
    setResult(null);
    setShowResult(false);
    setEvo(null);
  };

  const restart = () => {
    music.start('battle');
    setEntries(initialEntries());
    setSelected(null);
    setPending(null);
    setResult(null);
    setShowResult(false);
    setClocks({ w: preset.base ?? 0, b: preset.base ?? 0 });
    setTurnStart(null);
    setEvo(null);
  };

  const endBy = (r: Result) => {
    setResult(r);
    setShowResult(true);
    sound.gameOver(r.winner !== null);
    if (timed && turnStart !== null) {
      const t = performance.now();
      setClocks((c) => ({ ...c, [state.turn]: c[state.turn] - (t - turnStart) }));
      setTurnStart(null);
    }
  };

  // Keyboard: Escape closes things.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelected(null);
        setPending(null);
        setDex(null);
        setConfirm(null);
      }
      if (e.key === 'Escape') setEvo(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [evo]);

  const checkSquare = status.kind === 'checkmate' || (status.kind === 'playing' && status.check) ? findKing(state.board, state.turn) : null;
  const log = entries.flatMap((e) => e.log);
  // Every evolution so far, newest first, so long power descriptions can be read at leisure.
  const evolutions = entries
    .map((e, i) => {
      if (!e.move || i === 0) return null;
      const stage = evolutionOf(entries[i - 1].state, e.move);
      return stage ? { ply: i, kind: e.move.piece, color: e.move.color, stage } : null;
    })
    .filter((x): x is { ply: number; kind: Move['piece']; color: Color; stage: 2 | 3 } => x !== null)
    .reverse();
  const logRef = useRef<HTMLOListElement>(null);
  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [log.length]);

  const captured = (c: Color) =>
    entries.filter((e) => e.move?.color === c && e.move.captured).map((e) => ({ kind: e.move!.captured!, stage: e.move!.capturedStage ?? 1 }));

  const topColor: Color = flipped ? 'w' : 'b';
  const player = (c: Color) => (
    <PlayerBar
      color={c}
      active={!over && state.turn === c}
      clock={timed ? shown[c] : null}
      captured={captured(c)}
      thinking={timed && turnStart === null && c === 'w' ? 'Clock starts after your first move' : undefined}
    />
  );

  const dexPiece = dex !== null ? state.board[dex] : null;

  return (
    <main className="game">
      <div className="board-col">
        {player(topColor)}
        <div className="board-wrap">
          <Board
            state={state}
            flipped={flipped}
            selected={selected}
            moves={moves}
            lastMove={current.move}
            checkSquare={checkSquare}
            blasts={blasts}
            hitRun={hitRun}
            interactive={!over}
            onSquare={onSquare}
            onDex={setDex}
          />
          {evo && (
            <div className={`evolve evolve-${evo.color}`} role="status">
              <div className="evolve-art">
                <Token kind={evo.kind} stage={evo.stage} color={evo.color} size={64} />
              </div>
              <div className="evolve-text">
                <p>
                  What? {evo.from} is evolving into <strong>{evo.to}</strong>!
                </p>
                <p className="evolve-power">
                  <strong>New power{PIECE_RULES[evo.kind][evo.stage - 1].power ? `, ${POWER_NAMES[PIECE_RULES[evo.kind][evo.stage - 1].power!]}` : ', Hit and run'}:</strong>{' '}
                  {PIECE_RULES[evo.kind][evo.stage - 1].summary}
                </p>
                <p className="evolve-note">Powers never capture. Usable from {evo.to}'s next turn.</p>
              </div>
              <button className="evolve-close" onClick={() => setEvo(null)} aria-label="Close">
                ×
              </button>
            </div>
          )}
          {pending && (
            <div className="choice" role="dialog" aria-label={pending.kind === 'promotion' ? 'Choose a promotion' : 'Hit and run?'}>
              {pending.kind === 'promotion' ? (
                <>
                  <p>Promote to which line? It starts at Stage 1.</p>
                  <div className="choice-row">
                    {pending.moves
                      .filter((m) => !m.hitAndRun)
                      .map((m) => (
                        <button key={m.promotion} className="choice-btn" onClick={() => commit(m)}>
                          <Token kind={m.promotion!} stage={1} color={m.color} size={64} />
                          <span>{nameOf(m.promotion!, 1)}</span>
                        </button>
                      ))}
                  </div>
                </>
              ) : (
                <>
                  <p>Greninja captures. Then what?</p>
                  <div className="choice-row">
                    {pending.moves.map((m) => (
                      <button key={String(!!m.hitAndRun)} className={`choice-btn${m.hitAndRun ? ' gold' : ''}`} onClick={() => commit(m)}>
                        <strong>{m.hitAndRun ? 'Hit and run' : 'Stay'}</strong>
                        <span>{m.hitAndRun ? 'Capture, then hop back to where it started' : 'Capture and stay on that square'}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
              <button className="btn small ghost" onClick={() => setPending(null)}>
                Cancel
              </button>
            </div>
          )}
        </div>
        {player(opposite(topColor))}
      </div>

      <aside className="side-col">
        <div className={`turn-banner turn-${state.turn}`}>
          {over ? result!.title : `${SIDE_NAME[state.turn]} to move${status.kind === 'playing' && status.check ? ', in check' : ''}`}
        </div>

        <section className="evo-log" aria-label="Evolution log">
          <h2>Evolutions</h2>
          {evolutions.length === 0 ? (
            <p className="evo-empty">No evolutions yet. A piece evolves on its first and second capture.</p>
          ) : (
            <ol>
              {evolutions.map((e) => (
                <li key={e.ply}>
                  <Token kind={e.kind} stage={e.stage} color={e.color} size={40} title={nameOf(e.kind, e.stage)} />
                  <div>
                    <p className="evo-title">
                      {SIDE_NAME[e.color]}'s {nameOf(e.kind, (e.stage - 1) as 1 | 2)} → <strong>{nameOf(e.kind, e.stage)}</strong>
                    </p>
                    <p className="evo-rule">
                      <strong>{PIECE_RULES[e.kind][e.stage - 1].power ? POWER_NAMES[PIECE_RULES[e.kind][e.stage - 1].power!] : 'Hit and run'}:</strong>{' '}
                      {PIECE_RULES[e.kind][e.stage - 1].summary}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="textbox" aria-label="Battle log">
          <ol ref={logRef} className="log">
            {log.map((l, i) => (
              <li key={i} className={l.tone ? `tone-${l.tone}` : undefined}>
                {l.text}
              </li>
            ))}
          </ol>
          <span className="textbox-caret" aria-hidden>
            ▼
          </span>
        </section>

        <section className="moves" aria-label="Moves">
          <ol>
            {entries.slice(1).reduce<string[][]>((rows, e, i) => {
              if (i % 2 === 0) rows.push([e.san]);
              else rows[rows.length - 1].push(e.san);
              return rows;
            }, []).map((pair, i) => (
              <li key={i}>
                <span className="mv-n">{i + 1}.</span>
                <span>{pair[0]}</span>
                <span>{pair[1] ?? ''}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="controls" aria-label="Game controls">
          {!timed && (
            <button className="btn" onClick={undo} disabled={entries.length <= 1}>
              Use a Revive (undo)
            </button>
          )}
          <button
            className="btn"
            onClick={() => {
              setAutoFlip(false);
              setManualFlip(!flipped);
            }}
          >
            Flip board
          </button>
          <label className="toggle">
            <input type="checkbox" checked={autoFlip} onChange={(e) => setAutoFlip(e.target.checked)} />
            <span>Auto-flip each turn</span>
          </label>
          {!over ? (
            <>
              <button className="btn" onClick={() => setConfirm('draw')}>
                Call it a draw
              </button>
              <button className="btn danger" onClick={() => setConfirm('resign')}>
                Run away
              </button>
            </>
          ) : (
            <>
              <button className="btn primary" onClick={restart}>
                Rematch
              </button>
              <button className="btn" onClick={() => setShowResult(true)}>
                Show result
              </button>
            </>
          )}
          <button className="btn ghost" onClick={() => (over ? onChangeClock() : setConfirm('new'))}>
            Change clock
          </button>
        </section>
      </aside>

      {confirm && (
        <Modal onClose={() => setConfirm(null)} label="Confirm">
          {confirm === 'resign' && (
            <>
              <h2>{SIDE_NAME[state.turn]}, run away?</h2>
              <p>Running away means you resign and {SIDE_NAME[opposite(state.turn)]} wins.</p>
              <div className="modal-actions">
                <button
                  className="btn danger"
                  onClick={() => {
                    setConfirm(null);
                    endBy({ winner: opposite(state.turn), title: `${SIDE_NAME[opposite(state.turn)]} wins`, detail: `${SIDE_NAME[state.turn]} got away safely!` });
                  }}
                >
                  Run away
                </button>
                <button className="btn" onClick={() => setConfirm(null)}>
                  Keep battling
                </button>
              </div>
            </>
          )}
          {confirm === 'draw' && (
            <>
              <h2>Do both players agree to a draw?</h2>
              <div className="modal-actions">
                <button
                  className="btn primary"
                  onClick={() => {
                    setConfirm(null);
                    endBy({ winner: null, title: 'Draw by agreement', detail: 'Everyone shook hands. The Pokémon are relieved.' });
                  }}
                >
                  We agree, it's a draw
                </button>
                <button className="btn" onClick={() => setConfirm(null)}>
                  Keep battling
                </button>
              </div>
            </>
          )}
          {confirm === 'new' && (
            <>
              <h2>Leave this game?</h2>
              <p>The current game will end and you'll pick a new clock.</p>
              <div className="modal-actions">
                <button className="btn danger" onClick={onChangeClock}>
                  Leave game
                </button>
                <button className="btn" onClick={() => setConfirm(null)}>
                  Stay
                </button>
              </div>
            </>
          )}
        </Modal>
      )}

      {showResult && result && (
        <Modal onClose={() => setShowResult(false)} label="Game over">
          <div className="result">
            {result.winner && <Token kind="k" stage={state.board[findKing(state.board, result.winner)]?.stage ?? 1} color={result.winner} size={96} />}
            <h2>{result.title}</h2>
            <p>{result.detail}</p>
            <div className="modal-actions">
              <button className="btn primary" onClick={restart}>
                Rematch
              </button>
              <button className="btn" onClick={() => setShowResult(false)}>
                Look at the board
              </button>
              <button className="btn ghost" onClick={onChangeClock}>
                Change clock
              </button>
            </div>
          </div>
        </Modal>
      )}

      {dexPiece && (
        <Modal onClose={() => setDex(null)} label="Pokédex">
          <div className="dex">
            <Token kind={dexPiece.kind} stage={dexPiece.stage} color={dexPiece.color} size={120} />
            <div>
              <h2>{nameOf(dexPiece.kind, dexPiece.stage)}</h2>
              <p className="dex-meta">
                {SIDE_NAME[dexPiece.color]} {LINES[dexPiece.kind].role.toLowerCase()} · {LINES[dexPiece.kind].type} type · Stage {dexPiece.stage} · {dexPiece.captures}{' '}
                {dexPiece.captures === 1 ? 'capture' : 'captures'}
              </p>
              <p className="dex-entry">{DEX[faceOf(dexPiece.kind, dexPiece.stage)]}</p>
              <ul className="dex-powers">
                {PIECE_RULES[dexPiece.kind]
                  .filter((r) => r.stage <= dexPiece.stage)
                  .map((r) => (
                    <li key={r.stage}>{r.summary}</li>
                  ))}
              </ul>
              {dexPiece.stage < 3 && (
                <p className="dex-next">
                  Next: {nameOf(dexPiece.kind, (dexPiece.stage + 1) as 2 | 3)} after {dexPiece.stage === 1 ? '1 capture' : '1 more capture'}.
                </p>
              )}
            </div>
          </div>
          <div className="modal-actions">
            <button className="btn" onClick={() => setDex(null)} autoFocus>
              Close
            </button>
          </div>
        </Modal>
      )}
    </main>
  );
}

function PlayerBar({ color, active, clock, captured, thinking }: { color: Color; active: boolean; clock: number | null; captured: { kind: Move['piece']; stage: 1 | 2 | 3 }[]; thinking?: string }) {
  const low = clock !== null && clock < 20_000;
  return (
    <div className={`player player-${color}${active ? ' active' : ''}`}>
      <div className="player-name">
        <span className={`dot dot-${color}`} aria-hidden />
        {SIDE_NAME[color]}
        {active && <span className="sr-only"> (to move)</span>}
      </div>
      <div className="player-caps" aria-label={`Captured by ${SIDE_NAME[color]}`}>
        {captured.map((c, i) => (
          <Token key={i} kind={c.kind} stage={c.stage} color={opposite(color)} size={24} title={nameOf(c.kind, c.stage)} />
        ))}
      </div>
      {clock !== null && (
        <div className={`clock${active ? ' running' : ''}${low ? ' low' : ''}`} title={thinking}>
          {formatClock(clock)}
        </div>
      )}
    </div>
  );
}

function Modal({ children, onClose, label }: { children: React.ReactNode; onClose: () => void; label: string }) {
  return (
    <div className="modal-back" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={label} onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

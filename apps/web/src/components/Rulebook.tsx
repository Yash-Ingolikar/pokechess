import { BASIC_RULES, fromFen, legalMovesFrom, PIECE_RULES, sq, type Kind } from '@pokechess/engine';
import { LINES, POWER_NAMES } from '../theme';
import { Board } from './Board';
import { Token } from './Token';

const ORDER: Kind[] = ['p', 'n', 'b', 'r', 'q', 'k'];

function Demo({ fen, square }: { fen: string; square: string }) {
  const state = fromFen(fen);
  const from = sq(square);
  const moves = legalMovesFrom(state, from);
  return (
    <div className="demo">
      <Board
        state={state}
        flipped={false}
        selected={from}
        moves={moves}
        lastMove={null}
        checkSquare={null}
        blasts={[]}
        interactive={false}
        onSquare={() => {}}
        onDex={() => {}}
      />
    </div>
  );
}

export function Rulebook({ onClose }: { onClose: () => void }) {
  return (
    <div className="rulebook" role="dialog" aria-modal="true" aria-labelledby="rb-title">
      <div className="rulebook-inner">
        <header className="rb-head">
          <h1 id="rb-title">Rulebook</h1>
          <button className="btn" onClick={onClose} autoFocus>
            Back to the game
          </button>
        </header>

        <section className="rb-section">
          <h2>The basics</h2>
          <ul className="rb-basics">
            {BASIC_RULES.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <p className="golden">
            The golden rule: evolved powers never capture and never give check. Captures only ever happen with a piece's normal chess move.
          </p>
        </section>

        <section className="rb-section">
          <h2>Reading the board</h2>
          <p>Tap a piece to see every square it can go to.</p>
          <ul className="legend">
            <li><span className="lg lg-move" />Normal move</li>
            <li><span className="lg lg-capture" />Capture</li>
            <li><span className="lg lg-power" />Evolved power, in the piece's type colour. Never a capture</li>
            <li><span className="lg lg-gold" />Gold: Raichu's jump home, and Greninja's hit and run (ring on its own square)</li>
            <li><span className="lg lg-danger" />Red square with a cross while Ash is selected: a square in his reach he can't step on, because the enemy attacks it</li>
          </ul>
          <p>Right-click or long-press any piece to open its Pokédex entry.</p>
        </section>

        {ORDER.map((kind) => {
          const line = LINES[kind];
          return (
            <section key={kind} className="rb-section rb-line" style={{ ['--type' as string]: line.typeColor }}>
              <h2>
                {line.role}: {line.names.join(' → ')}
              </h2>
              <p className="rb-type">{line.type} type</p>
              <div className="rb-stages">
                {PIECE_RULES[kind].map((rule) => (
                  <article key={rule.stage} className="rb-stage">
                    <div className="rb-stage-head">
                      <Token kind={kind} stage={rule.stage} color="w" size={64} title={line.names[rule.stage - 1]} />
                      <Token kind={kind} stage={rule.stage} color="b" size={44} title={`${line.names[rule.stage - 1]} (Black)`} />
                      <div>
                        <h3>{line.names[rule.stage - 1]}</h3>
                        <p className="rb-meta">
                          Stage {rule.stage}
                          {rule.stage === 1 ? ', at the start' : rule.stage === 2 ? ', after 1 capture' : ', after 2 captures'}
                          {rule.power ? `. Power: ${POWER_NAMES[rule.power]}` : ''}
                        </p>
                      </div>
                    </div>
                    <p>{rule.summary}</p>
                    {rule.demo && <Demo fen={rule.demo.fen} square={rule.demo.square} />}
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

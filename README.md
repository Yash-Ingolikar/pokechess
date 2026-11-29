# PokeChess

Chess where every piece is a Pokémon that evolves when it captures. Its first capture makes it Stage 2, its second makes it Stage 3, and each evolution unlocks a new way to move. Evolved powers never capture and never give check, so checkmate works exactly like chess.

Two players, one screen. Clock presets 3+2, 5+0, 5+5, 10+0 or no clock. Full rules are in the in-game Rulebook.

> **Disclaimer.** PokeChess is an unofficial, free, non-commercial fan project. Pokémon and all Pokémon character names are trademarks of Nintendo, Game Freak and The Pokémon Company. This project is not affiliated with or endorsed by them. All art and sounds in this repository are original fan creations; no official sprites, cries or music are used.

## Run it on your computer

You need [Node.js](https://nodejs.org) 20 or newer (check with `node -v`).

```bash
git clone https://github.com/Yash-Ingolikar/pokechess.git
cd pokechess
npm install
npm run dev
```

Your browser opens at http://localhost:5173. Stop the server with `Ctrl+C`.

Other commands, run from the repo root:

| Command | What it does |
| --- | --- |
| `npm test` | Runs the rules engine tests |
| `npm run typecheck` | Type-checks the engine and the app |
| `npm run build` | Builds the static site into `apps/web/dist` |
| `npm run preview` | Serves the built site locally |

Tip: add `?fen=` to the URL to start from any position, for example
`http://localhost:5173/?fen=4k3/8/8/8/3Q%2B4/8/8/4K3%20w%20-%20-%200%201` (a Pikachu in the middle). The FEN format is standard, plus `+` after a piece for Stage 2 and `*` for Stage 3.

## How the code is laid out

```
packages/engine   Rules engine: pure TypeScript, no UI, fully tested.
                  legalMoves(state), applyMove(state, move), getStatus(state)
apps/web          React + Vite app. SVG board, art, sounds, rulebook.
  src/theme.ts    Every Pokémon name, type colour and joke in one file.
  src/faces.tsx   The 18 hand-drawn SVG faces (Black uses "shiny" palettes).
  src/classic.tsx Classic chess pieces for the "Classic pieces" theme (Pokémon shown in a corner badge).
  src/audio.ts    Original cries, synthesized live with the Web Audio API.
```

The engine knows nothing about Pokémon, so a bot (minimax in a Web Worker) and online play (a server running the same engine) can be added later without touching the rules.

## License

Code: MIT. Pokémon names belong to their owners (see the disclaimer above).

# PokeChess

Chess where every piece is a Pokémon that evolves when it captures. Its first capture makes it Stage 2, its second makes it Stage 3, and each evolution unlocks a new way to move. Evolved powers never capture and never give check, so checkmate works exactly like chess.

Two players, one screen. Clock presets 3+2, 5+0, 5+5, 10+0 or no clock. Full rules are in the in-game Rulebook.

> **Disclaimer.** PokeChess is an unofficial, free, non-commercial fan project. Pokémon and all Pokémon character names are trademarks of Nintendo, Game Freak and The Pokémon Company. This project is not affiliated with or endorsed by them. All art and sounds in this repository are original fan creations; no official sprites, cries or music are committed here.

## Run it on your computer

You need [Node.js](https://nodejs.org) 20 or newer (check with `node -v`).

```bash
git clone https://github.com/Yash-Ingolikar/pokechess.git
cd pokechess
npm install
npm run dev
```

Your browser opens at http://localhost:5173. Stop the server with `Ctrl+C`.

### Background music (optional, local only)

Put your own music files (mp3, ogg, m4a or wav) in a folder named `Bg Music` at the repo root. The site plays a file whose name contains "Theme Song" first when it opens, and one containing "Burning Battle" first when a game starts, then random tracks. The 🎵 button mutes it. Browsers only allow sound after your first click, so music starts then.

### Pokémon voices (optional, local only)

Short voice clips go in `Bg Music/sfx`, named `<pokemon>-move.mp3` and `<pokemon>-capture.mp3` (for example `torchic-move.mp3`, `gengar-capture.mp3`, all lower case, Haunter is `haunter`). A piece plays its move clip when it moves and its capture clip when it captures. When a capture makes a piece evolve, the evolution jingle plays and then the new form calls out with its capture clip. Any Pokémon without a clip, and the King, uses the built-in synthesized cry.

The `Bg Music` folder is git-ignored on purpose, so the music never goes into this public repo. It is included in the live site only when you deploy from a computer that has the folder (see below).

Other commands, run from the repo root:

| Command | What it does |
| --- | --- |
| `npm test` | Runs the rules engine tests |
| `npm run typecheck` | Type-checks the engine and the app |
| `npm run build` | Builds the static site into `apps/web/dist` |
| `npm run preview` | Serves the built site locally |

Tip: add `?fen=` to the URL to start from any position, for example
`http://localhost:5173/?fen=4k3/8/8/8/3Q%2B4/8/8/4K3%20w%20-%20-%200%201` (a Pikachu in the middle). The FEN format is standard, plus `+` after a piece for Stage 2 and `*` for Stage 3.

## Put it live (Cloudflare Pages, free)

Deploy from your own computer, so the site includes your local `Bg Music` folder:

```bash
npm install
npx wrangler login      # once: opens the browser to sign in to Cloudflare
npm run deploy          # builds and uploads to https://pokechess.pages.dev
```

The first deploy creates the `pokechess` project in your Cloudflare account. If that name is taken, Cloudflare adds a suffix and prints the real address. Run `npm run deploy` again after any change to update the site. Cloudflare Pages allows files up to 25 MB, so keep each song under that.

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

## Credits

Classic chess piece images: the standard set by Colin M.L. Burnett (cburnett), used under the BSD license. See `apps/web/src/pieces/NOTICE.md`.

## License

Code: MIT. Pokémon names belong to their owners (see the disclaimer above).

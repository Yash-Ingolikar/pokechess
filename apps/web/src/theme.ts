/**
 * Every Pokémon name, type colour and joke lives in this one file, so the game can be
 * reskinned in a day if it ever needs to be. The rules engine knows nothing about Pokémon.
 */
import type { Color, Kind, PowerId, Stage } from '@pokechess/engine';

export const GAME_NAME = 'PokeChess';

export type FaceId =
  | 'pawniard' | 'bisharp' | 'kingambit'
  | 'torchic' | 'combusken' | 'blaziken'
  | 'froakie' | 'frogadier' | 'greninja'
  | 'gastly' | 'haunter' | 'gengar'
  | 'pichu' | 'pikachu' | 'raichu'
  | 'ash' | 'kalosash' | 'championash';

export interface LineTheme {
  role: string;
  type: string;
  /** Colour of this line's power highlights. */
  typeColor: string;
  faces: [FaceId, FaceId, FaceId];
  names: [string, string, string];
}

export const LINES: Record<Kind, LineTheme> = {
  p: { role: 'Pawn', type: 'Steel', typeColor: '#9aa7b8', faces: ['pawniard', 'bisharp', 'kingambit'], names: ['Pawniard', 'Bisharp', 'Kingambit'] },
  n: { role: 'Knight', type: 'Fire', typeColor: '#ff7a2f', faces: ['torchic', 'combusken', 'blaziken'], names: ['Torchic', 'Combusken', 'Blaziken'] },
  b: { role: 'Bishop', type: 'Water', typeColor: '#3fa8ff', faces: ['froakie', 'frogadier', 'greninja'], names: ['Froakie', 'Frogadier', 'Greninja'] },
  r: { role: 'Rook', type: 'Ghost', typeColor: '#a46bff', faces: ['gastly', 'haunter', 'gengar'], names: ['Gastly', 'Haunter', 'Gengar'] },
  q: { role: 'Queen', type: 'Electric', typeColor: '#ffd21f', faces: ['pichu', 'pikachu', 'raichu'], names: ['Pichu', 'Pikachu', 'Raichu'] },
  k: { role: 'King', type: 'Trainer', typeColor: '#ff5a6e', faces: ['ash', 'kalosash', 'championash'], names: ['Trainer Ash', 'Kalos Ash', 'World Champion Ash'] },
};

export const SIDE_NAME: Record<Color, string> = { w: 'White', b: 'Black' };

export const nameOf = (kind: Kind, stage: Stage) => LINES[kind].names[stage - 1];
export const faceOf = (kind: Kind, stage: Stage) => LINES[kind].faces[stage - 1];

export const POWER_NAMES: Record<PowerId, string> = {
  'pawn-rush': 'Charge',
  'flame-leap': 'Flame Leap',
  'flame-step': 'Blaze Step',
  'colour-hop': 'Colour Hop',
  'ghost-phase': 'Phase Through',
  zigzag: 'Zigzag',
  'quick-attack': 'Quick Attack home',
  'ash-dash': 'Champion Dash',
};

/** Battle-log lines when a power is used. `{name}` is replaced with the Pokémon's name. */
export const POWER_LOG: Record<PowerId, string[]> = {
  'pawn-rush': ['{name} charged forward. Nobody asked it to.', '{name} skipped leg day for this.'],
  'flame-leap': ['{name} leapt over everyone. Rude.', '{name} used Flame Leap!'],
  'flame-step': ['{name} took one small step. For Blaziken, a giant leap.', '{name} shuffled over, menacingly.'],
  'colour-hop': ['{name} changed colour. Bishops hate this one trick.', '{name} hopped to the other team\'s squares.'],
  'ghost-phase': ['{name} went straight through someone. They need therapy now.', '{name} phased right through. Somebody felt a chill.'],
  zigzag: ['{name} zigzagged like a knight. The knights are filing a complaint.', '{name} used Zigzag!'],
  'quick-attack': ['{name} used Quick Attack and ran home to Ash.', '{name} teleported to Ash. Clingy.'],
  'ash-dash': ['{name} sprinted. Pallet Town cardio pays off.', '{name} dashed. He\'s been practising since 1997.'],
};

export const DEX: Record<FaceId, string> = {
  pawniard: 'Pawniard. Has blades for hands and a pawn\'s job. Dreams of the last rank.',
  bisharp: 'Bisharp. Leads a gang of Pawniard. Still technically a pawn. Don\'t tell it.',
  kingambit: 'Kingambit. Wears a crown. Is not the King. This is a sore subject.',
  torchic: 'Torchic. A fire chick who moves in L-shapes. Nobody knows why. Nobody asks.',
  combusken: 'Combusken. Teenage phase. Jumps over people to look cool.',
  blaziken: 'Blaziken. Can reach every square within 2. Kicks first, asks questions never.',
  froakie: 'Froakie. Covered in bubbles. Moves diagonally out of pure stubbornness.',
  frogadier: 'Frogadier. Learned to change square colour. Claims it was always on the dark squares.',
  greninja: 'Greninja. Hits, then runs back home before you notice. Ninja ethics.',
  gastly: 'Gastly. 95% gas, 5% rook. Smells faintly of castle.',
  haunter: 'Haunter. Walks through anyone in its way. There is now a support group.',
  gengar: 'Gengar. Phases through pieces and grins about it. That grin is load-bearing.',
  pichu: 'Pichu. The strongest piece on your board is a baby. Don\'t ask.',
  pikachu: 'Pikachu. Moves like a queen AND a knight. Still refuses to go in the Poké Ball.',
  raichu: 'Raichu. Can teleport next to Ash at any time. Separation anxiety, weaponised.',
  ash: 'Trainer Ash. Ten years old, the most important piece on the board. No pressure.',
  kalosash: 'Kalos Ash. Now runs 2 squares. Still won\'t walk into danger. Growth.',
  championash: 'World Champion Ash. It only took 25 years.',
};

/** Ash is a person, not a Pokémon, so his "cry" is a whistle. Everyone else gets a syllable string for the log. */
export const CRY_TEXT: Record<FaceId, string> = {
  pawniard: 'Pawn-yard!', bisharp: 'Bi-sharp!', kingambit: 'King-gam-BIT.',
  torchic: 'Tor-chic!', combusken: 'Com-bus-KEN!', blaziken: 'BLAZE-I-KEN!',
  froakie: 'Fro-kie!', frogadier: 'Frog-a-dier!', greninja: 'Gre-NIN-ja!',
  gastly: 'Gaaast...', haunter: 'Haun-ter hehe!', gengar: 'Gen-GAR!',
  pichu: 'Pi-chu!', pikachu: 'Pika pika!', raichu: 'Rai-CHU!',
  ash: '*whistles*', kalosash: '*confident whistle*', championash: '*champion whistle*',
};

export const DISCLAIMER =
  'PokeChess is an unofficial, free, non-commercial fan project. Pokémon and all Pokémon character names are trademarks of Nintendo, Game Freak and The Pokémon Company. This project is not affiliated with or endorsed by them. All art and sounds are original fan creations.';

export const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];

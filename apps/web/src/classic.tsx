/**
 * Classic chess pieces for the "Classic pieces" theme: the standard Staunton-style set by
 * Colin M.L. Burnett ("cburnett"), the same look as Lichess and Wikipedia. See pieces/NOTICE.md.
 */
import type { Color, Kind } from '@pokechess/engine';

const urls = import.meta.glob('./pieces/*.svg', { query: '?url', import: 'default', eager: true }) as Record<string, string>;

export function ClassicPiece({ kind, color }: { kind: Kind; color: Color }) {
  const href = urls[`./pieces/${color}${kind}.svg`];
  return <image href={href} x={-47} y={-47} width={94} height={94} />;
}

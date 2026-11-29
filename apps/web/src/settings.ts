import { useSyncExternalStore } from 'react';

/** How pieces are drawn. Both show the same pieces and rules; only the picture changes. */
export type PieceStyle = 'pokemon' | 'classic';

export const PIECE_STYLES: { id: PieceStyle; label: string }[] = [
  { id: 'pokemon', label: 'Pokémon faces' },
  { id: 'classic', label: 'Classic pieces' },
];

const KEY = 'pokechess.pieceStyle';
let style: PieceStyle = 'pokemon';
try {
  const saved = localStorage.getItem(KEY);
  if (saved === 'pokemon' || saved === 'classic') style = saved;
} catch {
  /* storage blocked: use the default */
}
const listeners = new Set<() => void>();

export function setPieceStyle(next: PieceStyle) {
  style = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

export function usePieceStyle(): PieceStyle {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => style,
  );
}

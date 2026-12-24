export const colors = {
  bg: '#1f1a14',
  panel: '#2b241b',
  panelLight: '#3a3125',
  text: '#f3eadb',
  muted: '#b9ab94',
  accent: '#e0a84f',
  good: '#66bb6a',
  bad: '#ef5350',
  neutral: '#90a4ae',
  border: '#4a3f30',
};

/** Lighten (amount > 0) or darken (amount < 0) a #rrggbb colour. */
export function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(v + 255 * amount)));
  const r = ch((n >> 16) & 255);
  const g = ch((n >> 8) & 255);
  const b = ch(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

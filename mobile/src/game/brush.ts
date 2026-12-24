import type { CellRect } from './types';

export const GRID_COLS = 12;
export const GRID_ROWS = 14;

/** Fraction of the find area that must be cleared. */
export const NEAR_THRESHOLD = 0.3;
export const EXPOSED_THRESHOLD = 0.6;

/** Brush radius in cells. */
export const BRUSH_RADIUS = 1.4;

export function cellIndex(col: number, row: number): number {
  return row * GRID_COLS + col;
}

export function inRect(col: number, row: number, r: CellRect): boolean {
  return col >= r.col && col < r.col + r.cols && row >= r.row && row < r.row + r.rows;
}

/** Cells whose centres lie within the brush radius of point (x, y), in pixels. */
export function cellsUnderBrush(x: number, y: number, cellSize: number): number[] {
  const cx = x / cellSize;
  const cy = y / cellSize;
  const out: number[] = [];
  const r = BRUSH_RADIUS;
  for (let row = Math.floor(cy - r); row <= Math.ceil(cy + r); row++) {
    if (row < 0 || row >= GRID_ROWS) continue;
    for (let col = Math.floor(cx - r); col <= Math.ceil(cx + r); col++) {
      if (col < 0 || col >= GRID_COLS) continue;
      const dx = col + 0.5 - cx;
      const dy = row + 0.5 - cy;
      if (dx * dx + dy * dy <= r * r) out.push(cellIndex(col, row));
    }
  }
  return out;
}

/** Points along the segment so fast swipes leave no gaps. */
export function interpolate(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  step: number,
): [number, number][] {
  const dist = Math.hypot(x1 - x0, y1 - y0);
  const n = Math.max(1, Math.ceil(dist / step));
  const pts: [number, number][] = [];
  for (let i = 1; i <= n; i++) {
    pts.push([x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n]);
  }
  return pts;
}

export function exposure(cleared: Uint8Array, rect: CellRect): number {
  let total = 0;
  let done = 0;
  for (let row = rect.row; row < rect.row + rect.rows; row++) {
    for (let col = rect.col; col < rect.col + rect.cols; col++) {
      total++;
      if (cleared[cellIndex(col, row)]) done++;
    }
  }
  return total === 0 ? 0 : done / total;
}

/** Deterministic per-cell shade so the soil has grain without assets. */
export function grain(index: number): number {
  const x = Math.sin(index * 12.9898) * 43758.5453;
  return x - Math.floor(x); // 0..1
}

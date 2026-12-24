import { describe, expect, it } from '@jest/globals';

import { cellsUnderBrush, exposure, GRID_COLS, GRID_ROWS, interpolate } from '../brush';
import { MEMORIAL_SITE } from '../sites';

describe('brush geometry', () => {
  it('only returns cells inside the grid', () => {
    const cells = cellsUnderBrush(0, 0, 30);
    expect(cells.length).toBeGreaterThan(0);
    for (const i of cells) {
      expect(i).toBeGreaterThanOrEqual(0);
      expect(i).toBeLessThan(GRID_COLS * GRID_ROWS);
    }
  });

  it('interpolates without gaps', () => {
    const pts = interpolate(0, 0, 100, 0, 10);
    expect(pts).toHaveLength(10);
    expect(pts[pts.length - 1]).toEqual([100, 0]);
  });

  it('measures exposure over the find rect', () => {
    const rect = { col: 0, row: 0, cols: 2, rows: 2 };
    const cleared = new Uint8Array(GRID_COLS * GRID_ROWS);
    expect(exposure(cleared, rect)).toBe(0);
    cleared[0] = 1;
    cleared[1] = 1;
    expect(exposure(cleared, rect)).toBe(0.5);
  });

  it('every find rect fits in the grid', () => {
    for (const l of MEMORIAL_SITE.layers) {
      const r = l.findRect;
      expect(r.col + r.cols).toBeLessThanOrEqual(GRID_COLS);
      expect(r.row + r.rows).toBeLessThanOrEqual(GRID_ROWS);
    }
  });
});

import { describe, expect, it, jest } from '@jest/globals';

import { BrushController, type BrushBindings } from '../brushController';
import { MEMORIAL_SITE } from '../sites';
import type { LayerPhase } from '../types';

const CELL = 30;
const layer = MEMORIAL_SITE.layers[0]; // find rect: col 3..8, row 4..7

function setup(phase: LayerPhase = 'brush') {
  const calls: string[] = [];
  const bindings: BrushBindings = {
    layer,
    phase,
    cellSize: CELL,
    onStroke: (overdig) => calls.push(overdig ? 'overdig' : 'stroke'),
    onNear: () => calls.push('near'),
    onExposed: () => calls.push('exposed'),
    onGrain: () => {},
    onChange: jest.fn(),
  };
  const c = new BrushController();
  c.bind(bindings);
  return { c, calls, bindings };
}

/** A horizontal swipe across the find at the given cell row. */
function swipe(c: BrushController, row: number) {
  const y = (row + 0.5) * CELL;
  c.grant(2 * CELL, y);
  for (let x = 2 * CELL; x <= 10 * CELL; x += CELL / 2) c.move(x, y);
  c.release();
}

describe('BrushController', () => {
  it('ignores touches while reading or deciding', () => {
    const { c, calls } = setup('read');
    swipe(c, 5);
    expect(calls).toEqual([]);
  });

  it('signals near first and stops the stroke, then exposed on a later stroke', () => {
    const { c, calls, bindings } = setup();
    swipe(c, 4);
    expect(calls).toEqual(['stroke', 'near']);
    // The game moves to the decision and back to brushing.
    c.bind({ ...bindings, phase: 'brush' });
    swipe(c, 6);
    swipe(c, 7);
    expect(calls).toContain('exposed');
    expect(calls.indexOf('exposed')).toBeGreaterThan(calls.indexOf('near'));
  });

  it('reports a stroke on an exposed find as overdig', () => {
    const { c, calls } = setup('exposed');
    c.grant(5 * CELL, 5 * CELL);
    expect(calls).toEqual(['overdig']);
  });

  it('only clears cells inside the grid and publishes copies', () => {
    const { c, bindings } = setup();
    c.grant(-50, -50);
    c.move(10_000, 10_000);
    expect(bindings.onChange).toHaveBeenCalled();
    const snapshot = (bindings.onChange as jest.Mock).mock.calls.at(-1)?.[0] as Uint8Array;
    expect(snapshot).not.toBe(c.cleared);
  });
});

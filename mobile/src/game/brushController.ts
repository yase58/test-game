import {
  cellsUnderBrush,
  exposure,
  EXPOSED_THRESHOLD,
  GRID_COLS,
  GRID_ROWS,
  interpolate,
  NEAR_THRESHOLD,
} from './brush';
import type { Layer, LayerPhase } from './types';

export interface BrushBindings {
  layer: Layer;
  phase: LayerPhase;
  cellSize: number;
  /** A new finger stroke started (costs a stroke, or overdigs when exposed). */
  onStroke: (overdig: boolean) => void;
  onNear: () => void;
  onExposed: () => void;
  /** New cells were cleared (throttled by the caller). */
  onGrain: () => void;
  /** Fresh copy of the cleared-cell mask for rendering. */
  onChange: (cleared: Uint8Array) => void;
}

/**
 * Imperative brush state for one layer, outside React.
 * One finger stroke (touch down → up) is one brush stroke.
 */
export class BrushController {
  readonly cleared = new Uint8Array(GRID_COLS * GRID_ROWS);
  private active = false;
  private last: [number, number] = [0, 0];
  private nearSent = false;
  private exposedSent = false;
  private b: BrushBindings | null = null;

  bind(bindings: BrushBindings) {
    this.b = bindings;
  }

  grant(x: number, y: number) {
    const b = this.b;
    if (!b || (b.phase !== 'brush' && b.phase !== 'exposed')) {
      this.active = false;
      return;
    }
    this.active = true;
    b.onStroke(b.phase === 'exposed');
    this.last = [x, y];
    this.brushAt(x, y);
    if (b.phase === 'brush') this.check();
  }

  move(x: number, y: number) {
    const b = this.b;
    if (!this.active || !b) return;
    const [x0, y0] = this.last;
    for (const [px, py] of interpolate(x0, y0, x, y, b.cellSize / 2)) this.brushAt(px, py);
    this.last = [x, y];
    if (b.phase === 'brush') this.check();
  }

  release() {
    this.active = false;
  }

  /** Re-evaluate after a decision: the find may already be exposed. */
  recheck() {
    if (this.b?.phase === 'brush' && this.nearSent && !this.exposedSent) this.check();
  }

  private brushAt(x: number, y: number) {
    const b = this.b;
    if (!b) return;
    let added = 0;
    for (const i of cellsUnderBrush(x, y, b.cellSize)) {
      if (!this.cleared[i]) {
        this.cleared[i] = 1;
        added++;
      }
    }
    if (added > 0) {
      b.onGrain();
      b.onChange(this.cleared.slice());
    }
  }

  private check() {
    const b = this.b;
    if (!b) return;
    const e = exposure(this.cleared, b.layer.findRect);
    if (!this.nearSent && e >= NEAR_THRESHOLD) {
      this.nearSent = true;
      this.active = false; // stop: the player gets a decision
      b.onNear();
      return;
    }
    if (this.nearSent && !this.exposedSent && e >= EXPOSED_THRESHOLD) {
      this.exposedSent = true;
      this.active = false; // the find is caught; a new stroke would overdig
      b.onExposed();
    }
  }
}

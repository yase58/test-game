import { describe, expect, it } from '@jest/globals';

import { canDouble, inSurvey, initialState, reduce, RULES } from '../engine';
import { MEMORIAL_SITE as site } from '../sites';
import type { GameAction, GameState } from '../types';

function run(state: GameState, actions: GameAction[]): GameState {
  return actions.reduce((s, a) => reduce(s, a, site), state);
}

/** Call, brush three strokes, expose, lift, next. */
function playLayer(state: GameState, cardId: string, stake: number): GameState {
  return run(state, [
    { type: 'CALL', cardId, stake },
    { type: 'STROKE' },
    { type: 'STROKE' },
    { type: 'STROKE' },
    { type: 'EXPOSED' },
    { type: 'LIFT' },
    { type: 'NEXT' },
  ]);
}

const answers = site.layers.map((l) => l.answer);
const wrongCard = (i: number) => site.layers[i].cards.find((c) => c.id !== answers[i])!.id;

describe('İz stroke economy', () => {
  it('five right calls at stake 2 finish with 15 strokes (design target)', () => {
    let s = initialState(site);
    for (let i = 0; i < site.layers.length; i++) s = playLayer(s, answers[i], 2);
    expect(s.finished).toBe(true);
    expect(s.strokes).toBe(15);
    expect(s.results.every((r) => r.outcome === 'supported')).toBe(true);
  });

  it('wrong calls at stake 2 run out before the end and fall into survey mode', () => {
    let s = initialState(site);
    for (let i = 0; i < 4; i++) s = playLayer(s, wrongCard(i), 2);
    expect(s.strokes).toBe(0);
    expect(inSurvey(s)).toBe(true);
    // Calls are refused in survey; surveying still finishes the site.
    expect(reduce(s, { type: 'CALL', cardId: answers[4], stake: 1 }, site)).toBe(s);
    s = run(s, [{ type: 'SURVEY' }, { type: 'STROKE' }, { type: 'EXPOSED' }, { type: 'LIFT' }, { type: 'NEXT' }]);
    expect(s.finished).toBe(true);
    expect(s.results[4].outcome).toBe('not-called');
  });

  it('rejects stakes outside 1..max or above the strokes left', () => {
    const s = initialState(site);
    const card = answers[0];
    expect(reduce(s, { type: 'CALL', cardId: card, stake: 0 }, site)).toBe(s);
    expect(reduce(s, { type: 'CALL', cardId: card, stake: RULES.maxStake + 1 }, site)).toBe(s);
    expect(reduce({ ...s, strokes: 1 }, { type: 'CALL', cardId: card, stake: 2 }, site).phase).toBe('read');
    expect(reduce(s, { type: 'CALL', cardId: 'nope', stake: 1 }, site)).toBe(s);
  });

  it('double raises the stake and pays out double on a right call', () => {
    let s = run(initialState(site), [{ type: 'CALL', cardId: answers[0], stake: 2 }, { type: 'NEAR' }]);
    expect(s.phase).toBe('decide');
    expect(canDouble(s)).toBe(true);
    s = run(s, [{ type: 'DOUBLE' }, { type: 'EXPOSED' }, { type: 'LIFT' }]);
    // 20 - 2 - 2 + 8 = 24
    expect(s.strokes).toBe(24);
    expect(s.results[0]).toMatchObject({ outcome: 'supported', stake: 4, delta: 4 });
  });

  it('withdraw refunds the stake and records no call', () => {
    const s = run(initialState(site), [
      { type: 'CALL', cardId: wrongCard(0), stake: 3 },
      { type: 'NEAR' },
      { type: 'WITHDRAW' },
      { type: 'EXPOSED' },
      { type: 'LIFT' },
    ]);
    expect(s.strokes).toBe(20);
    expect(s.results[0]).toMatchObject({ outcome: 'withdrawn', delta: 0 });
  });

  it('a stroke after exposure overdigs once: -2 and context lost', () => {
    let s = run(initialState(site), [{ type: 'CALL', cardId: answers[0], stake: 1 }, { type: 'EXPOSED' }]);
    const before = s.strokes;
    s = run(s, [{ type: 'STROKE' }, { type: 'STROKE' }]);
    expect(s.strokes).toBe(before - RULES.overdigPenalty);
    expect(s.contextLost).toBe(true);
    s = run(s, [{ type: 'LIFT' }]);
    expect(s.results[0]).toMatchObject({ outcome: 'supported', contextLost: true });
  });

  it('"unclear" can be the winning call (R6)', () => {
    const idx = site.layers.findIndex((l) => l.answer === 'unclear');
    expect(idx).toBeGreaterThanOrEqual(0);
  });

  it('every layer answer is one of its cards and every card set has 3 options', () => {
    for (const l of site.layers) {
      expect(l.cards).toHaveLength(3);
      expect(l.cards.map((c) => c.id)).toContain(l.answer);
    }
  });
});

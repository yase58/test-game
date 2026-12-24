import type { GameAction, GameState, LayerResult, Site } from './types';

/** Tunable economy (starting guesses from the night session, Inst.5). */
export const RULES = {
  maxStake: 3,
  strokeCost: 1,
  overdigPenalty: 2,
} as const;

export function initialState(site: Site): GameState {
  return {
    siteId: site.id,
    layerIndex: 0,
    strokes: site.startingStrokes,
    phase: 'read',
    call: null,
    withdrawn: false,
    nearReached: false,
    contextLost: false,
    results: [],
    finished: false,
  };
}

/** Survey mode: no strokes left, so no stakes; brushing is free and the site still finishes. */
export function inSurvey(state: GameState): boolean {
  return state.strokes <= 0;
}

export function canDouble(state: GameState): boolean {
  return (
    state.phase === 'decide' &&
    state.call !== null &&
    !state.call.doubled &&
    state.strokes >= state.call.stake
  );
}

function resolve(state: GameState, site: Site): GameState {
  const layer = site.layers[state.layerIndex];
  let strokes = state.strokes;
  let result: LayerResult;

  if (state.call) {
    const correct = state.call.cardId === layer.answer;
    // The stake was paid up front: a right call returns it doubled.
    if (correct) strokes += state.call.stake * 2;
    result = {
      layerId: layer.id,
      cardId: state.call.cardId,
      stake: state.call.stake,
      outcome: correct ? 'supported' : 'wrong',
      delta: correct ? state.call.stake : -state.call.stake,
      contextLost: state.contextLost,
    };
  } else {
    result = {
      layerId: layer.id,
      cardId: null,
      stake: 0,
      outcome: state.withdrawn ? 'withdrawn' : 'not-called',
      delta: 0,
      contextLost: state.contextLost,
    };
  }

  return { ...state, strokes, phase: 'resolved', results: [...state.results, result] };
}

export function reduce(state: GameState, action: GameAction, site: Site): GameState {
  switch (action.type) {
    case 'CALL': {
      if (state.phase !== 'read' || inSurvey(state)) return state;
      const layer = site.layers[state.layerIndex];
      if (!layer.cards.some((c) => c.id === action.cardId)) return state;
      const stake = Math.trunc(action.stake);
      if (stake < 1 || stake > RULES.maxStake || stake > state.strokes) return state;
      return {
        ...state,
        phase: 'brush',
        strokes: state.strokes - stake,
        call: { cardId: action.cardId, stake, doubled: false },
      };
    }

    case 'SURVEY':
      if (state.phase !== 'read' || !inSurvey(state)) return state;
      return { ...state, phase: 'brush' };

    case 'STROKE':
      if (state.phase === 'brush') {
        if (inSurvey(state)) return state;
        return { ...state, strokes: state.strokes - RULES.strokeCost };
      }
      if (state.phase === 'exposed') {
        // Brushing past an exposed find destroys its context.
        if (state.contextLost) return state;
        return {
          ...state,
          contextLost: true,
          strokes: Math.max(0, state.strokes - RULES.overdigPenalty),
        };
      }
      return state;

    case 'NEAR':
      if (state.phase !== 'brush' || state.nearReached) return state;
      // Only an open call has something to double or withdraw.
      return { ...state, nearReached: true, phase: state.call ? 'decide' : 'brush' };

    case 'DOUBLE': {
      if (!canDouble(state) || !state.call) return state;
      const extra = state.call.stake;
      return {
        ...state,
        phase: 'brush',
        strokes: state.strokes - extra,
        call: { ...state.call, stake: state.call.stake * 2, doubled: true },
      };
    }

    case 'WITHDRAW':
      if (state.phase !== 'decide' || !state.call) return state;
      return {
        ...state,
        phase: 'brush',
        strokes: state.strokes + state.call.stake,
        call: null,
        withdrawn: true,
      };

    case 'KEEP':
      if (state.phase !== 'decide') return state;
      return { ...state, phase: 'brush' };

    case 'EXPOSED':
      if (state.phase !== 'brush') return state;
      return { ...state, nearReached: true, phase: 'exposed' };

    case 'LIFT':
      if (state.phase !== 'exposed') return state;
      return resolve(state, site);

    case 'NEXT': {
      if (state.phase !== 'resolved') return state;
      const nextIndex = state.layerIndex + 1;
      if (nextIndex >= site.layers.length) return { ...state, finished: true };
      return {
        ...state,
        layerIndex: nextIndex,
        phase: 'read',
        call: null,
        withdrawn: false,
        nearReached: false,
        contextLost: false,
      };
    }

    case 'RESTART':
      return initialState(site);
  }
}

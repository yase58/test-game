/** Honesty label shown on every find (see ideas/05-FINAL-iz.md §3–5). */
export type EvidenceLabel = 'attested' | 'inference' | 'legend' | 'model';

export interface CallCard {
  id: string;
  label: string;
}

/** Rectangle in grid-cell coordinates (inclusive start, exclusive end). */
export interface CellRect {
  col: number;
  row: number;
  cols: number;
  rows: number;
}

export interface Layer {
  id: string;
  /** Short name of the soil the player is brushing through. */
  soilName: string;
  soilColor: string;
  /** Colour the grain shifts to when the find is close. */
  nearColor: string;
  /** What the player can see before calling. */
  clue: string;
  cards: CallCard[];
  /** Id of the correct card; may be an "unclear" card (R6). */
  answer: string;
  /** Second clue revealed when the first edge shows. */
  nearClue: string;
  /** What the exposed find looks like, without naming the answer. */
  findLook: string;
  findColor: string;
  findRect: CellRect;
  label: EvidenceLabel;
  /** Shown after lifting: the answer and why. */
  reveal: string;
  explanation: string;
}

export interface Site {
  id: string;
  name: string;
  intro: string;
  startingStrokes: number;
  layers: Layer[];
}

export type LayerPhase =
  | 'read' // reading the clue, choosing a call
  | 'brush' // brushing towards the find
  | 'decide' // first edge showed: double, withdraw or keep
  | 'exposed' // find is exposed; lift it (another stroke overdigs)
  | 'resolved'; // find lifted, result shown

export interface ActiveCall {
  cardId: string;
  stake: number;
  doubled: boolean;
}

export type Outcome = 'supported' | 'wrong' | 'withdrawn' | 'not-called';

export interface LayerResult {
  layerId: string;
  cardId: string | null;
  stake: number;
  outcome: Outcome;
  /** Net change in strokes from the call (stake won or lost). */
  delta: number;
  contextLost: boolean;
}

export interface GameState {
  siteId: string;
  layerIndex: number;
  strokes: number;
  phase: LayerPhase;
  call: ActiveCall | null;
  withdrawn: boolean;
  nearReached: boolean;
  contextLost: boolean;
  results: LayerResult[];
  finished: boolean;
}

export type GameAction =
  | { type: 'CALL'; cardId: string; stake: number }
  | { type: 'SURVEY' } // brush without a call (only when no strokes are left)
  | { type: 'STROKE' } // a new finger stroke starts
  | { type: 'NEAR' } // the first edge of the find showed
  | { type: 'DOUBLE' }
  | { type: 'WITHDRAW' }
  | { type: 'KEEP' }
  | { type: 'EXPOSED' }
  | { type: 'LIFT' }
  | { type: 'NEXT' }
  | { type: 'RESTART' };

import { StatusBar } from 'expo-status-bar';
import { useReducer, useState } from 'react';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import { initialState, reduce } from './src/game/engine';
import { MEMORIAL_SITE } from './src/game/sites';
import type { GameAction, GameState } from './src/game/types';
import { DigScreen } from './src/screens/DigScreen';
import { IntroScreen } from './src/screens/IntroScreen';
import { ReportScreen } from './src/screens/ReportScreen';

const site = MEMORIAL_SITE;

function reducer(state: GameState, action: GameAction): GameState {
  return reduce(state, action, site);
}

function Game() {
  const insets = useSafeAreaInsets();
  const [started, setStarted] = useState(false);
  const [state, dispatch] = useReducer(reducer, site, initialState);
  const pad = { topInset: insets.top, bottomInset: insets.bottom };

  if (!started) return <IntroScreen site={site} onStart={() => setStarted(true)} {...pad} />;
  if (state.finished) {
    return <ReportScreen site={site} state={state} onRestart={() => dispatch({ type: 'RESTART' })} {...pad} />;
  }
  return <DigScreen site={site} state={state} dispatch={dispatch} {...pad} />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Game />
    </SafeAreaProvider>
  );
}

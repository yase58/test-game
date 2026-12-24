import { StatusBar } from 'expo-status-bar';
import { useEffect, useReducer, useState } from 'react';
import { Alert, BackHandler } from 'react-native';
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

  // Android hardware back: leave a dig only after confirming; from the report, return to the start.
  useEffect(() => {
    if (!started) return; // on the intro screen, back exits the app as usual
    const toIntro = () => {
      dispatch({ type: 'RESTART' });
      setStarted(false);
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (state.finished) {
        toIntro();
      } else {
        Alert.alert('Kazıdan çık?', 'Bu kazıdaki ilerlemen silinecek.', [
          { text: 'Kazıya devam', style: 'cancel' },
          { text: 'Çık', style: 'destructive', onPress: toIntro },
        ]);
      }
      return true;
    });
    return () => sub.remove();
  }, [started, state.finished]);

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

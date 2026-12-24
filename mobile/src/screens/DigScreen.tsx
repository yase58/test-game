import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { CallPanel } from '../components/CallPanel';
import { SoilGrid } from '../components/SoilGrid';
import { Button, Card, LabelBadge } from '../components/ui';
import { GRID_COLS, GRID_ROWS } from '../game/brush';
import { canDouble, inSurvey, RULES } from '../game/engine';
import type { GameAction, GameState, Site } from '../game/types';
import { feel } from '../feedback';
import { colors } from '../theme';

const OUTCOME_TEXT = {
  supported: 'Tahminin doğru',
  wrong: 'Tahminin yanlış',
  withdrawn: 'Tahmini geri çektin',
  'not-called': 'Tahmin yok (yüzey araştırması)',
} as const;

export function DigScreen(props: {
  site: Site;
  state: GameState;
  dispatch: (a: GameAction) => void;
  topInset: number;
  bottomInset: number;
}) {
  const { site, state, dispatch } = props;
  const layer = site.layers[state.layerIndex];
  const { width, height } = useWindowDimensions();
  const cellSize = Math.floor(Math.min((width - 36) / GRID_COLS, (height * 0.42) / GRID_ROWS));
  const result = state.phase === 'resolved' ? state.results[state.results.length - 1] : null;
  const cardLabel = (id: string | null) => layer.cards.find((c) => c.id === id)?.label ?? '—';
  const isLast = state.layerIndex === site.layers.length - 1;

  return (
    <View style={[styles.screen, { paddingTop: props.topInset + 8, paddingBottom: props.bottomInset + 8 }]}>
      <View style={styles.hud}>
        <View style={{ flex: 1 }}>
          <Text style={styles.siteName}>{site.name}</Text>
          <Text style={styles.layerName}>
            Katman {state.layerIndex + 1}/{site.layers.length} · {layer.soilName}
          </Text>
        </View>
        <View style={styles.strokes} accessibilityLabel={`${state.strokes} fırça darbesi kaldı`}>
          <Text style={styles.strokesNum}>{state.strokes}</Text>
          <Text style={styles.strokesLabel}>{inSurvey(state) ? 'yüzey modu' : 'darbe'}</Text>
        </View>
      </View>

      <Card style={styles.clue}>
        {/* Only text that is fixed for the whole layer: anything that grows here would move the soil under the finger. */}
        <Text style={styles.clueText}>{layer.clue}</Text>
      </Card>

      <SoilGrid
        key={layer.id}
        layer={layer}
        phase={state.phase}
        nearReached={state.nearReached}
        cellSize={cellSize}
        onStroke={() => dispatch({ type: 'STROKE' })}
        onNear={() => dispatch({ type: 'NEAR' })}
        onExposed={() => dispatch({ type: 'EXPOSED' })}
      />

      {/* Remount per layer so a new layer starts scrolled to the top (cards visible). */}
      <ScrollView key={layer.id} style={styles.panel} contentContainerStyle={{ gap: 8, paddingBottom: 8 }}>
        {state.phase !== 'read' && state.phase !== 'resolved' && (state.call || state.nearReached) && (
          <View style={{ gap: 4 }}>
            {state.call && (
              <Text style={styles.callLine}>
                Tahminin: {cardLabel(state.call.cardId)} · yatırılan {state.call.stake} darbe
                {state.call.doubled ? ' (ikiye katlandı)' : ''}
              </Text>
            )}
            {state.nearReached && <Text style={styles.nearClue}>İkinci ipucu: {layer.nearClue}</Text>}
          </View>
        )}
        {state.phase === 'read' &&
          (inSurvey(state) ? (
            <View style={{ gap: 8 }}>
              <Text style={styles.info}>
                Fırça darbelerin bitti. Yüzey araştırması: tahmin yapmadan fırçalayabilirsin, alan yine de tamamlanır.
              </Text>
              <Button title="Tahminsiz fırçala" onPress={() => dispatch({ type: 'SURVEY' })} />
            </View>
          ) : (
            <CallPanel
              key={layer.id}
              layer={layer}
              strokes={state.strokes}
              onCall={(cardId, stake) => dispatch({ type: 'CALL', cardId, stake })}
            />
          ))}

        {state.phase === 'brush' && (
          <Text style={styles.info}>
            Parmağınla toprağı fırçala.{' '}
            {inSurvey(state) ? 'Yüzey modunda darbeler ücretsiz.' : `Her yeni darbe ${RULES.strokeCost} hak.`} Toprağın
            rengi ve dokusu değişince dur.
          </Text>
        )}

        {state.phase === 'decide' && state.call && (
          <View style={{ gap: 8 }}>
            <Text style={styles.edge}>İlk kenar göründü! Tahmininle ilgili ne yapacaksın?</Text>
            <View style={styles.row}>
              <Button
                style={styles.flex}
                title={`İkiye katla (+${state.call.stake})`}
                disabled={!canDouble(state)}
                onPress={() => {
                  feel.tap();
                  dispatch({ type: 'DOUBLE' });
                }}
              />
              <Button
                style={styles.flex}
                kind="secondary"
                title="Geri çek"
                onPress={() => {
                  feel.tap();
                  dispatch({ type: 'WITHDRAW' });
                }}
              />
            </View>
            <Button kind="secondary" title="Olduğu gibi devam et" onPress={() => dispatch({ type: 'KEEP' })} />
          </View>
        )}

        {state.phase === 'exposed' && (
          <View style={{ gap: 8 }}>
            <Text style={styles.edge}>Buluntu açığa çıktı.</Text>
            <Text style={styles.info}>
              Bir darbe daha bağlamı bozar (−{RULES.overdigPenalty} darbe ve buluntunun yeri kaybolur).
            </Text>
            {state.contextLost && <Text style={styles.bad}>Fazla kazdın: buluntunun bağlamı kayboldu.</Text>}
            <Button
              title="Buluntuyu kaldır"
              onPress={() => {
                const correct = state.call?.cardId === layer.answer;
                if (state.call) (correct ? feel.right : feel.wrong)();
                dispatch({ type: 'LIFT' });
              }}
            />
          </View>
        )}

        {result && (
          <Card style={{ gap: 6 }}>
            <View style={styles.row}>
              <Text style={styles.reveal}>{layer.reveal}</Text>
              <LabelBadge label={layer.label} />
            </View>
            <Text
              style={[
                styles.outcome,
                result.outcome === 'supported' && { color: colors.good },
                result.outcome === 'wrong' && { color: colors.bad },
              ]}
            >
              {OUTCOME_TEXT[result.outcome]}
              {result.cardId ? ` (${cardLabel(result.cardId)})` : ''}
              {result.delta !== 0 ? ` · ${result.delta > 0 ? '+' : ''}${result.delta} darbe` : ''}
            </Text>
            {result.contextLost && (
              <Text style={styles.bad}>Bağlam kayboldu: buluntunun tam olarak nerede durduğunu artık bilemiyoruz.</Text>
            )}
            <Text style={styles.explanation}>{layer.explanation}</Text>
            <Button
              title={isLast ? 'Kazı raporunu gör' : 'Sonraki katmana in'}
              onPress={() => dispatch({ type: 'NEXT' })}
            />
          </Card>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 16, gap: 8 },
  hud: { flexDirection: 'row', alignItems: 'center' },
  siteName: { color: colors.text, fontSize: 18, fontWeight: '800' },
  layerName: { color: colors.muted, fontSize: 13 },
  strokes: {
    minWidth: 72,
    alignItems: 'center',
    backgroundColor: colors.panel,
    borderRadius: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  strokesNum: { color: colors.accent, fontSize: 24, fontWeight: '900' },
  strokesLabel: { color: colors.muted, fontSize: 11 },
  clue: { gap: 4 },
  clueText: { color: colors.text, fontSize: 15, lineHeight: 20 },
  nearClue: { color: colors.accent, fontSize: 14, fontWeight: '600' },
  callLine: { color: colors.muted, fontSize: 13 },
  panel: { flex: 1 },
  info: { color: colors.muted, fontSize: 14, lineHeight: 19 },
  edge: { color: colors.accent, fontSize: 16, fontWeight: '800' },
  bad: { color: colors.bad, fontSize: 13, fontWeight: '600' },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  flex: { flex: 1 },
  reveal: { color: colors.text, fontSize: 18, fontWeight: '800', flexShrink: 1 },
  outcome: { color: colors.neutral, fontSize: 15, fontWeight: '700' },
  explanation: { color: colors.text, fontSize: 14, lineHeight: 20 },
});

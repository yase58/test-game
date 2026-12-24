import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button, Card, LabelBadge } from '../components/ui';
import { SITE_PLAN_NOTES } from '../game/sites';
import type { GameState, Site } from '../game/types';
import { colors } from '../theme';

const OUTCOME = {
  supported: { text: 'Doğru', color: colors.good },
  wrong: { text: 'Yanlış', color: colors.bad },
  withdrawn: { text: 'Geri çekildi', color: colors.neutral },
  'not-called': { text: 'Tahmin yok', color: colors.neutral },
} as const;

/** Top-down sketch of the finished site: the balbal row runs east. */
function SitePlan() {
  return (
    <View style={plan.wrap} accessibilityLabel="Alan planı: çevre hendeği, yapı, yazıt kaidesi, heykeller ve doğuya uzanan balbal sırası">
      <Text style={plan.west}>Batı</Text>
      <View style={plan.enclosure}>
        <View style={plan.building}>
          <Text style={plan.small}>yapı</Text>
        </View>
        <View style={plan.stele}>
          <Text style={plan.small}>yazıt</Text>
        </View>
        <View style={plan.statues}>
          {[0, 1, 2].map((i) => (
            <View key={i} style={plan.statue} />
          ))}
        </View>
      </View>
      <View style={plan.balbals}>
        {Array.from({ length: 9 }, (_, i) => (
          <View key={i} style={plan.balbal} />
        ))}
      </View>
      <Text style={plan.east}>Doğu →</Text>
    </View>
  );
}

export function ReportScreen(props: {
  site: Site;
  state: GameState;
  onRestart: () => void;
  topInset: number;
  bottomInset: number;
}) {
  const { site, state } = props;
  const right = state.results.filter((r) => r.outcome === 'supported').length;
  const called = state.results.filter((r) => r.cardId !== null).length;
  const lost = state.results.filter((r) => r.contextLost).length;

  return (
    <ScrollView
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={[styles.wrap, { paddingTop: props.topInset + 16, paddingBottom: props.bottomInset + 24 }]}
    >
      <Text style={styles.title}>Kazı raporu</Text>
      <Text style={styles.sub}>{site.name}</Text>

      <View style={styles.stats}>
        <Stat value={state.strokes} label="kalan darbe" />
        <Stat value={`${right}/${called}`} label="doğru tahmin" />
        <Stat value={lost} label="bağlamı kaybolan" />
      </View>

      <SitePlan />

      {state.results.map((r, i) => {
        const layer = site.layers[i];
        const card = layer.cards.find((c) => c.id === r.cardId);
        const o = OUTCOME[r.outcome];
        return (
          <Card key={r.layerId} style={{ gap: 4 }}>
            <View style={styles.row}>
              <Text style={styles.layer}>
                {i + 1}. {layer.reveal}
              </Text>
              <LabelBadge label={layer.label} />
            </View>
            <Text style={{ color: o.color, fontWeight: '700' }}>
              {o.text}
              {card ? ` · tahminin: ${card.label}` : ''}
              {r.delta !== 0 ? ` · ${r.delta > 0 ? '+' : ''}${r.delta}` : ''}
            </Text>
            {r.contextLost && <Text style={styles.bad}>Fazla kazıldı: bağlam kayboldu.</Text>}
          </Card>
        );
      })}

      <Card style={{ gap: 8 }}>
        <Text style={styles.layer}>Neden doğu?</Text>
        {SITE_PLAN_NOTES.map((n) => (
          <View key={n.text} style={{ gap: 4 }}>
            <LabelBadge label={n.label} />
            <Text style={styles.note}>{n.text}</Text>
          </View>
        ))}
      </Card>

      <Text style={styles.disclaimer}>
        Kurgusal alan, gerçek yöntem. İçerik uzman incelemesinden geçmedi; Moğolistan ve Altay&apos;daki kazı ekiplerinin
        çalışmalarına dayanır.
      </Text>

      <Button title="Yeniden kaz" onPress={props.onRestart} />
    </ScrollView>
  );
}

function Stat({ value, label }: { value: number | string; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 16, gap: 12 },
  title: { color: colors.accent, fontSize: 28, fontWeight: '900' },
  sub: { color: colors.muted, fontSize: 14, marginTop: -8 },
  stats: { flexDirection: 'row', gap: 8 },
  stat: {
    flex: 1,
    backgroundColor: colors.panel,
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  statValue: { color: colors.text, fontSize: 22, fontWeight: '900' },
  statLabel: { color: colors.muted, fontSize: 11, textAlign: 'center' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  layer: { color: colors.text, fontSize: 16, fontWeight: '800', flexShrink: 1 },
  bad: { color: colors.bad, fontSize: 13 },
  note: { color: colors.text, fontSize: 14, lineHeight: 20 },
  disclaimer: { color: colors.muted, fontSize: 12, fontStyle: 'italic', lineHeight: 17 },
});

const plan = StyleSheet.create({
  wrap: {
    height: 150,
    backgroundColor: '#c9a86a',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    overflow: 'hidden',
  },
  west: { color: '#5b4526', fontSize: 11, fontWeight: '700', marginRight: 6 },
  east: { color: '#3d2c14', fontSize: 13, fontWeight: '900', marginLeft: 6 },
  enclosure: {
    width: 110,
    height: 110,
    borderWidth: 5,
    borderColor: '#8a6a3a',
    borderRadius: 4,
    padding: 6,
    justifyContent: 'space-between',
  },
  building: {
    height: 34,
    backgroundColor: '#a0522d',
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stele: {
    alignSelf: 'center',
    width: 42,
    height: 22,
    backgroundColor: '#6d6a63',
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statues: { flexDirection: 'row', justifyContent: 'space-around' },
  statue: { width: 10, height: 14, borderRadius: 3, backgroundColor: '#55524c' },
  small: { color: '#fff', fontSize: 10, fontWeight: '700' },
  balbals: { flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginLeft: 8 },
  balbal: { width: 6, height: 12, borderRadius: 2, backgroundColor: '#55524c' },
});

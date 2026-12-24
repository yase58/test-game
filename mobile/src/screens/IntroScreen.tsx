import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button, Card, LabelBadge } from '../components/ui';
import { LABELS } from '../game/sites';
import type { EvidenceLabel, Site } from '../game/types';
import { colors } from '../theme';

const STEPS = [
  ['Oku', 'Açıkta kalan ipucuna bak.'],
  ['Tahmin et', 'Altında ne olduğunu seç ve ne kadar emin olduğun kadar fırça darbesi yatır.'],
  ['Fırçala', 'Parmağınla toprağı süpür. Kenar görünce dur: fazla kazarsan kanıt yok olur.'],
];

export function IntroScreen(props: { site: Site; onStart: () => void; topInset: number; bottomInset: number }) {
  return (
    <ScrollView
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={[styles.wrap, { paddingTop: props.topInset + 24, paddingBottom: props.bottomInset + 24 }]}
    >
      <Text style={styles.title}>İz</Text>
      <Text style={styles.subtitle}>Bozkırın Altında</Text>
      <Text style={styles.pitch}>İpuçlarını oku. Altında ne olduğunu söyle. Sonra kaz, çünkü tek şansın var.</Text>

      <Card style={{ gap: 10 }}>
        {STEPS.map(([title, text], i) => (
          <View key={title} style={styles.step}>
            <Text style={styles.stepNum}>{i + 1}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.stepTitle}>{title}</Text>
              <Text style={styles.stepText}>{text}</Text>
            </View>
          </View>
        ))}
      </Card>

      <Text style={styles.body}>{props.site.intro}</Text>

      <Card style={{ gap: 6 }}>
        <Text style={styles.stepTitle}>Etiketler</Text>
        {(Object.keys(LABELS) as EvidenceLabel[]).map((k) => (
          <View key={k} style={styles.labelRow}>
            <LabelBadge label={k} />
            <Text style={styles.labelHint}>{LABELS[k].hint}</Text>
          </View>
        ))}
      </Card>

      <Text style={styles.disclaimer}>
        Prototip. Alan kurgusaldır; Göktürk anıt alanlarında belgelenmiş özelliklerden derlenmiştir. Tarihsel içerik henüz
        bir arkeolog ve Türkolog tarafından incelenmedi.
      </Text>

      <Button title="Kazıya başla" onPress={props.onStart} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 20, gap: 16 },
  title: { color: colors.accent, fontSize: 64, fontWeight: '900', textAlign: 'center' },
  subtitle: { color: colors.text, fontSize: 20, fontWeight: '700', textAlign: 'center', marginTop: -12 },
  pitch: { color: colors.muted, fontSize: 16, textAlign: 'center', lineHeight: 22 },
  step: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  stepNum: { color: colors.accent, fontSize: 22, fontWeight: '900', width: 22 },
  stepTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  stepText: { color: colors.muted, fontSize: 14, lineHeight: 19 },
  body: { color: colors.text, fontSize: 15, lineHeight: 21 },
  labelRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  labelHint: { color: colors.muted, fontSize: 13, flex: 1 },
  disclaimer: { color: colors.muted, fontSize: 12, lineHeight: 17, fontStyle: 'italic' },
});

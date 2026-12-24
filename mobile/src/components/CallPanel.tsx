import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { RULES } from '../game/engine';
import type { Layer } from '../game/types';
import { feel } from '../feedback';
import { colors } from '../theme';
import { Button } from './ui';

const STAKE_NAMES = ['', 'Olabilir', 'Muhtemel', 'Eminim'];

/** Pick one of three picture cards, then stake 1–3 strokes (stake = confidence). */
export function CallPanel(props: {
  layer: Layer;
  strokes: number;
  onCall: (cardId: string, stake: number) => void;
}) {
  const [cardId, setCardId] = useState<string | null>(null);
  const [stake, setStake] = useState(1);

  return (
    <View style={styles.wrap}>
      <Text style={styles.heading}>Altında ne var?</Text>
      <View style={styles.cards}>
        {props.layer.cards.map((c) => {
          const selected = c.id === cardId;
          return (
            <Pressable
              key={c.id}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => {
                feel.tap();
                setCardId(c.id);
              }}
              style={[styles.card, selected && styles.cardSelected]}
            >
              <Text style={[styles.cardText, selected && styles.cardTextSelected]}>{c.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.heading}>Ne kadar eminsin? (fırça darbesi yatır)</Text>
      <View style={styles.stakes}>
        {Array.from({ length: RULES.maxStake }, (_, i) => i + 1).map((n) => {
          const disabled = n > props.strokes;
          const selected = n === stake;
          return (
            <Pressable
              key={n}
              accessibilityRole="radio"
              accessibilityState={{ selected, disabled }}
              disabled={disabled}
              onPress={() => {
                feel.tap();
                setStake(n);
              }}
              style={[styles.stake, selected && styles.cardSelected, disabled && styles.disabled]}
            >
              <Text style={[styles.stakeNum, selected && styles.cardTextSelected]}>{n}</Text>
              <Text style={[styles.stakeName, selected && styles.cardTextSelected]}>{STAKE_NAMES[n]}</Text>
            </Pressable>
          );
        })}
      </View>

      <Button
        title={cardId ? `Tahmin et ve ${stake} darbe yatır` : 'Önce bir kart seç'}
        disabled={!cardId || stake > props.strokes}
        onPress={() => cardId && props.onCall(cardId, stake)}
      />
      <Text style={styles.note}>Doğruysa yatırdığın darbenin iki katı geri gelir. Yanlışsa kaybedersin.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  heading: { color: colors.muted, fontSize: 13, fontWeight: '600' },
  cards: { flexDirection: 'row', gap: 8 },
  card: {
    flex: 1,
    minHeight: 56,
    borderRadius: 10,
    padding: 8,
    backgroundColor: colors.panelLight,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardSelected: { borderColor: colors.accent, backgroundColor: '#4a3a22' },
  cardText: { color: colors.text, fontWeight: '600', textAlign: 'center', fontSize: 14 },
  cardTextSelected: { color: colors.accent },
  stakes: { flexDirection: 'row', gap: 8 },
  stake: {
    flex: 1,
    minHeight: 48,
    borderRadius: 10,
    backgroundColor: colors.panelLight,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stakeNum: { color: colors.text, fontSize: 18, fontWeight: '800' },
  stakeName: { color: colors.muted, fontSize: 11 },
  disabled: { opacity: 0.3 },
  note: { color: colors.muted, fontSize: 12, textAlign: 'center' },
});

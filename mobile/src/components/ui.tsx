import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { LABELS } from '../game/sites';
import type { EvidenceLabel } from '../game/types';
import { colors } from '../theme';

export function Button(props: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  kind?: 'primary' | 'secondary' | 'danger';
  style?: StyleProp<ViewStyle>;
}) {
  const kind = props.kind ?? 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!props.disabled }}
      disabled={props.disabled}
      onPress={props.onPress}
      android_ripple={{ color: 'rgba(255,255,255,0.18)' }}
      style={({ pressed }) => [
        styles.button,
        kind === 'primary' && styles.primary,
        kind === 'secondary' && styles.secondary,
        kind === 'danger' && styles.danger,
        props.disabled && styles.disabled,
        pressed && styles.pressed,
        props.style,
      ]}
    >
      <Text style={[styles.buttonText, kind === 'primary' && styles.primaryText]}>{props.title}</Text>
    </Pressable>
  );
}

export function LabelBadge({ label }: { label: EvidenceLabel }) {
  const l = LABELS[label];
  return (
    <View style={[styles.badge, { backgroundColor: l.color }]}>
      <Text style={styles.badgeText}>{l.name}</Text>
    </View>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    paddingHorizontal: 16,
    borderRadius: 10,
    overflow: 'hidden', // keeps the Android ripple inside the rounded corners
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: colors.accent },
  secondary: { backgroundColor: colors.panelLight, borderWidth: 1, borderColor: colors.border },
  danger: { backgroundColor: '#7a2e2a' },
  disabled: { opacity: 0.35 },
  pressed: { opacity: 0.75 },
  buttonText: { color: colors.text, fontWeight: '700', fontSize: 16 },
  primaryText: { color: '#1f1a14' },
  badge: { alignSelf: 'flex-start', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 },
  badgeText: { color: '#fff', fontWeight: '700', fontSize: 12 },
  card: {
    backgroundColor: colors.panel,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
});

import * as Haptics from 'expo-haptics';

// Haptics are a secondary cue: every haptic event also has a visual twin.
function safe(p: Promise<void>) {
  p.catch(() => {});
}

export const feel = {
  grain: () => safe(Haptics.selectionAsync()),
  edge: () => safe(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)),
  exposed: () => safe(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  overdig: () => safe(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
  tap: () => safe(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  right: () => safe(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  wrong: () => safe(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
};

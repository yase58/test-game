import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

// Haptics are a secondary cue: every haptic event also has a visual twin.
function safe(p: Promise<void>) {
  p.catch(() => {});
}

const android = (type: Haptics.AndroidHaptics) => () => safe(Haptics.performAndroidHapticsAsync(type));

/**
 * iOS maps to the Taptic Engine. On Android the generic impact/notification calls are
 * simulated with the Vibrator (long, buzzy), so frequent cues use the system haptic
 * constants instead; devices that lack a constant simply stay silent.
 */
export const feel =
  Platform.OS === 'android'
    ? {
        grain: android(Haptics.AndroidHaptics.Clock_Tick),
        edge: () => safe(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)),
        exposed: android(Haptics.AndroidHaptics.Confirm),
        overdig: android(Haptics.AndroidHaptics.Reject),
        tap: android(Haptics.AndroidHaptics.Virtual_Key),
        right: android(Haptics.AndroidHaptics.Confirm),
        wrong: android(Haptics.AndroidHaptics.Reject),
      }
    : {
        grain: () => safe(Haptics.selectionAsync()),
        edge: () => safe(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)),
        exposed: () => safe(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
        overdig: () => safe(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
        tap: () => safe(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
        right: () => safe(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
        wrong: () => safe(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
      };

# İz: Bozkırın Altında — prototype

Greybox prototype of the **call-and-brush** loop from [`ideas/05-FINAL-iz.md`](../ideas/05-FINAL-iz.md) (milestone 1: "2-week greybox; kill it if testers don't ask for one more site").

Expo SDK 58 · React Native · TypeScript. No art assets, no accounts, no network use, no tracking.

## Run it on a phone (iOS and Android, same code)
One codebase for both platforms (Expo / React Native). No Mac or Android Studio needed for testing.

1. Install **Expo Go** on the phone: App Store (iPhone) or Google Play (Android).
2. On the computer:
   ```bash
   cd mobile
   npm install
   npx expo start
   ```
3. Open it:
   - **iPhone:** scan the QR code with the **Camera** app.
   - **Android:** open **Expo Go** and use its **Scan QR code** button.
   - Phone and computer must be on the same Wi-Fi. If the phone can't connect (different network, firewall on port 8081), use `npx expo start --tunnel`.
   - After a code change, press `r` in the terminal (or shake the phone) to reload.

**Expo Go version:** this project uses Expo SDK 58. Expo Go has announced that its next store release will only support SDK 59. If your Expo Go updates before this project is upgraded, it won't open; upgrade with `npx expo install expo@^59 --fix` once SDK 59 is released.

**Standalone builds** (no Expo Go): `npx eas-cli@latest build -p android` produces an installable APK/AAB; `-p ios` needs an Apple Developer account. Not set up yet. App IDs: `com.yase58.iz` on both platforms (in `app.json`).

### Platform notes
- **Haptics:** iOS uses the Taptic Engine. On Android the frequent cues (grain, confirm, reject) use the system haptic constants instead of the buzzy vibrator; older devices may stay silent. Every haptic has a visual twin.
- **Android back button:** during a dig it asks before leaving ("Kazıdan çık?"); on the report it returns to the start screen; on the start screen it exits.
- **Android gesture navigation:** a swipe starting at the very bottom edge is the system "home" gesture, not a brush stroke.
- Tested on an Android 14 emulator (320×640, small screen): the full 5-layer run, double/withdraw, overdig, lift, report and back button all work. iOS not yet run on a device.

## What's in the prototype
- One fictional composite **Göktürk memorial site**, 5 layers (roof tile → robber pit → statue → worn animal carving → tortoise base).
- **Call:** pick one of 3 cards and stake 1–3 strokes (stake = confidence: *olabilir / muhtemel / eminim*).
- **Brush:** one finger stroke = 1 stroke. Haptic grain ticks; when the first edge shows, the grain changes colour, a heavy haptic fires and a **second clue** appears.
- **Double or withdraw** at the first edge (double the stake, take it back, or keep it).
- **Lift** once the find is exposed. Another stroke **overdigs**: −2 strokes and the find's context is lost.
- **Survey mode** when strokes run out: no calls, free brushing, the site still finishes.
- **"Belirsiz" can be the right call** (the worn carving) — belief suggests where to look, it doesn't prove what's there.
- **Report:** results per layer, evidence labels (*Kanıtlı / Çıkarım / Efsane / Model*), and a site plan with the balbal row running east plus the honesty notes.

Economy (tunable in `src/game/engine.ts` / `sites.ts`): 20 starting strokes; right call returns the stake ×2; five right calls at stake 2 finish with 15 strokes; wrong calls run out before the end.

## Code map
| Path | What |
|---|---|
| `src/game/engine.ts` | Pure game reducer (stroke economy, phases) |
| `src/game/brushController.ts` | Imperative brush state: strokes, near/exposed/overdig signals |
| `src/game/brush.ts` | Grid geometry, exposure, thresholds |
| `src/game/sites.ts` | Site content and evidence labels (Turkish) |
| `src/components/SoilGrid.tsx` | The dig square (touch + haptics) |
| `src/screens/` | Intro, dig, report screens |

## Checks
```bash
npm test                      # engine, brush and controller tests
npx @expo/agent-cli typecheck
npx @expo/agent-cli lint
```

## Content warning
All historical content is a draft from the agents' own knowledge and has **not** been reviewed by an archaeologist or Turkologist (review order: Göktürk archaeologist → Turkologist → Mongolian/Altai reviewer → teacher). The site is fictional; no human remains appear.

## Tuning notes
- A test bot brushing in straight lines used ~4–5 strokes per layer (design target ~3); a human scribbling inside one stroke can clear far more. A per-stroke length cap may be needed — judge it in hand.

## What to observe when testing (from the decision test)
- Do players ask for "one more site"?
- When they stake, can they name the clue behind the call?
- Do they use *Belirsiz* and low stakes when unsure, or always bet 3?
- Does anyone overdig, and do they understand why it cost them?

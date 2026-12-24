# İz: Bozkırın Altında — prototype

Greybox prototype of the **call-and-brush** loop from [`ideas/05-FINAL-iz.md`](../ideas/05-FINAL-iz.md) (milestone 1: "2-week greybox; kill it if testers don't ask for one more site").

Expo SDK 58 · React Native · TypeScript. No art assets, no accounts, no network use, no tracking.

## Run it on an iPhone (no Mac needed)
1. Install **Expo Go** from the App Store on the iPhone.
2. On the computer:
   ```bash
   cd mobile
   npm install
   npx expo start
   ```
3. Scan the QR code with the iPhone **Camera** app; it opens in Expo Go.
   - The phone and computer must be on the same Wi-Fi. If the phone can't connect (different network, firewall on port 8081), use `npx expo start --tunnel`.
   - After a code change, shake the phone (or press `r` in the terminal) to reload.

A standalone iOS build (TestFlight) needs an Apple Developer account and `npx eas-cli@latest build -p ios`; it is not set up yet.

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

## What to observe when testing (from the decision test)
- Do players ask for "one more site"?
- When they stake, can they name the clue behind the call?
- Do they use *Belirsiz* and low stakes when unsure, or always bet 3?
- Does anyone overdig, and do they understand why it cost them?

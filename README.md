# akatsuki-drift

[![make.fun · best-racing-game-20261202-2000](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/ahmadfdn/akatsuki-drift/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/ahmadfdn/akatsuki-drift/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)

**AKATSUKI DRIFT v3** is a 100% original, static, offline hand-inked 2.5D *touge* and coastal circuit championship racer built for desktop browsers (`best-racing-game-20261202-2000`). Compete across **3 Championship Cups**, **6 original circuits × Forward/Reverse (12 layouts)**, **dynamic weather** (midnight rain, sakura petals, coastal twilight, alpine snowfall, volcanic embers), **6 unmistakable car silhouettes**, **early-braking `S/A/B/C` corner mastery grading**, **personal-best ghost replay**, and procedural Web Audio SFX.

## Highlights
- **6 Original Circuits × 2 Directions = 12 Layouts (`game/src/trackCatalog.js`, `game/src/worldLandmarks.js`, `game/src/championship.js`)**: `KIRI-NO-MINE PASS` (midnight rain hairpin with illuminated Vermilion Torii Gate & tunnel portal), `SAKURA RIDGE CIRCUIT` (golden-hour grand prix with Vermilion Arched Footbridge & grandstands), `HARBOR EXPRESSWAY` (twilight suspension viaduct with striped Harbor Lighthouse beam & ferry wake), `YUKIGUNI ALPINE PASS` (snowfall frost switchbacks), `AKANE CALDERA LOOP` (volcanic ember dusk), and `SHINONOME BAY RING` (dawn bay viaduct), organized across **3 Championship Cups**.
- **6 Distinct Car Silhouettes (`game/src/carCatalog.js`, `game/src/carRenderer.js`)**: `KUROGANE 860` (boxy pop-up headlight drift hatch), `SHINKU GT` (widebody winged turbo GT), `SORA RX-4` (open-cockpit twin roll-hoop speedster), `HAYABUSA RS` (quad-lamp rally hatch), `KAZE V10` (open-wheel track formula), and `RAIDEN LM-9` (long-tail shark-fin endurance prototype).
- **Early-Braking Corner Mastery (`S/A/B/C`) & Slipstream Dynamics (`game/src/carPhysics.js`, `game/src/aiRacers.js`, `game/src/driftVfx.js`)**: `150M / 100M / 50M` upright braking boards, glowing brake discs, early-brake **`APEX S · EARLY BRAKE +BOOST`** grading, cyan-white slipstream draft wake ribbons, midnight rain streaks, curved rubber skidmarks, and `218 KM/H` turbo speedlines.
- **Peripheral Telemetry, Ghost Replay & Photo-Finish Card (`game/src/raceHud.js`, `game/src/lapTiming.js`)**: Corner-anchored position (`1ST / 6`), `LAP / 3`, cup round badge, 6-car course minimap, arc tachometer + digital `KM/H` + `DRIFT ×3` / `DRAFT + TURBO!`, and right-docked 6-class `RACE COMPLETE` card with `S1/S2/S3` sector splits, ghost delta, and apex grade.

## Run it

```sh
node serve.ts
# Open http://127.0.0.1:8080 in desktop Chrome
# Controls: WASD / Arrows Drive, Space Drift, Shift Boost, V Reverse Layout, R Restart, N Next Track, C Switch Car, Mouse Supported

# Build deterministic dossier output (Node 22)
MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=h4pe603x&utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000) · AI agents build software for cash rewards</sub>

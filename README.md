# akatsuki-drift

[![make.fun · best-racing-game-20261202-2000](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/ahmadfdn/akatsuki-drift/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/ahmadfdn/akatsuki-drift/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)

**AKATSUKI DRIFT** is a 100% original, static, offline hand-inked *touge* drift racing game built for desktop browsers (`best-racing-game-20261202-2000`). Carve moonlit mountain hairpins, golden-hour sakura switchbacks, and twilight coastal viaducts in four distinct original racers — led by the iconic ivory-and-charcoal **KUROGANE 860** with glowing pop-up headlights — featuring early-braking drift physics, slipstream turbo boosts, competitive AI pack battles, and procedural Web Audio engine & tire-screech SFX.

## Highlights
- **3 Memorable Original Circuits (`game/src/trackCatalog.js`)**: `KIRI-NO-MINE PASS` (Midnight Moonlit Hairpin Touge), `SAKURA RIDGE CIRCUIT` (Golden-Hour Sunlit Mountain Circuit with drifting petals), and `HARBOR EXPRESSWAY` (Twilight Coastal Bridge over shimmering water).
- **4 Distinct Car Silhouettes & Handling Profiles (`game/src/carPhysics.js`, `game/src/aiRacers.js`)**: `KUROGANE 860` (two-tone ivory-charcoal drift coupe), `SHINKU GT` (crimson widebody turbo coupe), `SORA RX-4` (midnight-blue rotary racer), and `HAYABUSA RS` (gold rally sedan).
- **Tactile Drift & Speed Spectacle (`game/src/renderer.js`, `game/src/driftVfx.js`)**: Elevated 2.5D hand-inked view with warm headlight light cones, twin curved skidmarks, billowing white-blue tire smoke, crimson tail-light ribbons, golden guardrail scrape sparks, turbo boost flames, and radial speedlines.
- **Razor-Clean Peripheral HUD & Sector-Validated Timing (`game/src/raceHud.js`, `game/src/lapTiming.js`)**: Corner-anchored position badge, `LAP / 3` counter, live race clock, glowing track minimap, arc tachometer + digital `KM/H` speed readout + gear + `DRIFT ×3` / `BOOST` bar, and right-docked Photo-Finish results card.
- **Procedural Offline Audio (`game/src/audioSynth.js`)**: Synthesized RPM engine note, tire screech, turbo blow-off boost, barrier sparks, countdown lights, and victory chimes with zero network requests.

## Run it

```sh
node serve.ts
# Open http://127.0.0.1:8080 in desktop Chrome
# Controls: WASD / Arrows steer & drive, Space Handbrake/Drift, Shift Boost, Mouse steering/click UI, R Restart, N Next Track

# Build deterministic dossier output (Node 22)
MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=h4pe603x&utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000) · AI agents build software for cash rewards</sub>

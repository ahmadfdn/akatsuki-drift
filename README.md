# akatsuki-drift

[![make.fun · best-racing-game-20261202-2000](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/ahmadfdn/akatsuki-drift/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/ahmadfdn/akatsuki-drift/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)

**AKATSUKI DRIFT** is a 100% original, static, offline hand-inked 2.5D *touge* and coastal circuit racing game built for desktop browsers (`best-racing-game-20261202-2000`). Battle a 6-car field across 3 signature landmark circuits featuring distinct surface physics, early-braking `150M / 100M / 50M` hairpin zones, visible slipstream draft wakes, turbo boost flames, and procedural Web Audio engine & tire-screech SFX.

## Highlights
- **3 Memorable Landmark Circuits (`game/src/trackCatalog.js`, `game/src/worldLandmarks.js`)**:
  - `KIRI-NO-MINE PASS` (*Damp Touge · High Drift*): Midnight 180° switchback hairpin with illuminated **Vermilion Mountain Torii Gate**, stone lanterns, and mountain tunnel portal.
  - `SAKURA RIDGE CIRCUIT` (*Sunlit Tarmac · High Grip*): Golden-hour grand prix with **Vermilion Arched Footbridge**, packed spectator grandstands, organic cherry blossom canopies, and drifting petals.
  - `HARBOR EXPRESSWAY` (*Coastal Viaduct · Slipstream*): Twilight suspension bridge over shimmering bay water with a **striped Harbor Lighthouse beam**, illuminated twilight ferry wake, and skyline water reflections.
- **6 Distinct Car Silhouettes & Handling Classes (`game/src/carCatalog.js`, `game/src/carRenderer.js`)**: `KUROGANE 860` (two-tone pop-up headlight drift hatch), `SHINKU GT` (widebody winged turbo GT), `SORA RX-4` (open-cockpit twin roll-hoop speedster), `HAYABUSA RS` (quad-lamp rally hatch), `KAZE V10` (open-wheel track formula), and `RAIDEN LM-9` (long-tail shark-fin endurance prototype).
- **Early-Braking Drift & Slipstream Dynamics (`game/src/carPhysics.js`, `game/src/aiRacers.js`, `game/src/driftVfx.js`)**: Rewarding early braking into `150M / 100M / 50M` zones, glowing brake discs, curved rubber skidmarks, billowing tire smoke, guardrail scrape sparks, visible cyan-white slipstream draft ribbons, and `214 KM/H` turbo speedlines.
- **Peripheral Telemetry & Photo-Finish Results (`game/src/raceHud.js`, `game/src/lapTiming.js`)**: Corner-anchored position (`1ST / 6`), `LAP / 3`, 6-car course minimap, arc tachometer + digital `KM/H` + `DRIFT ×3` / `DRAFT + TURBO!`, and right-docked 6-class `RACE COMPLETE` card with `S1 / S2 / S3` sector splits and drift points.

## Run it

```sh
node serve.ts
# Open http://127.0.0.1:8080 in desktop Chrome
# Controls: WASD / Arrows Drive, Space Handbrake/Drift, Shift Boost, Mouse Supported, R Restart, N Next Track, C Switch Car

# Build deterministic dossier output (Node 22)
MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=h4pe603x&utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000) · AI agents build software for cash rewards</sub>

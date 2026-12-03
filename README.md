# akatsuki-drift

[![make.fun · best-racing-game-20261202-2000](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/ahmadfdn/akatsuki-drift/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/ahmadfdn/akatsuki-drift/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)

**AKATSUKI DRIFT v4** is a 100% original, static, offline hand-inked 2.5D *touge* and coastal circuit championship racer built for desktop browsers (`best-racing-game-20261202-2000`). Brake early into **96 named corners** and drop your inside wheels into glowing mountain drainage channels for the **Gutter-Hook (*Mizo-Otoshi*) ×5 Slingshot** — one guardrail scrape wipes the chain! Compete across **4 Championship Cups (12 rounds)**, **12 original circuits × Forward/Reverse (24 layouts)**, **8 unmistakable car silhouettes**, dynamic weather, personal-best ghost replay, and procedural Web Audio SFX.

## Highlights
- **Signature Gutter-Hook (*Mizo-Otoshi*) & Fragile ×5 Chain (`game/src/carPhysics.js`, `game/src/worldLandmarks.js`, `game/src/driftVfx.js`)**: Brake early before the `150M / 100M / 50M` boards and hook your inside tires into recessed glowing apex drainage gutters for high-G rail grip, cyan water-geyser rooster-tail spray, glowing ceramic brake discs, and an instant **`GUTTER HOOK ×5 · +SLINGSHOT`** exit surge — scrape the outside guardrail and the chain shatters.
- **12 Original Circuits × 2 Directions = 24 Layouts · 96 Named Corners (`game/src/trackCatalog.js`, `game/src/championship.js`)**: `KIRI-NO-MINE PASS`, `SAKURA RIDGE CIRCUIT`, `HARBOR EXPRESSWAY`, `YUKIGUNI ALPINE PASS`, `AKANE CALDERA LOOP`, `SHINONOME BAY RING`, `TENGU SWITCHBACK`, `MINATO CARGO LOOP`, `HAKUBA RIDGE RUN`, `MOMIJI MAPLE VALLEY`, `KUROSHIO OCEAN WAY`, and `FUJI OBSIDIAN RING`, organized across **4 Championship Cups** (`TOUGE CUP`, `COASTAL CUP`, `ALPINE CUP`, `AKATSUKI GRAND FINAL`) with stenciled tarmac corner names (`T4 · AKATSUKI DROP`).
- **8 Distinct Car Silhouettes (`game/src/carCatalog.js`, `game/src/carRenderer.js`)**: `KUROGANE 860`, `SHINKU GT`, `SORA RX-4`, `HAYABUSA RS`, `KAZE V10`, `RAIDEN LM-9`, `TENGU KEI-R` (micro turbo kei coupe), and `RAIJIN EV-X` (split-wing aero hyper-coupe).
- **Peripheral Telemetry, Ghost Replay & Photo-Finish Card (`game/src/raceHud.js`, `game/src/lapTiming.js`)**: Corner-anchored position, `LAP / 3`, cup round, **`[S] GUTTER HOOK ×4 · EARLY BRAKE +SLINGSHOT`** badge, course minimap, arc tachometer + `KM/H`, and right-docked `RACE COMPLETE` card with `S1/S2/S3` splits, `-0.42s GHOST` delta, `×5 CHAIN`, and `GUTTER APEX S (96%)`.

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

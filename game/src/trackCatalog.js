// trackCatalog.js — Twelve original circuits (24 layouts via Forward/Reverse, 96 named corners),
// recessed apex drainage gutters (Mizo-Otoshi zones), 150M/100M/50M braking boards, and landmarks.

const PALETTES = {
  midnight: { bgTop: '#070d1b', bgBottom: '#101d33', terrainBase: '#0d1626', terrainRidge: '#15253a', cliffDark: '#0a111e', cliffRim: '#263f5e', asphalt: '#1a2030', asphaltEdge: '#2b354a', asphaltGroove: '#111622', centerLine: '#f6b84c', kerbA: '#e63946', kerbB: '#f5f1e8', railMetal: '#a8b8cf', railPost: '#46546b', lampGlow: '#ffaa3b', accent: '#ff5252', foliageA: '#0e282c', foliageB: '#183e42', foliageRim: '#326a6d' },
  sakura: { bgTop: '#41613f', bgBottom: '#2b4530', terrainBase: '#375637', terrainRidge: '#4c6f44', cliffDark: '#2a3d2d', cliffRim: '#7f9c60', asphalt: '#2c2e38', asphaltEdge: '#40424f', asphaltGroove: '#20222b', centerLine: '#fff3cf', kerbA: '#e03546', kerbB: '#fff6e8', railMetal: '#ded8ca', railPost: '#69625a', lampGlow: '#ffd178', accent: '#ff7fa6', foliageA: '#d45882', foliageB: '#f79fbe', foliageRim: '#ffe2ec' },
  harbor: { bgTop: '#091b30', bgBottom: '#133252', terrainBase: '#0d253d', terrainRidge: '#153a5c', cliffDark: '#071524', cliffRim: '#2e5d85', asphalt: '#222b3a', asphaltEdge: '#364359', asphaltGroove: '#161d29', centerLine: '#ffca52', kerbA: '#ff5a36', kerbB: '#f4f6fa', railMetal: '#c2d2e5', railPost: '#4a5d75', lampGlow: '#ffb444', accent: '#38d9f5', foliageA: '#12293d', foliageB: '#1c3e59', foliageRim: '#3a6f94' },
  snow: { bgTop: '#16263b', bgBottom: '#233b56', terrainBase: '#223850', terrainRidge: '#335270', cliffDark: '#162538', cliffRim: '#7fa8cc', asphalt: '#253142', asphaltEdge: '#435870', asphaltGroove: '#192230', centerLine: '#7ce8ff', kerbA: '#ff4757', kerbB: '#ffffff', railMetal: '#d9e8f5', railPost: '#5e7691', lampGlow: '#ffd88a', accent: '#7ce8ff', foliageA: '#1d444d', foliageB: '#3a6c78', foliageRim: '#dceeff' },
  caldera: { bgTop: '#1f0d14', bgBottom: '#33151d', terrainBase: '#261118', terrainRidge: '#3e1c24', cliffDark: '#1a0b10', cliffRim: '#8a3a3a', asphalt: '#241f28', asphaltEdge: '#3d303c', asphaltGroove: '#18141c', centerLine: '#ff9f43', kerbA: '#ff5238', kerbB: '#ffe9d6', railMetal: '#c9b4b4', railPost: '#5c4347', lampGlow: '#ff7b3b', accent: '#ff7847', foliageA: '#3d1c22', foliageB: '#662b2b', foliageRim: '#ff935c' },
  dawn: { bgTop: '#11223d', bgBottom: '#1c3b5e', terrainBase: '#122945', terrainRidge: '#1d4166', cliffDark: '#0a182b', cliffRim: '#4a7ea8', asphalt: '#232c3d', asphaltEdge: '#3b4a63', asphaltGroove: '#181f2e', centerLine: '#ffd466', kerbA: '#ff4f64', kerbB: '#f7f9fc', railMetal: '#d0dff0', railPost: '#4f6582', lampGlow: '#ffc259', accent: '#ff9671', foliageA: '#163047', foliageB: '#224969', foliageRim: '#4a83b0' },
};

function defTrack(id, name, subtitle, surfaceBadge, theme, weather, palKey, grip, draft, drift, wDef, pts, cornerNames, bridge = false) {
  const controlPoints = typeof pts[0] === 'number'
    ? Array.from({ length: pts.length / 2 }, (_, i) => ({ x: pts[i * 2], y: pts[i * 2 + 1], w: wDef, bridge }))
    : pts.map(([x, y, w]) => ({ x, y, w, bridge }));
  return {
    id, name, subtitle, surfaceBadge, theme, weather, laps: 3,
    roadWidth: wDef, gripMultiplier: grip, draftMultiplier: draft, driftBonus: drift,
    palette: PALETTES[palKey], cornerNames: cornerNames.split('|'), controlPoints,
  };
}

export const TRACK_CATALOG = [
  defTrack('kiri-no-mine', 'KIRI-NO-MINE PASS', 'Midnight Rain Hairpin Touge', 'WET GUTTER · HIGH DRIFT', 'midnight', 'rain', 'midnight', 0.89, 1.12, 1.38, 248,
    [[-1200,840,248],[-340,840,248],[520,840,244],[1180,740,238],[1560,340,234],[1540,-180,234],[1180,-620,238],[640,-820,242],[350,-560,242],[470,-150,236],[140,140,234],[-380,-70,234],[-660,-580,238],[-1220,-760,238],[-1660,-420,236],[-1640,180,240],[-1540,660,244]],
    'CEDAR ENTRY|MIST SWEEP|TORII APPROACH|AKATSUKI DROP|GUTTER CHICANE|CLIFF SWITCHBACK|LANTERN BEND|TOUGE FINISH'),
  defTrack('sakura-ridge', 'SAKURA RIDGE CIRCUIT', 'Golden-Hour Sunlit Grand Prix', 'SUNLIT TARMAC · HIGH GRIP', 'golden-hour', 'petals', 'sakura', 1.05, 1.15, 1.05, 262,
    [[-1260,780,262],[-320,780,262],[680,780,258],[1400,620,248],[1700,120,246],[1440,-440,248],[840,-760,250],[160,-640,244],[-240,-250,244],[-740,-640,248],[-1380,-640,248],[-1740,-160,248],[-1640,460,254]],
    'SAKURA SWEEP|BRIDGE HAIRPIN|BLOSSOM ESSES|SHRINE APEX|GARDEN CHICANE|TERRACE BEND|GRANDSTAND TURN|PETAL STRAIGHT'),
  defTrack('harbor-expressway', 'HARBOR EXPRESSWAY', 'Twilight Coastal Suspension Bridge', 'COASTAL VIADUCT · SLIPSTREAM', 'twilight-harbor', 'breeze', 'harbor', 1.02, 1.42, 1.12, 268,
    [[-1440,740,268],[-460,760,268],[580,710,264],[1420,460,262],[1800,-80,260],[1460,-660,260],[640,-840,262],[-160,-540,260],[-960,-780,260],[-1700,-480,262],[-1840,180,264]],
    'TOLL PLAZA|PIER SWEEP|EAST PYLON|BAY CHICANE|LIGHTHOUSE SWEEP|FERRY BEND|WEST ARCH|HARBOR SPRINT', true),
  defTrack('yukiguni-alpine', 'YUKIGUNI ALPINE PASS', 'Snowlit Cedar Switchbacks', 'FROST GUTTER · ICE DRIFT', 'midnight', 'snow', 'snow', 0.84, 1.1, 1.44, 238,
    [-1180,780,-240,800,740,760,1460,460,1540,-160,960,-680,320,-380,-140,-760,-1020,-720,-1620,-220,-1580,420],
    'GLACIER GATE|FROST BEND|PINE HAIRPIN|ICICLE DROP|RIDGE S-CURVE|SNOWDRIFT APEX|SUMMIT TURN|ALPINE CHUTE'),
  defTrack('akane-caldera', 'AKANE CALDERA LOOP', 'Crimson Dusk Volcanic Circuit', 'EMBER TARMAC · HIGH SPEED', 'midnight', 'embers', 'caldera', 0.98, 1.24, 1.22, 250,
    [-1300,760,-220,760,880,720,1620,260,1520,-440,760,-820,-80,-560,-920,-820,-1680,-340,-1680,360],
    'BASALT GATE|MAGMA SWEEP|CRATER EDGE|ASH HAIRPIN|VENT CHICANE|OBSIDIAN APEX|CALDERA DROP|EMBER STRAIGHT'),
  defTrack('shinonome-bay', 'SHINONOME BAY RING', 'Dawn Coastal Twin-Arch Viaduct', 'DAWN BAY · TECHNICAL', 'twilight-harbor', 'breeze', 'dawn', 1.03, 1.32, 1.15, 256,
    [-1360,740,-340,740,720,700,1520,360,1640,-320,960,-780,180,-380,-580,-780,-1460,-540,-1760,160],
    'SUNRISE RAMP|TIDE SWEEP|BREAKWATER|CORAL HAIRPIN|ANCHOR CHICANE|CHANNEL APEX|BEACON TURN|DAWN VIADUCT', true),
  defTrack('tengu-switchback', 'TENGU SWITCHBACK', 'Nine-Bend Gorge Hairpin Run', 'GORGE GUTTER · EXTREME', 'midnight', 'rain', 'midnight', 0.87, 1.08, 1.45, 234,
    [-1220,820,-180,820,920,780,1520,320,940,-20,1500,-480,720,-820,-140,-420,-880,-800,-1620,-340,-1580,440],
    'GORGE ENTRY|TENGU NOSE|RAVEN BEND|DOUBLE GUTTER|BAMBOO DROP|TEMPLE HAIRPIN|CLIFF ESSES|VALLEY DASH'),
  defTrack('minato-loop', 'MINATO CARGO LOOP', 'Midnight Container Dock Circuit', 'DOCKS · HEAVY SLIPSTREAM', 'twilight-harbor', 'rain', 'harbor', 0.96, 1.38, 1.18, 258,
    [-1380,760,-380,760,760,740,1620,420,1720,-360,860,-800,-180,-760,-1140,-680,-1760,-180,-1680,480],
    'CRANE STRAIGHT|GANTRY BEND|BERTH 04|DRY DOCK|JETTY HAIRPIN|SHIPYARD ESSES|CUSTOMS TURN|CARGO RUN', true),
  defTrack('hakuba-ridge', 'HAKUBA RIDGE RUN', 'High-Altitude Timberline Sprint', 'TIMBERLINE · LOW GRIP', 'midnight', 'snow', 'snow', 0.86, 1.16, 1.36, 238,
    [-1240,800,-260,800,860,760,1580,280,1320,-480,540,-780,-260,-340,-940,-780,-1660,-320,-1620,380],
    'LODGE LAUNCH|BIRCH SWEEP|POWDER HAIRPIN|GONDOLA BEND|CHALET ESSES|CREST APEX|GLADE DROP|RIDGE FINISH'),
  defTrack('momiji-valley', 'MOMIJI MAPLE VALLEY', 'Autumn Crimson Mountain Circuit', 'AUTUMN LEAF · BALANCED', 'golden-hour', 'petals', 'caldera', 1.01, 1.2, 1.16, 248,
    [-1280,780,-260,780,780,740,1540,420,1580,-320,820,-780,40,-460,-760,-760,-1620,-280,-1600,440],
    'MAPLE ARCH|CRIMSON SWEEP|RIVER GORGE|FALLS HAIRPIN|CEDAR CHICANE|PAGODA BEND|VALLEY APEX|AUTUMN SPRINT'),
  defTrack('kuroshio-bay', 'KUROSHIO OCEAN WAY', 'Open-Sea High-Speed Causeway', 'CAUSEWAY · MAX DRAFT', 'twilight-harbor', 'breeze', 'dawn', 1.04, 1.46, 1.1, 264,
    [-1480,740,-400,740,840,720,1740,260,1680,-480,740,-820,-380,-720,-1480,-620,-1820,120],
    'CURRENT GATE|SURF SWEEP|REEF CHICANE|TRENCH BEND|CAPE HAIRPIN|SWELL ESSES|SEAWALL TURN|OCEAN DASH', true),
  defTrack('fuji-obsidian', 'FUJI OBSIDIAN RING', 'Championship Endurance Finale', 'GRAND FINAL · ALL-SKILL', 'midnight', 'embers', 'midnight', 0.94, 1.3, 1.32, 248,
    [-1360,820,-320,820,840,780,1640,360,1540,-340,860,-820,180,-360,-340,-820,-1280,-720,-1740,-180,-1660,520],
    'OBSIDIAN GATE|CROWN SWEEP|DRAGON GUTTER|SUMMIT HAIRPIN|LAVA ESSES|SHRINE DROP|FINAL CHICANE|AKATSUKI LINE'),
];

function createSeededRng(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t, t3 = t2 * t;
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}

export function computeBrakingZones(points, stepLen, cornerNames = []) {
  const n = points.length, zones = [];
  let cooldown = 0;
  for (let i = 0; i < n; i++) {
    if (cooldown > 0) { cooldown--; continue; }
    const p = points[i], ahead = points[(i + 7) % n];
    if (Math.abs(p.curvature) < 0.0008 && Math.abs(ahead.curvature) > 0.00145) {
      const turnSide = ahead.curvature > 0 ? 1 : -1, outerSide = -turnSide;
      const num = zones.length + 1;
      const cornerName = `T${num} · ${cornerNames[(num - 1) % Math.max(1, cornerNames.length)] || 'APEX HAIRPIN'}`;
      const boards = [{ label: '150M', idx: (i - 3 + n) % n }, { label: '100M', idx: i }, { label: '50M', idx: (i + 3) % n }].map((b) => {
        const bp = points[b.idx];
        return {
          label: b.label, x: bp.x + bp.nx * outerSide * (bp.width * 0.5 + 34), y: bp.y + bp.ny * outerSide * (bp.width * 0.5 + 34),
          roadX: bp.x, roadY: bp.y, angle: Math.atan2(bp.ty, bp.tx), tx: bp.tx, ty: bp.ty, nx: bp.nx, ny: bp.ny,
        };
      });
      const stencilPt = points[(i + 2) % n];
      zones.push({ startIndex: i, apexIndex: (i + 8) % n, turnSide, outerSide, boards, stepLen, cornerName, stencil: { x: stencilPt.x, y: stencilPt.y, angle: Math.atan2(stencilPt.ty, stencilPt.tx) } });
      cooldown = 18;
    }
  }
  return zones;
}

export function computeApexGutterZones(points) {
  const n = points.length, gutters = [];
  let i = 0;
  while (i < n) {
    if (Math.abs(points[i].curvature) > 0.00105) {
      const side = points[i].curvature > 0 ? 1 : -1;
      const start = i;
      while (i < n && Math.abs(points[i].curvature) > 0.00095 && Math.sign(points[i].curvature) === side) i++;
      if (i - start >= 3) gutters.push({ start, end: i - 1, side });
    } else i++;
  }
  return gutters;
}

export function buildCircuitSpline(trackId, reverse = false) {
  const def = TRACK_CATALOG.find((t) => t.id === trackId) || TRACK_CATALOG[0];
  const cps = reverse ? [...def.controlPoints].reverse() : def.controlPoints, n = cps.length, raw = [], subSteps = 32;
  for (let i = 0; i < n; i++) {
    const p0 = cps[(i - 1 + n) % n], p1 = cps[i], p2 = cps[(i + 1) % n], p3 = cps[(i + 2) % n];
    for (let j = 0; j < subSteps; j++) {
      const t = j / subSteps;
      raw.push({
        x: catmullRom(p0.x, p1.x, p2.x, p3.x, t), y: catmullRom(p0.y, p1.y, p2.y, p3.y, t),
        w: catmullRom(p0.w, p1.w, p2.w, p3.w, t), bridge: Boolean(p1.bridge || p2.bridge),
      });
    }
  }
  const cum = [0];
  let totalLen = 0;
  for (let i = 1; i <= raw.length; i++) {
    const a = raw[i - 1], b = raw[i % raw.length];
    totalLen += Math.hypot(b.x - a.x, b.y - a.y); cum.push(totalLen);
  }
  const sampleCount = Math.max(210, Math.round(totalLen / 26)), stepLen = totalLen / sampleCount, points = [];
  for (let i = 0, rawIdx = 0; i < sampleCount; i++) {
    const targetS = i * stepLen;
    while (rawIdx < raw.length - 1 && cum[rawIdx + 1] < targetS) rawIdx++;
    const frac = (targetS - cum[rawIdx]) / Math.max(0.0001, cum[rawIdx + 1] - cum[rawIdx]);
    const a = raw[rawIdx], b = raw[(rawIdx + 1) % raw.length];
    points.push({
      x: a.x + (b.x - a.x) * frac, y: a.y + (b.y - a.y) * frac,
      width: a.w + (b.w - a.w) * frac, isBridge: a.bridge || b.bridge,
      s: targetS, tx: 1, ty: 0, nx: 0, ny: 1, curvature: 0, kerbSide: 0,
    });
  }
  for (let i = 0; i < sampleCount; i++) {
    const prev = points[(i - 1 + sampleCount) % sampleCount], next = points[(i + 1) % sampleCount];
    const dx = next.x - prev.x, dy = next.y - prev.y, mag = Math.hypot(dx, dy) || 1;
    points[i].tx = dx / mag; points[i].ty = dy / mag; points[i].nx = -points[i].ty; points[i].ny = points[i].tx;
  }
  let peakHairpinIdx = 0, peakCurvAbs = 0;
  for (let i = 0; i < sampleCount; i++) {
    const prev = points[(i - 3 + sampleCount) % sampleCount], next = points[(i + 3) % sampleCount];
    const curv = (points[i].tx * (next.ty - prev.ty) - points[i].ty * (next.tx - prev.tx)) / (stepLen * 6);
    points[i].curvature = curv;
    points[i].kerbSide = Math.abs(curv) > 0.00062 ? (curv > 0 ? 1 : -1) : 0;
    if (Math.abs(curv) > peakCurvAbs) { peakCurvAbs = Math.abs(curv); peakHairpinIdx = i; }
  }
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const pt of points) { if (pt.x < minX) minX = pt.x; if (pt.x > maxX) maxX = pt.x; if (pt.y < minY) minY = pt.y; if (pt.y > maxY) maxY = pt.y; }
  let seedVal = reverse ? 9973 : 7331;
  for (let i = 0; i < def.id.length; i++) seedVal = ((seedVal * 31) ^ def.id.charCodeAt(i)) >>> 0;
  const rng = createSeededRng(seedVal), lamps = [], chevrons = [], pylons = [], trees = [], rocks = [], grandstands = [];
  const brakingZones = computeBrakingZones(points, stepLen, def.cornerNames), gutterZones = computeApexGutterZones(points);
  const hp = points[peakHairpinIdx], peakStencilPt = points[(peakHairpinIdx + 5) % sampleCount];
  const cornerStencils = [
    ...brakingZones.map((z) => ({ x: z.stencil.x, y: z.stencil.y, angle: z.stencil.angle, text: z.cornerName })),
    { x: peakStencilPt.x, y: peakStencilPt.y, angle: Math.atan2(peakStencilPt.ty, peakStencilPt.tx), text: def.id === 'kiri-no-mine' ? 'T4 · AKATSUKI DROP' : `T4 · ${(def.cornerNames && def.cornerNames[3]) || 'TOUGE APEX'}` },
  ];
  const lampInt = def.theme === 'midnight' ? 7 : def.theme === 'twilight-harbor' ? 8 : 13;
  for (let i = 0; i < sampleCount; i += lampInt) {
    const pt = points[i], side = pt.curvature ? (pt.curvature > 0 ? -1 : 1) : (i % (lampInt * 2) === 0 ? 1 : -1), off = pt.width * 0.5 + 26;
    lamps.push({ x: pt.x + pt.nx * side * off, y: pt.y + pt.ny * side * off, roadX: pt.x + pt.nx * side * (pt.width * 0.28), roadY: pt.y + pt.ny * side * (pt.width * 0.28), side, index: i });
  }
  for (let i = 0; i < sampleCount; i += 3) {
    const pt = points[i];
    if (Math.abs(pt.curvature) > 0.00112) { const os = pt.curvature > 0 ? -1 : 1, off = pt.width * 0.5 + 24; chevrons.push({ x: pt.x + pt.nx * os * off, y: pt.y + pt.ny * os * off, angle: Math.atan2(pt.ty, pt.tx), turnDir: pt.curvature > 0 ? 1 : -1 }); }
  }
  if (def.theme === 'twilight-harbor') {
    for (let i = 8; i < sampleCount; i += 18) { const pt = points[i], hs = pt.width * 0.5 + 34; pylons.push({ lx: pt.x - pt.nx * hs, ly: pt.y - pt.ny * hs, rx: pt.x + pt.nx * hs, ry: pt.y + pt.ny * hs, cx: pt.x, cy: pt.y, tx: pt.tx, ty: pt.ty, nx: pt.nx, ny: pt.ny }); }
  }
  if (def.theme === 'golden-hour' || def.theme === 'midnight') {
    for (const idx of [sampleCount - 7, sampleCount - 2, 3]) { const pt = points[(idx + sampleCount) % sampleCount], off = pt.width * 0.5 + 88; grandstands.push({ x: pt.x - pt.nx * off, y: pt.y - pt.ny * off, angle: Math.atan2(pt.ty, pt.tx), length: 126 }); }
  }
  const isClear = (x, y, m) => { for (let k = 0; k < sampleCount; k += 2) { const p = points[k], mc = p.width * 0.5 + m, dx = x - p.x, dy = y - p.y; if (dx * dx + dy * dy < mc * mc) return false; } return true; };
  if (def.theme !== 'twilight-harbor') {
    for (let i = 0; i < sampleCount; i += 2) {
      const pt = points[i];
      for (const side of [-1, 1]) {
        for (let l = 0; l < (def.theme === 'midnight' ? 3 : 2); l++) {
          if (rng() > 0.7) continue;
          const dist = pt.width * 0.5 + 56 + l * 64 + rng() * 54, jit = (rng() - 0.5) * 44, tx = pt.x + pt.nx * side * dist + pt.tx * jit, ty = pt.y + pt.ny * side * dist + pt.ty * jit;
          if (isClear(tx, ty, 44)) trees.push({ x: tx, y: ty, radius: 25 + rng() * 22, height: 20 + rng() * 24, seed: rng() * 100, kind: def.theme === 'golden-hour' ? (rng() < 0.74 ? 'sakura' : 'pine') : 'pine' });
        }
        if (rng() < 0.3) { const rd = pt.width * 0.5 + 52 + rng() * 110, rx = pt.x + pt.nx * side * rd, ry = pt.y + pt.ny * side * rd; if (isClear(rx, ry, 38)) rocks.push({ x: rx, y: ry, rx: 22 + rng() * 24, ry: 15 + rng() * 18, angle: rng() * Math.PI }); }
      }
    }
  } else {
    for (let i = 0; i < sampleCount; i += 6) {
      const pt = points[i];
      for (const side of [-1, 1]) { if (rng() > 0.5) continue; const d = pt.width * 0.5 + 145 + rng() * 210, bx = pt.x + pt.nx * side * d, by = pt.y + pt.ny * side * d; if (isClear(bx, by, 95)) rocks.push({ x: bx, y: by, rx: 14, ry: 14, angle: 0, isBuoy: true }); }
    }
  }

  const hpInside = hp.curvature >= 0 ? 1 : -1;
  const tunnelPt = points[(peakHairpinIdx + 12) % sampleCount], bridgePt = points[9 % sampleCount];
  const harborCurvePt = points[Math.floor(sampleCount * 0.585) % sampleCount];
  const toriiAnchor = def.theme === 'midnight'
    ? { x: hp.x + hp.nx * hpInside * (hp.width * 0.5 + 94), y: hp.y + hp.ny * hpInside * (hp.width * 0.5 + 94), angle: Math.atan2(hp.ty, hp.tx) } : null;
  const filteredTrees = toriiAnchor ? trees.filter((t) => Math.hypot(t.x - toriiAnchor.x, t.y - toriiAnchor.y) > 84) : trees;
  const landmarks = {
    torii: toriiAnchor,
    tunnel: def.theme === 'midnight' ? { x: tunnelPt.x, y: tunnelPt.y, tx: tunnelPt.tx, ty: tunnelPt.ty, nx: tunnelPt.nx, ny: tunnelPt.ny, width: tunnelPt.width } : null,
    footbridge: def.theme === 'golden-hour' ? { x: bridgePt.x, y: bridgePt.y, tx: bridgePt.tx, ty: bridgePt.ty, nx: bridgePt.nx, ny: bridgePt.ny, width: bridgePt.width } : null,
    lighthouse: def.theme === 'twilight-harbor' ? { x: harborCurvePt.x - harborCurvePt.nx * (harborCurvePt.width * 0.5 + 230), y: harborCurvePt.y - harborCurvePt.ny * (harborCurvePt.width * 0.5 + 230), beamTargetX: harborCurvePt.x + harborCurvePt.tx * 90, beamTargetY: harborCurvePt.y + harborCurvePt.ty * 90 } : null,
    ferry: def.theme === 'twilight-harbor' ? { x: harborCurvePt.x + harborCurvePt.nx * (harborCurvePt.width * 0.5 + 245) + harborCurvePt.tx * 45, y: harborCurvePt.y + harborCurvePt.ny * (harborCurvePt.width * 0.5 + 245) + harborCurvePt.ty * 45, angle: Math.atan2(harborCurvePt.ty, harborCurvePt.tx) - 0.38 } : null,
  };
  const startGrid = [
    { sOffset: -46, lateral: -52 }, { sOffset: -84, lateral: 52 },
    { sOffset: -146, lateral: -52 }, { sOffset: -184, lateral: 52 },
    { sOffset: -246, lateral: -52 }, { sOffset: -284, lateral: 52 },
  ];

  return {
    ...def, reverse, displayName: reverse ? `${def.name} REV` : def.name,
    points, sampleCount, stepLen, length: totalLen, peakHairpinIdx,
    bounds: { minX, maxX, minY, maxY, width: maxX - minX, height: maxY - minY },
    lamps, chevrons, pylons, trees: filteredTrees, rocks, grandstands, brakingZones, gutterZones, cornerStencils, landmarks, startGrid,
    sectors: [0.33, 0.66, 0.94],
  };
}

export const buildTrackGeometry = buildCircuitSpline;

export function sampleTrackAtS(track, rawS) {
  const len = track.length, s = ((rawS % len) + len) % len, exactIdx = s / track.stepLen;
  const i0 = Math.floor(exactIdx) % track.sampleCount, i1 = (i0 + 1) % track.sampleCount, frac = exactIdx - Math.floor(exactIdx);
  const a = track.points[i0], b = track.points[i1];
  const txRaw = a.tx + (b.tx - a.tx) * frac, tyRaw = a.ty + (b.ty - a.ty) * frac, tMag = Math.hypot(txRaw, tyRaw) || 1;
  const tx = txRaw / tMag, ty = tyRaw / tMag;
  return {
    x: a.x + (b.x - a.x) * frac, y: a.y + (b.y - a.y) * frac, tx, ty, nx: -ty, ny: tx,
    width: a.width + (b.width - a.width) * frac, curvature: a.curvature + (b.curvature - a.curvature) * frac,
    isBridge: a.isBridge || b.isBridge, s, index: i0,
  };
}

export function projectCarToTrack(track, x, y, hintIndex = -1) {
  const pts = track.points, n = track.sampleCount;
  let bestIdx = 0, bestDistSq = Infinity;
  if (hintIndex >= 0 && hintIndex < n) {
    for (let offset = -18; offset <= 18; offset++) {
      const idx = (hintIndex + offset + n) % n, p = pts[idx], d2 = (x - p.x) ** 2 + (y - p.y) ** 2;
      if (d2 < bestDistSq) { bestDistSq = d2; bestIdx = idx; }
    }
  }
  if (bestDistSq > 260 * 260) {
    for (let i = 0; i < n; i++) {
      const p = pts[i], d2 = (x - p.x) ** 2 + (y - p.y) ** 2;
      if (d2 < bestDistSq) { bestDistSq = d2; bestIdx = i; }
    }
  }
  const p = pts[bestIdx], dx = x - p.x, dy = y - p.y, rawS = p.s + dx * p.tx + dy * p.ty;
  const s = ((rawS % track.length) + track.length) % track.length;
  return {
    index: bestIdx, s, progress: s / track.length, lateral: dx * p.nx + dy * p.ny,
    tangentX: p.tx, tangentY: p.ty, normalX: p.nx, normalY: p.ny, curvature: p.curvature, width: p.width,
  };
}

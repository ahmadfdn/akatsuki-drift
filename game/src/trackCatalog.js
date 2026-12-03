// trackCatalog.js — Six original circuits (12 layouts via Forward/Reverse), distinct surface
// grip/draft/weather profiles, 150M/100M/50M braking zones, architectural landmarks, and 6-car grids.

export const TRACK_CATALOG = [
  {
    id: 'kiri-no-mine',
    name: 'KIRI-NO-MINE PASS',
    subtitle: 'Midnight Rain Hairpin Touge',
    surfaceBadge: 'WET TOUGE · HIGH DRIFT',
    theme: 'midnight',
    weather: 'rain',
    laps: 3,
    roadWidth: 238,
    gripMultiplier: 0.89,
    draftMultiplier: 1.12,
    driftBonus: 1.35,
    palette: {
      bgTop: '#070d1b', bgBottom: '#101d33', terrainBase: '#0d1626', terrainRidge: '#15253a',
      cliffDark: '#0a111e', cliffRim: '#263f5e', asphalt: '#1a2030', asphaltEdge: '#2b354a',
      asphaltGroove: '#111622', centerLine: '#f6b84c', kerbA: '#e63946', kerbB: '#f5f1e8',
      railMetal: '#a8b8cf', railPost: '#46546b', lampGlow: '#ffaa3b', accent: '#ff5252',
      foliageA: '#0e282c', foliageB: '#183e42', foliageRim: '#326a6d',
    },
    controlPoints: [
      { x: -1200, y: 840, w: 248 }, { x: -340, y: 840, w: 248 }, { x: 520, y: 840, w: 244 },
      { x: 1180, y: 740, w: 238 }, { x: 1560, y: 340, w: 234 }, { x: 1540, y: -180, w: 234 },
      { x: 1180, y: -620, w: 238 }, { x: 640, y: -820, w: 242 }, { x: 350, y: -560, w: 242 },
      { x: 470, y: -150, w: 236 }, { x: 140, y: 140, w: 234 }, { x: -380, y: -70, w: 234 },
      { x: -660, y: -580, w: 238 }, { x: -1220, y: -760, w: 238 }, { x: -1660, y: -420, w: 236 },
      { x: -1640, y: 180, w: 240 }, { x: -1540, y: 660, w: 244 },
    ],
  },
  {
    id: 'sakura-ridge',
    name: 'SAKURA RIDGE CIRCUIT',
    subtitle: 'Golden-Hour Sunlit Grand Prix',
    surfaceBadge: 'SUNLIT TARMAC · HIGH GRIP',
    theme: 'golden-hour',
    weather: 'petals',
    laps: 3,
    roadWidth: 254,
    gripMultiplier: 1.05,
    draftMultiplier: 1.15,
    driftBonus: 1.05,
    palette: {
      bgTop: '#41613f', bgBottom: '#2b4530', terrainBase: '#375637', terrainRidge: '#4c6f44',
      cliffDark: '#2a3d2d', cliffRim: '#7f9c60', asphalt: '#2c2e38', asphaltEdge: '#40424f',
      asphaltGroove: '#20222b', centerLine: '#fff3cf', kerbA: '#e03546', kerbB: '#fff6e8',
      railMetal: '#ded8ca', railPost: '#69625a', lampGlow: '#ffd178', accent: '#ff7fa6',
      foliageA: '#d45882', foliageB: '#f79fbe', foliageRim: '#ffe2ec',
    },
    controlPoints: [
      { x: -1260, y: 780, w: 262 }, { x: -320, y: 780, w: 262 }, { x: 680, y: 780, w: 258 },
      { x: 1400, y: 620, w: 248 }, { x: 1700, y: 120, w: 246 }, { x: 1440, y: -440, w: 248 },
      { x: 840, y: -760, w: 250 }, { x: 160, y: -640, w: 244 }, { x: -240, y: -250, w: 244 },
      { x: -740, y: -640, w: 248 }, { x: -1380, y: -640, w: 248 }, { x: -1740, y: -160, w: 248 },
      { x: -1640, y: 460, w: 254 },
    ],
  },
  {
    id: 'harbor-expressway',
    name: 'HARBOR EXPRESSWAY',
    subtitle: 'Twilight Coastal Suspension Bridge',
    surfaceBadge: 'COASTAL VIADUCT · SLIPSTREAM',
    theme: 'twilight-harbor',
    weather: 'breeze',
    laps: 3,
    roadWidth: 264,
    gripMultiplier: 1.02,
    draftMultiplier: 1.4,
    driftBonus: 1.12,
    palette: {
      bgTop: '#091b30', bgBottom: '#133252', terrainBase: '#0d253d', terrainRidge: '#153a5c',
      cliffDark: '#071524', cliffRim: '#2e5d85', asphalt: '#222b3a', asphaltEdge: '#364359',
      asphaltGroove: '#161d29', centerLine: '#ffca52', kerbA: '#ff5a36', kerbB: '#f4f6fa',
      railMetal: '#c2d2e5', railPost: '#4a5d75', lampGlow: '#ffb444', accent: '#38d9f5',
      foliageA: '#12293d', foliageB: '#1c3e59', foliageRim: '#3a6f94',
    },
    controlPoints: [
      { x: -1440, y: 740, w: 268, bridge: true }, { x: -460, y: 760, w: 268, bridge: true },
      { x: 580, y: 710, w: 264, bridge: true }, { x: 1420, y: 460, w: 262, bridge: true },
      { x: 1800, y: -80, w: 260, bridge: true }, { x: 1460, y: -660, w: 260, bridge: true },
      { x: 640, y: -840, w: 262, bridge: true }, { x: -160, y: -540, w: 260, bridge: true },
      { x: -960, y: -780, w: 260, bridge: true }, { x: -1700, y: -480, w: 262, bridge: true },
      { x: -1840, y: 180, w: 264, bridge: true },
    ],
  },
  {
    id: 'yukiguni-alpine',
    name: 'YUKIGUNI ALPINE PASS',
    subtitle: 'Snowlit Cedar Switchbacks',
    surfaceBadge: 'FROST RIDGE · ICE DRIFT',
    theme: 'midnight',
    weather: 'snow',
    laps: 3,
    roadWidth: 236,
    gripMultiplier: 0.84,
    draftMultiplier: 1.1,
    driftBonus: 1.42,
    palette: {
      bgTop: '#16263b', bgBottom: '#233b56', terrainBase: '#223850', terrainRidge: '#335270',
      cliffDark: '#162538', cliffRim: '#7fa8cc', asphalt: '#253142', asphaltEdge: '#435870',
      asphaltGroove: '#192230', centerLine: '#7ce8ff', kerbA: '#ff4757', kerbB: '#ffffff',
      railMetal: '#d9e8f5', railPost: '#5e7691', lampGlow: '#ffd88a', accent: '#7ce8ff',
      foliageA: '#1d444d', foliageB: '#3a6c78', foliageRim: '#dceeff',
    },
    controlPoints: [
      { x: -1180, y: 780, w: 242 }, { x: -240, y: 800, w: 242 }, { x: 740, y: 760, w: 238 },
      { x: 1460, y: 460, w: 234 }, { x: 1540, y: -160, w: 234 }, { x: 960, y: -680, w: 236 },
      { x: 320, y: -380, w: 236 }, { x: -140, y: -760, w: 238 }, { x: -1020, y: -720, w: 238 },
      { x: -1620, y: -220, w: 236 }, { x: -1580, y: 420, w: 240 },
    ],
  },
  {
    id: 'akane-caldera',
    name: 'AKANE CALDERA LOOP',
    subtitle: 'Crimson Dusk Volcanic Circuit',
    surfaceBadge: 'EMBER TARMAC · HIGH SPEED',
    theme: 'midnight',
    weather: 'embers',
    laps: 3,
    roadWidth: 250,
    gripMultiplier: 0.98,
    draftMultiplier: 1.24,
    driftBonus: 1.2,
    palette: {
      bgTop: '#1f0d14', bgBottom: '#33151d', terrainBase: '#261118', terrainRidge: '#3e1c24',
      cliffDark: '#1a0b10', cliffRim: '#8a3a3a', asphalt: '#241f28', asphaltEdge: '#3d303c',
      asphaltGroove: '#18141c', centerLine: '#ff9f43', kerbA: '#ff5238', kerbB: '#ffe9d6',
      railMetal: '#c9b4b4', railPost: '#5c4347', lampGlow: '#ff7b3b', accent: '#ff7847',
      foliageA: '#3d1c22', foliageB: '#662b2b', foliageRim: '#ff935c',
    },
    controlPoints: [
      { x: -1300, y: 760, w: 254 }, { x: -220, y: 760, w: 254 }, { x: 880, y: 720, w: 250 },
      { x: 1620, y: 260, w: 248 }, { x: 1520, y: -440, w: 248 }, { x: 760, y: -820, w: 250 },
      { x: -80, y: -560, w: 248 }, { x: -920, y: -820, w: 250 }, { x: -1680, y: -340, w: 248 },
      { x: -1680, y: 360, w: 252 },
    ],
  },
  {
    id: 'shinonome-bay',
    name: 'SHINONOME BAY RING',
    subtitle: 'Dawn Coastal Twin-Arch Viaduct',
    surfaceBadge: 'DAWN BAY · TECHNICAL',
    theme: 'twilight-harbor',
    weather: 'breeze',
    laps: 3,
    roadWidth: 256,
    gripMultiplier: 1.03,
    draftMultiplier: 1.32,
    driftBonus: 1.15,
    palette: {
      bgTop: '#11223d', bgBottom: '#1c3b5e', terrainBase: '#122945', terrainRidge: '#1d4166',
      cliffDark: '#0a182b', cliffRim: '#4a7ea8', asphalt: '#232c3d', asphaltEdge: '#3b4a63',
      asphaltGroove: '#181f2e', centerLine: '#ffd466', kerbA: '#ff4f64', kerbB: '#f7f9fc',
      railMetal: '#d0dff0', railPost: '#4f6582', lampGlow: '#ffc259', accent: '#ff9671',
      foliageA: '#163047', foliageB: '#224969', foliageRim: '#4a83b0',
    },
    controlPoints: [
      { x: -1360, y: 740, w: 260, bridge: true }, { x: -340, y: 740, w: 260, bridge: true },
      { x: 720, y: 700, w: 256, bridge: true }, { x: 1520, y: 360, w: 256, bridge: true },
      { x: 1640, y: -320, w: 254, bridge: true }, { x: 960, y: -780, w: 256, bridge: true },
      { x: 180, y: -380, w: 254, bridge: true }, { x: -580, y: -780, w: 256, bridge: true },
      { x: -1460, y: -540, w: 256, bridge: true }, { x: -1760, y: 160, w: 258, bridge: true },
    ],
  },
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

export function computeBrakingZones(points, stepLen) {
  const n = points.length, zones = [];
  let cooldown = 0;
  for (let i = 0; i < n; i++) {
    if (cooldown > 0) { cooldown--; continue; }
    const p = points[i], ahead = points[(i + 7) % n];
    if (Math.abs(p.curvature) < 0.0008 && Math.abs(ahead.curvature) > 0.00145) {
      const turnSide = ahead.curvature > 0 ? 1 : -1, outerSide = -turnSide;
      const boards = [{ label: '150M', idx: (i - 3 + n) % n }, { label: '100M', idx: i }, { label: '50M', idx: (i + 3) % n }].map((b) => {
        const bp = points[b.idx];
        return {
          label: b.label, x: bp.x + bp.nx * outerSide * (bp.width * 0.5 + 34), y: bp.y + bp.ny * outerSide * (bp.width * 0.5 + 34),
          roadX: bp.x, roadY: bp.y, angle: Math.atan2(bp.ty, bp.tx), tx: bp.tx, ty: bp.ty, nx: bp.nx, ny: bp.ny,
        };
      });
      zones.push({ startIndex: i, apexIndex: (i + 8) % n, turnSide, outerSide, boards, stepLen });
      cooldown = 18;
    }
  }
  return zones;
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
    const prev = points[(i - 2 + sampleCount) % sampleCount];
    const next = points[(i + 2) % sampleCount];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const mag = Math.hypot(dx, dy) || 1;
    points[i].tx = dx / mag;
    points[i].ty = dy / mag;
    points[i].nx = -points[i].ty;
    points[i].ny = points[i].tx;
  }

  let peakHairpinIdx = 0;
  let peakCurvAbs = 0;
  for (let i = 0; i < sampleCount; i++) {
    const prev = points[(i - 3 + sampleCount) % sampleCount];
    const next = points[(i + 3) % sampleCount];
    const curv = (points[i].tx * (next.ty - prev.ty) - points[i].ty * (next.tx - prev.tx)) / (stepLen * 6);
    points[i].curvature = curv;
    points[i].kerbSide = Math.abs(curv) > 0.00062 ? (curv > 0 ? 1 : -1) : 0;
    if (Math.abs(curv) > peakCurvAbs) {
      peakCurvAbs = Math.abs(curv);
      peakHairpinIdx = i;
    }
  }

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const pt of points) {
    if (pt.x < minX) minX = pt.x;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.y < minY) minY = pt.y;
    if (pt.y > maxY) maxY = pt.y;
  }

  let seedVal = reverse ? 9973 : 7331;
  for (let i = 0; i < def.id.length; i++) seedVal = ((seedVal * 31) ^ def.id.charCodeAt(i)) >>> 0;
  const rng = createSeededRng(seedVal);

  const lamps = [], chevrons = [], pylons = [], trees = [], rocks = [], grandstands = [];
  const brakingZones = computeBrakingZones(points, stepLen);

  const lampInterval = def.theme === 'midnight' ? 7 : def.theme === 'twilight-harbor' ? 8 : 13;
  for (let i = 0; i < sampleCount; i += lampInterval) {
    const pt = points[i];
    const side = pt.curvature !== 0 ? (pt.curvature > 0 ? -1 : 1) : (i % (lampInterval * 2) === 0 ? 1 : -1);
    const offset = pt.width * 0.5 + 26;
    lamps.push({
      x: pt.x + pt.nx * side * offset, y: pt.y + pt.ny * side * offset,
      roadX: pt.x + pt.nx * side * (pt.width * 0.28), roadY: pt.y + pt.ny * side * (pt.width * 0.28),
      side, index: i,
    });
  }

  for (let i = 0; i < sampleCount; i += 3) {
    const pt = points[i];
    if (Math.abs(pt.curvature) > 0.00112) {
      const outerSide = pt.curvature > 0 ? -1 : 1;
      const offset = pt.width * 0.5 + 24;
      chevrons.push({
        x: pt.x + pt.nx * outerSide * offset, y: pt.y + pt.ny * outerSide * offset,
        angle: Math.atan2(pt.ty, pt.tx), turnDir: pt.curvature > 0 ? 1 : -1,
      });
    }
  }

  if (def.theme === 'twilight-harbor') {
    for (let i = 8; i < sampleCount; i += 18) {
      const pt = points[i];
      const halfSpan = pt.width * 0.5 + 34;
      pylons.push({
        lx: pt.x - pt.nx * halfSpan, ly: pt.y - pt.ny * halfSpan,
        rx: pt.x + pt.nx * halfSpan, ry: pt.y + pt.ny * halfSpan,
        cx: pt.x, cy: pt.y, tx: pt.tx, ty: pt.ty, nx: pt.nx, ny: pt.ny,
      });
    }
  }

  if (def.theme === 'golden-hour' || def.theme === 'midnight') {
    for (const idx of [sampleCount - 7, sampleCount - 2, 3]) {
      const pt = points[(idx + sampleCount) % sampleCount];
      const offset = pt.width * 0.5 + 88;
      grandstands.push({ x: pt.x - pt.nx * offset, y: pt.y - pt.ny * offset, angle: Math.atan2(pt.ty, pt.tx), length: 126 });
    }
  }

  const isClearOfTrack = (x, y, margin) => {
    for (let k = 0; k < sampleCount; k += 2) {
      const p = points[k];
      const minClear = p.width * 0.5 + margin;
      const dx = x - p.x;
      const dy = y - p.y;
      if (dx * dx + dy * dy < minClear * minClear) return false;
    }
    return true;
  };

  if (def.theme !== 'twilight-harbor') {
    for (let i = 0; i < sampleCount; i += 2) {
      const pt = points[i];
      for (const side of [-1, 1]) {
        const layers = def.theme === 'midnight' ? 3 : 2;
        for (let l = 0; l < layers; l++) {
          if (rng() > 0.7) continue;
          const dist = pt.width * 0.5 + 56 + l * 64 + rng() * 54;
          const jitter = (rng() - 0.5) * 44;
          const tx = pt.x + pt.nx * side * dist + pt.tx * jitter;
          const ty = pt.y + pt.ny * side * dist + pt.ty * jitter;
          if (!isClearOfTrack(tx, ty, 44)) continue;
          trees.push({
            x: tx, y: ty, radius: 25 + rng() * 22, height: 20 + rng() * 24, seed: rng() * 100,
            kind: def.theme === 'golden-hour' ? (rng() < 0.74 ? 'sakura' : 'pine') : 'pine',
          });
        }
        if (rng() < 0.3) {
          const rDist = pt.width * 0.5 + 52 + rng() * 110;
          const rx = pt.x + pt.nx * side * rDist;
          const ry = pt.y + pt.ny * side * rDist;
          if (isClearOfTrack(rx, ry, 38)) {
            rocks.push({ x: rx, y: ry, rx: 22 + rng() * 24, ry: 15 + rng() * 18, angle: rng() * Math.PI });
          }
        }
      }
    }
  } else {
    for (let i = 0; i < sampleCount; i += 6) {
      const pt = points[i];
      for (const side of [-1, 1]) {
        if (rng() > 0.5) continue;
        const dist = pt.width * 0.5 + 145 + rng() * 210;
        const bx = pt.x + pt.nx * side * dist;
        const by = pt.y + pt.ny * side * dist;
        if (isClearOfTrack(bx, by, 95)) rocks.push({ x: bx, y: by, rx: 14, ry: 14, angle: 0, isBuoy: true });
      }
    }
  }

  const hp = points[peakHairpinIdx];
  const hpInside = hp.curvature >= 0 ? 1 : -1;
  const tunnelPt = points[(peakHairpinIdx + 12) % sampleCount];
  const bridgePt = points[9 % sampleCount];
  const harborCurvePt = points[Math.floor(sampleCount * 0.585) % sampleCount];

  const toriiAnchor = def.theme === 'midnight'
    ? { x: hp.x + hp.nx * hpInside * (hp.width * 0.5 + 94), y: hp.y + hp.ny * hpInside * (hp.width * 0.5 + 94), angle: Math.atan2(hp.ty, hp.tx) }
    : null;
  const filteredTrees = toriiAnchor
    ? trees.filter((t) => Math.hypot(t.x - toriiAnchor.x, t.y - toriiAnchor.y) > 84)
    : trees;

  const landmarks = {
    torii: toriiAnchor,
    tunnel: def.theme === 'midnight' ? { x: tunnelPt.x, y: tunnelPt.y, tx: tunnelPt.tx, ty: tunnelPt.ty, nx: tunnelPt.nx, ny: tunnelPt.ny, width: tunnelPt.width } : null,
    footbridge: def.theme === 'golden-hour' ? { x: bridgePt.x, y: bridgePt.y, tx: bridgePt.tx, ty: bridgePt.ty, nx: bridgePt.nx, ny: bridgePt.ny, width: bridgePt.width } : null,
    lighthouse: def.theme === 'twilight-harbor'
      ? { x: harborCurvePt.x - harborCurvePt.nx * (harborCurvePt.width * 0.5 + 230), y: harborCurvePt.y - harborCurvePt.ny * (harborCurvePt.width * 0.5 + 230), beamTargetX: harborCurvePt.x + harborCurvePt.tx * 90, beamTargetY: harborCurvePt.y + harborCurvePt.ty * 90 }
      : null,
    ferry: def.theme === 'twilight-harbor'
      ? { x: harborCurvePt.x + harborCurvePt.nx * (harborCurvePt.width * 0.5 + 245) + harborCurvePt.tx * 45, y: harborCurvePt.y + harborCurvePt.ny * (harborCurvePt.width * 0.5 + 245) + harborCurvePt.ty * 45, angle: Math.atan2(harborCurvePt.ty, harborCurvePt.tx) - 0.38 }
      : null,
  };

  const startGrid = [
    { sOffset: -46, lateral: -52 }, { sOffset: -84, lateral: 52 },
    { sOffset: -146, lateral: -52 }, { sOffset: -184, lateral: 52 },
    { sOffset: -246, lateral: -52 }, { sOffset: -284, lateral: 52 },
  ];

  return {
    ...def,
    reverse,
    displayName: reverse ? `${def.name} REV` : def.name,
    points, sampleCount, stepLen, length: totalLen, peakHairpinIdx,
    bounds: { minX, maxX, minY, maxY, width: maxX - minX, height: maxY - minY },
    lamps, chevrons, pylons, trees: filteredTrees, rocks, grandstands, brakingZones, landmarks, startGrid,
    sectors: [0.33, 0.66, 0.94],
  };
}

export const buildTrackGeometry = buildCircuitSpline;

export function sampleTrackAtS(track, rawS) {
  const len = track.length;
  const s = ((rawS % len) + len) % len;
  const exactIdx = s / track.stepLen;
  const i0 = Math.floor(exactIdx) % track.sampleCount;
  const i1 = (i0 + 1) % track.sampleCount;
  const frac = exactIdx - Math.floor(exactIdx);
  const a = track.points[i0];
  const b = track.points[i1];
  const txRaw = a.tx + (b.tx - a.tx) * frac;
  const tyRaw = a.ty + (b.ty - a.ty) * frac;
  const tMag = Math.hypot(txRaw, tyRaw) || 1;
  const tx = txRaw / tMag;
  const ty = tyRaw / tMag;
  return {
    x: a.x + (b.x - a.x) * frac, y: a.y + (b.y - a.y) * frac,
    tx, ty, nx: -ty, ny: tx,
    width: a.width + (b.width - a.width) * frac,
    curvature: a.curvature + (b.curvature - a.curvature) * frac,
    isBridge: a.isBridge || b.isBridge, s, index: i0,
  };
}

export function projectCarToTrack(track, x, y, hintIndex = -1) {
  const pts = track.points;
  const n = track.sampleCount;
  let bestIdx = 0;
  let bestDistSq = Infinity;
  if (hintIndex >= 0 && hintIndex < n) {
    for (let offset = -18; offset <= 18; offset++) {
      const idx = (hintIndex + offset + n) % n;
      const p = pts[idx];
      const d2 = (x - p.x) ** 2 + (y - p.y) ** 2;
      if (d2 < bestDistSq) { bestDistSq = d2; bestIdx = idx; }
    }
  }
  if (bestDistSq > 260 * 260) {
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const d2 = (x - p.x) ** 2 + (y - p.y) ** 2;
      if (d2 < bestDistSq) { bestDistSq = d2; bestIdx = i; }
    }
  }
  const p = pts[bestIdx];
  const dx = x - p.x;
  const dy = y - p.y;
  const rawS = p.s + dx * p.tx + dy * p.ty;
  const s = ((rawS % track.length) + track.length) % track.length;
  return {
    index: bestIdx, s, progress: s / track.length, lateral: dx * p.nx + dy * p.ny,
    tangentX: p.tx, tangentY: p.ty, normalX: p.nx, normalY: p.ny, curvature: p.curvature, width: p.width,
  };
}

export const projectOntoTrack = projectCarToTrack;

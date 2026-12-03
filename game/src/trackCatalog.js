// trackCatalog.js — Three memorable original circuits with Catmull-Rom closed splines,
// surface grip/draft profiles, 150M/100M/50M braking zones, architectural landmarks, and 6-car grids.

export const TRACK_CATALOG = [
  {
    id: 'kiri-no-mine',
    name: 'KIRI-NO-MINE PASS',
    subtitle: 'Midnight Moonlit Hairpin Touge',
    surfaceBadge: 'DAMP TOUGE · HIGH DRIFT',
    theme: 'midnight',
    laps: 3,
    roadWidth: 238,
    gripMultiplier: 0.91,
    draftMultiplier: 1.12,
    driftBonus: 1.3,
    palette: {
      bgTop: '#070d1b',
      bgBottom: '#101d33',
      terrainBase: '#0d1626',
      terrainRidge: '#15253a',
      cliffDark: '#0a111e',
      cliffRim: '#263f5e',
      asphalt: '#1c2231',
      asphaltEdge: '#2d364a',
      asphaltGroove: '#131824',
      centerLine: '#f6b84c',
      kerbA: '#e63946',
      kerbB: '#f5f1e8',
      railMetal: '#a8b8cf',
      railPost: '#46546b',
      lampGlow: '#ffaa3b',
      accent: '#ff5252',
      foliageA: '#0e282c',
      foliageB: '#183e42',
      foliageRim: '#326a6d',
    },
    // Memorable mountain switchback silhouette featuring a dramatic 180-degree Akatsuki Hairpin
    // framed by a cliffside vermilion Torii gate and illuminated tunnel portal.
    controlPoints: [
      { x: -1200, y: 840, w: 248 },
      { x: -340, y: 840, w: 248 },
      { x: 520, y: 840, w: 244 },
      { x: 1180, y: 740, w: 238 },
      { x: 1560, y: 340, w: 234 },
      { x: 1540, y: -180, w: 234 },
      { x: 1180, y: -620, w: 238 },
      { x: 640, y: -820, w: 242 },
      // Signature tight 180-degree Akatsuki Hairpin U-turn
      { x: 350, y: -560, w: 242 },
      { x: 470, y: -150, w: 236 },
      { x: 140, y: 140, w: 234 },
      { x: -380, y: -70, w: 234 },
      { x: -660, y: -580, w: 238 },
      { x: -1220, y: -760, w: 238 },
      { x: -1660, y: -420, w: 236 },
      { x: -1640, y: 180, w: 240 },
      { x: -1540, y: 660, w: 244 },
    ],
  },
  {
    id: 'sakura-ridge',
    name: 'SAKURA RIDGE CIRCUIT',
    subtitle: 'Golden-Hour Sunlit Grand Prix',
    surfaceBadge: 'SUNLIT TARMAC · HIGH GRIP',
    theme: 'golden-hour',
    laps: 3,
    roadWidth: 254,
    gripMultiplier: 1.04,
    draftMultiplier: 1.15,
    driftBonus: 1.05,
    palette: {
      bgTop: '#41613f',
      bgBottom: '#2b4530',
      terrainBase: '#375637',
      terrainRidge: '#4c6f44',
      cliffDark: '#2a3d2d',
      cliffRim: '#7f9c60',
      asphalt: '#2c2e38',
      asphaltEdge: '#40424f',
      asphaltGroove: '#20222b',
      centerLine: '#fff3cf',
      kerbA: '#e03546',
      kerbB: '#fff6e8',
      railMetal: '#ded8ca',
      railPost: '#69625a',
      lampGlow: '#ffd178',
      accent: '#ff7fa6',
      foliageA: '#d45882',
      foliageB: '#f79fbe',
      foliageRim: '#ffe2ec',
    },
    controlPoints: [
      { x: -1260, y: 780, w: 262 },
      { x: -320, y: 780, w: 262 },
      { x: 680, y: 780, w: 258 },
      { x: 1400, y: 620, w: 248 },
      { x: 1700, y: 120, w: 246 },
      { x: 1440, y: -440, w: 248 },
      { x: 840, y: -760, w: 250 },
      { x: 160, y: -640, w: 244 },
      { x: -240, y: -250, w: 244 },
      { x: -740, y: -640, w: 248 },
      { x: -1380, y: -640, w: 248 },
      { x: -1740, y: -160, w: 248 },
      { x: -1640, y: 460, w: 254 },
    ],
  },
  {
    id: 'harbor-expressway',
    name: 'HARBOR EXPRESSWAY',
    subtitle: 'Twilight Coastal Suspension Bridge',
    surfaceBadge: 'COASTAL VIADUCT · SLIPSTREAM',
    theme: 'twilight-harbor',
    laps: 3,
    roadWidth: 264,
    gripMultiplier: 1.02,
    draftMultiplier: 1.38,
    driftBonus: 1.12,
    palette: {
      bgTop: '#091b30',
      bgBottom: '#133252',
      terrainBase: '#0d253d',
      terrainRidge: '#153a5c',
      cliffDark: '#071524',
      cliffRim: '#2e5d85',
      asphalt: '#222b3a',
      asphaltEdge: '#364359',
      asphaltGroove: '#161d29',
      centerLine: '#ffca52',
      kerbA: '#ff5a36',
      kerbB: '#f4f6fa',
      railMetal: '#c2d2e5',
      railPost: '#4a5d75',
      lampGlow: '#ffb444',
      accent: '#38d9f5',
      foliageA: '#12293d',
      foliageB: '#1c3e59',
      foliageRim: '#3a6f94',
    },
    controlPoints: [
      { x: -1440, y: 740, w: 268, bridge: true },
      { x: -460, y: 760, w: 268, bridge: true },
      { x: 580, y: 710, w: 264, bridge: true },
      { x: 1420, y: 460, w: 262, bridge: true },
      { x: 1800, y: -80, w: 260, bridge: true },
      { x: 1460, y: -660, w: 260, bridge: true },
      { x: 640, y: -840, w: 262, bridge: true },
      { x: -160, y: -540, w: 260, bridge: true },
      { x: -960, y: -780, w: 260, bridge: true },
      { x: -1700, y: -480, w: 262, bridge: true },
      { x: -1840, y: 180, w: 264, bridge: true },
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
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
}

export function computeBrakingZones(points, stepLen) {
  const n = points.length;
  const zones = [];
  let cooldown = 0;

  for (let i = 0; i < n; i++) {
    if (cooldown > 0) {
      cooldown--;
      continue;
    }
    const p = points[i];
    const ahead = points[(i + 7) % n];
    if (Math.abs(p.curvature) < 0.0008 && Math.abs(ahead.curvature) > 0.00145) {
      const turnSide = ahead.curvature > 0 ? 1 : -1;
      const outerSide = -turnSide;
      const boards = [
        { label: '150M', idx: (i - 3 + n) % n },
        { label: '100M', idx: i },
        { label: '50M', idx: (i + 3) % n },
      ].map((b) => {
        const bp = points[b.idx];
        return {
          label: b.label,
          x: bp.x + bp.nx * outerSide * (bp.width * 0.5 + 34),
          y: bp.y + bp.ny * outerSide * (bp.width * 0.5 + 34),
          roadX: bp.x,
          roadY: bp.y,
          angle: Math.atan2(bp.ty, bp.tx),
          tx: bp.tx,
          ty: bp.ty,
          nx: bp.nx,
          ny: bp.ny,
        };
      });
      zones.push({ startIndex: i, apexIndex: (i + 8) % n, turnSide, outerSide, boards, stepLen });
      cooldown = 18;
    }
  }
  return zones;
}

export function buildCircuitSpline(trackId) {
  const def = TRACK_CATALOG.find((t) => t.id === trackId) || TRACK_CATALOG[0];
  const cps = def.controlPoints;
  const n = cps.length;

  const raw = [];
  const subSteps = 32;
  for (let i = 0; i < n; i++) {
    const p0 = cps[(i - 1 + n) % n];
    const p1 = cps[i];
    const p2 = cps[(i + 1) % n];
    const p3 = cps[(i + 2) % n];
    for (let j = 0; j < subSteps; j++) {
      const t = j / subSteps;
      raw.push({
        x: catmullRom(p0.x, p1.x, p2.x, p3.x, t),
        y: catmullRom(p0.y, p1.y, p2.y, p3.y, t),
        w: catmullRom(p0.w, p1.w, p2.w, p3.w, t),
        bridge: Boolean(p1.bridge || p2.bridge),
      });
    }
  }

  const cum = [0];
  let totalLen = 0;
  for (let i = 1; i <= raw.length; i++) {
    const a = raw[i - 1];
    const b = raw[i % raw.length];
    totalLen += Math.hypot(b.x - a.x, b.y - a.y);
    cum.push(totalLen);
  }

  const sampleCount = Math.max(210, Math.round(totalLen / 26));
  const stepLen = totalLen / sampleCount;
  const points = [];
  let rawIdx = 0;
  for (let i = 0; i < sampleCount; i++) {
    const targetS = i * stepLen;
    while (rawIdx < raw.length - 1 && cum[rawIdx + 1] < targetS) rawIdx++;
    const segLen = Math.max(0.0001, cum[rawIdx + 1] - cum[rawIdx]);
    const frac = (targetS - cum[rawIdx]) / segLen;
    const a = raw[rawIdx];
    const b = raw[(rawIdx + 1) % raw.length];
    points.push({
      x: a.x + (b.x - a.x) * frac,
      y: a.y + (b.y - a.y) * frac,
      width: a.w + (b.w - a.w) * frac,
      isBridge: a.bridge || b.bridge,
      s: targetS,
      tx: 1,
      ty: 0,
      nx: 0,
      ny: 1,
      curvature: 0,
      kerbSide: 0,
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
    const dtx = next.tx - prev.tx;
    const dty = next.ty - prev.ty;
    const curv = (points[i].tx * dty - points[i].ty * dtx) / (stepLen * 6);
    points[i].curvature = curv;
    points[i].kerbSide = Math.abs(curv) > 0.00062 ? (curv > 0 ? 1 : -1) : 0;
    if (Math.abs(curv) > peakCurvAbs) {
      peakCurvAbs = Math.abs(curv);
      peakHairpinIdx = i;
    }
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const pt of points) {
    if (pt.x < minX) minX = pt.x;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.y < minY) minY = pt.y;
    if (pt.y > maxY) maxY = pt.y;
  }

  let seedVal = 7331;
  for (let i = 0; i < def.id.length; i++) {
    seedVal = ((seedVal * 31) ^ def.id.charCodeAt(i)) >>> 0;
  }
  const rng = createSeededRng(seedVal);

  const lamps = [];
  const chevrons = [];
  const pylons = [];
  const trees = [];
  const rocks = [];
  const grandstands = [];
  const brakingZones = computeBrakingZones(points, stepLen);

  const lampInterval = def.theme === 'midnight' ? 7 : def.theme === 'twilight-harbor' ? 8 : 13;
  for (let i = 0; i < sampleCount; i += lampInterval) {
    const pt = points[i];
    const side = pt.curvature !== 0 ? (pt.curvature > 0 ? -1 : 1) : (i % (lampInterval * 2) === 0 ? 1 : -1);
    const offset = pt.width * 0.5 + 26;
    lamps.push({
      x: pt.x + pt.nx * side * offset,
      y: pt.y + pt.ny * side * offset,
      roadX: pt.x + pt.nx * side * (pt.width * 0.28),
      roadY: pt.y + pt.ny * side * (pt.width * 0.28),
      side,
      index: i,
    });
  }

  for (let i = 0; i < sampleCount; i += 3) {
    const pt = points[i];
    if (Math.abs(pt.curvature) > 0.00112) {
      const outerSide = pt.curvature > 0 ? -1 : 1;
      const offset = pt.width * 0.5 + 24;
      chevrons.push({
        x: pt.x + pt.nx * outerSide * offset,
        y: pt.y + pt.ny * outerSide * offset,
        angle: Math.atan2(pt.ty, pt.tx),
        turnDir: pt.curvature > 0 ? 1 : -1,
      });
    }
  }

  if (def.theme === 'twilight-harbor') {
    for (let i = 8; i < sampleCount; i += 18) {
      const pt = points[i];
      const halfSpan = pt.width * 0.5 + 34;
      pylons.push({
        lx: pt.x - pt.nx * halfSpan,
        ly: pt.y - pt.ny * halfSpan,
        rx: pt.x + pt.nx * halfSpan,
        ry: pt.y + pt.ny * halfSpan,
        cx: pt.x,
        cy: pt.y,
        tx: pt.tx,
        ty: pt.ty,
        nx: pt.nx,
        ny: pt.ny,
      });
    }
  }

  if (def.theme === 'golden-hour' || def.theme === 'midnight') {
    const standIndices = [sampleCount - 7, sampleCount - 2, 3];
    for (const idx of standIndices) {
      const pt = points[(idx + sampleCount) % sampleCount];
      const side = -1;
      const offset = pt.width * 0.5 + 88;
      grandstands.push({
        x: pt.x + pt.nx * side * offset,
        y: pt.y + pt.ny * side * offset,
        angle: Math.atan2(pt.ty, pt.tx),
        length: 126,
      });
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
            x: tx,
            y: ty,
            radius: 25 + rng() * 22,
            height: 20 + rng() * 24,
            seed: rng() * 100,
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
        if (!isClearOfTrack(bx, by, 95)) continue;
        rocks.push({ x: bx, y: by, rx: 14, ry: 14, angle: 0, isBuoy: true });
      }
    }
  }

  // Signature architectural landmark anchors per track
  const hp = points[peakHairpinIdx];
  const hpInside = hp.curvature >= 0 ? 1 : -1;
  const tunnelPt = points[(peakHairpinIdx + 12) % sampleCount];
  const bridgePt = points[9 % sampleCount];
  const harborCurvePt = points[Math.floor(sampleCount * 0.585) % sampleCount];

  const toriiAnchor = def.theme === 'midnight'
    ? {
        x: hp.x + hp.nx * hpInside * (hp.width * 0.5 + 94),
        y: hp.y + hp.ny * hpInside * (hp.width * 0.5 + 94),
        angle: Math.atan2(hp.ty, hp.tx),
      }
    : null;

  // Keep a clean illuminated shrine clearing around the mountain Torii gate
  const filteredTrees = toriiAnchor
    ? trees.filter((t) => Math.hypot(t.x - toriiAnchor.x, t.y - toriiAnchor.y) > 84)
    : trees;

  const landmarks = {
    torii: toriiAnchor,
    tunnel: def.theme === 'midnight'
      ? {
          x: tunnelPt.x,
          y: tunnelPt.y,
          tx: tunnelPt.tx,
          ty: tunnelPt.ty,
          nx: tunnelPt.nx,
          ny: tunnelPt.ny,
          width: tunnelPt.width,
        }
      : null,
    footbridge: def.theme === 'golden-hour'
      ? {
          x: bridgePt.x,
          y: bridgePt.y,
          tx: bridgePt.tx,
          ty: bridgePt.ty,
          nx: bridgePt.nx,
          ny: bridgePt.ny,
          width: bridgePt.width,
        }
      : null,
    lighthouse: def.theme === 'twilight-harbor'
      ? {
          x: harborCurvePt.x - harborCurvePt.nx * (harborCurvePt.width * 0.5 + 230),
          y: harborCurvePt.y - harborCurvePt.ny * (harborCurvePt.width * 0.5 + 230),
          beamTargetX: harborCurvePt.x + harborCurvePt.tx * 90,
          beamTargetY: harborCurvePt.y + harborCurvePt.ty * 90,
        }
      : null,
    ferry: def.theme === 'twilight-harbor'
      ? {
          x: harborCurvePt.x + harborCurvePt.nx * (harborCurvePt.width * 0.5 + 245) + harborCurvePt.tx * 45,
          y: harborCurvePt.y + harborCurvePt.ny * (harborCurvePt.width * 0.5 + 245) + harborCurvePt.ty * 45,
          angle: Math.atan2(harborCurvePt.ty, harborCurvePt.tx) - 0.38,
        }
      : null,
  };

  // 6-car staggered pole grid behind Start/Finish line (s = 0)
  const startGrid = [
    { sOffset: -46, lateral: -52 },
    { sOffset: -84, lateral: 52 },
    { sOffset: -146, lateral: -52 },
    { sOffset: -184, lateral: 52 },
    { sOffset: -246, lateral: -52 },
    { sOffset: -284, lateral: 52 },
  ];

  return {
    ...def,
    points,
    sampleCount,
    stepLen,
    length: totalLen,
    peakHairpinIdx,
    bounds: { minX, maxX, minY, maxY, width: maxX - minX, height: maxY - minY },
    lamps,
    chevrons,
    pylons,
    trees: filteredTrees,
    rocks,
    grandstands,
    brakingZones,
    landmarks,
    startGrid,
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
    x: a.x + (b.x - a.x) * frac,
    y: a.y + (b.y - a.y) * frac,
    tx,
    ty,
    nx: -ty,
    ny: tx,
    width: a.width + (b.width - a.width) * frac,
    curvature: a.curvature + (b.curvature - a.curvature) * frac,
    isBridge: a.isBridge || b.isBridge,
    s,
    index: i0,
  };
}

export function projectCarToTrack(track, x, y, hintIndex = -1) {
  const pts = track.points;
  const n = track.sampleCount;
  let bestIdx = 0;
  let bestDistSq = Infinity;

  if (hintIndex >= 0 && hintIndex < n) {
    const win = 18;
    for (let offset = -win; offset <= win; offset++) {
      const idx = (hintIndex + offset + n) % n;
      const p = pts[idx];
      const dx = x - p.x;
      const dy = y - p.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestDistSq) {
        bestDistSq = d2;
        bestIdx = idx;
      }
    }
  }

  if (bestDistSq > 260 * 260) {
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const dx = x - p.x;
      const dy = y - p.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestDistSq) {
        bestDistSq = d2;
        bestIdx = i;
      }
    }
  }

  const p = pts[bestIdx];
  const dx = x - p.x;
  const dy = y - p.y;
  const along = dx * p.tx + dy * p.ty;
  const lateral = dx * p.nx + dy * p.ny;
  const rawS = p.s + along;
  const s = ((rawS % track.length) + track.length) % track.length;

  return {
    index: bestIdx,
    s,
    progress: s / track.length,
    lateral,
    tangentX: p.tx,
    tangentY: p.ty,
    normalX: p.nx,
    normalY: p.ny,
    curvature: p.curvature,
    width: p.width,
  };
}

export const projectOntoTrack = projectCarToTrack;

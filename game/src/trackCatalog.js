// trackCatalog.js — Three original circuits with Catmull-Rom closed spline geometry,
// banked hairpins, red-and-white kerbs, guardrails, streetlamps, scenery, and sector gates.

export const TRACK_CATALOG = [
  {
    id: 'kiri-no-mine',
    name: 'KIRI-NO-MINE PASS',
    subtitle: 'Midnight Moonlit Hairpin Touge',
    theme: 'midnight',
    laps: 3,
    roadWidth: 236,
    gripMultiplier: 0.94,
    heroHairpinProgress: 0.315,
    finishCameraOffset: 0.0,
    palette: {
      bgTop: '#080e1c',
      bgBottom: '#101c30',
      terrainBase: '#0e1726',
      terrainRidge: '#152438',
      cliffDark: '#0a111c',
      cliffRim: '#233852',
      asphalt: '#1e2433',
      asphaltEdge: '#2c3447',
      asphaltGroove: '#151a26',
      centerLine: '#f6b84c',
      kerbA: '#e63946',
      kerbB: '#f4f0e6',
      railMetal: '#9fb0c7',
      railPost: '#46546b',
      lampGlow: '#ffaa3b',
      accent: '#ff5252',
      foliageA: '#0f272b',
      foliageB: '#183a3e',
      foliageRim: '#2e5d61',
      ambientMist: 'rgba(130, 175, 225, 0.08)',
    },
    // Memorable mountain-pass silhouette with sweeping uphill straight,
    // signature tight Akatsuki Hairpin, flowing S-switchbacks, and return canyon bend.
    controlPoints: [
      { x: -1150, y: 820, w: 244 },
      { x: -350, y: 820, w: 244 },
      { x: 480, y: 820, w: 242 },
      { x: 1120, y: 740, w: 236 },
      { x: 1520, y: 380, w: 232 },
      { x: 1560, y: -120, w: 230 },
      { x: 1240, y: -560, w: 236 },
      { x: 740, y: -760, w: 242 },
      // Signature tight 180-degree Akatsuki Hairpin at north-east apex
      { x: 420, y: -560, w: 240 },
      { x: 520, y: -160, w: 232 },
      { x: 180, y: 120, w: 232 },
      { x: -340, y: -80, w: 232 },
      { x: -640, y: -560, w: 236 },
      { x: -1180, y: -740, w: 236 },
      { x: -1640, y: -420, w: 234 },
      { x: -1620, y: 160, w: 236 },
      { x: -1520, y: 640, w: 240 },
    ],
  },
  {
    id: 'sakura-ridge',
    name: 'SAKURA RIDGE CIRCUIT',
    subtitle: 'Golden-Hour Sunlit Mountain Circuit',
    theme: 'golden-hour',
    laps: 3,
    roadWidth: 248,
    gripMultiplier: 1.0,
    heroHairpinProgress: 0.42,
    finishCameraOffset: 0.0,
    palette: {
      bgTop: '#3e5c3e',
      bgBottom: '#2d4732',
      terrainBase: '#385738',
      terrainRidge: '#4a6b43',
      cliffDark: '#2a3d2d',
      cliffRim: '#75915b',
      asphalt: '#2c2d36',
      asphaltEdge: '#3e3f4b',
      asphaltGroove: '#21222b',
      centerLine: '#fff2cc',
      kerbA: '#e03546',
      kerbB: '#fff6e8',
      railMetal: '#d9d4c7',
      railPost: '#69625a',
      lampGlow: '#ffd178',
      accent: '#ff85a8',
      foliageA: '#d9628b',
      foliageB: '#f7a1be',
      foliageRim: '#ffe0eb',
      ambientMist: 'rgba(255, 198, 122, 0.10)',
    },
    // Sweeping sunlit ridge GP with long grandstand start straight, wide cherry sweepers,
    // temple hairpin, and fast downhill chicane.
    controlPoints: [
      { x: -1200, y: 760, w: 256 },
      { x: -300, y: 760, w: 256 },
      { x: 640, y: 760, w: 252 },
      { x: 1360, y: 620, w: 244 },
      { x: 1680, y: 140, w: 242 },
      { x: 1420, y: -420, w: 244 },
      { x: 840, y: -740, w: 246 },
      { x: 160, y: -640, w: 240 },
      { x: -240, y: -260, w: 240 },
      { x: -720, y: -620, w: 244 },
      { x: -1360, y: -640, w: 244 },
      { x: -1720, y: -180, w: 244 },
      { x: -1620, y: 440, w: 250 },
    ],
  },
  {
    id: 'harbor-expressway',
    name: 'HARBOR EXPRESSWAY',
    subtitle: 'Twilight Coastal Bridge & Viaduct',
    theme: 'twilight-harbor',
    laps: 3,
    roadWidth: 258,
    gripMultiplier: 1.03,
    heroHairpinProgress: 0.24,
    finishCameraOffset: 0.0,
    palette: {
      bgTop: '#0a1c30',
      bgBottom: '#13304d',
      terrainBase: '#0d243b',
      terrainRidge: '#153859',
      cliffDark: '#071524',
      cliffRim: '#2e5d85',
      asphalt: '#222a38',
      asphaltEdge: '#354154',
      asphaltGroove: '#171d29',
      centerLine: '#ffca52',
      kerbA: '#ff5a36',
      kerbB: '#f4f6fa',
      railMetal: '#b8c8db',
      railPost: '#4a5d75',
      lampGlow: '#ffb444',
      accent: '#38d9f5',
      foliageA: '#12293d',
      foliageB: '#1c3e59',
      foliageRim: '#3a6f94',
      ambientMist: 'rgba(255, 132, 92, 0.08)',
    },
    // Sweeping high-speed coastal viaduct with long slipstream S-curves over shimmering bay water,
    // suspension bridge towers, and wide dockside turnaround.
    controlPoints: [
      { x: -1400, y: 720, w: 264, bridge: true },
      { x: -450, y: 740, w: 264, bridge: true },
      { x: 560, y: 700, w: 260, bridge: true },
      { x: 1380, y: 460, w: 258, bridge: true },
      { x: 1780, y: -60, w: 256, bridge: true },
      { x: 1460, y: -640, w: 256, bridge: true },
      { x: 640, y: -820, w: 258, bridge: true },
      { x: -160, y: -540, w: 256, bridge: true },
      { x: -940, y: -760, w: 256, bridge: true },
      { x: -1680, y: -480, w: 258, bridge: true },
      { x: -1820, y: 180, w: 260, bridge: true },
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

export function buildTrackGeometry(trackId) {
  const def = TRACK_CATALOG.find((t) => t.id === trackId) || TRACK_CATALOG[0];
  const cps = def.controlPoints;
  const n = cps.length;

  // Oversample spline first so we can re-sample at exact uniform arc length
  const raw = [];
  const subSteps = 32;
  for (let i = 0; i < n; i++) {
    const p0 = cps[(i - 1 + n) % n];
    const p1 = cps[i];
    const p2 = cps[(i + 1) % n];
    const p3 = cps[(i + 2) % n];
    for (let j = 0; j < subSteps; j++) {
      const t = j / subSteps;
      const x = catmullRom(p0.x, p1.x, p2.x, p3.x, t);
      const y = catmullRom(p0.y, p1.y, p2.y, p3.y, t);
      const w = catmullRom(p0.w, p1.w, p2.w, p3.w, t);
      const bridge = Boolean(p1.bridge || p2.bridge);
      raw.push({ x, y, w, bridge });
    }
  }

  // Compute cumulative arc length
  const cum = [0];
  let totalLen = 0;
  for (let i = 1; i <= raw.length; i++) {
    const a = raw[i - 1];
    const b = raw[i % raw.length];
    totalLen += Math.hypot(b.x - a.x, b.y - a.y);
    cum.push(totalLen);
  }

  // Uniform arc-length resampling (~26 world units per sample)
  const sampleCount = Math.max(200, Math.round(totalLen / 26));
  const stepLen = totalLen / sampleCount;
  const points = [];
  let rawIdx = 0;
  for (let i = 0; i < sampleCount; i++) {
    const targetS = i * stepLen;
    while (rawIdx < raw.length - 1 && cum[rawIdx + 1] < targetS) {
      rawIdx++;
    }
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

  // Compute smooth tangents, normals, signed curvature, and kerb placement
  for (let i = 0; i < sampleCount; i++) {
    const prev = points[(i - 2 + sampleCount) % sampleCount];
    const next = points[(i + 2) % sampleCount];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const mag = Math.hypot(dx, dy) || 1;
    const tx = dx / mag;
    const ty = dy / mag;
    points[i].tx = tx;
    points[i].ty = ty;
    // Right-hand normal
    points[i].nx = -ty;
    points[i].ny = tx;
  }

  for (let i = 0; i < sampleCount; i++) {
    const prev = points[(i - 3 + sampleCount) % sampleCount];
    const next = points[(i + 3) % sampleCount];
    const dtx = next.tx - prev.tx;
    const dty = next.ty - prev.ty;
    const signedCross = points[i].tx * dty - points[i].ty * dtx;
    const curv = signedCross / (stepLen * 6);
    points[i].curvature = curv;
    points[i].kerbSide = Math.abs(curv) > 0.00065 ? (curv > 0 ? 1 : -1) : 0;
  }

  // Track bounds for minimap rendering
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

  // Deterministic scenery, streetlamps, chevron boards, suspension pylons
  let seedVal = 4099;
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

  // Place streetlamps along curves & straightaways
  const lampInterval = def.theme === 'midnight' ? 7 : def.theme === 'twilight-harbor' ? 8 : 14;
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

  // Place outer-edge chevron turn markers on tight corners
  for (let i = 0; i < sampleCount; i += 3) {
    const pt = points[i];
    if (Math.abs(pt.curvature) > 0.00115) {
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

  // Harbor suspension pylons on bridge track
  if (def.theme === 'twilight-harbor') {
    for (let i = 10; i < sampleCount; i += 22) {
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

  // Grandstands near start/finish on Sakura Ridge & Kiri-no-Mine
  if (def.theme === 'golden-hour' || def.theme === 'midnight') {
    const standIndices = [sampleCount - 6, sampleCount - 2, 2, 6];
    for (const idx of standIndices) {
      const pt = points[(idx + sampleCount) % sampleCount];
      const side = -1;
      const offset = pt.width * 0.5 + 88;
      grandstands.push({
        x: pt.x + pt.nx * side * offset,
        y: pt.y + pt.ny * side * offset,
        angle: Math.atan2(pt.ty, pt.tx),
        length: 120,
      });
    }
  }

  // Helper to verify scenery point stays comfortably clear of every track segment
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

  // Scatter hand-inked pines / sakura trees / rocky outcrops around the circuit
  if (def.theme !== 'twilight-harbor') {
    for (let i = 0; i < sampleCount; i += 2) {
      const pt = points[i];
      for (const side of [-1, 1]) {
        const layers = def.theme === 'midnight' ? 3 : 2;
        for (let l = 0; l < layers; l++) {
          if (rng() > 0.72) continue;
          const dist = pt.width * 0.5 + 52 + l * 62 + rng() * 58;
          const jitter = (rng() - 0.5) * 44;
          const tx = pt.x + pt.nx * side * dist + pt.tx * jitter;
          const ty = pt.y + pt.ny * side * dist + pt.ty * jitter;
          if (!isClearOfTrack(tx, ty, 38)) continue;
          const radius = 26 + rng() * 24;
          trees.push({
            x: tx,
            y: ty,
            radius,
            height: 22 + rng() * 26,
            variant: rng(),
            kind: def.theme === 'golden-hour' ? (rng() < 0.72 ? 'sakura' : 'pine') : 'pine',
          });
        }
        if (rng() < 0.35) {
          const rDist = pt.width * 0.5 + 48 + rng() * 110;
          const rx = pt.x + pt.nx * side * rDist;
          const ry = pt.y + pt.ny * side * rDist;
          if (isClearOfTrack(rx, ry, 34)) {
            rocks.push({
              x: rx,
              y: ry,
              rx: 22 + rng() * 26,
              ry: 16 + rng() * 18,
              angle: rng() * Math.PI,
            });
          }
        }
      }
    }
  } else {
    // Coastal harbor buoys & distant rocky sea stacks for Harbor Expressway
    for (let i = 0; i < sampleCount; i += 5) {
      const pt = points[i];
      for (const side of [-1, 1]) {
        if (rng() > 0.55) continue;
        const dist = pt.width * 0.5 + 115 + rng() * 190;
        const bx = pt.x + pt.nx * side * dist;
        const by = pt.y + pt.ny * side * dist;
        if (!isClearOfTrack(bx, by, 72)) continue;
        rocks.push({
          x: bx,
          y: by,
          rx: 18 + rng() * 34,
          ry: 14 + rng() * 22,
          angle: rng() * Math.PI,
          isBuoy: rng() < 0.45,
        });
      }
    }
  }

  // Starting grid slots staggered behind Start/Finish line (s = 0)
  const startGrid = [
    { sOffset: -64, lateral: -44 },
    { sOffset: -102, lateral: 44 },
    { sOffset: -148, lateral: -44 },
    { sOffset: -186, lateral: 44 },
  ];

  // 4 sector checkpoints around the circuit
  const sectors = [0.22, 0.48, 0.74, 0.94];

  return {
    ...def,
    points,
    sampleCount,
    stepLen,
    length: totalLen,
    bounds: {
      minX,
      maxX,
      minY,
      maxY,
      width: maxX - minX,
      height: maxY - minY,
    },
    lamps,
    chevrons,
    pylons,
    trees,
    rocks,
    grandstands,
    startGrid,
    sectors,
  };
}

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

export function projectOntoTrack(track, x, y, hintIndex = -1) {
  const pts = track.points;
  const n = track.sampleCount;
  let bestIdx = 0;
  let bestDistSq = Infinity;

  if (hintIndex >= 0 && hintIndex < n) {
    const window = 18;
    for (let offset = -window; offset <= window; offset++) {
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

  // Fallback global search if car jumped or hint was far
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

// renderer.js — Hand-inked elevated 2.5D touge world renderer.
// Renders distinct midnight mountain pass, sunlit golden-hour sakura ridge, and twilight coastal bridge
// with extruded 2.5D car silhouettes, warm headlight light cones, red-and-white kerbs, guardrails,
// sodium lamp reflections, checkered start/finish gantry, and dramatic drift & speed spectacle.

import {
  renderAmbientParticles,
  renderBoostFlames,
  renderFireworks,
  renderSkidmarks,
  renderSmokePuffs,
  renderSparks,
  renderSpeedlines,
} from './driftVfx.js';
import { sampleTrackAtS } from './trackCatalog.js';

const INK = '#10141f';

export function createCameraState() {
  return {
    x: 0,
    y: 0,
    rot: 0,
    zoom: 1.08,
    screenOffsetX: 0,
    screenOffsetY: 36,
    shakeX: 0,
    shakeY: 0,
  };
}

export function updateCamera(cam, playerCar, track, state, dt) {
  const sample = sampleTrackAtS(track, playerCar.trackS + 88);
  const roadAngle = Math.atan2(sample.ty, sample.tx);

  // Align camera smoothly so the road flows dynamically toward the upper-center / upper-right
  const targetRot = -roadAngle - Math.PI * 0.5;
  let rotDiff = targetRot - cam.rot;
  while (rotDiff > Math.PI) rotDiff -= Math.PI * 2;
  while (rotDiff < -Math.PI) rotDiff += Math.PI * 2;
  cam.rot += rotDiff * Math.min(1, dt * 3.8);

  // Lead slightly along road tangent so upcoming apexes and rivals are unmistakably framed
  const leadDist = 68 + Math.min(82, playerCar.speed * 0.14);
  const targetX = playerCar.x + sample.tx * leadDist;
  const targetY = playerCar.y + sample.ty * leadDist;
  cam.x += (targetX - cam.x) * Math.min(1, dt * 6.5);
  cam.y += (targetY - cam.y) * Math.min(1, dt * 6.5);

  const speedNorm = Math.min(1, playerCar.speedKmh / 205);
  const driftZoomBonus = playerCar.isDrifting ? 0.05 : 0;
  const targetZoom = 1.13 - speedNorm * 0.12 + driftZoomBonus;
  cam.zoom += (targetZoom - cam.zoom) * Math.min(1, dt * 3.5);

  // Shift framing cleanly left when the right-docked Race Complete card is open
  const targetOffX = state.phase === 'finished' ? -245 : 0;
  const targetOffY = state.phase === 'finished' ? 24 : 58;
  cam.screenOffsetX += (targetOffX - cam.screenOffsetX) * Math.min(1, dt * 5.0);
  cam.screenOffsetY += (targetOffY - cam.screenOffsetY) * Math.min(1, dt * 5.0);

  // Subtle high-speed & guardrail vibration
  const shakeMag = (playerCar.scraping ? 4.2 : 0) + (playerCar.boostActive ? 1.8 : 0);
  cam.shakeX = shakeMag ? Math.sin(state.elapsed * 58) * shakeMag : 0;
  cam.shakeY = shakeMag ? Math.cos(state.elapsed * 73) * shakeMag : 0;
}

function drawTrackBackdrop(ctx, width, height, track, cam, elapsed) {
  const pal = track.palette;
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, pal.bgTop);
  bg.addColorStop(1, pal.bgBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  if (track.theme === 'twilight-harbor') {
    // Rich twilight coastal bay water with glowing sunset-amber & moonlit reflection bands
    const shimmer = ctx.createLinearGradient(0, 0, width, height);
    shimmer.addColorStop(0, 'rgba(255, 118, 84, 0.28)');
    shimmer.addColorStop(0.28, 'rgba(255, 192, 102, 0.16)');
    shimmer.addColorStop(0.55, 'rgba(28, 92, 148, 0.26)');
    shimmer.addColorStop(1, 'rgba(7, 22, 42, 0.48)');
    ctx.fillStyle = shimmer;
    ctx.fillRect(0, 0, width, height);

    // Moonlit & sunset shimmer columns across the bay water
    ctx.save();
    const moonCol = ctx.createRadialGradient(width * 0.16, height * 0.34, 14, width * 0.16, height * 0.34, 340);
    moonCol.addColorStop(0, 'rgba(255, 196, 112, 0.26)');
    moonCol.addColorStop(0.5, 'rgba(255, 134, 92, 0.10)');
    moonCol.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = moonCol;
    ctx.fillRect(0, 0, width, height);

    const bayGlow = ctx.createRadialGradient(width * 0.84, height * 0.52, 12, width * 0.84, height * 0.52, 360);
    bayGlow.addColorStop(0, 'rgba(84, 204, 255, 0.24)');
    bayGlow.addColorStop(0.55, 'rgba(42, 132, 204, 0.10)');
    bayGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = bayGlow;
    ctx.fillRect(0, 0, width, height);

    // Animated moonlit & amber water reflection ripples across the bay
    for (let i = 0; i < 110; i++) {
      const wx = ((i * 173 + Math.floor(cam.x * 0.18)) % (width + 260)) - 130;
      const wy = ((i * 89 + Math.floor(cam.y * 0.18)) % (height + 140)) - 70;
      const wLen = 34 + (i % 6) * 20 + Math.sin(elapsed * 2.2 + i) * 12;
      const isWarm = i % 3 === 0;
      ctx.strokeStyle = isWarm
        ? 'rgba(255, 196, 112, 0.34)'
        : 'rgba(130, 218, 255, 0.28)';
      ctx.lineWidth = isWarm ? 2.6 : 1.9;
      ctx.beginPath();
      ctx.moveTo(wx - wLen * 0.5, wy);
      ctx.lineTo(wx + wLen * 0.5, wy);
      ctx.stroke();
    }
    ctx.restore();
  } else if (track.theme === 'golden-hour') {
    // Warm sunlit hillside glow & painterly mowed grass bands
    ctx.save();
    for (let s = -4; s < 16; s++) {
      ctx.fillStyle = s % 2 === 0 ? 'rgba(255, 226, 148, 0.05)' : 'rgba(22, 46, 26, 0.07)';
      ctx.beginPath();
      const sx = s * 110;
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx + 62, 0);
      ctx.lineTo(sx - 150, height);
      ctx.lineTo(sx - 212, height);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    const sunGrad = ctx.createRadialGradient(width * 0.82, height * 0.14, 20, width * 0.82, height * 0.14, 680);
    sunGrad.addColorStop(0, 'rgba(255, 224, 146, 0.36)');
    sunGrad.addColorStop(0.55, 'rgba(248, 168, 92, 0.14)');
    sunGrad.addColorStop(1, 'rgba(42, 72, 48, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, width, height);
  } else {
    // Midnight moonlit mountain glow & valley mist bands
    const moonGrad = ctx.createRadialGradient(width * 0.78, height * 0.15, 16, width * 0.78, height * 0.15, 580);
    moonGrad.addColorStop(0, 'rgba(148, 198, 255, 0.16)');
    moonGrad.addColorStop(0.5, 'rgba(66, 106, 158, 0.07)');
    moonGrad.addColorStop(1, 'rgba(8, 14, 28, 0)');
    ctx.fillStyle = moonGrad;
    ctx.fillRect(0, 0, width, height);
  }
}

function drawTerrainContours(ctx, track) {
  if (track.theme === 'twilight-harbor') return;
  const pal = track.palette;
  ctx.save();
  // Subtle topographic mountain contour terraces around track perimeter
  const pts = track.points;
  for (let ring = 2; ring >= 1; ring--) {
    const expand = ring * 135;
    ctx.fillStyle = ring === 2 ? pal.terrainBase : pal.terrainRidge;
    ctx.strokeStyle = pal.cliffRim;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i < pts.length; i += 2) {
      const p = pts[i];
      const ox = p.x + p.nx * (p.width * 0.5 + expand);
      const oy = p.y + p.ny * (p.width * 0.5 + expand);
      if (i === 0) ctx.moveTo(ox, oy);
      else ctx.lineTo(ox, oy);
    }
    ctx.closePath();
    ctx.globalAlpha = 0.25;
    ctx.stroke();
  }
  ctx.restore();
}

function drawBridgeUnderstructure(ctx, track, upX, upY) {
  if (track.theme !== 'twilight-harbor') return;
  const pts = track.points;
  const n = pts.length;

  ctx.save();
  // Drop shadow of curved viaduct onto bay water below
  const dropX = -upX * 38 + upY * 22;
  const dropY = -upY * 38 - upX * 22;
  ctx.fillStyle = 'rgba(3, 10, 20, 0.52)';
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const hw = p.width * 0.5 + 22;
    const x = p.x + p.nx * hw + dropX;
    const y = p.y + p.ny * hw + dropY;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  for (let i = n - 1; i >= 0; i--) {
    const p = pts[i];
    const hw = p.width * 0.5 + 22;
    const x = p.x - p.nx * hw + dropX;
    const y = p.y - p.ny * hw + dropY;
    if (i === n - 1) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill('evenodd');

  // Concrete bridge slab vertical skirt edge for tactile 2.5D thickness
  const skirtX = -upX * 16;
  const skirtY = -upY * 16;
  ctx.fillStyle = '#314259';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const hw = p.width * 0.5 + 16;
    const x = p.x + p.nx * hw + skirtX;
    const y = p.y + p.ny * hw + skirtY;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  for (let i = n - 1; i >= 0; i--) {
    const p = pts[i];
    const hw = p.width * 0.5 + 16;
    const x = p.x - p.nx * hw + skirtX;
    const y = p.y - p.ny * hw + skirtY;
    if (i === n - 1) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill('evenodd');
  ctx.restore();
}

function drawRoadSurface(ctx, track) {
  const pts = track.points;
  const n = pts.length;
  const pal = track.palette;

  const traceRibbon = (halfExpand) => {
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const hw = p.width * 0.5 + halfExpand;
      const x = p.x + p.nx * hw;
      const y = p.y + p.ny * hw;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    for (let i = n - 1; i >= 0; i--) {
      const p = pts[i];
      const hw = p.width * 0.5 + halfExpand;
      const x = p.x - p.nx * hw;
      const y = p.y - p.ny * hw;
      if (i === n - 1) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  };

  // Outer gravel / concrete embankment border with bold hand-inked outline
  ctx.save();
  traceRibbon(16);
  ctx.fillStyle = pal.asphaltEdge;
  ctx.fill('evenodd');
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Main dark asphalt deck
  traceRibbon(4);
  ctx.fillStyle = pal.asphalt;
  ctx.fill('evenodd');

  // Subtle worn racing-line rubber groove along center/apexes
  ctx.strokeStyle = pal.asphaltGroove;
  ctx.lineWidth = 76;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const apexShift = Math.max(-44, Math.min(44, p.curvature * 24000));
    const gx = p.x + p.nx * apexShift;
    const gy = p.y + p.ny * apexShift;
    if (i === 0) ctx.moveTo(gx, gy);
    else ctx.lineTo(gx, gy);
  }
  ctx.closePath();
  ctx.stroke();

  // Crisp white/ivory track edge lines
  for (const side of [-1, 1]) {
    ctx.strokeStyle = 'rgba(244, 240, 230, 0.62)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const hw = p.width * 0.5 - 6;
      const x = p.x + p.nx * side * hw;
      const y = p.y + p.ny * side * hw;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
  }

  // Touge center dashed line (amber on midnight/harbor, cream on sakura)
  ctx.strokeStyle = pal.centerLine;
  ctx.lineWidth = 4.2;
  ctx.setLineDash([28, 24]);
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.setLineDash([]);

  // Crisp Red-and-White Apex Kerbs on every corner (inside & outside on sharp hairpins)
  for (let i = 0; i < n; i++) {
    const p0 = pts[i];
    const p1 = pts[(i + 1) % n];
    if (p0.kerbSide === 0) continue;
    const sides = Math.abs(p0.curvature) > 0.00115 ? [p0.kerbSide, -p0.kerbSide] : [p0.kerbSide];
    for (const side of sides) {
      const innerR = p0.width * 0.5 - 12;
      const outerR = p0.width * 0.5 + 6;
      ctx.fillStyle = i % 2 === 0 ? pal.kerbA : pal.kerbB;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(p0.x + p0.nx * side * innerR, p0.y + p0.ny * side * innerR);
      ctx.lineTo(p0.x + p0.nx * side * outerR, p0.y + p0.ny * side * outerR);
      ctx.lineTo(p1.x + p1.nx * side * outerR, p1.y + p1.ny * side * outerR);
      ctx.lineTo(p1.x + p1.nx * side * innerR, p1.y + p1.ny * side * innerR);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // Painted Checkered Start/Finish Line at s = 0
  const startPt = sampleTrackAtS(track, 0);
  const startAngle = Math.atan2(startPt.ty, startPt.tx);
  ctx.save();
  ctx.translate(startPt.x, startPt.y);
  ctx.rotate(startAngle);
  const roadW = startPt.width - 14;
  const rows = 3;
  const cols = 14;
  const cellLen = 11;
  const cellW = roadW / cols;
  ctx.fillStyle = INK;
  ctx.fillRect(-rows * cellLen * 0.5 - 3, -roadW * 0.5 - 2, rows * cellLen + 6, roadW + 4);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#f8f6f0' : '#12151f';
      ctx.fillRect(
        -rows * cellLen * 0.5 + r * cellLen,
        -roadW * 0.5 + c * cellW,
        cellLen,
        cellW,
      );
    }
  }
  ctx.restore();

  // Painted staggered starting grid boxes behind Start/Finish line
  for (let gi = 0; gi < track.startGrid.length; gi++) {
    const slot = track.startGrid[gi];
    const gp = sampleTrackAtS(track, slot.sOffset);
    const ang = Math.atan2(gp.ty, gp.tx);
    ctx.save();
    ctx.translate(gp.x + gp.nx * slot.lateral, gp.y + gp.ny * slot.lateral);
    ctx.rotate(ang);
    ctx.strokeStyle = 'rgba(255, 246, 224, 0.78)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(46, -24);
    ctx.lineTo(46, 24);
    ctx.moveTo(46, -24);
    ctx.lineTo(14, -24);
    ctx.moveTo(46, 24);
    ctx.lineTo(14, 24);
    ctx.stroke();
    ctx.restore();
  }

  // Painted apex braking chevrons before tight hairpins
  for (let i = 0; i < n; i += 2) {
    const p = pts[i];
    const ahead = pts[(i + 6) % n];
    if (Math.abs(p.curvature) < 0.0007 && Math.abs(ahead.curvature) > 0.00145) {
      const ang = Math.atan2(p.ty, p.tx);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(ang);
      ctx.strokeStyle = 'rgba(255, 206, 92, 0.42)';
      ctx.lineWidth = 4;
      for (const ox of [-26, 0, 26]) {
        ctx.beginPath();
        ctx.moveTo(ox - 12, -26);
        ctx.lineTo(ox + 8, 0);
        ctx.lineTo(ox - 12, 26);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  ctx.restore();
}

function drawGuardrailsAndChevrons(ctx, track) {
  const pts = track.points;
  const n = pts.length;
  const pal = track.palette;

  ctx.save();
  // Continuous twin-beam metallic guardrails along both sides
  for (const side of [-1, 1]) {
    const offset = 13;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const r = p.width * 0.5 + offset;
      const x = p.x + p.nx * side * r;
      const y = p.y + p.ny * side * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();

    ctx.strokeStyle = pal.railMetal;
    ctx.lineWidth = 4.2;
    ctx.stroke();

    // Guardrail reflector posts
    for (let i = 0; i < n; i += 2) {
      const p = pts[i];
      const r = p.width * 0.5 + offset;
      const x = p.x + p.nx * side * r;
      const y = p.y + p.ny * side * r;
      ctx.fillStyle = i % 4 === 0 ? '#ffae38' : pal.railPost;
      ctx.beginPath();
      ctx.arc(x, y, i % 4 === 0 ? 3.2 : 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // High-contrast reflective corner chevron boards on outer edge of hairpins
  for (const ch of track.chevrons) {
    ctx.save();
    ctx.translate(ch.x, ch.y);
    ctx.rotate(ch.angle);
    ctx.fillStyle = '#151923';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.fillRect(-15, -7, 30, 14);
    ctx.strokeRect(-15, -7, 30, 14);

    ctx.fillStyle = track.theme === 'midnight' ? '#ffbe2e' : '#ff4757';
    ctx.beginPath();
    ctx.moveTo(-6, -5);
    ctx.lineTo(6, 0);
    ctx.lineTo(-6, 5);
    ctx.lineTo(-1, 5);
    ctx.lineTo(11, 0);
    ctx.lineTo(-1, -5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawLampRoadPools(ctx, track) {
  if (track.theme === 'golden-hour') return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const lamp of track.lamps) {
    const r = track.theme === 'midnight' ? 145 : 132;
    const grad = ctx.createRadialGradient(lamp.roadX, lamp.roadY, 6, lamp.roadX, lamp.roadY, r);
    grad.addColorStop(0, 'rgba(255, 186, 82, 0.34)');
    grad.addColorStop(0.42, 'rgba(255, 146, 52, 0.14)');
    grad.addColorStop(1, 'rgba(255, 120, 30, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(lamp.roadX, lamp.roadY, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawTailLightRibbons(ctx, cars, track) {
  const isDark = track.theme !== 'golden-hour';
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (isDark) ctx.globalCompositeOperation = 'lighter';

  for (const car of cars) {
    const hist = car.tailHistory;
    if (!hist || hist.length < 2) continue;
    for (let i = 1; i < hist.length; i++) {
      const a = hist[i - 1];
      const b = hist[i];
      const frac = i / hist.length;
      const dist = Math.hypot(b.lx - a.lx, b.ly - a.ly);
      if (dist > 70) continue;

      const intense = b.braking || car.isDrifting;
      const baseAlpha = (isDark ? 0.56 : 0.28) * frac * (intense ? 1.35 : 0.85);
      const width = (intense ? 6.2 : 4.0) * (0.45 + frac * 0.65);

      ctx.strokeStyle = b.boost
        ? `rgba(255, 168, 54, ${Math.min(0.9, baseAlpha).toFixed(3)})`
        : `rgba(255, 36, 54, ${Math.min(0.92, baseAlpha).toFixed(3)})`;
      ctx.lineWidth = width;

      ctx.beginPath();
      ctx.moveTo(a.lx, a.ly);
      ctx.lineTo(b.lx, b.ly);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(a.rx, a.ry);
      ctx.lineTo(b.rx, b.ry);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawHeadlightCones(ctx, cars, track) {
  const isNight = track.theme === 'midnight';
  const isTwilight = track.theme === 'twilight-harbor';
  if (!isNight && !isTwilight) return;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const car of cars) {
    const spec = car.spec;
    const coneLen = car.isPlayer ? (isNight ? 320 : 240) : (isNight ? 240 : 175);
    const spreadW = car.isPlayer ? 92 : 70;

    ctx.save();
    ctx.translate(car.x, car.y);
    ctx.rotate(car.heading);

    for (const side of [-1, 1]) {
      const sx = spec.length * 0.44;
      const sy = side * (spec.width * 0.31);
      const grad = ctx.createLinearGradient(sx, sy, sx + coneLen, sy);
      if (car.isPlayer) {
        // Warm iconic golden-ivory pop-up beams for KUROGANE 860
        grad.addColorStop(0, isNight ? 'rgba(255, 244, 200, 0.56)' : 'rgba(255, 240, 195, 0.36)');
        grad.addColorStop(0.45, isNight ? 'rgba(255, 214, 130, 0.24)' : 'rgba(255, 210, 130, 0.14)');
        grad.addColorStop(1, 'rgba(255, 200, 110, 0)');
      } else {
        grad.addColorStop(0, isNight ? 'rgba(225, 242, 255, 0.42)' : 'rgba(225, 242, 255, 0.24)');
        grad.addColorStop(0.5, isNight ? 'rgba(180, 216, 255, 0.14)' : 'rgba(180, 216, 255, 0.08)');
        grad.addColorStop(1, 'rgba(160, 200, 255, 0)');
      }

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 4);
      ctx.lineTo(sx + coneLen, sy - spreadW * 0.52);
      ctx.lineTo(sx + coneLen, sy + spreadW * 0.52);
      ctx.lineTo(sx, sy + 4);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawCar25D(ctx, car, upX, upY, track) {
  const spec = car.spec;
  const L = spec.length;
  const W = spec.width;
  const hL = L * 0.5;
  const hW = W * 0.5;
  const rollShift = car.bodyRoll * 3.4;

  // Ground drop shadow
  ctx.save();
  ctx.translate(car.x - upX * 6 + 4, car.y - upY * 6 + 4);
  ctx.rotate(car.heading);
  ctx.fillStyle = 'rgba(4, 7, 14, 0.58)';
  drawRoundedRectPath(ctx, -hL - 2, -hW - 2, L + 4, W + 4, 9);
  ctx.fill();
  ctx.restore();

  // Four rubber wheels (front pair visibly pivots with steerInput!)
  ctx.save();
  ctx.translate(car.x, car.y);
  ctx.rotate(car.heading);
  const wheelCoords = [
    { x: hL * 0.58, y: -hW - 1.5, steer: car.steerInput * 0.42 },
    { x: hL * 0.58, y: hW + 1.5, steer: car.steerInput * 0.42 },
    { x: -hL * 0.58, y: -hW - 1.5, steer: 0 },
    { x: -hL * 0.58, y: hW + 1.5, steer: 0 },
  ];
  for (const wh of wheelCoords) {
    ctx.save();
    ctx.translate(wh.x, wh.y);
    ctx.rotate(wh.steer);
    ctx.fillStyle = '#12151d';
    ctx.strokeStyle = '#31394a';
    ctx.lineWidth = 1.2;
    drawRoundedRectPath(ctx, -8.5, -3.5, 17, 7, 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // Layer 1: Extruded lower chassis & bumper skirt (2.5D thickness)
  ctx.save();
  ctx.translate(car.x + upX * 3.5, car.y + upY * 3.5);
  ctx.rotate(car.heading);
  ctx.fillStyle = spec.secondaryColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.0;
  drawRoundedRectPath(ctx, -hL, -hW, L, W, spec.bodyStyle === 'hatch860' ? 5 : 9);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Layer 2: Upper sculpted bodywork with dynamic body-roll & distinct silhouette
  ctx.save();
  ctx.translate(car.x + upX * 8.5, car.y + upY * 8.5);
  ctx.rotate(car.heading);
  ctx.translate(0, rollShift * 0.45);

  if (spec.bodyStyle === 'hatch860') {
    // KUROGANE 860 — Iconic boxy two-tone ivory & charcoal hatch coupe
    ctx.fillStyle = spec.primaryColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    drawRoundedRectPath(ctx, -hL + 1, -hW + 1, L - 2, W - 2, 4.5);
    ctx.fill();
    ctx.stroke();

    // Signature charcoal lower side trim & rear bumper accent
    ctx.fillStyle = spec.secondaryColor;
    ctx.fillRect(-hL + 1, -hW + 1, 7, W - 2);
    ctx.fillRect(hL - 7, -hW + 1, 6, W - 2);
    // Bold charcoal racing hood vent panel & crimson side pin-stripe
    ctx.fillStyle = '#242a38';
    ctx.fillRect(hL * 0.28, -hW * 0.62, hL * 0.56, W * 0.62);
    ctx.strokeStyle = spec.accentColor;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-hL + 8, -hW + 3.2);
    ctx.lineTo(hL - 8, -hW + 3.2);
    ctx.moveTo(-hL + 8, hW - 3.2);
    ctx.lineTo(hL - 8, hW - 3.2);
    ctx.stroke();

    // Raised glowing pop-up headlights on front corners!
    for (const side of [-1, 1]) {
      ctx.fillStyle = '#252c3b';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.fillRect(hL - 10, side * (hW - 9) - 3.8, 8.5, 7.6);
      ctx.strokeRect(hL - 10, side * (hW - 9) - 3.8, 8.5, 7.6);
      ctx.fillStyle = '#fff5c4';
      ctx.fillRect(hL - 3.2, side * (hW - 9) - 3.0, 3.2, 6.0);
    }
  } else if (spec.bodyStyle === 'coupeGT') {
    // SHINKU GT — Sleek crimson widebody turbo coupe with flared fenders & high rear GT wing
    ctx.fillStyle = spec.primaryColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    drawRoundedRectPath(ctx, -hL, -hW, L, W, 10);
    ctx.fill();
    ctx.stroke();

    // Sculpted obsidian vented hood
    ctx.fillStyle = spec.secondaryColor;
    ctx.beginPath();
    ctx.moveTo(hL * 0.18, -hW * 0.58);
    ctx.lineTo(hL * 0.85, -hW * 0.36);
    ctx.lineTo(hL * 0.85, hW * 0.36);
    ctx.lineTo(hL * 0.18, hW * 0.58);
    ctx.closePath();
    ctx.fill();

    // Wide elevated carbon GT rear wing!
    ctx.fillStyle = '#141821';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.fillRect(-hL - 2, -hW - 2.5, 9, W + 5);
    ctx.strokeRect(-hL - 2, -hW - 2.5, 9, W + 5);
    ctx.fillStyle = spec.accentColor;
    ctx.fillRect(-hL - 2, -hW - 2.5, 9, 3);
    ctx.fillRect(-hL - 2, hW - 0.5, 9, 3);
  } else if (spec.bodyStyle === 'rotaryRX') {
    // SORA RX-4 — Low-slung midnight-blue rotary fastback with twin pearl-silver racing stripes
    ctx.fillStyle = spec.primaryColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    drawRoundedRectPath(ctx, -hL, -hW + 0.5, L, W - 1, 12);
    ctx.fill();
    ctx.stroke();

    // Twin pearl-silver racing stripes down center
    ctx.fillStyle = spec.secondaryColor;
    ctx.fillRect(-hL + 4, -5.5, L - 8, 3.6);
    ctx.fillRect(-hL + 4, 1.9, L - 8, 3.6);

    // Sleek cyan front splitter accent
    ctx.fillStyle = spec.accentColor;
    ctx.fillRect(hL - 3.5, -hW * 0.65, 3, W * 0.65);
  } else {
    // HAYABUSA RS — Championship gold rally sedan with roof scoop & wide rally fenders
    ctx.fillStyle = spec.primaryColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    drawRoundedRectPath(ctx, -hL, -hW, L, W, 6.5);
    ctx.fill();
    ctx.stroke();

    // Rally hood air intake & white livery diagonal flash
    ctx.fillStyle = spec.secondaryColor;
    ctx.fillRect(hL * 0.25, -7, 13, 14);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-hL * 0.4, -hW + 3);
    ctx.lineTo(hL * 0.2, -hW + 3);
    ctx.moveTo(-hL * 0.4, hW - 3);
    ctx.lineTo(hL * 0.2, hW - 3);
    ctx.stroke();

    // Rally wing
    ctx.fillStyle = spec.primaryColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.fillRect(-hL + 1, -hW + 1, 7, W - 2);
    ctx.strokeRect(-hL + 1, -hW + 1, 7, W - 2);
  }

  // Headlight lens bulbs (front)
  ctx.fillStyle = '#fff9d6';
  if (!spec.hasPopUpHeadlights) {
    ctx.fillRect(hL - 3.5, -hW + 4, 3.5, 7);
    ctx.fillRect(hL - 3.5, hW - 11, 3.5, 7);
  }

  // Glowing crimson brake / tail-light cluster (rear)
  const brakeBright = car.brakeInput > 0.2 || car.isDrifting || track.theme !== 'golden-hour';
  ctx.fillStyle = brakeBright ? '#ff2a3c' : '#8f1924';
  ctx.fillRect(-hL - 0.5, -hW + 3.5, 3.8, 8.5);
  ctx.fillRect(-hL - 0.5, hW - 12, 3.8, 8.5);
  if (brakeBright) {
    ctx.fillStyle = '#ff9aa3';
    ctx.fillRect(-hL, -hW + 5.2, 2.2, 5);
    ctx.fillRect(-hL, hW - 10.2, 2.2, 5);
  }

  // Layer 3: Extruded 2.5D Greenhouse / Cabin Roof shifted slightly upward
  ctx.restore();
  ctx.save();
  ctx.translate(car.x + upX * 13.5, car.y + upY * 13.5);
  ctx.rotate(car.heading);
  ctx.translate(0, rollShift * 0.85);

  const cabX = spec.bodyStyle === 'hatch860' ? -hL * 0.62 : -hL * 0.52;
  const cabL = spec.bodyStyle === 'hatch860' ? L * 0.54 : L * 0.48;
  const cabW = W * 0.72;

  // Tinted windshield & rear glass wrap
  ctx.fillStyle = spec.windowColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.0;
  drawRoundedRectPath(ctx, cabX, -cabW * 0.5, cabL, cabW, 5);
  ctx.fill();
  ctx.stroke();

  // Crisp anime diagonal glass specular reflection
  ctx.fillStyle = 'rgba(215, 238, 255, 0.34)';
  ctx.beginPath();
  ctx.moveTo(cabX + cabL * 0.56, -cabW * 0.42);
  ctx.lineTo(cabX + cabL * 0.84, -cabW * 0.42);
  ctx.lineTo(cabX + cabL * 0.66, cabW * 0.42);
  ctx.lineTo(cabX + cabL * 0.42, cabW * 0.42);
  ctx.closePath();
  ctx.fill();

  // Roof cap panel
  const roofL = cabL * 0.56;
  const roofW = cabW * 0.78;
  ctx.fillStyle = spec.primaryColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  drawRoundedRectPath(ctx, cabX + cabL * 0.16, -roofW * 0.5, roofL, roofW, 3);
  ctx.fill();
  ctx.stroke();

  // Rally roof scoop for HAYABUSA RS (cleanly positioned forward of roof number)
  if (spec.bodyStyle === 'rallyRS') {
    ctx.fillStyle = '#1d2432';
    ctx.fillRect(cabX + cabL * 0.56, -4.5, 5.5, 9);
  }

  // Clean subtle race number on roof
  ctx.fillStyle = spec.bodyStyle === 'hatch860' ? '#161b26' : '#ffffff';
  ctx.font = '900 9px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(spec.number, cabX + cabL * (spec.bodyStyle === 'rallyRS' ? 0.36 : 0.44), 0.5);

  ctx.restore();
}

function drawSceneryGround(ctx, track) {
  const pal = track.palette;
  ctx.save();
  // Rocky cliff outcrops or harbor buoys
  for (const r of track.rocks) {
    ctx.save();
    ctx.translate(r.x, r.y);
    ctx.rotate(r.angle);
    if (r.isBuoy) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.beginPath();
      ctx.arc(4, 4, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff5840';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff5b8';
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = pal.cliffDark;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, r.rx, r.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = pal.cliffRim;
      ctx.beginPath();
      ctx.ellipse(-r.rx * 0.2, -r.ry * 0.2, r.rx * 0.55, r.ry * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Spectator grandstands along start/finish straight
  for (const gs of track.grandstands) {
    ctx.save();
    ctx.translate(gs.x, gs.y);
    ctx.rotate(gs.angle);
    ctx.fillStyle = '#181e2c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    drawRoundedRectPath(ctx, -gs.length * 0.5, -26, gs.length, 52, 6);
    ctx.fill();
    ctx.stroke();

    // Tiered seating rows + colorful spectator dots
    const rowColors = ['#2e3952', '#3d4a66', '#4c5c7d'];
    for (let r = 0; r < 3; r++) {
      ctx.fillStyle = rowColors[r];
      ctx.fillRect(-gs.length * 0.45, -18 + r * 12, gs.length * 0.9, 8);
    }
    // Roof trim accent stripe
    ctx.fillStyle = track.theme === 'golden-hour' ? '#e63946' : '#f6b84c';
    ctx.fillRect(-gs.length * 0.5, 19, gs.length, 6);
    ctx.restore();
  }
  ctx.restore();
}

function drawOverheadCanopiesAndLamps(ctx, track, upX, upY) {
  const pal = track.palette;

  // Harbor suspension cable-stay pylons
  if (track.theme === 'twilight-harbor') {
    ctx.save();
    for (const py of track.pylons) {
      const h = 92;
      const topLx = py.lx + upX * h;
      const topLy = py.ly + upY * h;
      const topRx = py.rx + upX * h;
      const topRy = py.ry + upY * h;

      // Diagonal steel suspension cables anchored along road edges
      ctx.strokeStyle = 'rgba(182, 214, 245, 0.34)';
      ctx.lineWidth = 1.6;
      for (const cableDist of [-110, -55, 55, 110]) {
        ctx.beginPath();
        ctx.moveTo(topLx, topLy);
        ctx.lineTo(py.lx + py.tx * cableDist, py.ly + py.ty * cableDist);
        ctx.moveTo(topRx, topRy);
        ctx.lineTo(py.rx + py.tx * cableDist, py.ry + py.ty * cableDist);
        ctx.stroke();
      }

      // Twin tower legs + overhead steel crossbeam
      ctx.strokeStyle = INK;
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(py.lx, py.ly);
      ctx.lineTo(topLx, topLy);
      ctx.moveTo(py.rx, py.ry);
      ctx.lineTo(topRx, topRy);
      ctx.moveTo(topLx, topLy);
      ctx.lineTo(topRx, topRy);
      ctx.stroke();

      ctx.strokeStyle = '#d6e4f2';
      ctx.lineWidth = 7.5;
      ctx.stroke();

      // Glowing aviation beacons on pylon tips
      ctx.fillStyle = '#ff4f4f';
      ctx.beginPath();
      ctx.arc(topLx, topLy, 4.5, 0, Math.PI * 2);
      ctx.arc(topRx, topRy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Tall glowing amber highway sodium lamps
  ctx.save();
  for (const lamp of track.lamps) {
    const poleH = 44;
    const tipX = lamp.x + upX * poleH;
    const tipY = lamp.y + upY * poleH;
    const armX = tipX + (lamp.roadX - lamp.x) * 0.42;
    const armY = tipY + (lamp.roadY - lamp.y) * 0.42;

    ctx.strokeStyle = INK;
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(lamp.x, lamp.y);
    ctx.lineTo(tipX, tipY);
    ctx.lineTo(armX, armY);
    ctx.stroke();

    ctx.strokeStyle = '#738299';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Lamp bulb glow halo
    if (track.theme !== 'golden-hour') {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const glow = ctx.createRadialGradient(armX, armY, 2, armX, armY, 34);
      glow.addColorStop(0, 'rgba(255, 240, 185, 0.95)');
      glow.addColorStop(0.35, 'rgba(255, 174, 58, 0.45)');
      glow.addColorStop(1, 'rgba(255, 140, 32, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(armX, armY, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = '#fff5cc';
    ctx.beginPath();
    ctx.arc(armX, armY, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Overhanging hand-inked cliff pine & cherry blossom canopies (2.5D multi-tier)
  ctx.save();
  for (const t of track.trees) {
    // Ground shadow
    ctx.fillStyle = 'rgba(6, 12, 18, 0.34)';
    ctx.beginPath();
    ctx.arc(t.x + 8, t.y + 8, t.radius * 0.95, 0, Math.PI * 2);
    ctx.fill();

    const isSakura = t.kind === 'sakura';
    const baseC = isSakura ? pal.foliageA : '#10292d';
    const midC = isSakura ? pal.foliageB : '#1a3f42';
    const topC = isSakura ? pal.foliageRim : '#32696b';

    // Tier 1 (lower broad canopy)
    const t1x = t.x + upX * (t.height * 0.38);
    const t1y = t.y + upY * (t.height * 0.38);
    ctx.fillStyle = baseC;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(t1x, t1y, t.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tier 2 (mid lush crown)
    const t2x = t.x + upX * (t.height * 0.72);
    const t2y = t.y + upY * (t.height * 0.72);
    ctx.fillStyle = midC;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(t2x, t2y, t.radius * 0.74, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tier 3 (moonlit or golden-sunlit tip highlight)
    const t3x = t.x + upX * t.height;
    const t3y = t.y + upY * t.height;
    ctx.fillStyle = topC;
    ctx.beginPath();
    ctx.arc(t3x, t3y, t.radius * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawStartFinishGantry(ctx, track, state, upX, upY) {
  const sp = sampleTrackAtS(track, 0);
  const halfSpan = sp.width * 0.5 + 24;
  const baseLx = sp.x - sp.nx * halfSpan;
  const baseLy = sp.y - sp.ny * halfSpan;
  const baseRx = sp.x + sp.nx * halfSpan;
  const baseRy = sp.y + sp.ny * halfSpan;

  const h = 74;
  const topLx = baseLx + upX * h;
  const topLy = baseLy + upY * h;
  const topRx = baseRx + upX * h;
  const topRy = baseRy + upY * h;

  ctx.save();
  // Gantry side steel truss pillars
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(baseLx, baseLy);
  ctx.lineTo(topLx, topLy);
  ctx.moveTo(baseRx, baseRy);
  ctx.lineTo(topRx, topRy);
  ctx.stroke();

  ctx.strokeStyle = '#d8dee9';
  ctx.lineWidth = 8.5;
  ctx.stroke();

  // Horizontal banner bridge spanning the road
  const bridgeMidX = (topLx + topRx) * 0.5;
  const bridgeMidY = (topLy + topRy) * 0.5;
  const bridgeLen = Math.hypot(topRx - topLx, topRy - topLy);
  const bridgeAngle = Math.atan2(topRy - topLy, topRx - topLx);

  ctx.save();
  ctx.translate(bridgeMidX, bridgeMidY);
  ctx.rotate(bridgeAngle);

  // Flip text right-side-up if gantry angle points backwards relative to camera
  // Banner dark-lacquer housing
  const bH = 34;
  ctx.fillStyle = '#121622';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  drawRoundedRectPath(ctx, -bridgeLen * 0.5 - 6, -bH * 0.5, bridgeLen + 12, bH, 5);
  ctx.fill();
  ctx.stroke();

  // Checkered edge trim strips on both ends of the gantry banner
  const sq = 7;
  for (const endSide of [-1, 1]) {
    const startX = endSide < 0 ? -bridgeLen * 0.5 : bridgeLen * 0.5 - sq * 4;
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 4; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#f8f5ec' : '#181c28';
        ctx.fillRect(startX + c * sq, -bH * 0.5 + 3 + r * sq, sq, sq);
      }
    }
  }

  // Crimson & gold race stripe across bottom of gantry
  ctx.fillStyle = state.phase === 'finished' ? '#ffd447' : '#e63946';
  ctx.fillRect(-bridgeLen * 0.5, bH * 0.5 - 6, bridgeLen, 4);

  // Center gantry banner text (or START / GO / FINISH status)
  const gantryLabel =
    state.phase === 'finished'
      ? 'CHECKERED FINISH'
      : state.startLightMode === 'go'
        ? 'AKATSUKI DRIFT  •  GO!'
        : 'AKATSUKI DRIFT';
  ctx.fillStyle = state.startLightMode === 'go' ? '#6dff8f' : '#fff8ea';
  ctx.font = '900 13px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(gantryLabel, 0, -2);

  // 5 Glowing Overhead Start-Light Pods hanging cleanly below the gantry beam!
  const podCount = 5;
  const podSpan = 128;
  ctx.fillStyle = '#0d1018';
  ctx.strokeStyle = '#384359';
  ctx.lineWidth = 1.8;
  drawRoundedRectPath(ctx, -podSpan * 0.5 - 12, bH * 0.5 - 2, podSpan + 24, 22, 5);
  ctx.fill();
  ctx.stroke();

  for (let i = 0; i < podCount; i++) {
    const lx = -podSpan * 0.5 + (i / (podCount - 1)) * podSpan;
    const ly = bH * 0.5 + 9;
    let lightColor = '#2b3242';
    let glowColor = null;

    if (state.startLightMode === 'go') {
      lightColor = '#3dff7e';
      glowColor = 'rgba(61, 255, 126, 0.72)';
    } else if (state.startLightMode === 'countdown') {
      const lit = state.countdownLit || 0;
      if (i < lit) {
        lightColor = '#ff3848';
        glowColor = 'rgba(255, 56, 72, 0.72)';
      }
    } else if (state.phase === 'finished') {
      lightColor = i % 2 === 0 ? '#ffd447' : '#fff8dc';
      glowColor = 'rgba(255, 212, 71, 0.65)';
    }

    if (glowColor) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(lx, ly, 1, lx, ly, 18);
      g.addColorStop(0, glowColor);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lx, ly, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = lightColor;
    ctx.beginPath();
    ctx.arc(lx, ly, 6.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
  ctx.restore();
}

export function renderRaceScene(ctx, width, height, state) {
  const { track, cars, playerCar, vfx, cam } = state;

  // 1. Background sky / mountain / shimmering harbor water
  drawTrackBackdrop(ctx, width, height, track, cam, state.elapsed);

  // World-space camera transform
  ctx.save();
  ctx.translate(
    width * 0.5 + cam.screenOffsetX + cam.shakeX,
    height * 0.5 + cam.screenOffsetY + cam.shakeY,
  );
  ctx.scale(cam.zoom, cam.zoom);
  ctx.rotate(cam.rot);
  ctx.translate(-cam.x, -cam.y);

  // Unit vector in world space that always projects to straight screen-UP (0, -1)
  const upX = -Math.sin(cam.rot);
  const upY = -Math.cos(cam.rot);

  // 2. Terrain contours, bridge understructure & ground scenery
  drawTerrainContours(ctx, track);
  drawBridgeUnderstructure(ctx, track, upX, upY);
  drawSceneryGround(ctx, track);

  // 3. Asphalt roadbed, kerbs, checkered line, start grid & braking chevrons
  drawRoadSurface(ctx, track);

  // 4. Persistent dark rubber drift skidmarks & warm streetlamp asphalt reflections
  renderSkidmarks(ctx, vfx);
  drawLampRoadPools(ctx, track);

  // 5. Twin guardrails & hairpin warning chevrons
  drawGuardrailsAndChevrons(ctx, track);

  // 6. Glowing headlight cones & crimson tail-light ribbons
  drawHeadlightCones(ctx, cars, track);
  drawTailLightRibbons(ctx, cars, track);

  // 7. Tire smoke & turbo boost exhaust flames
  renderSmokePuffs(ctx, vfx);
  renderBoostFlames(ctx, vfx);

  // 8. 2.5D Cars sorted back-to-front by screen Y so overlaps read naturally
  const sortedCars = [...cars].sort((a, b) => {
    const ay = a.x * Math.sin(cam.rot) + a.y * Math.cos(cam.rot);
    const by = b.x * Math.sin(cam.rot) + b.y * Math.cos(cam.rot);
    return ay - by;
  });
  for (const car of sortedCars) {
    drawCar25D(ctx, car, upX, upY, track);
  }

  // 9. Hot guardrail scrape sparks & contact sparks
  renderSparks(ctx, vfx);

  // 10. Overhead Start/Finish Gantry, suspension towers, sodium lamps & overhanging pine/sakura trees
  drawStartFinishGantry(ctx, track, state, upX, upY);
  drawOverheadCanopiesAndLamps(ctx, track, upX, upY);

  // 11. Drifting petals / night mist / celebratory finish-line fireworks
  renderAmbientParticles(ctx, vfx, track);
  renderFireworks(ctx, vfx);

  ctx.restore();

  // 12. Screen-space high-speed radial anime speedlines & cinematic rim vignette
  if (state.phase !== 'finished') {
    renderSpeedlines(ctx, width, height, playerCar.speedKmh, playerCar.boostActive, state.elapsed);
  }

  // Soft edge vignette keeps eye focused on road spectacle without darkening the center
  const vig = ctx.createRadialGradient(
    width * 0.5,
    height * 0.5,
    height * 0.42,
    width * 0.5,
    height * 0.5,
    width * 0.74,
  );
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, track.theme === 'golden-hour' ? 'rgba(32, 18, 12, 0.28)' : 'rgba(4, 8, 18, 0.42)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);
}

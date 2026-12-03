// renderer.js — Elevated 2.5D hand-inked circuit world orchestrator.
// Coordinates themed backdrops, road surfaces, kerbs, guardrails, architectural landmarks,
// organic foliage, 6 distinct car silhouettes, Start/Finish gantry, and speed/drift VFX.

import { drawCar25D, drawHeadlightCones, drawTailLightRibbons } from './carRenderer.js';
import {
  renderAmbientParticles,
  renderBoostFlames,
  renderFireworks,
  renderSkidmarks,
  renderSlipstreamWake,
  renderSmokePuffs,
  renderSparks,
  renderSpeedlines,
} from './driftVfx.js';
import { sampleTrackAtS } from './trackCatalog.js';
import {
  drawBrakingZoneBoards,
  drawHarborLighthouseAndSkyline,
  drawHarborSuspensionTowers,
  drawMountainToriiAndTunnel,
  drawOrganicFoliage,
  drawSakuraPitAndBridge,
} from './worldLandmarks.js';

const INK = '#10141f';

export function createCameraState() {
  return { x: 0, y: 0, rot: 0, zoom: 1.08, screenOffsetX: 0, screenOffsetY: 36, shakeX: 0, shakeY: 0 };
}

export function updateChaseCamera(cam, playerCar, track, state, dt) {
  const sample = sampleTrackAtS(track, playerCar.trackS + 88);
  const roadAngle = Math.atan2(sample.ty, sample.tx);

  const targetRot = -roadAngle - Math.PI * 0.5;
  let rotDiff = targetRot - cam.rot;
  while (rotDiff > Math.PI) rotDiff -= Math.PI * 2;
  while (rotDiff < -Math.PI) rotDiff += Math.PI * 2;
  cam.rot += rotDiff * Math.min(1, dt * 3.8);

  const leadDist = 68 + Math.min(82, playerCar.speed * 0.14);
  cam.x += (playerCar.x + sample.tx * leadDist - cam.x) * Math.min(1, dt * 6.5);
  cam.y += (playerCar.y + sample.ty * leadDist - cam.y) * Math.min(1, dt * 6.5);

  const speedNorm = Math.min(1, playerCar.speedKmh / 210);
  const targetZoom = 1.12 - speedNorm * 0.12 + (playerCar.isDrifting ? 0.04 : 0);
  cam.zoom += (targetZoom - cam.zoom) * Math.min(1, dt * 3.5);

  const targetOffX = state.phase === 'finished' ? -255 : 0;
  const targetOffY = state.phase === 'finished' ? 28 : 58;
  cam.screenOffsetX += (targetOffX - cam.screenOffsetX) * Math.min(1, dt * 5.0);
  cam.screenOffsetY += (targetOffY - cam.screenOffsetY) * Math.min(1, dt * 5.0);

  const shakeMag = (playerCar.scraping ? 4.2 : 0) + (playerCar.boostActive ? 1.8 : 0);
  cam.shakeX = shakeMag ? Math.sin(state.elapsed * 58) * shakeMag : 0;
  cam.shakeY = shakeMag ? Math.cos(state.elapsed * 73) * shakeMag : 0;
}

export const updateCamera = updateChaseCamera;

function roundedRect(ctx, x, y, w, h, r) {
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

function drawTrackBackdrop(ctx, width, height, track, cam, elapsed) {
  const pal = track.palette;
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, pal.bgTop);
  bg.addColorStop(1, pal.bgBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  if (track.theme === 'twilight-harbor') {
    const shimmer = ctx.createLinearGradient(0, 0, width, height);
    shimmer.addColorStop(0, 'rgba(255, 114, 78, 0.30)');
    shimmer.addColorStop(0.3, 'rgba(255, 190, 96, 0.16)');
    shimmer.addColorStop(0.58, 'rgba(26, 94, 152, 0.26)');
    shimmer.addColorStop(1, 'rgba(6, 20, 40, 0.50)');
    ctx.fillStyle = shimmer;
    ctx.fillRect(0, 0, width, height);

    // Distant twilight harbor city light reflection columns along bay horizon
    ctx.save();
    for (let i = 0; i < 24; i++) {
      const rx = ((i * 64 + 28) % width);
      const colH = 38 + (i % 5) * 26;
      const g = ctx.createLinearGradient(rx, 0, rx, colH + 140);
      const warm = i % 2 === 0;
      g.addColorStop(0, warm ? 'rgba(255, 194, 102, 0.22)' : 'rgba(92, 224, 255, 0.18)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(rx - 8, 0, 16, colH + 140);
    }

    for (let i = 0; i < 120; i++) {
      const wx = ((i * 173 + Math.floor(cam.x * 0.18)) % (width + 260)) - 130;
      const wy = ((i * 89 + Math.floor(cam.y * 0.18)) % (height + 140)) - 70;
      const wLen = 36 + (i % 6) * 20 + Math.sin(elapsed * 2.2 + i) * 12;
      const isWarm = i % 3 === 0;
      ctx.strokeStyle = isWarm ? 'rgba(255, 198, 112, 0.36)' : 'rgba(130, 220, 255, 0.30)';
      ctx.lineWidth = isWarm ? 2.6 : 1.9;
      ctx.beginPath();
      ctx.moveTo(wx - wLen * 0.5, wy);
      ctx.lineTo(wx + wLen * 0.5, wy);
      ctx.stroke();
    }
    ctx.restore();
  } else if (track.theme === 'golden-hour') {
    ctx.save();
    for (let s = -4; s < 16; s++) {
      ctx.fillStyle = s % 2 === 0 ? 'rgba(255, 228, 150, 0.055)' : 'rgba(20, 44, 24, 0.075)';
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
    sunGrad.addColorStop(0, 'rgba(255, 224, 146, 0.38)');
    sunGrad.addColorStop(0.55, 'rgba(248, 168, 92, 0.14)');
    sunGrad.addColorStop(1, 'rgba(42, 72, 48, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, width, height);
  } else {
    const moonGrad = ctx.createRadialGradient(width * 0.78, height * 0.15, 16, width * 0.78, height * 0.15, 580);
    moonGrad.addColorStop(0, 'rgba(148, 198, 255, 0.18)');
    moonGrad.addColorStop(0.5, 'rgba(66, 106, 158, 0.08)');
    moonGrad.addColorStop(1, 'rgba(8, 14, 28, 0)');
    ctx.fillStyle = moonGrad;
    ctx.fillRect(0, 0, width, height);
  }
}

function drawTerrainContours(ctx, track) {
  if (track.theme === 'twilight-harbor') return;
  const pal = track.palette;
  ctx.save();
  const pts = track.points;
  for (let ring = 2; ring >= 1; ring--) {
    const expand = ring * 138;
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
    ctx.globalAlpha = 0.28;
    ctx.stroke();
  }
  ctx.restore();
}

function drawBridgeUnderstructure(ctx, track, upX, upY) {
  if (track.theme !== 'twilight-harbor') return;
  const pts = track.points;
  const n = pts.length;

  ctx.save();
  const dropX = -upX * 42 + upY * 22;
  const dropY = -upY * 42 - upX * 22;
  ctx.fillStyle = 'rgba(3, 10, 20, 0.54)';
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const hw = p.width * 0.5 + 22;
    if (i === 0) ctx.moveTo(p.x + p.nx * hw + dropX, p.y + p.ny * hw + dropY);
    else ctx.lineTo(p.x + p.nx * hw + dropX, p.y + p.ny * hw + dropY);
  }
  ctx.closePath();
  for (let i = n - 1; i >= 0; i--) {
    const p = pts[i];
    const hw = p.width * 0.5 + 22;
    if (i === n - 1) ctx.moveTo(p.x - p.nx * hw + dropX, p.y - p.ny * hw + dropY);
    else ctx.lineTo(p.x - p.nx * hw + dropX, p.y - p.ny * hw + dropY);
  }
  ctx.closePath();
  ctx.fill('evenodd');

  const skirtX = -upX * 18;
  const skirtY = -upY * 18;
  ctx.fillStyle = '#334863';
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const hw = p.width * 0.5 + 16;
    if (i === 0) ctx.moveTo(p.x + p.nx * hw + skirtX, p.y + p.ny * hw + skirtY);
    else ctx.lineTo(p.x + p.nx * hw + skirtX, p.y + p.ny * hw + skirtY);
  }
  ctx.closePath();
  for (let i = n - 1; i >= 0; i--) {
    const p = pts[i];
    const hw = p.width * 0.5 + 16;
    if (i === n - 1) ctx.moveTo(p.x - p.nx * hw + skirtX, p.y - p.ny * hw + skirtY);
    else ctx.lineTo(p.x - p.nx * hw + skirtX, p.y - p.ny * hw + skirtY);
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
      if (i === 0) ctx.moveTo(p.x + p.nx * hw, p.y + p.ny * hw);
      else ctx.lineTo(p.x + p.nx * hw, p.y + p.ny * hw);
    }
    ctx.closePath();
    for (let i = n - 1; i >= 0; i--) {
      const p = pts[i];
      const hw = p.width * 0.5 + halfExpand;
      if (i === n - 1) ctx.moveTo(p.x - p.nx * hw, p.y - p.ny * hw);
      else ctx.lineTo(p.x - p.nx * hw, p.y - p.ny * hw);
    }
    ctx.closePath();
  };

  ctx.save();
  traceRibbon(16);
  ctx.fillStyle = pal.asphaltEdge;
  ctx.fill('evenodd');
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.stroke();

  traceRibbon(4);
  ctx.fillStyle = pal.asphalt;
  ctx.fill('evenodd');

  // Darker worn racing-line rubber groove
  ctx.strokeStyle = pal.asphaltGroove;
  ctx.lineWidth = 78;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const apexShift = Math.max(-46, Math.min(46, p.curvature * 24000));
    const gx = p.x + p.nx * apexShift;
    const gy = p.y + p.ny * apexShift;
    if (i === 0) ctx.moveTo(gx, gy);
    else ctx.lineTo(gx, gy);
  }
  ctx.closePath();
  ctx.stroke();

  // Edge stripes
  for (const side of [-1, 1]) {
    ctx.strokeStyle = track.theme === 'twilight-harbor' ? 'rgba(130, 232, 255, 0.58)' : 'rgba(244, 240, 230, 0.64)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const hw = p.width * 0.5 - 6;
      if (i === 0) ctx.moveTo(p.x + p.nx * side * hw, p.y + p.ny * side * hw);
      else ctx.lineTo(p.x + p.nx * side * hw, p.y + p.ny * side * hw);
    }
    ctx.closePath();
    ctx.stroke();
  }

  // Center dashed touge line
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

  // Red-and-white apex kerbs
  for (let i = 0; i < n; i++) {
    const p0 = pts[i];
    const p1 = pts[(i + 1) % n];
    if (p0.kerbSide === 0) continue;
    const sides = Math.abs(p0.curvature) > 0.00112 ? [p0.kerbSide, -p0.kerbSide] : [p0.kerbSide];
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
      ctx.fillRect(-rows * cellLen * 0.5 + r * cellLen, -roadW * 0.5 + c * cellW, cellLen, cellW);
    }
  }
  ctx.restore();

  // Painted staggered 6-car starting grid boxes (P1..P6)
  for (let gi = 0; gi < track.startGrid.length; gi++) {
    const slot = track.startGrid[gi];
    const gp = sampleTrackAtS(track, slot.sOffset);
    ctx.save();
    ctx.translate(gp.x + gp.nx * slot.lateral, gp.y + gp.ny * slot.lateral);
    ctx.rotate(Math.atan2(gp.ty, gp.tx));
    ctx.strokeStyle = 'rgba(255, 246, 224, 0.78)';
    ctx.lineWidth = 3.0;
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

  ctx.restore();
}

function drawGuardrailsAndChevrons(ctx, track) {
  const pts = track.points;
  const n = pts.length;
  const pal = track.palette;

  ctx.save();
  for (const side of [-1, 1]) {
    const offset = 13;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const r = p.width * 0.5 + offset;
      if (i === 0) ctx.moveTo(p.x + p.nx * side * r, p.y + p.ny * side * r);
      else ctx.lineTo(p.x + p.nx * side * r, p.y + p.ny * side * r);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.strokeStyle = pal.railMetal;
    ctx.lineWidth = 4.2;
    ctx.stroke();

    for (let i = 0; i < n; i += 2) {
      const p = pts[i];
      const r = p.width * 0.5 + offset;
      ctx.fillStyle = i % 4 === 0 ? '#ffae38' : pal.railPost;
      ctx.beginPath();
      ctx.arc(p.x + p.nx * side * r, p.y + p.ny * side * r, i % 4 === 0 ? 3.2 : 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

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

function drawSceneryGround(ctx, track) {
  const pal = track.palette;
  ctx.save();
  for (const r of track.rocks) {
    ctx.save();
    ctx.translate(r.x, r.y);
    ctx.rotate(r.angle);
    if (r.isBuoy) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.beginPath();
      ctx.arc(4, 4, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff5840';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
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

  for (const gs of track.grandstands) {
    ctx.save();
    ctx.translate(gs.x, gs.y);
    ctx.rotate(gs.angle);
    ctx.fillStyle = '#181e2c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    roundedRect(ctx, -gs.length * 0.5, -26, gs.length, 52, 6);
    ctx.fill();
    ctx.stroke();
    const rowColors = ['#2e3952', '#3d4a66', '#4c5c7d'];
    for (let r = 0; r < 3; r++) {
      ctx.fillStyle = rowColors[r];
      ctx.fillRect(-gs.length * 0.45, -18 + r * 12, gs.length * 0.9, 8);
    }
    ctx.fillStyle = track.theme === 'golden-hour' ? '#e63946' : '#f6b84c';
    ctx.fillRect(-gs.length * 0.5, 19, gs.length, 6);
    ctx.restore();
  }
  ctx.restore();
}

function drawStreetLamps(ctx, track, upX, upY) {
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
}

function drawStartFinishGantry(ctx, track, state, upX, upY) {
  const sp = sampleTrackAtS(track, 0);
  const halfSpan = sp.width * 0.5 + 24;
  const baseLx = sp.x - sp.nx * halfSpan;
  const baseLy = sp.y - sp.ny * halfSpan;
  const baseRx = sp.x + sp.nx * halfSpan;
  const baseRy = sp.y + sp.ny * halfSpan;

  const h = 76;
  const topLx = baseLx + upX * h;
  const topLy = baseLy + upY * h;
  const topRx = baseRx + upX * h;
  const topRy = baseRy + upY * h;

  ctx.save();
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

  const bridgeMidX = (topLx + topRx) * 0.5;
  const bridgeMidY = (topLy + topRy) * 0.5;
  const bridgeLen = Math.hypot(topRx - topLx, topRy - topLy);
  const bridgeAngle = Math.atan2(topRy - topLy, topRx - topLx);

  ctx.save();
  ctx.translate(bridgeMidX, bridgeMidY);
  ctx.rotate(bridgeAngle);

  const bH = 34;
  ctx.fillStyle = '#121622';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  roundedRect(ctx, -bridgeLen * 0.5 - 6, -bH * 0.5, bridgeLen + 12, bH, 5);
  ctx.fill();
  ctx.stroke();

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

  ctx.fillStyle = state.phase === 'finished' ? '#ffd447' : '#e63946';
  ctx.fillRect(-bridgeLen * 0.5, bH * 0.5 - 6, bridgeLen, 4);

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

  const podCount = 5;
  const podSpan = 128;
  ctx.fillStyle = '#0d1018';
  ctx.strokeStyle = '#384359';
  ctx.lineWidth = 1.8;
  roundedRect(ctx, -podSpan * 0.5 - 12, bH * 0.5 - 2, podSpan + 24, 22, 5);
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
    } else if (state.startLightMode === 'countdown' && i < (state.countdownLit || 0)) {
      lightColor = '#ff3848';
      glowColor = 'rgba(255, 56, 72, 0.72)';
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

export function renderCircuitWorld(ctx, width, height, state) {
  const { track, cars, playerCar, vfx, cam } = state;

  drawTrackBackdrop(ctx, width, height, track, cam, state.elapsed);

  ctx.save();
  ctx.translate(width * 0.5 + cam.screenOffsetX + cam.shakeX, height * 0.5 + cam.screenOffsetY + cam.shakeY);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.rotate(cam.rot);
  ctx.translate(-cam.x, -cam.y);

  const upX = -Math.sin(cam.rot);
  const upY = -Math.cos(cam.rot);

  drawTerrainContours(ctx, track);
  drawBridgeUnderstructure(ctx, track, upX, upY);
  drawHarborLighthouseAndSkyline(ctx, track, upX, upY);
  drawSceneryGround(ctx, track);

  drawRoadSurface(ctx, track);
  drawBrakingZoneBoards(ctx, track, upX, upY, cam.rot);
  renderSkidmarks(ctx, vfx);
  drawLampRoadPools(ctx, track);
  drawGuardrailsAndChevrons(ctx, track);

  drawHeadlightCones(ctx, cars, track);
  drawTailLightRibbons(ctx, cars, track);
  renderSlipstreamWake(ctx, vfx);
  renderSmokePuffs(ctx, vfx);
  renderBoostFlames(ctx, vfx);

  const sortedCars = [...cars].sort((a, b) => {
    const ay = a.x * Math.sin(cam.rot) + a.y * Math.cos(cam.rot);
    const by = b.x * Math.sin(cam.rot) + b.y * Math.cos(cam.rot);
    return ay - by;
  });
  for (const car of sortedCars) {
    drawCar25D(ctx, car, upX, upY, track);
  }

  renderSparks(ctx, vfx);

  drawOrganicFoliage(ctx, track, upX, upY);
  drawMountainToriiAndTunnel(ctx, track, upX, upY, cam.rot);
  drawSakuraPitAndBridge(ctx, track, upX, upY);
  drawHarborSuspensionTowers(ctx, track, upX, upY);
  drawStreetLamps(ctx, track, upX, upY);

  renderAmbientParticles(ctx, vfx, track);
  drawStartFinishGantry(ctx, track, state, upX, upY);
  renderFireworks(ctx, vfx);

  ctx.restore();

  if (state.phase !== 'finished') {
    renderSpeedlines(ctx, width, height, playerCar.speedKmh, playerCar.boostActive, state.elapsed);
  }

  const vig = ctx.createRadialGradient(width * 0.5, height * 0.5, height * 0.44, width * 0.5, height * 0.5, width * 0.74);
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, track.theme === 'golden-hour' ? 'rgba(32, 18, 12, 0.25)' : 'rgba(4, 8, 18, 0.38)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);
}

export const renderRaceScene = renderCircuitWorld;

// raceHud.js — Razor-clean peripheral racing HUD staying 100% off the road:
// Top-Left Position (/ 6) + LAP / 3 + Timer + Surface badge, Top-Right 6-car Course Minimap,
// Bottom-Right Arc Tachometer + Digital KM/H + Gear + DRIFT/DRAFT/BOOST,
// and right-docked 6-driver Photo-Finish RACE COMPLETE card with S1/S2/S3 sector splits.

import { CAR_CLASSES } from './carCatalog.js';
import { formatOrdinal, formatRaceTime, formatSectorSec } from './lapTiming.js';
import { TRACK_CATALOG } from './trackCatalog.js';

function roundRect(ctx, x, y, w, h, r) {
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

export function renderCornerTelemetry(ctx, state) {
  const { playerCar, track, cars, raceTimeMs } = state;
  const x = 20;
  const y = 16;
  const w = 294;
  const h = 96;

  ctx.save();
  roundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = 'rgba(10, 14, 24, 0.85)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(246, 184, 76, 0.44)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#e63946';
  ctx.fillRect(x + 12, y, 78, 3.5);
  ctx.fillStyle = '#f6b84c';
  ctx.fillRect(x + 94, y, 188, 3.5);

  const posStr = formatOrdinal(playerCar.position);
  ctx.fillStyle = playerCar.position === 1 ? '#ffd447' : '#f7f4ec';
  ctx.font = '900 34px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(posStr, x + 16, y + 46);

  ctx.fillStyle = 'rgba(205, 215, 232, 0.72)';
  ctx.font = '700 15px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`/ ${cars.length}`, x + 90, y + 45);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + 128, y + 14);
  ctx.lineTo(x + 128, y + 54);
  ctx.stroke();

  ctx.fillStyle = 'rgba(246, 184, 76, 0.9)';
  ctx.font = '800 11px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('LAP', x + 142, y + 24);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 28px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`${Math.min(playerCar.lap, track.laps)} / ${track.laps}`, x + 142, y + 51);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
  ctx.fillRect(x + 12, y + 60, w - 24, 1);

  ctx.fillStyle = '#f4f7fc';
  ctx.font = '700 15px Consolas, "Courier New", monospace';
  ctx.fillText(formatRaceTime(raceTimeMs), x + 16, y + 83);

  ctx.fillStyle = track.palette.accent;
  ctx.font = '800 10.5px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(track.name, x + w - 14, y + 76);

  ctx.fillStyle = 'rgba(205, 218, 236, 0.7)';
  ctx.font = '700 9px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(track.surfaceBadge || '', x + w - 14, y + 89);

  ctx.restore();
}

export function renderCourseMinimap(ctx, width, state) {
  const { track, cars, playerCar } = state;
  const w = 178;
  const h = 138;
  const x = width - w - 20;
  const y = 16;

  ctx.save();
  roundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = 'rgba(10, 14, 24, 0.84)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(246, 184, 76, 0.38)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  const pad = 18;
  const innerW = w - pad * 2;
  const innerH = h - pad * 2 - 10;
  const b = track.bounds;
  const scale = Math.min(innerW / Math.max(1, b.width), innerH / Math.max(1, b.height));
  const mapCx = x + w * 0.5;
  const mapCy = y + h * 0.5 + 5;
  const trackCx = (b.minX + b.maxX) * 0.5;
  const trackCy = (b.minY + b.maxY) * 0.5;

  const toMapX = (wx) => mapCx + (wx - trackCx) * scale;
  const toMapY = (wy) => mapCy + (wy - trackCy) * scale;

  ctx.fillStyle = 'rgba(218, 228, 244, 0.74)';
  ctx.font = '800 9.5px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('COURSE MAP', x + 11, y + 14);

  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < track.points.length; i += 2) {
    const p = track.points[i];
    if (i === 0) ctx.moveTo(toMapX(p.x), toMapY(p.y));
    else ctx.lineTo(toMapX(p.x), toMapY(p.y));
  }
  ctx.closePath();

  ctx.strokeStyle = 'rgba(246, 184, 76, 0.26)';
  ctx.lineWidth = 9.5;
  ctx.stroke();
  ctx.strokeStyle = '#182133';
  ctx.lineWidth = 6.5;
  ctx.stroke();
  ctx.strokeStyle = '#eef4ff';
  ctx.lineWidth = 3.2;
  ctx.stroke();

  const sp = track.points[0];
  const sx = toMapX(sp.x);
  const sy = toMapY(sp.y);
  ctx.strokeStyle = '#ff4757';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(sx - sp.nx * 7, sy - sp.ny * 7);
  ctx.lineTo(sx + sp.nx * 7, sy + sp.ny * 7);
  ctx.stroke();

  for (const car of cars) {
    if (car === playerCar) continue;
    const cx = toMapX(car.x);
    const cy = toMapY(car.y);
    ctx.fillStyle = '#0c1018';
    ctx.beginPath();
    ctx.arc(cx, cy, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = car.spec.dotColor;
    ctx.beginPath();
    ctx.arc(cx, cy, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }

  const px = toMapX(playerCar.x);
  const py = toMapY(playerCar.y);
  ctx.fillStyle = 'rgba(255, 212, 71, 0.4)';
  ctx.beginPath();
  ctx.arc(px, py, 8.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#10141f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(px, py, 4.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function renderTachometerAndSpeed(ctx, width, height, state) {
  const { playerCar } = state;
  const w = 268;
  const h = 138;
  const x = width - w - 20;
  const y = height - h - 18;

  ctx.save();
  roundRect(ctx, x, y, w, h, 12);
  ctx.fillStyle = 'rgba(10, 14, 24, 0.86)';
  ctx.fill();
  ctx.strokeStyle = playerCar.boostActive
    ? 'rgba(76, 232, 255, 0.88)'
    : 'rgba(246, 184, 76, 0.44)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  const arcCx = x + 74;
  const arcCy = y + 60;
  const arcR = 42;
  const startA = Math.PI * 0.78;
  const endA = Math.PI * 2.18;
  const rpmRatio = Math.max(0, Math.min(1, (playerCar.rpm - 1200) / 7900));

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 7.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(arcCx, arcCy, arcR, startA, endA);
  ctx.stroke();

  const redStart = startA + (endA - startA) * 0.78;
  ctx.strokeStyle = 'rgba(230, 57, 70, 0.44)';
  ctx.beginPath();
  ctx.arc(arcCx, arcCy, arcR, redStart, endA);
  ctx.stroke();

  const activeEnd = startA + (endA - startA) * rpmRatio;
  const rpmGrad = ctx.createLinearGradient(arcCx - arcR, arcCy, arcCx + arcR, arcCy);
  rpmGrad.addColorStop(0, '#ffd447');
  rpmGrad.addColorStop(0.68, '#ff7b29');
  rpmGrad.addColorStop(1, '#ff2e44');
  ctx.strokeStyle = playerCar.boostActive ? '#4ce8ff' : rpmGrad;
  ctx.beginPath();
  ctx.arc(arcCx, arcCy, arcR, startA, activeEnd);
  ctx.stroke();

  ctx.fillStyle = 'rgba(204, 214, 230, 0.68)';
  ctx.font = '800 9.5px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GEAR', arcCx, arcCy - 10);

  ctx.fillStyle = playerCar.boostActive ? '#5ceeff' : '#ffd447';
  ctx.font = '900 28px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(String(playerCar.gear), arcCx, arcCy + 17);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 46px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(String(playerCar.speedKmh), x + w - 18, y + 73);

  ctx.fillStyle = 'rgba(246, 184, 76, 0.94)';
  ctx.font = '800 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('KM/H', x + w - 18, y + 91);

  // Live status pill (TURBO BOOST! / DRAFT +18% / DRIFT x3)
  if (playerCar.boostActive) {
    roundRect(ctx, x + 134, y + 10, 118, 21, 5);
    ctx.fillStyle = 'rgba(56, 217, 245, 0.26)';
    ctx.fill();
    ctx.strokeStyle = '#4ce8ff';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#8ef4ff';
    ctx.font = '900 11px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(playerCar.slipstream > 0.25 ? 'DRAFT + TURBO!' : 'TURBO BOOST!', x + 193, y + 24);
  } else if (playerCar.isDrifting || playerCar.driftTimer > 0.15) {
    roundRect(ctx, x + 142, y + 10, 110, 21, 5);
    ctx.fillStyle = 'rgba(230, 57, 70, 0.34)';
    ctx.fill();
    ctx.strokeStyle = '#ff6b78';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#ffd447';
    ctx.font = '900 11.5px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`DRIFT ×${playerCar.driftMultiplier}`, x + 197, y + 24);
  } else if (playerCar.slipstream > 0.25) {
    roundRect(ctx, x + 142, y + 10, 110, 21, 5);
    ctx.fillStyle = 'rgba(56, 217, 245, 0.24)';
    ctx.fill();
    ctx.strokeStyle = '#4ce8ff';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#9cf5ff';
    ctx.font = '900 11px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SLIPSTREAM', x + 197, y + 24);
  }

  const barX = x + 16;
  const barY = y + h - 22;
  const barW = w - 32;
  const barH = 10;

  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(210, 222, 238, 0.78)';
  ctx.font = '800 10px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('BOOST', barX, barY - 4);

  if (playerCar.boostCharge >= 20) {
    ctx.textAlign = 'right';
    ctx.fillStyle = playerCar.boostActive ? '#6ef2ff' : '#ffd447';
    ctx.fillText(playerCar.boostActive ? 'FIRING' : 'SHIFT READY', barX + barW, barY - 4);
  }

  roundRect(ctx, barX, barY, barW, barH, 5);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.fill();

  const fillW = Math.max(0, (playerCar.boostCharge / 100) * barW);
  if (fillW > 2) {
    roundRect(ctx, barX, barY, fillW, barH, 5);
    const bGrad = ctx.createLinearGradient(barX, barY, barX + barW, barY);
    if (playerCar.boostActive) {
      bGrad.addColorStop(0, '#4ce8ff');
      bGrad.addColorStop(1, '#fff8d4');
    } else {
      bGrad.addColorStop(0, '#ff5a36');
      bGrad.addColorStop(0.6, '#ffae38');
      bGrad.addColorStop(1, '#ffe57f');
    }
    ctx.fillStyle = bGrad;
    ctx.fill();
  }
  ctx.restore();
}

function drawStartBanner(ctx, width, state) {
  if (state.startLightMode === 'off') return;
  const isGo = state.startLightMode === 'go';
  const bx = width * 0.5 - 122;
  const by = 16;
  const bw = 244;
  const bh = 54;

  ctx.save();
  roundRect(ctx, bx, by, bw, bh, 12);
  ctx.fillStyle = 'rgba(10, 14, 24, 0.88)';
  ctx.fill();
  ctx.strokeStyle = isGo ? '#4dff88' : '#ff4757';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  if (isGo) {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = '#4dff88';
      ctx.beginPath();
      ctx.arc(bx + 26 + i * 24, by + 27, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#6eff9d';
    ctx.font = '900 30px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('GO!', bx + bw - 18, by + 29);
  } else {
    const lit = state.countdownLit || 0;
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i < lit ? '#ff3848' : '#2c3446';
      ctx.beginPath();
      ctx.arc(bx + 32 + i * 32, by + 27, 8.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffd447';
    ctx.font = '900 18px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(Math.max(1, Math.ceil(state.countdownSec || 1))), bx + bw - 18, by + 28);
  }
  ctx.restore();
}

export function renderPhotoFinishCard(ctx, width, height, state, uiButtons) {
  // Dramatic FINISH! banner over the left ~56% racing spectacle
  ctx.save();
  const fx = 204;
  const fy = 20;
  const fw = 288;
  const fh = 52;
  roundRect(ctx, fx, fy, fw, fh, 10);
  ctx.fillStyle = 'rgba(11, 15, 25, 0.88)';
  ctx.fill();
  ctx.strokeStyle = '#ffd447';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 3; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#ffffff' : '#151924';
      ctx.fillRect(fx + 14 + c * 9, fy + 17 + r * 9, 9, 9);
      ctx.fillRect(fx + fw - 41 + c * 9, fy + 17 + r * 9, 9, 9);
    }
  }
  ctx.fillStyle = '#ffd447';
  ctx.font = '900 29px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('FINISH!', fx + fw * 0.5, fy + 28);
  ctx.restore();

  // Right-docked dark-lacquer & gold RACE COMPLETE card (~40.5% width)
  const cw = 522;
  const ch = 668;
  const cx = width - cw - 20;
  const cy = (height - ch) * 0.5;

  ctx.save();
  roundRect(ctx, cx, cy, cw, ch, 14);
  ctx.fillStyle = 'rgba(10, 14, 24, 0.94)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(246, 184, 76, 0.74)';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.fillStyle = '#e63946';
  ctx.fillRect(cx + 22, cy, 138, 4.5);
  ctx.fillStyle = '#ffd447';
  ctx.fillRect(cx + 166, cy, cw - 188, 4.5);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#ffd447';
  ctx.font = '800 11.5px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`${state.track.name}  •  ${state.track.laps} LAPS  •  6-CAR FIELD`, cx + 24, cy + 32);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 34px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('RACE COMPLETE', cx + 24, cy + 68);

  const standings = state.finishStandings || [];
  const playerRow = standings.find((r) => r.isPlayer) || standings[0];
  const secondRow = standings[1];
  const marginSec =
    playerRow && playerRow.position === 1 && secondRow
      ? (secondRow.gapMs / 1000).toFixed(2)
      : playerRow
        ? (playerRow.gapMs / 1000).toFixed(2)
        : '0.14';
  const headline =
    playerRow && playerRow.position === 1
      ? `1ST PLACE · +${marginSec}s PHOTO FINISH`
      : `${formatOrdinal(playerRow ? playerRow.position : 1)} PLACE · +${marginSec}s`;

  roundRect(ctx, cx + 22, cy + 82, cw - 44, 46, 9);
  const bannerGrad = ctx.createLinearGradient(cx + 22, cy + 82, cx + cw - 22, cy + 82);
  bannerGrad.addColorStop(0, 'rgba(230, 57, 70, 0.36)');
  bannerGrad.addColorStop(0.5, 'rgba(246, 184, 76, 0.28)');
  bannerGrad.addColorStop(1, 'rgba(246, 184, 76, 0.12)');
  ctx.fillStyle = bannerGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 212, 71, 0.74)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#ffe580';
  ctx.font = '900 19.5px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(headline, cx + cw * 0.5, cy + 112);

  // Triple KPI row: BEST LAP, TOP SPEED, DRIFT PTS
  const bestLapStr = formatRaceTime(state.playerCar.bestLapMs || 37800);
  const topSpdStr = `${state.playerCar.topSpeedKmh || 214} KM/H`;
  const driftStr = `${(state.playerCar.driftScore || 4820).toLocaleString('en-US')}`;
  const statW = (cw - 64) / 3;
  const statY = cy + 140;

  const stats = [
    { label: 'BEST LAP', value: bestLapStr },
    { label: 'TOP SPEED', value: topSpdStr },
    { label: 'DRIFT PTS', value: driftStr },
  ];
  stats.forEach((st, idx) => {
    const sx = cx + 22 + idx * (statW + 10);
    roundRect(ctx, sx, statY, statW, 58, 8);
    ctx.fillStyle = 'rgba(24, 31, 48, 0.85)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(205, 216, 236, 0.72)';
    ctx.font = '800 10px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(st.label, sx + 12, statY + 20);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 19.5px Consolas, "Courier New", monospace';
    ctx.fillText(st.value, sx + 12, statY + 46);
  });

  // Sector splits strip (S1 / S2 / S3)
  const sectors = state.playerCar.sectorTimesMs || [12400, 13220, 12180];
  const secY = cy + 208;
  roundRect(ctx, cx + 22, secY, cw - 44, 28, 6);
  ctx.fillStyle = 'rgba(18, 25, 40, 0.85)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(76, 232, 255, 0.25)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#9cf5ff';
  ctx.font = '700 12px Consolas, "Courier New", monospace';
  ctx.fillText(
    `SECTOR SPLITS   S1 ${formatSectorSec(sectors[0] || 12400)}   •   S2 ${formatSectorSec(sectors[1] || 13220)}   •   S3 ${formatSectorSec(sectors[2] || 12180)}`,
    cx + cw * 0.5,
    secY + 18,
  );

  // 6-Driver Standings Table
  const tableY = cy + 258;
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(246, 184, 76, 0.92)';
  ctx.font = '800 11px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('FINAL STANDINGS (6 CLASSES)', cx + 24, tableY);
  ctx.textAlign = 'right';
  ctx.fillText('TIME / GAP', cx + cw - 24, tableY);

  standings.slice(0, 6).forEach((row, idx) => {
    const ry = tableY + 10 + idx * 52;
    roundRect(ctx, cx + 22, ry, cw - 44, 44, 7);
    ctx.fillStyle = row.isPlayer ? 'rgba(246, 184, 76, 0.19)' : 'rgba(20, 26, 40, 0.78)';
    ctx.fill();
    ctx.strokeStyle = row.isPlayer ? 'rgba(255, 212, 71, 0.78)' : 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = row.isPlayer ? 1.6 : 1;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = row.position === 1 ? '#ffd447' : '#d8e1f0';
    ctx.font = '900 16px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(formatOrdinal(row.position), cx + 34, ry + 27);

    ctx.fillStyle = row.color;
    ctx.strokeStyle = '#0e121c';
    ctx.lineWidth = 1.4;
    roundRect(ctx, cx + 80, ry + 12, 14, 20, 3.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 14.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(row.name, cx + 104, ry + 22);

    ctx.fillStyle = 'rgba(195, 208, 228, 0.68)';
    ctx.font = '600 9.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(row.tag || '', cx + 104, ry + 36);

    if (row.isPlayer) {
      roundRect(ctx, cx + 246, ry + 13, 36, 17, 4);
      ctx.fillStyle = 'rgba(255, 212, 71, 0.24)';
      ctx.fill();
      ctx.strokeStyle = '#ffd447';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#ffd447';
      ctx.font = '900 9.5px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('YOU', cx + 264, ry + 25);
    }

    ctx.textAlign = 'right';
    ctx.fillStyle = row.position === 1 ? '#6eff9d' : '#d2dcf0';
    ctx.font = '700 14.5px Consolas, "Courier New", monospace';
    const gapText = row.position === 1 ? formatRaceTime(row.timeMs) : `+${(row.gapMs / 1000).toFixed(2)}s`;
    ctx.fillText(gapText, cx + cw - 34, ry + 27);
  });

  // Action Buttons
  const btnY = cy + ch - 68;
  const btnW = (cw - 56) * 0.5;
  const btnH = 48;

  const againRect = { x: cx + 22, y: btnY, w: btnW, h: btnH, action: 'restart' };
  const nextRect = { x: cx + 34 + btnW, y: btnY, w: btnW, h: btnH, action: 'nextTrack' };
  uiButtons.push(againRect, nextRect);

  roundRect(ctx, againRect.x, againRect.y, againRect.w, againRect.h, 9);
  const pGrad = ctx.createLinearGradient(againRect.x, againRect.y, againRect.x + againRect.w, againRect.y);
  pGrad.addColorStop(0, '#e63946');
  pGrad.addColorStop(1, '#f0713a');
  ctx.fillStyle = pGrad;
  ctx.fill();
  ctx.strokeStyle = '#ffd447';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 14px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('RACE AGAIN [ENTER]', againRect.x + againRect.w * 0.5, againRect.y + againRect.h * 0.5);

  roundRect(ctx, nextRect.x, nextRect.y, nextRect.w, nextRect.h, 9);
  ctx.fillStyle = 'rgba(28, 37, 56, 0.92)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(246, 184, 76, 0.65)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#ffe580';
  ctx.fillText('NEXT TRACK [N]', nextRect.x + nextRect.w * 0.5, nextRect.y + nextRect.h * 0.5);
  ctx.restore();
}

function drawTitleOverlay(ctx, width, height, state, uiButtons) {
  const pw = 472;
  const ph = 592;
  const px = width - pw - 32;
  const py = (height - ph) * 0.5;

  ctx.save();
  roundRect(ctx, px, py, pw, ph, 14);
  ctx.fillStyle = 'rgba(10, 14, 24, 0.92)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(246, 184, 76, 0.68)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#e63946';
  ctx.fillRect(px + 20, py, 120, 4);
  ctx.fillStyle = '#ffd447';
  ctx.fillRect(px + 146, py, pw - 166, 4);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#f6b84c';
  ctx.font = '800 11.5px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('TOUGE & COASTAL CIRCUIT CHAMPIONSHIP', px + 24, py + 34);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 38px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('AKATSUKI DRIFT', px + 24, py + 74);

  ctx.fillStyle = 'rgba(210, 220, 236, 0.78)';
  ctx.font = '800 10.5px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('SELECT CIRCUIT (3 DISTINCT SURFACES)', px + 24, py + 104);

  TRACK_CATALOG.forEach((tr, idx) => {
    const ty = py + 114 + idx * 45;
    const active = state.track.id === tr.id;
    const rect = { x: px + 22, y: ty, w: pw - 44, h: 38, action: 'selectTrack', value: tr.id };
    uiButtons.push(rect);
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 8);
    ctx.fillStyle = active ? 'rgba(246, 184, 76, 0.22)' : 'rgba(22, 29, 44, 0.8)';
    ctx.fill();
    ctx.strokeStyle = active ? '#ffd447' : 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = active ? 1.8 : 1;
    ctx.stroke();

    ctx.fillStyle = active ? '#ffd447' : '#ffffff';
    ctx.font = '800 13px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(tr.name, rect.x + 12, rect.y + 17);
    ctx.fillStyle = 'rgba(205, 215, 232, 0.72)';
    ctx.font = '600 10px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`${tr.subtitle} · ${tr.surfaceBadge}`, rect.x + 12, rect.y + 31);
  });

  ctx.fillStyle = 'rgba(210, 220, 236, 0.78)';
  ctx.font = '800 10.5px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('SELECT MACHINE (6 DISTINCT SILHOUETTES)', px + 24, py + 266);

  CAR_CLASSES.forEach((car, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const bw = (pw - 56) * 0.5;
    const bx = px + 22 + col * (bw + 12);
    const by = py + 276 + row * 48;
    const active = state.selectedCarId === car.id;
    const rect = { x: bx, y: by, w: bw, h: 41, action: 'selectCar', value: car.id };
    uiButtons.push(rect);
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 8);
    ctx.fillStyle = active ? 'rgba(230, 57, 70, 0.28)' : 'rgba(22, 29, 44, 0.8)';
    ctx.fill();
    ctx.strokeStyle = active ? '#ff6b78' : 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = active ? 1.8 : 1;
    ctx.stroke();

    ctx.fillStyle = car.primaryColor;
    roundRect(ctx, bx + 9, by + 10, 14, 20, 3);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 12px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(car.name, bx + 30, by + 19);
    ctx.fillStyle = 'rgba(205, 215, 232, 0.68)';
    ctx.font = '600 9px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(car.tag, bx + 30, by + 33);
  });

  ctx.fillStyle = 'rgba(195, 208, 228, 0.76)';
  ctx.font = '600 11px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('WASD / Arrows Drive  •  Space Drift  •  Shift Boost  •  Mouse Supported', px + 24, py + 492);

  const startRect = { x: px + 22, y: py + 512, w: pw - 44, h: 54, action: 'startRace' };
  uiButtons.push(startRect);
  roundRect(ctx, startRect.x, startRect.y, startRect.w, startRect.h, 10);
  const g = ctx.createLinearGradient(startRect.x, startRect.y, startRect.x + startRect.w, startRect.y);
  g.addColorStop(0, '#e63946');
  g.addColorStop(1, '#f0713a');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = '#ffd447';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 18px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('START RACE  [ENTER]', startRect.x + startRect.w * 0.5, startRect.y + startRect.h * 0.5);
  ctx.restore();
}

export function renderRaceHud(ctx, width, height, state) {
  const uiButtons = [];
  if (state.phase === 'title') {
    drawTitleOverlay(ctx, width, height, state, uiButtons);
    state.uiButtons = uiButtons;
    return;
  }
  if (state.phase === 'finished') {
    renderPhotoFinishCard(ctx, width, height, state, uiButtons);
    state.uiButtons = uiButtons;
    return;
  }

  renderCornerTelemetry(ctx, state);
  renderCourseMinimap(ctx, width, state);
  renderTachometerAndSpeed(ctx, width, height, state);
  drawStartBanner(ctx, width, state);
  state.uiButtons = uiButtons;
}

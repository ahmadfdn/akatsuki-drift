// raceHud.js — Razor-clean peripheral racing HUD that stays 100% off the road:
// Top-Left Position + LAP / 3 + Timer, Top-Right Track Silhouette Minimap,
// Bottom-Right Arc Tachometer + Digital KM/H + Gear + DRIFT/BOOST bar,
// plus sleek right-docked Photo-Finish Race Complete card and interactive buttons.

import { CAR_ROSTER } from './carPhysics.js';
import { formatOrdinal, formatRaceTime } from './lapTiming.js';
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

function drawTopLeftTelemetry(ctx, state) {
  const { playerCar, track, raceTimeMs } = state;
  const x = 22;
  const y = 18;
  const w = 286;
  const h = 92;

  ctx.save();
  // Dark-lacquer glass badge
  roundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = 'rgba(11, 15, 24, 0.84)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(246, 184, 76, 0.42)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Signature crimson & gold top edge stripe
  ctx.fillStyle = '#e63946';
  ctx.fillRect(x + 12, y, 76, 3.5);
  ctx.fillStyle = '#f6b84c';
  ctx.fillRect(x + 92, y, 182, 3.5);

  // Position badge (1ST / 4)
  const posStr = formatOrdinal(playerCar.position);
  ctx.fillStyle = playerCar.position === 1 ? '#ffd447' : '#f7f4ec';
  ctx.font = '900 34px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(posStr, x + 16, y + 46);

  ctx.fillStyle = 'rgba(205, 215, 232, 0.72)';
  ctx.font = '700 15px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('/ 4', x + 90, y + 45);

  // Vertical divider
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + 128, y + 14);
  ctx.lineTo(x + 128, y + 54);
  ctx.stroke();

  // Bold LAP counter
  ctx.fillStyle = 'rgba(246, 184, 76, 0.9)';
  ctx.font = '800 11px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('LAP', x + 142, y + 24);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 28px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`${Math.min(playerCar.lap, track.laps)} / ${track.laps}`, x + 142, y + 51);

  // Compact bottom row: Race Timer + Track Name
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.fillRect(x + 12, y + 60, w - 24, 1);

  ctx.fillStyle = '#f4f7fc';
  ctx.font = '700 15px Consolas, "Courier New", monospace';
  ctx.fillText(formatRaceTime(raceTimeMs), x + 16, y + 81);

  ctx.fillStyle = track.palette.accent;
  ctx.font = '800 11px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(track.name, x + w - 14, y + 80);

  ctx.restore();
}

function drawTopRightMinimap(ctx, width, state) {
  const { track, cars, playerCar } = state;
  const w = 176;
  const h = 136;
  const x = width - w - 22;
  const y = 18;

  ctx.save();
  roundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = 'rgba(11, 15, 24, 0.82)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(246, 184, 76, 0.36)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Fit closed track spline neatly inside the minimap box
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

  // Tiny header tag
  ctx.fillStyle = 'rgba(218, 228, 244, 0.72)';
  ctx.font = '800 9.5px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('COURSE MAP', x + 11, y + 14);

  // Glowing track silhouette
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < track.points.length; i += 2) {
    const p = track.points[i];
    const mx = toMapX(p.x);
    const my = toMapY(p.y);
    if (i === 0) ctx.moveTo(mx, my);
    else ctx.lineTo(mx, my);
  }
  ctx.closePath();

  // Outer glow + bold ribbon
  ctx.strokeStyle = 'rgba(246, 184, 76, 0.25)';
  ctx.lineWidth = 9.5;
  ctx.stroke();

  ctx.strokeStyle = '#182133';
  ctx.lineWidth = 6.5;
  ctx.stroke();

  ctx.strokeStyle = '#eef4ff';
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Start/Finish tick mark on minimap
  const sp = track.points[0];
  const sx = toMapX(sp.x);
  const sy = toMapY(sp.y);
  ctx.strokeStyle = '#ff4757';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(sx - sp.nx * 7, sy - sp.ny * 7);
  ctx.lineTo(sx + sp.nx * 7, sy + sp.ny * 7);
  ctx.stroke();

  // Rival car dots
  for (const car of cars) {
    if (car === playerCar) continue;
    const cx = toMapX(car.x);
    const cy = toMapY(car.y);
    ctx.fillStyle = '#0c1018';
    ctx.beginPath();
    ctx.arc(cx, cy, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = car.spec.dotColor;
    ctx.beginPath();
    ctx.arc(cx, cy, 3.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Player dot with bright golden halo
  const px = toMapX(playerCar.x);
  const py = toMapY(playerCar.y);
  ctx.fillStyle = 'rgba(255, 212, 71, 0.38)';
  ctx.beginPath();
  ctx.arc(px, py, 9, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#10141f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(px, py, 5.0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawBottomRightTachometer(ctx, width, height, state) {
  const { playerCar } = state;
  const w = 266;
  const h = 136;
  const x = width - w - 22;
  const y = height - h - 20;

  ctx.save();
  roundRect(ctx, x, y, w, h, 12);
  ctx.fillStyle = 'rgba(11, 15, 24, 0.86)';
  ctx.fill();
  ctx.strokeStyle = playerCar.boostActive
    ? 'rgba(76, 232, 255, 0.85)'
    : 'rgba(246, 184, 76, 0.42)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Sweeping Arc Tachometer on left half of cluster (clean clearance above BOOST bar)
  const arcCx = x + 74;
  const arcCy = y + 60;
  const arcR = 42;
  const startA = Math.PI * 0.78;
  const endA = Math.PI * 2.18;
  const rpmRatio = Math.max(0, Math.min(1, (playerCar.rpm - 1200) / 7800));

  // Track ring background
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 7.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(arcCx, arcCy, arcR, startA, endA);
  ctx.stroke();

  // Redline zone indicator
  const redStart = startA + (endA - startA) * 0.78;
  ctx.strokeStyle = 'rgba(230, 57, 70, 0.42)';
  ctx.lineWidth = 7.5;
  ctx.beginPath();
  ctx.arc(arcCx, arcCy, arcR, redStart, endA);
  ctx.stroke();

  // Active RPM sweep
  const activeEnd = startA + (endA - startA) * rpmRatio;
  const rpmGrad = ctx.createLinearGradient(arcCx - arcR, arcCy, arcCx + arcR, arcCy);
  rpmGrad.addColorStop(0, '#ffd447');
  rpmGrad.addColorStop(0.68, '#ff7b29');
  rpmGrad.addColorStop(1, '#ff2e44');
  ctx.strokeStyle = playerCar.boostActive ? '#4ce8ff' : rpmGrad;
  ctx.lineWidth = 7.5;
  ctx.beginPath();
  ctx.arc(arcCx, arcCy, arcR, startA, activeEnd);
  ctx.stroke();

  // Center Gear indicator inside tach arc
  ctx.fillStyle = 'rgba(204, 214, 230, 0.65)';
  ctx.font = '800 9.5px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GEAR', arcCx, arcCy - 10);

  ctx.fillStyle = playerCar.boostActive ? '#5ceeff' : '#ffd447';
  ctx.font = '900 28px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(String(playerCar.gear), arcCx, arcCy + 17);

  // Bold Digital Speed Readout (e.g. 148 KM/H)
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 46px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(String(playerCar.speedKmh), x + w - 18, y + 72);

  ctx.fillStyle = 'rgba(246, 184, 76, 0.92)';
  ctx.font = '800 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('KM/H', x + w - 18, y + 90);

  // Live DRIFT x3 pill or TURBO badge above boost bar
  if (playerCar.boostActive) {
    roundRect(ctx, x + 140, y + 10, 108, 20, 5);
    ctx.fillStyle = 'rgba(56, 217, 245, 0.25)';
    ctx.fill();
    ctx.strokeStyle = '#4ce8ff';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#8ef4ff';
    ctx.font = '900 11px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TURBO BOOST!', x + 194, y + 24);
  } else if (playerCar.isDrifting || playerCar.driftTimer > 0.15) {
    roundRect(ctx, x + 144, y + 10, 104, 20, 5);
    ctx.fillStyle = 'rgba(230, 57, 70, 0.32)';
    ctx.fill();
    ctx.strokeStyle = '#ff6b78';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#ffd447';
    ctx.font = '900 11.5px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`DRIFT ×${playerCar.driftMultiplier}`, x + 196, y + 24);
  }

  // Boost energy gauge along bottom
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
  const by = 18;
  const bw = 244;
  const bh = 56;

  ctx.save();
  roundRect(ctx, bx, by, bw, bh, 12);
  ctx.fillStyle = 'rgba(11, 15, 24, 0.88)';
  ctx.fill();
  ctx.strokeStyle = isGo ? '#4dff88' : '#ff4757';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  if (isGo) {
    // 5 bright green dots + bold GO!
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = '#4dff88';
      ctx.beginPath();
      ctx.arc(bx + 26 + i * 24, by + 28, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#6eff9d';
    ctx.font = '900 30px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('GO!', bx + bw - 18, by + 30);
  } else {
    const lit = state.countdownLit || 0;
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i < lit ? '#ff3848' : '#2c3446';
      ctx.beginPath();
      ctx.arc(bx + 32 + i * 32, by + 28, 8.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffd447';
    ctx.font = '900 18px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(Math.max(1, Math.ceil(state.countdownSec || 1))), bx + bw - 18, by + 29);
  }
  ctx.restore();
}

function drawFinishBannerAndCard(ctx, width, height, state, uiButtons) {
  // Compact dramatic FINISH! header cleanly centered over the left 56% racing action
  ctx.save();
  const fx = 212;
  const fy = 22;
  const fw = 286;
  const fh = 54;
  roundRect(ctx, fx, fy, fw, fh, 10);
  ctx.fillStyle = 'rgba(12, 16, 26, 0.88)';
  ctx.fill();
  ctx.strokeStyle = '#ffd447';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Mini checkered square accents
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 3; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#ffffff' : '#151924';
      ctx.fillRect(fx + 14 + c * 9, fy + 18 + r * 9, 9, 9);
      ctx.fillRect(fx + fw - 41 + c * 9, fy + 18 + r * 9, 9, 9);
    }
  }
  ctx.fillStyle = '#ffd447';
  ctx.font = '900 30px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('FINISH!', fx + fw * 0.5, fy + 29);
  ctx.restore();

  // Right-docked sleek dark-lacquer & gold RACE COMPLETE card (~40% width)
  const cw = 508;
  const ch = 640;
  const cx = width - cw - 24;
  const cy = (height - ch) * 0.5;

  ctx.save();
  roundRect(ctx, cx, cy, cw, ch, 14);
  ctx.fillStyle = 'rgba(11, 15, 24, 0.94)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(246, 184, 76, 0.72)';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Top gold & crimson accent bar
  ctx.fillStyle = '#e63946';
  ctx.fillRect(cx + 22, cy, 136, 4.5);
  ctx.fillStyle = '#ffd447';
  ctx.fillRect(cx + 164, cy, cw - 186, 4.5);

  // Header
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#ffd447';
  ctx.font = '800 12px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`${state.track.name}  •  ${state.track.laps} LAPS`, cx + 26, cy + 36);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 36px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('RACE COMPLETE', cx + 26, cy + 74);

  // Photo-finish headline banner
  const standings = state.finishStandings || [];
  const playerRow = standings.find((r) => r.isPlayer) || standings[0];
  const secondRow = standings[1];
  const marginSec =
    playerRow && playerRow.position === 1 && secondRow
      ? (secondRow.gapMs / 1000).toFixed(2)
      : playerRow
        ? (playerRow.gapMs / 1000).toFixed(2)
        : '0.18';
  const headline =
    playerRow && playerRow.position === 1
      ? `1ST PLACE · +${marginSec}s PHOTO FINISH`
      : `${formatOrdinal(playerRow ? playerRow.position : 1)} PLACE · +${marginSec}s`;

  roundRect(ctx, cx + 24, cy + 92, cw - 48, 52, 9);
  const bannerGrad = ctx.createLinearGradient(cx + 24, cy + 92, cx + cw - 24, cy + 92);
  bannerGrad.addColorStop(0, 'rgba(230, 57, 70, 0.34)');
  bannerGrad.addColorStop(0.5, 'rgba(246, 184, 76, 0.28)');
  bannerGrad.addColorStop(1, 'rgba(246, 184, 76, 0.12)');
  ctx.fillStyle = bannerGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 212, 71, 0.72)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#ffe580';
  ctx.font = '900 20px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(headline, cx + cw * 0.5, cy + 125);

  // Twin KPI tiles: BEST LAP & TOP SPEED
  const bestLapStr = formatRaceTime(state.playerCar.bestLapMs || 38140);
  const topSpdStr = `${state.playerCar.topSpeedKmh || 198} KM/H`;
  const statW = (cw - 60) * 0.5;
  const statY = cy + 160;

  const stats = [
    { label: 'BEST LAP', value: bestLapStr },
    { label: 'TOP SPEED', value: topSpdStr },
  ];
  stats.forEach((st, idx) => {
    const sx = cx + 24 + idx * (statW + 12);
    roundRect(ctx, sx, statY, statW, 68, 9);
    ctx.fillStyle = 'rgba(24, 31, 48, 0.85)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(205, 216, 236, 0.72)';
    ctx.font = '800 11px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(st.label, sx + 14, statY + 23);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 24px Consolas, "Courier New", monospace';
    ctx.fillText(st.value, sx + 14, statY + 53);
  });

  // 4-Driver Standings Table
  const tableY = cy + 250;
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(246, 184, 76, 0.9)';
  ctx.font = '800 11.5px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('FINAL STANDINGS', cx + 26, tableY);

  ctx.textAlign = 'right';
  ctx.fillText('TIME / GAP', cx + cw - 26, tableY);

  standings.forEach((row, idx) => {
    const ry = tableY + 14 + idx * 58;
    roundRect(ctx, cx + 24, ry, cw - 48, 48, 8);
    ctx.fillStyle = row.isPlayer ? 'rgba(246, 184, 76, 0.18)' : 'rgba(20, 26, 40, 0.78)';
    ctx.fill();
    ctx.strokeStyle = row.isPlayer ? 'rgba(255, 212, 71, 0.75)' : 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = row.isPlayer ? 1.6 : 1.0;
    ctx.stroke();

    // Place ordinal
    ctx.textAlign = 'left';
    ctx.fillStyle = row.position === 1 ? '#ffd447' : '#d8e1f0';
    ctx.font = '900 18px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(formatOrdinal(row.position), cx + 38, ry + 30);

    // Car color swatch
    ctx.fillStyle = row.color;
    ctx.strokeStyle = '#0e121c';
    ctx.lineWidth = 1.5;
    roundRect(ctx, cx + 88, ry + 14, 16, 20, 4);
    ctx.fill();
    ctx.stroke();

    // Car name + YOU pill badge
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 16px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(row.name, cx + 114, ry + 30);
    if (row.isPlayer) {
      roundRect(ctx, cx + 258, ry + 15, 38, 18, 4);
      ctx.fillStyle = 'rgba(255, 212, 71, 0.24)';
      ctx.fill();
      ctx.strokeStyle = '#ffd447';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#ffd447';
      ctx.font = '900 10px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('YOU', cx + 277, ry + 27);
    }

    // Finish time / gap
    ctx.textAlign = 'right';
    ctx.fillStyle = row.position === 1 ? '#6eff9d' : '#d2dcf0';
    ctx.font = '700 15.5px Consolas, "Courier New", monospace';
    const gapText =
      row.position === 1
        ? formatRaceTime(row.timeMs)
        : `+${(row.gapMs / 1000).toFixed(2)}s`;
    ctx.fillText(gapText, cx + cw - 38, ry + 30);
  });

  // Action Buttons: RACE AGAIN [ENTER] & NEXT TRACK [N]
  const btnY = cy + ch - 76;
  const btnW = (cw - 60) * 0.5;
  const btnH = 52;

  const againRect = { x: cx + 24, y: btnY, w: btnW, h: btnH, action: 'restart' };
  const nextRect = { x: cx + 36 + btnW, y: btnY, w: btnW, h: btnH, action: 'nextTrack' };
  uiButtons.push(againRect, nextRect);

  // Primary button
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
  ctx.font = '900 14.5px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('RACE AGAIN [ENTER]', againRect.x + againRect.w * 0.5, againRect.y + againRect.h * 0.5);

  // Secondary button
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
  const pw = 450;
  const ph = 540;
  const px = width - pw - 36;
  const py = (height - ph) * 0.5;

  ctx.save();
  roundRect(ctx, px, py, pw, ph, 14);
  ctx.fillStyle = 'rgba(10, 14, 24, 0.92)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(246, 184, 76, 0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#e63946';
  ctx.fillRect(px + 20, py, 120, 4);
  ctx.fillStyle = '#ffd447';
  ctx.fillRect(px + 146, py, pw - 166, 4);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#f6b84c';
  ctx.font = '800 12px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('MIDNIGHT TOUGE DRIFT CHAMPIONSHIP', px + 26, py + 38);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 40px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('AKATSUKI DRIFT', px + 26, py + 80);

  // Track selector
  ctx.fillStyle = 'rgba(210, 220, 236, 0.78)';
  ctx.font = '800 11px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('SELECT CIRCUIT', px + 26, py + 114);

  TRACK_CATALOG.forEach((tr, idx) => {
    const ty = py + 126 + idx * 48;
    const active = state.track.id === tr.id;
    const rect = { x: px + 24, y: ty, w: pw - 48, h: 40, action: 'selectTrack', value: tr.id };
    uiButtons.push(rect);
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 8);
    ctx.fillStyle = active ? 'rgba(246, 184, 76, 0.22)' : 'rgba(22, 29, 44, 0.8)';
    ctx.fill();
    ctx.strokeStyle = active ? '#ffd447' : 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = active ? 1.8 : 1;
    ctx.stroke();

    ctx.fillStyle = active ? '#ffd447' : '#ffffff';
    ctx.font = '800 13.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(tr.name, rect.x + 14, rect.y + 18);
    ctx.fillStyle = 'rgba(205, 215, 232, 0.72)';
    ctx.font = '600 10.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(tr.subtitle, rect.x + 14, rect.y + 33);
  });

  // Car selector
  ctx.fillStyle = 'rgba(210, 220, 236, 0.78)';
  ctx.font = '800 11px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('SELECT MACHINE', px + 26, py + 292);

  CAR_ROSTER.forEach((car, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const bw = (pw - 60) * 0.5;
    const bx = px + 24 + col * (bw + 12);
    const by = py + 304 + row * 50;
    const active = state.selectedCarId === car.id;
    const rect = { x: bx, y: by, w: bw, h: 42, action: 'selectCar', value: car.id };
    uiButtons.push(rect);
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 8);
    ctx.fillStyle = active ? 'rgba(230, 57, 70, 0.28)' : 'rgba(22, 29, 44, 0.8)';
    ctx.fill();
    ctx.strokeStyle = active ? '#ff6b78' : 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = active ? 1.8 : 1;
    ctx.stroke();

    ctx.fillStyle = car.primaryColor;
    roundRect(ctx, bx + 10, by + 11, 14, 20, 3);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 12.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(car.name, bx + 32, by + 20);
    ctx.fillStyle = 'rgba(205, 215, 232, 0.68)';
    ctx.font = '600 9.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(car.tag, bx + 32, by + 34);
  });

  // Controls hint
  ctx.fillStyle = 'rgba(195, 208, 228, 0.75)';
  ctx.font = '600 11.5px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('WASD / Arrows Drive  •  Space Drift  •  Shift Boost  •  Mouse Supported', px + 26, py + 432);

  // Start Race button
  const startRect = { x: px + 24, y: py + 456, w: pw - 48, h: 56, action: 'startRace' };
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
    drawFinishBannerAndCard(ctx, width, height, state, uiButtons);
    state.uiButtons = uiButtons;
    return;
  }

  // Active race peripheral HUD (strictly outer corners — stays 100% off the road!)
  drawTopLeftTelemetry(ctx, state);
  drawTopRightMinimap(ctx, width, state);
  drawBottomRightTachometer(ctx, width, height, state);
  drawStartBanner(ctx, width, state);

  state.uiButtons = uiButtons;
}

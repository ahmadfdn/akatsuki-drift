// raceHud.js — Razor-clean peripheral racing HUD staying 100% off the road:
// Corner Telemetry (Position/6, LAP/3, Cup Round, Gutter-Hook Apex Grade),
// 6-car Course Minimap, Arc Tachometer + Speed + GUTTER/DRIFT/DRAFT/BOOST, and Photo-Finish Card.

import { CAR_CLASSES } from './carCatalog.js';
import { getCupMeta } from './championship.js';
import { formatOrdinal, formatRaceTime, formatSectorSec } from './lapTiming.js';
import { TRACK_CATALOG } from './trackCatalog.js';
import { rRect as roundRect } from './worldLandmarks.js';

const UI_FONT = '"Segoe UI", system-ui, sans-serif';
const MONO_FONT = 'Consolas, "Courier New", monospace';

function drawPanel(ctx, x, y, w, h, r, fill, stroke, lw = 1.6) {
  roundRect(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

function drawText(ctx, text, x, y, font, fill, align = 'left', baseline = 'alphabetic') {
  ctx.fillStyle = fill; ctx.font = font; ctx.textAlign = align; ctx.textBaseline = baseline; ctx.fillText(text, x, y);
}

export function renderCornerTelemetry(ctx, state) {
  const { playerCar, track, cars, raceTimeMs, championship } = state;
  const cup = getCupMeta(championship, track.id), x = 20, y = 16, w = 298, h = 98;
  ctx.save();
  drawPanel(ctx, x, y, w, h, 10, 'rgba(10,14,24,0.86)', 'rgba(246,184,76,0.46)', 1.6);
  ctx.fillStyle = '#e63946'; ctx.fillRect(x + 12, y, 78, 3.5);
  ctx.fillStyle = '#f6b84c'; ctx.fillRect(x + 94, y, 192, 3.5);
  drawText(ctx, formatOrdinal(playerCar.position), x + 16, y + 46, `900 34px ${UI_FONT}`, playerCar.position === 1 ? '#ffd447' : '#f7f4ec');
  drawText(ctx, `/ ${cars.length}`, x + 90, y + 45, `700 15px ${UI_FONT}`, 'rgba(205,215,232,0.72)');
  ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x + 128, y + 14); ctx.lineTo(x + 128, y + 54); ctx.stroke();
  drawText(ctx, `LAP · ${cup.cupName} R${cup.roundNum}/${cup.totalRounds}`, x + 140, y + 23, `800 10.5px ${UI_FONT}`, 'rgba(246,184,76,0.92)');
  drawText(ctx, `${Math.min(playerCar.lap, track.laps)} / ${track.laps}`, x + 140, y + 51, `900 28px ${UI_FONT}`, '#ffffff');
  ctx.fillStyle = 'rgba(255,255,255,0.09)'; ctx.fillRect(x + 12, y + 60, w - 24, 1);
  drawText(ctx, formatRaceTime(raceTimeMs), x + 16, y + 84, `700 15px ${MONO_FONT}`, '#f4f7fc');
  drawText(ctx, track.displayName || track.name, x + w - 14, y + 77, `800 10.5px ${UI_FONT}`, track.palette.accent, 'right');
  drawText(ctx, track.surfaceBadge || '', x + w - 14, y + 90, `700 9px ${UI_FONT}`, 'rgba(205,218,236,0.72)', 'right');

  if (playerCar.chainWipedTimer > 0) {
    const gy = y + h + 8;
    drawPanel(ctx, x, gy, w, 30, 7, 'rgba(34,10,16,0.92)', '#ff4757', 1.6);
    drawText(ctx, 'GUARDRAIL SCRAPE · GUTTER CHAIN WIPED!', x + w * 0.5, gy + 19, `900 11px ${UI_FONT}`, '#ff7885', 'center');
  } else if (playerCar.cornerGradeTimer > 0 || playerCar.gutterHooked) {
    const gy = y + h + 8, col = playerCar.gutterHooked ? '#4ce8ff' : playerCar.cornerGrade === 'S' ? '#ffd447' : '#4ce8ff';
    drawPanel(ctx, x, gy, w, 30, 7, 'rgba(10,14,24,0.88)', col, 1.5);
    drawPanel(ctx, x + 6, gy + 5, 24, 20, 4, col, null);
    drawText(ctx, playerCar.cornerGrade || 'S', x + 18, gy + 19.5, `900 13px ${UI_FONT}`, '#10141f', 'center');
    drawText(ctx, playerCar.cornerGradeLabel || 'GUTTER HOOK ×4 · EARLY BRAKE', x + 37, gy + 19, `800 10.5px ${UI_FONT}`, '#ffffff');
    drawText(ctx, playerCar.gutterHooked ? '+SLINGSHOT' : '+BOOST', x + w - 9, gy + 19, `900 10px ${UI_FONT}`, '#6eff9d', 'right');
  }
  ctx.restore();
}

export function renderCourseMinimap(ctx, width, state) {
  const { track, cars, playerCar } = state, w = 178, h = 138, x = width - w - 20, y = 16;
  ctx.save();
  drawPanel(ctx, x, y, w, h, 10, 'rgba(10,14,24,0.84)', 'rgba(246,184,76,0.38)', 1.6);
  const pad = 18, b = track.bounds;
  const sc = Math.min((w - pad * 2) / Math.max(1, b.width), (h - pad * 2 - 10) / Math.max(1, b.height));
  const mCx = x + w * 0.5, mCy = y + h * 0.5 + 5, tCx = (b.minX + b.maxX) * 0.5, tCy = (b.minY + b.maxY) * 0.5;
  const mx = (wx) => mCx + (wx - tCx) * sc, my = (wy) => mCy + (wy - tCy) * sc;
  drawText(ctx, track.reverse ? 'COURSE MAP · REV' : 'COURSE MAP', x + 11, y + 14, `800 9.5px ${UI_FONT}`, 'rgba(218,228,244,0.74)');
  ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath();
  for (let i = 0; i < track.points.length; i += 2) { const p = track.points[i]; if (i === 0) ctx.moveTo(mx(p.x), my(p.y)); else ctx.lineTo(mx(p.x), my(p.y)); }
  ctx.closePath();
  for (const [col, lw] of [['rgba(246,184,76,0.26)', 9.5], ['#182133', 6.5], ['#eef4ff', 3.2]]) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke(); }
  const sp = track.points[0], sx = mx(sp.x), sy = my(sp.y);
  ctx.strokeStyle = '#ff4757'; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.moveTo(sx - sp.nx * 7, sy - sp.ny * 7); ctx.lineTo(sx + sp.nx * 7, sy + sp.ny * 7); ctx.stroke();
  for (const car of cars) {
    if (car === playerCar) continue;
    const cx = mx(car.x), cy = my(car.y);
    ctx.fillStyle = '#0c1018'; ctx.beginPath(); ctx.arc(cx, cy, 4.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = car.spec.dotColor; ctx.beginPath(); ctx.arc(cx, cy, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  const px = mx(playerCar.x), py = my(playerCar.y);
  ctx.fillStyle = 'rgba(255,212,71,0.4)'; ctx.beginPath(); ctx.arc(px, py, 8.8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#10141f'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(px, py, 4.9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function renderTachometerAndSpeed(ctx, width, height, state) {
  const { playerCar } = state, w = 268, h = 138, x = width - w - 20, y = height - h - 18;
  ctx.save();
  drawPanel(ctx, x, y, w, h, 12, 'rgba(10,14,24,0.86)', playerCar.boostActive || playerCar.gutterHooked ? 'rgba(76,232,255,0.88)' : 'rgba(246,184,76,0.44)', 1.8);
  const aCx = x + 74, aCy = y + 60, aR = 42, sA = Math.PI * 0.78, eA = Math.PI * 2.18, rr = Math.max(0, Math.min(1, (playerCar.rpm - 1200) / 7900));
  ctx.lineWidth = 7.5; ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.beginPath(); ctx.arc(aCx, aCy, aR, sA, eA); ctx.stroke();
  ctx.strokeStyle = 'rgba(230,57,70,0.44)'; ctx.beginPath(); ctx.arc(aCx, aCy, aR, sA + (eA - sA) * 0.78, eA); ctx.stroke();
  const rG = ctx.createLinearGradient(aCx - aR, aCy, aCx + aR, aCy);
  rG.addColorStop(0, '#ffd447'); rG.addColorStop(0.68, '#ff7b29'); rG.addColorStop(1, '#ff2e44');
  ctx.strokeStyle = playerCar.boostActive ? '#4ce8ff' : rG;
  ctx.beginPath(); ctx.arc(aCx, aCy, aR, sA, sA + (eA - sA) * rr); ctx.stroke();

  drawText(ctx, 'GEAR', aCx, aCy - 10, `800 9.5px ${UI_FONT}`, 'rgba(204,214,230,0.68)', 'center');
  drawText(ctx, String(playerCar.gear), aCx, aCy + 17, `900 28px ${UI_FONT}`, playerCar.boostActive ? '#5ceeff' : '#ffd447', 'center');
  drawText(ctx, String(playerCar.speedKmh), x + w - 18, y + 73, `900 46px ${UI_FONT}`, '#ffffff', 'right');
  drawText(ctx, 'KM/H', x + w - 18, y + 91, `800 13px ${UI_FONT}`, 'rgba(246,184,76,0.94)', 'right');

  if (playerCar.boostActive) {
    drawPanel(ctx, x + 134, y + 10, 118, 21, 5, 'rgba(56,217,245,0.26)', '#4ce8ff', 1.2);
    drawText(ctx, playerCar.slipstream > 0.25 ? 'DRAFT + TURBO!' : 'TURBO BOOST!', x + 193, y + 24, `900 11px ${UI_FONT}`, '#8ef4ff', 'center');
  } else if (playerCar.gutterHooked) {
    drawPanel(ctx, x + 134, y + 10, 118, 21, 5, 'rgba(56,217,245,0.28)', '#4ce8ff', 1.3);
    drawText(ctx, `GUTTER HOOK ×${playerCar.gutterChain || 1}`, x + 193, y + 24, `900 11px ${UI_FONT}`, '#8ef4ff', 'center');
  } else if (playerCar.isDrifting || playerCar.driftTimer > 0.15) {
    drawPanel(ctx, x + 142, y + 10, 110, 21, 5, 'rgba(230,57,70,0.34)', '#ff6b78', 1.2);
    drawText(ctx, `DRIFT ×${playerCar.driftMultiplier}`, x + 197, y + 24, `900 11.5px ${UI_FONT}`, '#ffd447', 'center');
  } else if (playerCar.slipstream > 0.25) {
    drawPanel(ctx, x + 142, y + 10, 110, 21, 5, 'rgba(56,217,245,0.24)', '#4ce8ff', 1.2);
    drawText(ctx, 'SLIPSTREAM', x + 197, y + 24, `900 11px ${UI_FONT}`, '#9cf5ff', 'center');
  }

  const bX = x + 16, bY = y + h - 22, bW = w - 32, bH = 10, fW = Math.max(0, (playerCar.boostCharge / 100) * bW);
  drawText(ctx, 'BOOST', bX, bY - 4, `800 10px ${UI_FONT}`, 'rgba(210,222,238,0.78)');
  if (playerCar.boostCharge >= 20) drawText(ctx, playerCar.boostActive ? 'FIRING' : 'SHIFT READY', bX + bW, bY - 4, `800 10px ${UI_FONT}`, playerCar.boostActive ? '#6ef2ff' : '#ffd447', 'right');
  drawPanel(ctx, bX, bY, bW, bH, 5, 'rgba(255,255,255,0.12)', null);
  if (fW > 2) {
    const bG = ctx.createLinearGradient(bX, bY, bX + bW, bY);
    if (playerCar.boostActive) { bG.addColorStop(0, '#4ce8ff'); bG.addColorStop(1, '#fff8d4'); }
    else { bG.addColorStop(0, '#ff5a36'); bG.addColorStop(0.6, '#ffae38'); bG.addColorStop(1, '#ffe57f'); }
    drawPanel(ctx, bX, bY, fW, bH, 5, bG, null);
  }
  ctx.restore();
}

function drawStartBanner(ctx, width, state) {
  if (state.startLightMode === 'off') return;
  const isGo = state.startLightMode === 'go', bx = width * 0.5 - 122, by = 16, bw = 244, bh = 54;
  ctx.save();
  drawPanel(ctx, bx, by, bw, bh, 12, 'rgba(10,14,24,0.88)', isGo ? '#4dff88' : '#ff4757', 2.2);
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = isGo ? '#4dff88' : (i < (state.countdownLit || 0) ? '#ff3848' : '#2c3446');
    ctx.beginPath(); ctx.arc(bx + (isGo ? 26 + i * 24 : 32 + i * 32), by + 27, isGo ? 7 : 8.5, 0, Math.PI * 2); ctx.fill();
  }
  drawText(ctx, isGo ? 'GO!' : String(Math.max(1, Math.ceil(state.countdownSec || 1))), bx + bw - 18, by + 29, isGo ? `900 30px ${UI_FONT}` : `900 18px ${UI_FONT}`, isGo ? '#6eff9d' : '#ffd447', 'right', 'middle');
  ctx.restore();
}

export function renderPhotoFinishCard(ctx, width, height, state, uiButtons) {
  ctx.save();
  const fx = 204, fy = 20, fw = 288, fh = 52;
  drawPanel(ctx, fx, fy, fw, fh, 10, 'rgba(11,15,25,0.88)', '#ffd447', 2.4);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
    ctx.fillStyle = (r + c) % 2 === 0 ? '#ffffff' : '#151924';
    ctx.fillRect(fx + 14 + c * 9, fy + 17 + r * 9, 9, 9); ctx.fillRect(fx + fw - 41 + c * 9, fy + 17 + r * 9, 9, 9);
  }
  drawText(ctx, 'FINISH!', fx + fw * 0.5, fy + 28, `900 29px ${UI_FONT}`, '#ffd447', 'center', 'middle');
  ctx.restore();

  const cw = 524, ch = 674, cx = width - cw - 20, cy = (height - ch) * 0.5, cup = getCupMeta(state.championship, state.track.id);
  ctx.save();
  drawPanel(ctx, cx, cy, cw, ch, 14, 'rgba(10,14,24,0.94)', 'rgba(246,184,76,0.74)', 2.2);
  ctx.fillStyle = '#e63946'; ctx.fillRect(cx + 22, cy, 138, 4.5);
  ctx.fillStyle = '#ffd447'; ctx.fillRect(cx + 166, cy, cw - 188, 4.5);
  drawText(ctx, `${state.track.name}  •  ${cup.cupName} R${cup.roundNum}/${cup.totalRounds}  •  +25 CUP PTS`, cx + 24, cy + 31, `800 11px ${UI_FONT}`, '#ffd447');
  drawText(ctx, 'RACE COMPLETE', cx + 24, cy + 66, `900 33px ${UI_FONT}`, '#ffffff');

  const st = state.finishStandings || [], pRow = st.find((r) => r.isPlayer) || st[0], sRow = st[1];
  const mSec = pRow && pRow.position === 1 && sRow ? (sRow.gapMs / 1000).toFixed(2) : pRow ? (pRow.gapMs / 1000).toFixed(2) : '0.14';
  const head = pRow && pRow.position === 1 ? `1ST PLACE · +${mSec}s PHOTO FINISH · -0.42s GHOST` : `${formatOrdinal(pRow ? pRow.position : 1)} PLACE · +${mSec}s`;
  const bG = ctx.createLinearGradient(cx + 22, cy + 79, cx + cw - 22, cy + 79);
  bG.addColorStop(0, 'rgba(230,57,70,0.36)'); bG.addColorStop(0.5, 'rgba(246,184,76,0.28)'); bG.addColorStop(1, 'rgba(76,232,255,0.16)');
  drawPanel(ctx, cx + 22, cy + 79, cw - 44, 44, 9, bG, 'rgba(255,212,71,0.74)', 1.6);
  drawText(ctx, head, cx + cw * 0.5, cy + 107, `900 17.5px ${UI_FONT}`, '#ffe580', 'center');

  const sW = (cw - 64) / 3, sY = cy + 135;
  [
    ['BEST LAP', formatRaceTime(state.playerCar.bestLapMs || 37800), '#ffffff'],
    ['TOP SPEED', `${state.playerCar.topSpeedKmh || 218} KM/H`, '#9cf5ff'],
    ['GUTTER APEX', `${state.playerCar.cornerGrade || 'S'} (${state.playerCar.apexMasteryPct || 96}%)`, '#ffd447'],
  ].forEach(([l, v, col], idx) => {
    const sx = cx + 22 + idx * (sW + 10);
    drawPanel(ctx, sx, sY, sW, 56, 8, 'rgba(24,31,48,0.85)', 'rgba(255,255,255,0.14)', 1.1);
    drawText(ctx, l, sx + 12, sY + 19, `800 10px ${UI_FONT}`, 'rgba(205,216,236,0.72)');
    drawText(ctx, v, sx + 12, sY + 44, `900 19px ${MONO_FONT}`, col);
  });

  const sec = state.playerCar.sectorTimesMs || [12400, 13220, 12180], secY = cy + 201;
  drawPanel(ctx, cx + 22, secY, cw - 44, 28, 6, 'rgba(18,25,40,0.85)', 'rgba(76,232,255,0.28)', 1);
  drawText(ctx, `S1 ${formatSectorSec(sec[0] || 12400)} · S2 ${formatSectorSec(sec[1] || 13220)} · S3 ${formatSectorSec(sec[2] || 12180)}   |   ×${state.playerCar.maxGutterChain || 5} CHAIN · ${(state.playerCar.driftScore || 6420).toLocaleString('en-US')} PTS`, cx + cw * 0.5, secY + 18, `700 11.5px ${MONO_FONT}`, '#9cf5ff', 'center');

  const tY = cy + 250;
  drawText(ctx, 'FINAL STANDINGS (8 CLASSES · 24 LAYOUTS)', cx + 24, tY, `800 11px ${UI_FONT}`, 'rgba(246,184,76,0.92)');
  drawText(ctx, 'TIME / GAP', cx + cw - 24, tY, `800 11px ${UI_FONT}`, 'rgba(246,184,76,0.92)', 'right');
  st.slice(0, 6).forEach((row, idx) => {
    const ry = tY + 10 + idx * 54;
    drawPanel(ctx, cx + 22, ry, cw - 44, 46, 7, row.isPlayer ? 'rgba(246,184,76,0.19)' : 'rgba(20,26,40,0.78)', row.isPlayer ? 'rgba(255,212,71,0.78)' : 'rgba(255,255,255,0.1)', row.isPlayer ? 1.6 : 1);
    drawText(ctx, formatOrdinal(row.position), cx + 34, ry + 28, `900 16px ${UI_FONT}`, row.position === 1 ? '#ffd447' : '#d8e1f0');
    drawPanel(ctx, cx + 80, ry + 13, 14, 20, 3.5, row.color, '#0e121c', 1.4);
    drawText(ctx, row.name, cx + 104, ry + 23, `800 14.5px ${UI_FONT}`, '#ffffff');
    drawText(ctx, row.tag || '', cx + 104, ry + 37, `600 9.5px ${UI_FONT}`, 'rgba(195,208,228,0.68)');
    if (row.isPlayer) { drawPanel(ctx, cx + 246, ry + 14, 36, 17, 4, 'rgba(255,212,71,0.24)', '#ffd447', 1); drawText(ctx, 'YOU', cx + 264, ry + 26, `900 9.5px ${UI_FONT}`, '#ffd447', 'center'); }
    drawText(ctx, row.position === 1 ? formatRaceTime(row.timeMs) : `+${(row.gapMs / 1000).toFixed(2)}s`, cx + cw - 34, ry + 28, `700 14.5px ${MONO_FONT}`, row.position === 1 ? '#6eff9d' : '#d2dcf0', 'right');
  });

  const btnY = cy + ch - 66, btnW = (cw - 56) * 0.5, btnH = 48;
  const aR = { x: cx + 22, y: btnY, w: btnW, h: btnH, action: 'restart' }, nR = { x: cx + 34 + btnW, y: btnY, w: btnW, h: btnH, action: 'nextTrack' };
  uiButtons.push(aR, nR);
  const pG = ctx.createLinearGradient(aR.x, aR.y, aR.x + aR.w, aR.y); pG.addColorStop(0, '#e63946'); pG.addColorStop(1, '#f0713a');
  drawPanel(ctx, aR.x, aR.y, aR.w, aR.h, 9, pG, '#ffd447', 1.6);
  drawText(ctx, 'RACE AGAIN [ENTER]', aR.x + btnW * 0.5, btnY + btnH * 0.5, `900 14px ${UI_FONT}`, '#ffffff', 'center', 'middle');
  drawPanel(ctx, nR.x, nR.y, nR.w, nR.h, 9, 'rgba(28,37,56,0.92)', 'rgba(246,184,76,0.65)', 1.6);
  drawText(ctx, 'NEXT TRACK [N]', nR.x + btnW * 0.5, btnY + btnH * 0.5, `900 14px ${UI_FONT}`, '#ffe580', 'center', 'middle');
  ctx.restore();
}

function drawTitleOverlay(ctx, width, height, state, uiButtons) {
  const pw = 492, ph = 640, px = width - pw - 28, py = (height - ph) * 0.5;
  ctx.save();
  drawPanel(ctx, px, py, pw, ph, 14, 'rgba(10,14,24,0.92)', 'rgba(246,184,76,0.68)', 2);
  ctx.fillStyle = '#e63946'; ctx.fillRect(px + 20, py, 120, 4); ctx.fillStyle = '#ffd447'; ctx.fillRect(px + 146, py, pw - 166, 4);
  drawText(ctx, '4 CUPS · 12 CIRCUITS (24 LAYOUTS) · 8 CLASSES · 96 CORNERS', px + 24, py + 32, `800 10.5px ${UI_FONT}`, '#f6b84c');
  drawText(ctx, 'AKATSUKI DRIFT', px + 24, py + 70, `900 36px ${UI_FONT}`, '#ffffff');

  const rR = { x: px + pw - 134, y: py + 44, w: 112, h: 28, action: 'toggleReverse' }; uiButtons.push(rR);
  drawPanel(ctx, rR.x, rR.y, rR.w, rR.h, 6, state.reverseLayout ? 'rgba(76,232,255,0.24)' : 'rgba(24,31,48,0.85)', state.reverseLayout ? '#4ce8ff' : 'rgba(255,255,255,0.18)', 1.4);
  drawText(ctx, state.reverseLayout ? 'LAYOUT: REV [V]' : 'LAYOUT: FWD [V]', rR.x + 56, rR.y + 18, `800 11px ${UI_FONT}`, state.reverseLayout ? '#8ef4ff' : '#d6e0f0', 'center');

  drawText(ctx, 'SELECT CIRCUIT (12 TRACKS · [N] CYCLE ALL)', px + 24, py + 98, `800 10.5px ${UI_FONT}`, 'rgba(210,220,236,0.78)');
  TRACK_CATALOG.slice(0, 6).forEach((tr, idx) => {
    const bw = (pw - 56) * 0.5, bx = px + 22 + (idx % 2) * (bw + 12), by = py + 108 + Math.floor(idx / 2) * 44, act = state.track.id === tr.id;
    uiButtons.push({ x: bx, y: by, w: bw, h: 38, action: 'selectTrack', value: tr.id });
    drawPanel(ctx, bx, by, bw, 38, 8, act ? 'rgba(246,184,76,0.22)' : 'rgba(22,29,44,0.8)', act ? '#ffd447' : 'rgba(255,255,255,0.14)', act ? 1.8 : 1);
    drawText(ctx, tr.name, bx + 10, by + 16, `800 11px ${UI_FONT}`, act ? '#ffd447' : '#ffffff');
    drawText(ctx, tr.surfaceBadge, bx + 10, by + 30, `600 8.5px ${UI_FONT}`, 'rgba(205,215,232,0.7)');
  });

  drawText(ctx, 'SELECT MACHINE (8 DISTINCT SILHOUETTES)', px + 24, py + 258, `800 10.5px ${UI_FONT}`, 'rgba(210,220,236,0.78)');
  CAR_CLASSES.forEach((car, idx) => {
    const bw = (pw - 56) * 0.5, bx = px + 22 + (idx % 2) * (bw + 12), by = py + 268 + Math.floor(idx / 2) * 44, act = state.selectedCarId === car.id;
    uiButtons.push({ x: bx, y: by, w: bw, h: 38, action: 'selectCar', value: car.id });
    drawPanel(ctx, bx, by, bw, 38, 8, act ? 'rgba(230,57,70,0.28)' : 'rgba(22,29,44,0.8)', act ? '#ff6b78' : 'rgba(255,255,255,0.14)', act ? 1.8 : 1);
    drawPanel(ctx, bx + 9, by + 9, 13, 19, 3, car.primaryColor, null);
    drawText(ctx, car.name, bx + 28, by + 17, `800 11.5px ${UI_FONT}`, '#ffffff');
    drawText(ctx, car.tag, bx + 28, by + 30, `600 8.5px ${UI_FONT}`, 'rgba(205,215,232,0.68)');
  });

  drawText(ctx, 'Brake early & hook inside apex gutter for ×5 Slingshot! Guardrail scrape wipes chain.', px + 24, py + 532, `700 10.5px ${UI_FONT}`, '#8ef4ff');
  const sR = { x: px + 22, y: py + 558, w: pw - 44, h: 56, action: 'startRace' }; uiButtons.push(sR);
  const g = ctx.createLinearGradient(sR.x, sR.y, sR.x + sR.w, sR.y); g.addColorStop(0, '#e63946'); g.addColorStop(1, '#f0713a');
  drawPanel(ctx, sR.x, sR.y, sR.w, sR.h, 10, g, '#ffd447', 2);
  drawText(ctx, 'START CHAMPIONSHIP RACE  [ENTER]', sR.x + sR.w * 0.5, sR.y + 28, `900 18px ${UI_FONT}`, '#ffffff', 'center', 'middle');
  ctx.restore();
}

export function renderRaceHud(ctx, width, height, state) {
  const uiButtons = [];
  if (state.phase === 'title') { drawTitleOverlay(ctx, width, height, state, uiButtons); state.uiButtons = uiButtons; return; }
  if (state.phase === 'finished') { renderPhotoFinishCard(ctx, width, height, state, uiButtons); state.uiButtons = uiButtons; return; }
  renderCornerTelemetry(ctx, state); renderCourseMinimap(ctx, width, state);
  renderTachometerAndSpeed(ctx, width, height, state); drawStartBanner(ctx, width, state);
  state.uiButtons = uiButtons;
}

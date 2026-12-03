// worldLandmarks.js — Hand-inked 2.5D landmarks, recessed apex drainage gutters,
// stenciled tarmac corner names, 150M/100M/50M braking boards, foliage, Torii, bridge, and lighthouse.

const INK = '#10141f';

export function rRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y); ctx.lineTo(x + w - rad, y); ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad); ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad); ctx.quadraticCurveTo(x, y, x + rad, y); ctx.closePath();
}

export function drawApexDrainageGutters(ctx, track) {
  if (!track.gutterZones?.length) return;
  const pts = track.points, n = pts.length, isWet = track.weather === 'rain' || track.theme === 'midnight';
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const gz of track.gutterZones) {
    const trace = (inset) => {
      ctx.beginPath();
      for (let i = gz.start; i <= gz.end; i++) {
        const p = pts[i % n], r = p.width * 0.5 - inset;
        const gx = p.x + p.nx * gz.side * r, gy = p.y + p.ny * gz.side * r;
        if (i === gz.start) ctx.moveTo(gx, gy); else ctx.lineTo(gx, gy);
      }
    };
    trace(20); ctx.strokeStyle = '#070b14'; ctx.lineWidth = 17; ctx.stroke();
    trace(20); ctx.strokeStyle = isWet ? '#13364f' : '#252f40'; ctx.lineWidth = 11; ctx.stroke();
    trace(20); ctx.strokeStyle = isWet ? 'rgba(92,232,255,0.62)' : 'rgba(196,222,246,0.42)';
    ctx.lineWidth = 4.5; ctx.setLineDash([12, 10]); ctx.stroke(); ctx.setLineDash([]);
    trace(13); ctx.strokeStyle = 'rgba(218,236,255,0.45)'; ctx.lineWidth = 1.6; ctx.stroke();
  }
  ctx.restore();
}

export function drawCornerTarmacStencils(ctx, track) {
  if (!track.cornerStencils?.length) return;
  ctx.save(); ctx.fillStyle = 'rgba(244,249,255,0.34)';
  ctx.font = '900 13.5px "Segoe UI", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const st of track.cornerStencils) {
    ctx.save(); ctx.translate(st.x, st.y); ctx.rotate(st.angle + Math.PI * 0.5); ctx.fillText(st.text, 0, 0); ctx.restore();
  }
  ctx.restore();
}

export function drawBrakingZoneBoards(ctx, track, upX, upY, camRot = 0) {
  if (!track.brakingZones?.length) return;
  ctx.save();
  for (const z of track.brakingZones) {
    for (let k = 0; k < z.boards.length; k++) {
      const b = z.boards[k];
      ctx.save(); ctx.translate(b.roadX, b.roadY); ctx.rotate(b.angle);
      ctx.fillStyle = k === 2 ? 'rgba(230,57,70,0.36)' : 'rgba(255,178,56,0.26)'; ctx.fillRect(-10, -48, 20, 96); ctx.restore();
      const bx = b.x + b.nx * z.outerSide * 12, by = b.y + b.ny * z.outerSide * 12, px = bx + upX * 24, py = by + upY * 24;
      ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(px, py); ctx.stroke();
      ctx.save(); ctx.translate(px, py); ctx.rotate(-camRot);
      ctx.fillStyle = k === 2 ? '#e63946' : '#f5f1e6'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
      rRect(ctx, -20, -10, 40, 20, 3.5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = k === 2 ? '#ffffff' : '#121622'; ctx.font = '900 10px "Segoe UI", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(b.label, 0, 0.5); ctx.restore();
    }
  }
  ctx.restore();
}

export function drawOrganicFoliage(ctx, track, upX, upY) {
  const pal = track.palette; ctx.save();
  for (const t of track.trees) {
    const r = t.radius, isSak = t.kind === 'sakura', lobes = isSak ? 5 : 6;
    ctx.fillStyle = 'rgba(5,10,18,0.36)'; ctx.beginPath(); ctx.ellipse(t.x + 10, t.y + 10, r * 1.05, r * 0.88, t.seed, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#241c1a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(t.x, t.y); ctx.lineTo(t.x + upX * t.height * 0.45, t.y + upY * t.height * 0.45); ctx.stroke();
    const c1x = t.x + upX * t.height * 0.48, c1y = t.y + upY * t.height * 0.48;
    ctx.fillStyle = isSak ? pal.foliageA : '#0f282c'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.beginPath();
    for (let i = 0; i < lobes; i++) {
      const ang = t.seed + (i / lobes) * Math.PI * 2, d = r * (0.44 + ((i * 19) % 10) * 0.025), lr = r * (isSak ? 0.58 : 0.46);
      const lx = c1x + Math.cos(ang) * d, ly = c1y + Math.sin(ang) * d; ctx.moveTo(lx + lr, ly); ctx.arc(lx, ly, lr, 0, Math.PI * 2);
    }
    ctx.fill(); ctx.stroke();
    const c2x = t.x + upX * t.height * 0.82, c2y = t.y + upY * t.height * 0.82; ctx.fillStyle = isSak ? pal.foliageB : '#1a4245';
    for (let i = 0; i < 4; i++) { const a = t.seed + 0.6 + i * Math.PI * 0.5; ctx.beginPath(); ctx.arc(c2x + Math.cos(a) * r * 0.34, c2y + Math.sin(a) * r * 0.34, r * (isSak ? 0.48 : 0.38), 0, Math.PI * 2); ctx.fill(); }
    const c3x = t.x + upX * t.height * 1.06, c3y = t.y + upY * t.height * 1.06; ctx.fillStyle = isSak ? pal.foliageRim : '#346f72';
    for (let i = 0; i < 3; i++) { const a = t.seed + 1.2 + i * 2.1; ctx.beginPath(); ctx.arc(c3x + Math.cos(a) * r * 0.22, c3y + Math.sin(a) * r * 0.22, r * 0.26, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();
}

export function drawMountainToriiAndTunnel(ctx, track, upX, upY, camRot = 0) {
  if (track.theme !== 'midnight') return;
  const { torii, tunnel } = track.landmarks || {};
  if (torii) {
    ctx.save(); ctx.fillStyle = '#1b283b'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(torii.x, torii.y, 50, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    const px = Math.cos(-camRot), py = Math.sin(-camRot), span = 30, h = 62;
    const lx = torii.x - px * span, ly = torii.y - py * span, rx = torii.x + px * span, ry = torii.y + py * span;
    const tLx = lx + upX * h, tLy = ly + upY * h, tRx = rx + upX * h, tRy = ry + upY * h;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(torii.x, torii.y, 6, torii.x, torii.y, 82);
    g.addColorStop(0, 'rgba(255,130,60,0.36)'); g.addColorStop(1, 'rgba(255,80,30,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(torii.x, torii.y, 82, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    const bar = (ax, ay, bx, by, ow, iw, col) => { ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.strokeStyle = INK; ctx.lineWidth = ow; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = iw; ctx.stroke(); };
    ctx.lineCap = 'round';
    bar(lx, ly, tLx, tLy, 12, 7.5, '#d9322c'); bar(rx, ry, tRx, tRy, 12, 7.5, '#d9322c');
    bar(lx + upX * h * 0.74 - px * 8, ly + upY * h * 0.74 - py * 8, rx + upX * h * 0.74 + px * 8, ry + upY * h * 0.74 + py * 8, 10, 6, '#d9322c');
    bar(tLx - px * 16 + upX * 4, tLy - py * 16 + upY * 4, tRx + px * 16 + upX * 4, tRy + py * 16 + upY * 4, 14, 8.5, '#e83b35');
    ctx.strokeStyle = '#181e2c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(tLx - px * 17 + upX * 8, tLy - py * 17 + upY * 8); ctx.lineTo(tRx + px * 17 + upX * 8, tRy + py * 17 + upY * 8); ctx.stroke();
    ctx.fillStyle = '#ffd447'; ctx.beginPath(); ctx.arc((tLx + tRx) * 0.5, (tLy + tRy) * 0.5 - 2, 4.5, 0, Math.PI * 2); ctx.fill();
    for (const s of [-1, 1]) {
      const sx = torii.x + px * s * 38, sy = torii.y + py * s * 38;
      ctx.fillStyle = '#536275'; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx, sy, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffdf85'; ctx.beginPath(); ctx.arc(sx + upX * 8, sy + upY * 8, 4.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  if (tunnel) {
    const hs = tunnel.width * 0.5 + 22, h = 58, lx = tunnel.x - tunnel.nx * hs, ly = tunnel.y - tunnel.ny * hs, rx = tunnel.x + tunnel.nx * hs, ry = tunnel.y + tunnel.ny * hs;
    const tLx = lx + upX * h, tLy = ly + upY * h, tRx = rx + upX * h, tRy = ry + upY * h;
    ctx.save(); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(tLx, tLy); ctx.lineTo(tRx, tRy); ctx.lineTo(rx, ry);
    ctx.strokeStyle = INK; ctx.lineWidth = 18; ctx.stroke(); ctx.strokeStyle = '#3b485e'; ctx.lineWidth = 12; ctx.stroke();
    ctx.fillStyle = '#ffbe47';
    for (let i = 1; i <= 5; i++) { ctx.beginPath(); ctx.arc(tLx + (tRx - tLx) * (i / 6), tLy + (tRy - tLy) * (i / 6), 4, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
}

export function drawSakuraPitAndBridge(ctx, track, upX, upY) {
  if (track.theme !== 'golden-hour') return;
  ctx.save(); const cols = ['#e63946', '#ffd447', '#ffffff', '#ff7fa6', '#226ee0'];
  for (const gs of track.grandstands) {
    ctx.save(); ctx.translate(gs.x, gs.y); ctx.rotate(gs.angle);
    for (let r = 0; r < 3; r++) for (let c = -46; c <= 46; c += 11) { ctx.fillStyle = cols[(Math.abs(c) + r) % cols.length]; ctx.beginPath(); ctx.arc(c, -14 + r * 12, 3.1, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  const fb = track.landmarks?.footbridge;
  if (fb) {
    const hs = fb.width * 0.5 + 30, h = 68, lx = fb.x - fb.nx * hs, ly = fb.y - fb.ny * hs, rx = fb.x + fb.nx * hs, ry = fb.y + fb.ny * hs;
    const tLx = lx + upX * h, tLy = ly + upY * h, tRx = rx + upX * h, tRy = ry + upY * h;
    ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(tLx, tLy); ctx.moveTo(rx, ry); ctx.lineTo(tRx, tRy);
    ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.stroke(); ctx.strokeStyle = '#c9342e'; ctx.lineWidth = 8.5; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(tLx, tLy); ctx.quadraticCurveTo((tLx + tRx) * 0.5 + upX * 14, (tLy + tRy) * 0.5 + upY * 14, tRx, tRy);
    ctx.strokeStyle = INK; ctx.lineWidth = 22; ctx.stroke(); ctx.strokeStyle = '#df4238'; ctx.lineWidth = 16; ctx.stroke(); ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.restore();
}

export function drawHarborLighthouseAndSkyline(ctx, track, upX, upY) {
  if (track.theme !== 'twilight-harbor') return;
  const { lighthouse, ferry } = track.landmarks || {};
  if (ferry) {
    ctx.save(); ctx.translate(ferry.x, ferry.y); ctx.rotate(ferry.angle);
    ctx.strokeStyle = 'rgba(182,232,255,0.36)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-36, -6); ctx.lineTo(-125, -42); ctx.moveTo(-36, 6); ctx.lineTo(-125, 42); ctx.stroke();
    ctx.fillStyle = '#e8eff7'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(48, 0); ctx.quadraticCurveTo(32, -16, -38, -14); ctx.lineTo(-42, 14); ctx.quadraticCurveTo(32, 16, 48, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1d324d'; rRect(ctx, -26, -9, 52, 18, 4); ctx.fill();
    ctx.fillStyle = '#ffd978'; for (let x = -18; x <= 18; x += 9) { ctx.fillRect(x, -5, 5, 3); ctx.fillRect(x, 2, 5, 3); }
    ctx.restore();
  }
  if (lighthouse) {
    ctx.save(); ctx.fillStyle = '#102438'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(lighthouse.x, lighthouse.y, 58, 44, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#203b54'; ctx.beginPath(); ctx.ellipse(lighthouse.x - 6, lighthouse.y - 6, 38, 28, 0.4, 0, Math.PI * 2); ctx.fill();
    const tH = 74, topX = lighthouse.x + upX * tH, topY = lighthouse.y + upY * tH;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const bA = Math.atan2(lighthouse.beamTargetY - topY, lighthouse.beamTargetX - topX), bL = 430;
    const gr = ctx.createLinearGradient(topX, topY, topX + Math.cos(bA) * bL, topY + Math.sin(bA) * bL);
    gr.addColorStop(0, 'rgba(255,245,190,0.56)'); gr.addColorStop(0.5, 'rgba(255,224,130,0.18)'); gr.addColorStop(1, 'rgba(255,210,100,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(topX, topY);
    ctx.lineTo(topX + Math.cos(bA - 0.14) * bL, topY + Math.sin(bA - 0.14) * bL);
    ctx.lineTo(topX + Math.cos(bA + 0.14) * bL, topY + Math.sin(bA + 0.14) * bL); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.lineCap = 'butt';
    for (let s = 0; s < 4; s++) {
      const x0 = lighthouse.x + upX * tH * (s / 4), y0 = lighthouse.y + upY * tH * (s / 4), x1 = lighthouse.x + upX * tH * ((s + 1) / 4), y1 = lighthouse.y + upY * tH * ((s + 1) / 4), w = 22 - s * 2.5;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.strokeStyle = INK; ctx.lineWidth = w + 5; ctx.stroke();
      ctx.strokeStyle = s % 2 === 0 ? '#f5f4f0' : '#e63946'; ctx.lineWidth = w; ctx.stroke();
    }
    ctx.fillStyle = '#182230'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(topX, topY, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff9d0'; ctx.beginPath(); ctx.arc(topX, topY, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
}

export function drawHarborSuspensionTowers(ctx, track, upX, upY) {
  if (track.theme !== 'twilight-harbor') return;
  ctx.save();
  for (const py of track.pylons) {
    const h = 104, tLx = py.lx + upX * h, tLy = py.ly + upY * h, tRx = py.rx + upX * h, tRy = py.ry + upY * h;
    const mLx = py.lx + upX * h * 0.62, mLy = py.ly + upY * h * 0.62, mRx = py.rx + upX * h * 0.62, mRy = py.ry + upY * h * 0.62;
    ctx.strokeStyle = 'rgba(176,224,255,0.42)'; ctx.lineWidth = 1.9;
    for (const d of [-140, -92, -48, 48, 92, 140]) { ctx.beginPath(); ctx.moveTo(tLx, tLy); ctx.lineTo(py.lx + py.tx * d, py.ly + py.ty * d); ctx.moveTo(tRx, tRy); ctx.lineTo(py.rx + py.tx * d, py.ry + py.ty * d); ctx.stroke(); }
    ctx.lineCap = 'round'; ctx.beginPath();
    ctx.moveTo(py.lx, py.ly); ctx.lineTo(tLx, tLy); ctx.moveTo(py.rx, py.ry); ctx.lineTo(tRx, tRy);
    ctx.moveTo(tLx, tLy); ctx.lineTo(tRx, tRy); ctx.moveTo(mLx, mLy); ctx.lineTo(mRx, mRy);
    ctx.strokeStyle = INK; ctx.lineWidth = 15; ctx.stroke(); ctx.strokeStyle = '#dce9f7'; ctx.lineWidth = 9; ctx.stroke();
    ctx.strokeStyle = '#38d9f5'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(mLx, mLy); ctx.lineTo(mRx, mRy); ctx.stroke();
    ctx.fillStyle = '#ff4757'; ctx.beginPath(); ctx.arc(tLx, tLy, 5, 0, Math.PI * 2); ctx.arc(tRx, tRy, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

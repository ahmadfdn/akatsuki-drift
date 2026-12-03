// worldLandmarks.js — Hand-inked 2.5D architectural landmarks, organic pine & sakura foliage,
// 150M/100M/50M braking zone boards, mountain Torii & tunnel, sakura pit bridge, and harbor lighthouse.

const INK = '#10141f';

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

export function drawBrakingZoneBoards(ctx, track, upX, upY, camRot = 0) {
  if (!track.brakingZones?.length) return;
  ctx.save();
  for (const zone of track.brakingZones) {
    for (let k = 0; k < zone.boards.length; k++) {
      const b = zone.boards[k];
      ctx.save();
      ctx.translate(b.roadX, b.roadY);
      ctx.rotate(b.angle);
      ctx.fillStyle = k === 2 ? 'rgba(230, 57, 70, 0.36)' : 'rgba(255, 178, 56, 0.26)';
      ctx.fillRect(-10, -48, 20, 96);
      ctx.restore();

      // Trackside 2.5D upright distance marker board (150M / 100M / 50M)
      const bx = b.x + b.nx * zone.outerSide * 12;
      const by = b.y + b.ny * zone.outerSide * 12;
      const px = bx + upX * 24;
      const py = by + upY * 24;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(px, py);
      ctx.stroke();

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(-camRot);
      ctx.fillStyle = k === 2 ? '#e63946' : '#f5f1e6';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      roundedRect(ctx, -20, -10, 40, 20, 3.5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = k === 2 ? '#ffffff' : '#121622';
      ctx.font = '900 10px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.label, 0, 0.5);
      ctx.restore();
    }
  }
  ctx.restore();
}

export function drawOrganicFoliage(ctx, track, upX, upY) {
  const pal = track.palette;
  ctx.save();
  for (const t of track.trees) {
    const r = t.radius;
    const isSakura = t.kind === 'sakura';
    const baseC = isSakura ? pal.foliageA : '#0f282c';
    const midC = isSakura ? pal.foliageB : '#1a4245';
    const topC = isSakura ? pal.foliageRim : '#346f72';

    // Soft ground shadow
    ctx.fillStyle = 'rgba(5, 10, 18, 0.36)';
    ctx.beginPath();
    ctx.ellipse(t.x + 10, t.y + 10, r * 1.05, r * 0.88, t.seed, 0, Math.PI * 2);
    ctx.fill();

    // Subtle dark trunk base
    ctx.strokeStyle = '#241c1a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(t.x, t.y);
    ctx.lineTo(t.x + upX * (t.height * 0.45), t.y + upY * (t.height * 0.45));
    ctx.stroke();

    // Multi-lobed organic cluster boughs (5 asymmetrical puffs instead of a single flat circle!)
    const lobes = isSakura ? 5 : 6;
    const c1x = t.x + upX * (t.height * 0.48);
    const c1y = t.y + upY * (t.height * 0.48);

    ctx.fillStyle = baseC;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i < lobes; i++) {
      const ang = t.seed + (i / lobes) * Math.PI * 2;
      const dist = r * (0.44 + ((i * 19) % 10) * 0.025);
      const lr = r * (isSakura ? 0.58 : 0.46);
      const lx = c1x + Math.cos(ang) * dist;
      const ly = c1y + Math.sin(ang) * dist;
      ctx.moveTo(lx + lr, ly);
      ctx.arc(lx, ly, lr, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.stroke();

    // Mid crown clusters shifted upward along 2.5D vertical axis
    const c2x = t.x + upX * (t.height * 0.82);
    const c2y = t.y + upY * (t.height * 0.82);
    ctx.fillStyle = midC;
    for (let i = 0; i < 4; i++) {
      const ang = t.seed + 0.6 + (i / 4) * Math.PI * 2;
      const lx = c2x + Math.cos(ang) * r * 0.34;
      const ly = c2y + Math.sin(ang) * r * 0.34;
      ctx.beginPath();
      ctx.arc(lx, ly, r * (isSakura ? 0.48 : 0.38), 0, Math.PI * 2);
      ctx.fill();
    }

    // Moonlit or golden-hour rim blossom / pine tip highlights
    const c3x = t.x + upX * (t.height * 1.06);
    const c3y = t.y + upY * (t.height * 1.06);
    ctx.fillStyle = topC;
    for (let i = 0; i < 3; i++) {
      const ang = t.seed + 1.2 + i * 2.1;
      ctx.beginPath();
      ctx.arc(c3x + Math.cos(ang) * r * 0.22, c3y + Math.sin(ang) * r * 0.22, r * 0.26, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawMountainToriiAndTunnel(ctx, track, upX, upY, camRot = 0) {
  if (track.theme !== 'midnight') return;
  const { torii, tunnel } = track.landmarks || {};

  // Illuminated Vermilion Mountain Torii Gate & warm stone lanterns standing proud in the Akatsuki Hairpin clearing
  if (torii) {
    ctx.save();
    ctx.fillStyle = '#1b283b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(torii.x, torii.y, 50, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Orient Torii cleanly screen-horizontal so its iconic twin pillars & curved roof silhouette read at a glance!
    const perpX = Math.cos(-camRot);
    const perpY = Math.sin(-camRot);
    const span = 30;
    const lx = torii.x - perpX * span;
    const ly = torii.y - perpY * span;
    const rx = torii.x + perpX * span;
    const ry = torii.y + perpY * span;
    const h = 62;
    const topLx = lx + upX * h;
    const topLy = ly + upY * h;
    const topRx = rx + upX * h;
    const topRy = ry + upY * h;

    // Warm shrine glow pool
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(torii.x, torii.y, 6, torii.x, torii.y, 82);
    g.addColorStop(0, 'rgba(255, 130, 60, 0.36)');
    g.addColorStop(1, 'rgba(255, 80, 30, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(torii.x, torii.y, 82, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Twin vermilion pillars
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(topLx, topLy);
    ctx.moveTo(rx, ry);
    ctx.lineTo(topRx, topRy);
    ctx.stroke();
    ctx.strokeStyle = '#d9322c';
    ctx.lineWidth = 7.5;
    ctx.stroke();

    // Lower tie-beam (nuki) & curved upper lintel (kasagi) with dark slate cap
    const midLx = lx + upX * (h * 0.74);
    const midLy = ly + upY * (h * 0.74);
    const midRx = rx + upX * (h * 0.74);
    const midRy = ry + upY * (h * 0.74);

    ctx.strokeStyle = INK;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(midLx - perpX * 8, midLy - perpY * 8);
    ctx.lineTo(midRx + perpX * 8, midRy + perpY * 8);
    ctx.stroke();
    ctx.strokeStyle = '#d9322c';
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(topLx - perpX * 16 + upX * 4, topLy - perpY * 16 + upY * 4);
    ctx.lineTo(topRx + perpX * 16 + upX * 4, topRy + perpY * 16 + upY * 4);
    ctx.stroke();
    ctx.strokeStyle = '#e83b35';
    ctx.lineWidth = 8.5;
    ctx.stroke();

    // Dark slate roof cap + golden center plaque
    ctx.strokeStyle = '#181e2c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(topLx - perpX * 17 + upX * 8, topLy - perpY * 17 + upY * 8);
    ctx.lineTo(topRx + perpX * 17 + upX * 8, topRy + perpY * 17 + upY * 8);
    ctx.stroke();

    ctx.fillStyle = '#ffd447';
    ctx.beginPath();
    ctx.arc((topLx + topRx) * 0.5, (topLy + topRy) * 0.5 - 2, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Pair of glowing stone toro lanterns flanking the Torii
    for (const side of [-1, 1]) {
      const sx = torii.x + perpX * side * 38;
      const sy = torii.y + perpY * side * 38;
      ctx.fillStyle = '#536275';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx, sy, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffdf85';
      ctx.beginPath();
      ctx.arc(sx + upX * 8, sy + upY * 8, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Illuminated Mountain Tunnel Portal spanning the exit road
  if (tunnel) {
    const halfSpan = tunnel.width * 0.5 + 22;
    const lx = tunnel.x - tunnel.nx * halfSpan;
    const ly = tunnel.y - tunnel.ny * halfSpan;
    const rx = tunnel.x + tunnel.nx * halfSpan;
    const ry = tunnel.y + tunnel.ny * halfSpan;
    const h = 58;
    const topLx = lx + upX * h;
    const topLy = ly + upY * h;
    const topRx = rx + upX * h;
    const topRy = ry + upY * h;

    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(topLx, topLy);
    ctx.lineTo(topRx, topRy);
    ctx.lineTo(rx, ry);
    ctx.stroke();

    ctx.strokeStyle = '#3b485e';
    ctx.lineWidth = 12;
    ctx.stroke();

    // Glowing sodium tunnel safety lights across portal arch
    for (let i = 1; i <= 5; i++) {
      const f = i / 6;
      const bx = topLx + (topRx - topLx) * f;
      const by = topLy + (topRy - topLy) * f;
      ctx.fillStyle = '#ffbe47';
      ctx.beginPath();
      ctx.arc(bx, by, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawSakuraPitAndBridge(ctx, track, upX, upY) {
  if (track.theme !== 'golden-hour') return;

  // Festive fluttering race flags & pit canopy along Sakura Ridge grandstands
  ctx.save();
  const flagPalette = ['#e63946', '#ffd447', '#ffffff', '#ff7fa6', '#226ee0'];
  for (const gs of track.grandstands) {
    ctx.save();
    ctx.translate(gs.x, gs.y);
    ctx.rotate(gs.angle);
    // Crowd spectator dots in grandstands
    for (let r = 0; r < 3; r++) {
      for (let c = -46; c <= 46; c += 11) {
        ctx.fillStyle = flagPalette[(Math.abs(c) + r) % flagPalette.length];
        ctx.beginPath();
        ctx.arc(c, -14 + r * 12, 3.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Vermilion Arched Timber Footbridge spanning ahead of Start/Finish straight
  const fb = track.landmarks?.footbridge;
  if (fb) {
    const halfSpan = fb.width * 0.5 + 30;
    const lx = fb.x - fb.nx * halfSpan;
    const ly = fb.y - fb.ny * halfSpan;
    const rx = fb.x + fb.nx * halfSpan;
    const ry = fb.y + fb.ny * halfSpan;
    const h = 68;
    const topLx = lx + upX * h;
    const topLy = ly + upY * h;
    const topRx = rx + upX * h;
    const topRy = ry + upY * h;

    ctx.lineCap = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(topLx, topLy);
    ctx.moveTo(rx, ry);
    ctx.lineTo(topRx, topRy);
    ctx.stroke();
    ctx.strokeStyle = '#c9342e';
    ctx.lineWidth = 8.5;
    ctx.stroke();

    // Arched bridge deck spanning cleanly overhead
    const midX = (topLx + topRx) * 0.5 + upX * 14;
    const midY = (topLy + topRy) * 0.5 + upY * 14;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(topLx, topLy);
    ctx.quadraticCurveTo(midX, midY, topRx, topRy);
    ctx.stroke();
    ctx.strokeStyle = '#df4238';
    ctx.lineWidth = 16;
    ctx.stroke();
    ctx.strokeStyle = '#fff3d6';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawHarborLighthouseAndSkyline(ctx, track, upX, upY) {
  if (track.theme !== 'twilight-harbor') return;
  const { lighthouse, ferry } = track.landmarks || {};

  // Twilight coastal ferry boat with glowing cabin lights & foaming V-wake on bay water
  if (ferry) {
    ctx.save();
    ctx.translate(ferry.x, ferry.y);
    ctx.rotate(ferry.angle);

    // Foaming V-wake behind ferry
    ctx.strokeStyle = 'rgba(182, 232, 255, 0.36)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-36, -6);
    ctx.lineTo(-125, -42);
    ctx.moveTo(-36, 6);
    ctx.lineTo(-125, 42);
    ctx.stroke();

    // Hull & illuminated deck
    ctx.fillStyle = '#e8eff7';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(48, 0);
    ctx.quadraticCurveTo(32, -16, -38, -14);
    ctx.lineTo(-42, 14);
    ctx.quadraticCurveTo(32, 16, 48, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1d324d';
    roundedRect(ctx, -26, -9, 52, 18, 4);
    ctx.fill();
    ctx.fillStyle = '#ffd978';
    for (let x = -18; x <= 18; x += 9) {
      ctx.fillRect(x, -5, 5, 3);
      ctx.fillRect(x, 2, 5, 3);
    }
    ctx.restore();
  }

  // Iconic Red-and-White Striped Harbor Lighthouse on rocky headland casting volumetric beam!
  if (lighthouse) {
    ctx.save();
    // Rocky sea headland island
    ctx.fillStyle = '#102438';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(lighthouse.x, lighthouse.y, 58, 44, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#203b54';
    ctx.beginPath();
    ctx.ellipse(lighthouse.x - 6, lighthouse.y - 6, 38, 28, 0.4, 0, Math.PI * 2);
    ctx.fill();

    // Striped 2.5D lighthouse tower rising vertically
    const towerH = 74;
    const topX = lighthouse.x + upX * towerH;
    const topY = lighthouse.y + upY * towerH;

    // Sweeping volumetric lighthouse searchlight beam across the twilight bay & viaduct!
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const bAng = Math.atan2(lighthouse.beamTargetY - topY, lighthouse.beamTargetX - topX);
    const bLen = 430;
    const bx1 = topX + Math.cos(bAng - 0.14) * bLen;
    const by1 = topY + Math.sin(bAng - 0.14) * bLen;
    const bx2 = topX + Math.cos(bAng + 0.14) * bLen;
    const by2 = topY + Math.sin(bAng + 0.14) * bLen;
    const grad = ctx.createLinearGradient(topX, topY, topX + Math.cos(bAng) * bLen, topY + Math.sin(bAng) * bLen);
    grad.addColorStop(0, 'rgba(255, 245, 190, 0.56)');
    grad.addColorStop(0.5, 'rgba(255, 224, 130, 0.18)');
    grad.addColorStop(1, 'rgba(255, 210, 100, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.lineTo(bx1, by1);
    ctx.lineTo(bx2, by2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Tower shaft segments (red & white stripes)
    const segs = 4;
    for (let s = 0; s < segs; s++) {
      const f0 = s / segs;
      const f1 = (s + 1) / segs;
      const x0 = lighthouse.x + upX * (towerH * f0);
      const y0 = lighthouse.y + upY * (towerH * f0);
      const x1 = lighthouse.x + upX * (towerH * f1);
      const y1 = lighthouse.y + upY * (towerH * f1);
      const w = 22 - s * 2.5;
      ctx.strokeStyle = INK;
      ctx.lineWidth = w + 5;
      ctx.lineCap = 'butt';
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();

      ctx.strokeStyle = s % 2 === 0 ? '#f5f4f0' : '#e63946';
      ctx.lineWidth = w;
      ctx.stroke();
    }

    // Lantern glass dome + beacon flare
    ctx.fillStyle = '#182230';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(topX, topY, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fff9d0';
    ctx.beginPath();
    ctx.arc(topX, topY, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawHarborSuspensionTowers(ctx, track, upX, upY) {
  if (track.theme !== 'twilight-harbor') return;
  ctx.save();
  for (const py of track.pylons) {
    const h = 104;
    const topLx = py.lx + upX * h;
    const topLy = py.ly + upY * h;
    const topRx = py.rx + upX * h;
    const topRy = py.ry + upY * h;
    const midLx = py.lx + upX * (h * 0.62);
    const midLy = py.ly + upY * (h * 0.62);
    const midRx = py.rx + upX * (h * 0.62);
    const midRy = py.ry + upY * (h * 0.62);

    // Sweeping steel harp stay-cables anchoring to viaduct deck
    ctx.strokeStyle = 'rgba(176, 224, 255, 0.42)';
    ctx.lineWidth = 1.9;
    for (const d of [-140, -92, -48, 48, 92, 140]) {
      ctx.beginPath();
      ctx.moveTo(topLx, topLy);
      ctx.lineTo(py.lx + py.tx * d, py.ly + py.ty * d);
      ctx.moveTo(topRx, topRy);
      ctx.lineTo(py.rx + py.tx * d, py.ry + py.ty * d);
      ctx.stroke();
    }

    // Twin steel A-frame truss legs & double crossbeams
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(py.lx, py.ly);
    ctx.lineTo(topLx, topLy);
    ctx.moveTo(py.rx, py.ry);
    ctx.lineTo(topRx, topRy);
    ctx.moveTo(topLx, topLy);
    ctx.lineTo(topRx, topRy);
    ctx.moveTo(midLx, midLy);
    ctx.lineTo(midRx, midRy);
    ctx.stroke();

    ctx.strokeStyle = '#dce9f7';
    ctx.lineWidth = 9;
    ctx.stroke();

    // Glowing cyan architectural accent strip + red aviation beacons
    ctx.strokeStyle = '#38d9f5';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(midLx, midLy);
    ctx.lineTo(midRx, midRy);
    ctx.stroke();

    ctx.fillStyle = '#ff4757';
    ctx.beginPath();
    ctx.arc(topLx, topLy, 5, 0, Math.PI * 2);
    ctx.arc(topRx, topRy, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

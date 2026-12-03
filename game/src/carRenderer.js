// carRenderer.js — Six unmistakable 2.5D hand-inked car silhouettes
// (hatch860, widebodyGT, speedsterRX, rallyRS, openWheelF1, enduranceLM)
// with glowing pop-up headlights, brake-disc glow, and luminous tail-light ribbons.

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

export function drawHeadlightCones(ctx, cars, track) {
  const isNight = track.theme === 'midnight';
  const isTwilight = track.theme === 'twilight-harbor';
  if (!isNight && !isTwilight) return;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const car of cars) {
    const spec = car.spec;
    const coneLen = car.isPlayer ? (isNight ? 335 : 250) : (isNight ? 240 : 175);
    const spreadW = car.isPlayer ? 96 : 70;

    ctx.save();
    ctx.translate(car.x, car.y);
    ctx.rotate(car.heading);

    const lampYs =
      spec.bodyStyle === 'rallyRS'
        ? [-spec.width * 0.34, -spec.width * 0.14, spec.width * 0.14, spec.width * 0.34]
        : [-spec.width * 0.31, spec.width * 0.31];

    for (const sy of lampYs) {
      const sx = spec.length * 0.44;
      const grad = ctx.createLinearGradient(sx, sy, sx + coneLen, sy);
      if (car.isPlayer || spec.bodyStyle === 'rallyRS') {
        grad.addColorStop(0, isNight ? 'rgba(255, 244, 198, 0.52)' : 'rgba(255, 238, 188, 0.34)');
        grad.addColorStop(0.45, isNight ? 'rgba(255, 212, 126, 0.22)' : 'rgba(255, 206, 122, 0.12)');
        grad.addColorStop(1, 'rgba(255, 196, 100, 0)');
      } else {
        grad.addColorStop(0, isNight ? 'rgba(222, 242, 255, 0.4)' : 'rgba(222, 242, 255, 0.24)');
        grad.addColorStop(0.5, isNight ? 'rgba(176, 216, 255, 0.14)' : 'rgba(176, 216, 255, 0.08)');
        grad.addColorStop(1, 'rgba(160, 200, 255, 0)');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 3.5);
      ctx.lineTo(sx + coneLen, sy - spreadW * 0.48);
      ctx.lineTo(sx + coneLen, sy + spreadW * 0.48);
      ctx.lineTo(sx, sy + 3.5);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

export function drawTailLightRibbons(ctx, cars, track) {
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
      if (Math.hypot(b.lx - a.lx, b.ly - a.ly) > 72) continue;

      const intense = b.braking || car.isDrifting;
      const baseAlpha = (isDark ? 0.58 : 0.28) * frac * (intense ? 1.38 : 0.85);
      const width = (intense ? 6.4 : 4.0) * (0.45 + frac * 0.65);

      ctx.strokeStyle = b.boost
        ? `rgba(255, 174, 62, ${Math.min(0.92, baseAlpha).toFixed(3)})`
        : `rgba(255, 34, 54, ${Math.min(0.94, baseAlpha).toFixed(3)})`;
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

export function drawCar25D(ctx, car, upX, upY, track) {
  const spec = car.spec;
  const L = spec.length;
  const W = spec.width;
  const hL = L * 0.5;
  const hW = W * 0.5;
  const rollShift = car.bodyRoll * 3.2;

  // Ground shadow
  ctx.save();
  ctx.translate(car.x - upX * 6 + 4, car.y - upY * 6 + 4);
  ctx.rotate(car.heading);
  ctx.fillStyle = 'rgba(4, 7, 14, 0.58)';
  roundedRect(ctx, -hL - 2, -hW - 2, L + 4, W + 4, 10);
  ctx.fill();
  ctx.restore();

  // Four rubber tires (openWheelF1 renders wide detached slicks on suspension wishbones!)
  ctx.save();
  ctx.translate(car.x, car.y);
  ctx.rotate(car.heading);
  const isF1 = spec.bodyStyle === 'openWheelF1';
  const wheelY = isF1 ? hW + 2.5 : hW + 1.2;
  const wheelW = isF1 ? 9.5 : 7.0;
  const wheelL = isF1 ? 19.5 : 16.5;

  if (isF1) {
    // Carbon suspension wishbone arms connecting narrow nose/tail to exposed slick tires
    ctx.strokeStyle = '#252e3d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(hL * 0.56, -wheelY);
    ctx.lineTo(hL * 0.56, wheelY);
    ctx.moveTo(-hL * 0.56, -wheelY);
    ctx.lineTo(-hL * 0.56, wheelY);
    ctx.stroke();
  }

  const wheels = [
    { x: hL * 0.58, y: -wheelY, steer: car.steerInput * 0.42 },
    { x: hL * 0.58, y: wheelY, steer: car.steerInput * 0.42 },
    { x: -hL * 0.58, y: -wheelY, steer: 0 },
    { x: -hL * 0.58, y: wheelY, steer: 0 },
  ];
  for (const wh of wheels) {
    ctx.save();
    ctx.translate(wh.x, wh.y);
    ctx.rotate(wh.steer);
    ctx.fillStyle = '#11141c';
    ctx.strokeStyle = isF1 ? '#ffe066' : '#323a4d';
    ctx.lineWidth = isF1 ? 1.5 : 1.2;
    roundedRect(ctx, -wheelL * 0.5, -wheelW * 0.5, wheelL, wheelW, 2.5);
    ctx.fill();
    ctx.stroke();
    // Red-hot glowing brake disc inside wheels under heavy braking!
    if (car.brakeGlow > 0.25) {
      ctx.fillStyle = `rgba(255, 84, 34, ${(car.brakeGlow * 0.85).toFixed(2)})`;
      ctx.fillRect(-3, -wheelW * 0.4, 6, wheelW * 0.8);
    }
    ctx.restore();
  }
  ctx.restore();

  // Layer 1: Extruded lower chassis skirt
  ctx.save();
  ctx.translate(car.x + upX * 3.5, car.y + upY * 3.5);
  ctx.rotate(car.heading);
  ctx.fillStyle = spec.secondaryColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.0;
  if (isF1) {
    ctx.beginPath();
    ctx.moveTo(hL + 4, -5);
    ctx.lineTo(hL + 4, 5);
    ctx.lineTo(-hL + 4, hW * 0.65);
    ctx.lineTo(-hL + 4, -hW * 0.65);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    roundedRect(ctx, -hL, -hW, L, W, spec.bodyStyle === 'hatch860' ? 4.5 : 10);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // Layer 2: Sculpted upper bodywork with 6 unmistakably distinct silhouettes
  ctx.save();
  ctx.translate(car.x + upX * 8.5, car.y + upY * 8.5);
  ctx.rotate(car.heading);
  ctx.translate(0, rollShift * 0.45);

  if (spec.bodyStyle === 'hatch860') {
    // 1. KUROGANE 860 — Iconic boxy two-tone ivory & charcoal hatch coupe + raised pop-up lights
    ctx.fillStyle = spec.primaryColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    roundedRect(ctx, -hL + 1, -hW + 1, L - 2, W - 2, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = spec.secondaryColor;
    ctx.fillRect(-hL + 1, -hW + 1, 7, W - 2);
    ctx.fillRect(hL - 7, -hW + 1, 6, W - 2);
    ctx.fillStyle = '#242b3a';
    ctx.fillRect(hL * 0.28, -hW * 0.6, hL * 0.56, W * 0.6);

    ctx.strokeStyle = spec.accentColor;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-hL + 8, -hW + 3.2);
    ctx.lineTo(hL - 8, -hW + 3.2);
    ctx.moveTo(-hL + 8, hW - 3.2);
    ctx.lineTo(hL - 8, hW - 3.2);
    ctx.stroke();

    for (const side of [-1, 1]) {
      ctx.fillStyle = '#252c3b';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.fillRect(hL - 10, side * (hW - 8.5) - 3.8, 8.5, 7.6);
      ctx.strokeRect(hL - 10, side * (hW - 8.5) - 3.8, 8.5, 7.6);
      ctx.fillStyle = '#fff5c4';
      ctx.fillRect(hL - 3.2, side * (hW - 8.5) - 3.0, 3.2, 6.0);
    }
  } else if (spec.bodyStyle === 'widebodyGT') {
    // 2. SHINKU GT — Sculpted widebody tapered supercar wedge + massive overhanging carbon GT wing
    ctx.fillStyle = spec.primaryColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(hL + 3, -hW * 0.52);
    ctx.quadraticCurveTo(hL + 5, 0, hL + 3, hW * 0.52);
    ctx.lineTo(hL * 0.3, hW);
    ctx.lineTo(-hL, hW);
    ctx.lineTo(-hL, -hW);
    ctx.lineTo(hL * 0.3, -hW);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Obsidian vented hood & side aero pods
    ctx.fillStyle = spec.secondaryColor;
    ctx.beginPath();
    ctx.moveTo(hL * 0.16, -hW * 0.55);
    ctx.lineTo(hL * 0.88, -hW * 0.32);
    ctx.lineTo(hL * 0.88, hW * 0.32);
    ctx.lineTo(hL * 0.16, hW * 0.55);
    ctx.closePath();
    ctx.fill();

    // Massive wide overhanging carbon GT rear wing with gold endplates
    ctx.fillStyle = '#121620';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.fillRect(-hL - 4, -hW - 4.5, 11, W + 9);
    ctx.strokeRect(-hL - 4, -hW - 4.5, 11, W + 9);
    ctx.fillStyle = spec.accentColor;
    ctx.fillRect(-hL - 4, -hW - 4.5, 11, 3.5);
    ctx.fillRect(-hL - 4, hW + 1, 11, 3.5);
  } else if (spec.bodyStyle === 'speedsterRX') {
    // 3. SORA RX-4 — Pointed open-cockpit speedster with twin chrome roll-hoops & visible helmet
    ctx.fillStyle = spec.primaryColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(hL + 4, 0);
    ctx.quadraticCurveTo(hL * 0.7, -hW, -hL * 0.8, -hW * 0.92);
    ctx.lineTo(-hL, -hW * 0.66);
    ctx.lineTo(-hL, hW * 0.66);
    ctx.lineTo(-hL * 0.8, hW * 0.92);
    ctx.quadraticCurveTo(hL * 0.7, hW, hL + 4, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Twin pearl-silver speedster stripes
    ctx.fillStyle = spec.secondaryColor;
    ctx.fillRect(-hL + 4, -5.2, L - 10, 3.4);
    ctx.fillRect(-hL + 4, 1.8, L - 10, 3.4);
  } else if (spec.bodyStyle === 'rallyRS') {
    // 4. HAYABUSA RS — Chunky gold wide-fender rally hatch with 4 glowing front fog-lamp pods!
    ctx.fillStyle = spec.primaryColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    roundedRect(ctx, -hL, -hW, L, W, 6);
    ctx.fill();
    ctx.stroke();

    // Wide flared black rally wheel-arch mudflaps
    ctx.fillStyle = '#181d28';
    ctx.fillRect(-hL + 2, -hW - 3, 18, 4);
    ctx.fillRect(-hL + 2, hW - 1, 18, 4);
    ctx.fillRect(hL - 22, -hW - 3, 18, 4);
    ctx.fillRect(hL - 22, hW - 1, 18, 4);

    // Front Quad Rally Fog-Light Bar (4 glowing amber lamps!)
    ctx.fillStyle = '#191f2b';
    ctx.fillRect(hL - 2, -hW * 0.78, 5.5, W * 0.78);
    for (const ly of [-11, -3.8, 3.8, 11]) {
      ctx.fillStyle = '#fff3ad';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(hL + 2.5, ly, 3.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // White rally diagonal side flash & rear rally wing
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-hL + 10, -hW + 2.5, 22, 3.5);
    ctx.fillRect(-hL + 10, hW - 6, 22, 3.5);
    ctx.fillStyle = spec.primaryColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.fillRect(-hL - 1, -hW + 1, 8, W - 2);
    ctx.strokeRect(-hL - 1, -hW + 1, 8, W - 2);
  } else if (spec.bodyStyle === 'openWheelF1') {
    // 5. KAZE V10 — Narrow open-wheel formula chassis with wide front aero wing & tall rear wing
    // Wide front wing
    ctx.fillStyle = '#161c26';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.fillRect(hL - 5, -hW - 2, 10, W + 4);
    ctx.strokeRect(hL - 5, -hW - 2, 10, W + 4);
    ctx.fillStyle = spec.accentColor;
    ctx.fillRect(hL - 5, -hW - 2, 10, 4);
    ctx.fillRect(hL - 5, hW - 2, 10, 4);

    // Narrow sculpted emerald formula fuselage & sculpted sidepods
    ctx.fillStyle = spec.primaryColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(hL + 5, -3.5);
    ctx.lineTo(hL + 5, 3.5);
    ctx.lineTo(hL * 0.2, hW * 0.56);
    ctx.lineTo(-hL * 0.65, hW * 0.52);
    ctx.lineTo(-hL + 3, hW * 0.26);
    ctx.lineTo(-hL + 3, -hW * 0.26);
    ctx.lineTo(-hL * 0.65, -hW * 0.52);
    ctx.lineTo(hL * 0.2, -hW * 0.56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tall rear formula wing
    ctx.fillStyle = '#151b24';
    ctx.fillRect(-hL - 3, -hW * 0.78, 9, W * 0.78);
    ctx.strokeRect(-hL - 3, -hW * 0.78, 9, W * 0.78);
  } else {
    // 6. RAIDEN LM-9 — Long-tail violet Le Mans endurance prototype with central shark-fin!
    ctx.fillStyle = spec.primaryColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    roundedRect(ctx, -hL, -hW, L, W, 12);
    ctx.fill();
    ctx.stroke();

    // Wide carbon front splitter & white endurance nose flash
    ctx.fillStyle = '#161b26';
    ctx.fillRect(hL - 4, -hW + 2, 6, W - 4);
    ctx.fillStyle = spec.secondaryColor;
    ctx.fillRect(-hL + 4, -hW + 3, L - 10, 4.5);
    ctx.fillRect(-hL + 4, hW - 7.5, L - 10, 4.5);
    // Long-tail rear wing
    ctx.fillStyle = '#161b26';
    ctx.fillRect(-hL - 2, -hW - 1, 8, W + 2);
    ctx.strokeRect(-hL - 2, -hW - 1, 8, W + 2);
  }

  // Headlight bulbs (standard styles)
  if (!spec.hasPopUpHeadlights && spec.bodyStyle !== 'rallyRS' && !isF1) {
    ctx.fillStyle = '#fff9d6';
    ctx.fillRect(hL - 3.5, -hW + 4.5, 3.5, 6.5);
    ctx.fillRect(hL - 3.5, hW - 11, 3.5, 6.5);
  }

  // Glowing crimson rear brake lights
  const brakeBright = car.brakeInput > 0.2 || car.isDrifting || track.theme !== 'golden-hour';
  ctx.fillStyle = brakeBright ? '#ff2a3c' : '#8f1924';
  if (isF1) {
    ctx.fillRect(-hL - 2, -3, 3.5, 6);
  } else {
    ctx.fillRect(-hL - 0.5, -hW + 3.5, 3.8, 8);
    ctx.fillRect(-hL - 0.5, hW - 11.5, 3.8, 8);
  }

  // Layer 3: Extruded 2.5D Cabin / Open Cockpit shifted upward
  ctx.restore();
  ctx.save();
  ctx.translate(car.x + upX * 13.5, car.y + upY * 13.5);
  ctx.rotate(car.heading);
  ctx.translate(0, rollShift * 0.82);

  if (spec.bodyStyle === 'speedsterRX' || isF1) {
    // Open cockpit tub + visible racing driver helmet + chrome roll-hoops!
    ctx.fillStyle = '#101724';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-2, 0, isF1 ? 14 : 15, isF1 ? 6.5 : 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Driver helmet with bright visor
    ctx.fillStyle = isF1 ? '#ffe066' : '#ffffff';
    ctx.beginPath();
    ctx.arc(1, 0, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#16253b';
    ctx.fillRect(3.2, -3.2, 2.5, 6.4);

    // Chrome twin roll hoops (speedster) or airbox intake (formula)
    if (spec.bodyStyle === 'speedsterRX') {
      ctx.strokeStyle = '#e8f1ff';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(-9, -5.2, 3.4, 0, Math.PI * 2);
      ctx.arc(-9, 5.2, 3.4, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = spec.accentColor;
      ctx.fillRect(-14, -2.5, 9, 5);
    }
  } else {
    // Closed 2.5D glasshouse cabin with diagonal anime specular reflection
    const cabX = spec.bodyStyle === 'hatch860' ? -hL * 0.62 : -hL * 0.5;
    const cabL = spec.bodyStyle === 'hatch860' ? L * 0.54 : L * 0.46;
    const cabW = spec.bodyStyle === 'enduranceLM' ? W * 0.58 : W * 0.72;

    ctx.fillStyle = spec.windowColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    roundedRect(ctx, cabX, -cabW * 0.5, cabL, cabW, spec.bodyStyle === 'enduranceLM' ? 9 : 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(218, 240, 255, 0.36)';
    ctx.beginPath();
    ctx.moveTo(cabX + cabL * 0.56, -cabW * 0.42);
    ctx.lineTo(cabX + cabL * 0.84, -cabW * 0.42);
    ctx.lineTo(cabX + cabL * 0.66, cabW * 0.42);
    ctx.lineTo(cabX + cabL * 0.42, cabW * 0.42);
    ctx.closePath();
    ctx.fill();

    const roofL = cabL * 0.54;
    const roofW = cabW * 0.76;
    ctx.fillStyle = spec.primaryColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    roundedRect(ctx, cabX + cabL * 0.16, -roofW * 0.5, roofL, roofW, 3);
    ctx.fill();
    ctx.stroke();

    // Central shark-fin stabilizer on RAIDEN LM-9 endurance coupe
    if (spec.bodyStyle === 'enduranceLM') {
      ctx.fillStyle = spec.accentColor;
      ctx.fillRect(-hL + 4, -1.5, hL * 0.62, 3);
    }

    // Roof scoop on rallyRS placed forward of roof number
    if (spec.bodyStyle === 'rallyRS') {
      ctx.fillStyle = '#1b2230';
      ctx.fillRect(cabX + cabL * 0.55, -4.5, 5.5, 9);
    }

    ctx.fillStyle = spec.bodyStyle === 'hatch860' ? '#161b26' : '#ffffff';
    ctx.font = '900 9px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(spec.number, cabX + cabL * (spec.bodyStyle === 'rallyRS' ? 0.34 : 0.43), 0.5);
  }

  ctx.restore();
}

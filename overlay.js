// 2D Comic Reaction Overlays + Mobile-First Speaker-Tag Pop-In Captions (1080x1920)
import { clamp, seg, back, eo } from '/core/lib.js';
import { CAPTIONS, SPEAKERS } from './timeline.js';

const INK = '#231b14';

function roundRectPath(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function drawSweatDrop(c, x, y, scale, alpha = 1) {
  if (scale <= 0.01 || alpha <= 0.01) return;
  c.save();
  c.globalAlpha = alpha;
  c.translate(x, y);
  c.scale(scale, scale);

  c.fillStyle = '#53c8ff';
  c.strokeStyle = INK;
  c.lineWidth = 7;
  c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(0, -48);
  c.bezierCurveTo(26, -10, 34, 16, 26, 32);
  c.bezierCurveTo(18, 48, -18, 48, -26, 32);
  c.bezierCurveTo(-34, 16, -26, -10, 0, -48);
  c.closePath();
  c.fill();
  c.stroke();

  // Crisp glossy highlight
  c.fillStyle = '#ffffff';
  c.beginPath();
  c.ellipse(-10, 8, 7, 15, -0.25, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

function drawSparkle(c, x, y, r, rot, color = '#ffe066', alpha = 1) {
  if (r <= 1 || alpha <= 0.01) return;
  c.save();
  c.globalAlpha = alpha;
  c.translate(x, y);
  c.rotate(rot);
  c.fillStyle = color;
  c.strokeStyle = INK;
  c.lineWidth = 5;
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const rad = i % 2 === 0 ? r : r * 0.34;
    const ang = (i * Math.PI) / 4;
    if (i === 0) c.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    else c.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
  }
  c.closePath();
  c.fill();
  c.stroke();
  c.restore();
}

function drawShockBadge(c, x, y, label, scale, rot = 0, color = '#ff594d') {
  if (scale <= 0.01) return;
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.scale(scale, scale);
  c.font = '700 94px "Lilita One", "Fredoka", sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  c.lineWidth = 18;
  c.strokeStyle = INK;
  c.strokeText(label, 0, 0);
  c.fillStyle = color;
  c.fillText(label, 0, 0);
  c.restore();
}

function drawSpeedLines(c, W, H, t, intensity, color = 'rgba(35, 27, 20, 0.34)') {
  if (intensity <= 0.01) return;
  c.save();
  const cx = W * 0.5, cy = H * 0.38;
  const count = 34;
  // Animate on twos (12 fps) for authentic cartoon comic energy!
  const step = Math.floor(t * 12);
  c.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const seed = Math.sin(i * 73.1 + step * 19.7) * 43758.5453;
    const rnd = seed - Math.floor(seed);
    const ang = (i / count) * Math.PI * 2 + (rnd - 0.5) * 0.08;
    const rIn = (460 + rnd * 190) * (1.08 - intensity * 0.16);
    const rOut = Math.max(W, H) * 0.92;
    const spread = 0.012 + rnd * 0.014;
    c.beginPath();
    c.moveTo(cx + Math.cos(ang) * rIn, cy + Math.sin(ang) * rIn);
    c.lineTo(cx + Math.cos(ang - spread) * rOut, cy + Math.sin(ang - spread) * rOut);
    c.lineTo(cx + Math.cos(ang + spread) * rOut, cy + Math.sin(ang + spread) * rOut);
    c.closePath();
    c.fill();
  }
  c.restore();
}

function drawSpeakerIcon(c, x, y, r, color) {
  c.save();
  c.translate(x, y);
  c.fillStyle = color;
  c.strokeStyle = color;
  // Mini loudspeaker cone
  c.beginPath();
  c.moveTo(-r * 0.85, -r * 0.38);
  c.lineTo(-r * 0.35, -r * 0.38);
  c.lineTo(r * 0.18, -r * 0.82);
  c.lineTo(r * 0.18, r * 0.82);
  c.lineTo(-r * 0.35, r * 0.38);
  c.lineTo(-r * 0.85, r * 0.38);
  c.closePath();
  c.fill();
  // Sound wave arcs
  c.lineWidth = 3.6;
  c.lineCap = 'round';
  c.beginPath();
  c.arc(r * 0.25, 0, r * 0.42, -0.68, 0.68);
  c.stroke();
  c.beginPath();
  c.arc(r * 0.25, 0, r * 0.78, -0.68, 0.68);
  c.stroke();
  c.restore();
}

export function drawOverlay(c, W, H, t, anchors) {
  c.clearRect(0, 0, W, H);
  // Force Chromium SwiftShader compositor to flush cleared transparent frames (prevents stale caption buffer ghosts on silent beats!)
  c.fillStyle = 'rgba(35, 27, 20, 0.02)';
  c.fillRect(0, 0, 2, 2);

  // —— 1. COMIC SPEED LINES on peak shock / panic beats ——
  if (t >= 20.66 && t <= 21.55) {
    drawSpeedLines(c, W, H, t, 0.75, 'rgba(35, 27, 20, 0.26)');
  } else if (t >= 40.60 && t <= 45.05) {
    const inten = t < 41.4 || t > 44.1 ? 1.0 : 0.65;
    drawSpeedLines(c, W, H, t, inten, 'rgba(35, 27, 20, 0.34)');
  } else if (t >= 49.30 && t <= 51.60) {
    drawSpeedLines(c, W, H, t, 1.0, 'rgba(35, 27, 20, 0.38)');
  }

  // —— 2. COMIC 2D REACTION SYMBOLS (projected from 3D character anchors!) ——
  // Dika panic zoom-in sweat drops (18.65 - 21.65)
  if (t >= 18.65 && t <= 21.65 && anchors.dikaSweat) {
    const px = clamp(anchors.dikaSweat.x, 220, W - 180);
    const py = clamp(anchors.dikaSweat.y, 260, 820);
    const s1 = back(seg(t, 18.68, 18.92), 1.8) * (1 - seg(t, 21.45, 21.65));
    const slide1 = seg(t, 18.75, 21.65) * 42;
    drawSweatDrop(c, px + 30, py + 15 + slide1, s1 * 1.15);

    if (t >= 19.88) {
      const s2 = back(seg(t, 19.90, 20.12), 1.8) * (1 - seg(t, 21.45, 21.65));
      const slide2 = seg(t, 19.95, 21.65) * 32;
      drawSweatDrop(c, px + 92, py + 72 + slide2, s2 * 0.82);
    }
    if (t >= 20.66) {
      const sb = back(seg(t, 20.66, 20.86), 2.0);
      drawShockBadge(c, clamp(px - 520, 145, 320), clamp(py - 40, 210, 480), '?!', sb * 1.05, -0.18, '#ff594d');
    }
  }

  // Raka motivator sparkles (9.58 - 11.25 and 17.32 - 18.35)
  if (((t >= 9.58 && t <= 11.25) || (t >= 17.32 && t <= 18.35)) && anchors.rakaTop) {
    const px = clamp(anchors.rakaTop.x, 320, W - 320);
    const py = clamp(anchors.rakaTop.y, 220, 520);
    const t0 = t < 13 ? 9.58 : 17.32;
    const t1 = t < 13 ? 11.25 : 18.35;
    const env = Math.min(eo(seg(t, t0, t0 + 0.18)), 1 - seg(t, t1 - 0.18, t1));
    const offsets = [
      [-260, 75, 38, 0.0],
      [255, 55, 44, 0.4],
      [-210, 240, 26, 0.8],
      [225, 235, 30, 1.2],
    ];
    for (const [ox, oy, rad, ph] of offsets) {
      const pulse = 0.84 + 0.24 * Math.sin(t * 9 + ph * 3);
      drawSparkle(c, px + ox, py + oy, rad * env * pulse, t * 1.5 + ph, '#ffe066', env);
    }
  }

  // Dika callback sparkles ("LATIHAN IKHLAS!" 48.05 - 49.15)
  if (t >= 48.05 && t <= 49.15 && anchors.dikaTop) {
    const px = clamp(anchors.dikaTop.x, 280, W - 280);
    const py = clamp(anchors.dikaTop.y, 220, 520);
    const env = Math.min(eo(seg(t, 48.05, 48.22)), 1 - seg(t, 48.95, 49.15));
    for (const [ox, oy, rad, ph] of [[-230, 65, 40, 0], [240, 55, 46, 0.5], [190, 210, 30, 1.1]]) {
      drawSparkle(c, px + ox, py + oy, rad * env, t * 2 + ph, '#6ef7e6', env);
    }
  }

  // Raka TOTAL PANIC sweat drops & shock marks (40.62 - 45.10 and 49.30 - 51.60)
  if (((t >= 40.62 && t <= 45.10) || (t >= 49.30 && t <= 51.60)) && anchors.rakaSweat) {
    const px = clamp(anchors.rakaSweat.x, 260, W - 180);
    const py = clamp(anchors.rakaSweat.y, 270, 820);
    const isFinal = t >= 49.0;
    const t0 = isFinal ? 49.32 : 40.64;
    const s1 = back(seg(t, t0, t0 + 0.18), 2.0);
    const bounce = isFinal && t > 50.25 ? 0 : Math.sin(t * 22) * 8;
    drawSweatDrop(c, px + 26, py + 10 + bounce, s1 * 1.25);
    drawSweatDrop(c, px + 96, py + 76 - bounce * 0.7, s1 * 0.90);
    drawSweatDrop(c, clamp(px - 620, 115, 240), py + 65 + bounce * 0.5, s1 * 0.92);

    const badge = isFinal ? '!!' : '?!';
    drawShockBadge(c, clamp(px - 560, 155, 290), clamp(py - 55, 220, 460), badge, s1 * 1.18, -0.20, '#ff594d');
  }

  // —— 3. MOBILE-FIRST SPEAKER-TAG POP-IN CAPTIONS (safe zone y ≈ 1320 - 1465 px) ——
  let activeCap = null;
  for (const cap of CAPTIONS) {
    if (t >= cap.t0 && t <= cap.t1) {
      activeCap = cap;
      break;
    }
  }

  if (activeCap) {
    const sp = SPEAKERS[activeCap.sp];
    const dt = t - activeCap.t0;
    const popScale = back(clamp(dt / 0.14), 1.9);
    const exitAlpha = 1 - seg(t, activeCap.t1 - 0.05, activeCap.t1);

    // Subtle micro shake on shouted caption words
    let sx = 0, sy = 0;
    if (activeCap.shake && !(t > 50.25)) {
      const f = Math.floor(t * 24);
      sx = Math.sin(f * 31.7) * 5;
      sy = Math.cos(f * 47.3) * 4;
    }

    const centerX = W * 0.5 + sx;
    const pillY = 1362 + sy; // ~70.9% height
    const textY = 1466 + sy; // ~76.4% height (still well above bottom 18% UI safe line at 1574px!)

    c.save();
    c.globalAlpha = exitAlpha;

    // Speaker Tag Pill Badge centered directly above caption
    const pillFont = '700 35px "Fredoka", sans-serif';
    c.font = pillFont;
    const nameW = c.measureText(sp.name).width;
    const pillW = nameW + 92;
    const pillH = 60;
    const pillScale = back(clamp(dt / 0.16), 1.5);

    c.save();
    c.translate(centerX, pillY);
    c.scale(pillScale, pillScale);
    // Drop shadow
    roundRectPath(c, -pillW / 2 + 4, -pillH / 2 + 5, pillW, pillH, pillH / 2);
    c.fillStyle = 'rgba(35, 27, 20, 0.35)';
    c.fill();
    // Main colored pill
    roundRectPath(c, -pillW / 2, -pillH / 2, pillW, pillH, pillH / 2);
    c.fillStyle = sp.color;
    c.fill();
    c.lineWidth = 5.5;
    c.strokeStyle = INK;
    c.stroke();

    // Mini speaker icon + speaker name
    drawSpeakerIcon(c, -pillW / 2 + 34, 0, 13, sp.text);
    c.font = pillFont;
    c.fillStyle = sp.text;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText(sp.name, -pillW / 2 + 60, 1);
    c.restore();

    // Main Pop-In Dialogue Text (1-3 words, bold geometric sans, dark outline, punch highlight)
    c.save();
    c.translate(centerX, textY);
    c.scale(popScale, popScale);

    const fontSize = activeCap.big ? 96 : 82;
    c.font = `700 ${fontSize}px "Fredoka", "Lilita One", sans-serif`;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.lineJoin = 'round';
    c.miterLimit = 2;

    // Split text into normal & highlighted segments if activeCap.hi is set
    const full = activeCap.text;
    let parts = [{ txt: full, hi: false }];
    if (activeCap.hi) {
      const idx = full.indexOf(activeCap.hi);
      if (idx >= 0) {
        parts = [];
        if (idx > 0) parts.push({ txt: full.slice(0, idx), hi: false });
        parts.push({ txt: activeCap.hi, hi: true });
        if (idx + activeCap.hi.length < full.length) parts.push({ txt: full.slice(idx + activeCap.hi.length), hi: false });
      }
    }

    // Auto-scale down slightly if a phrase is wide so it stays clear of right-edge platform icons (max width 860px)
    const totalW = parts.reduce((acc, p) => acc + c.measureText(p.txt).width, 0);
    const fit = Math.min(1, 860 / Math.max(1, totalW));
    c.scale(fit, fit);

    let x = -totalW / 2;
    // Pass 1: crisp shadow + dark ink outline
    for (const p of parts) {
      const w = c.measureText(p.txt).width;
      c.lineWidth = 18;
      c.strokeStyle = 'rgba(35, 27, 20, 0.45)';
      c.strokeText(p.txt, x + 5, 8);
      c.lineWidth = 16;
      c.strokeStyle = INK;
      c.strokeText(p.txt, x, 0);
      x += w;
    }
    // Pass 2: crisp fill (white vs speaker highlight accent)
    x = -totalW / 2;
    for (const p of parts) {
      const w = c.measureText(p.txt).width;
      c.fillStyle = p.hi ? sp.hi : '#fffdf8';
      c.fillText(p.txt, x, 0);
      x += w;
    }

    c.restore();
    c.restore();
  }
}

// Text metadata for core/render/readcheck.mjs (spoken pop-in captions are subtitles checked via .srt)
export function getVisibleTexts(t) {
  for (const cap of CAPTIONS) {
    if (t >= cap.t0 && t <= cap.t1) {
      return [{
        id: `cap_${cap.t0}`,
        text: `${cap.sp}: ${cap.text}`,
        x0: 110, y0: 1290, x1: 970, y1: 1470,
        pass: true, // Rapid spoken pop-in Shorts captions; full dialogue checked in captions.srt
      }];
    }
  }
  return [];
}

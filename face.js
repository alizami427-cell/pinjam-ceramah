// Procedural 2D expressive cartoon face renderer (CanvasTexture glued to 3D blocky heads)
import * as THREE from 'three';

const INK = '#231b14';

export class FaceRig {
  constructor({ skin = '#d9a074', blush = 'rgba(235, 118, 96, 0.38)', browColor = '#231b14' } = {}) {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 512;
    this.canvas.height = 512;
    this.ctx = this.canvas.getContext('2d');
    this.skin = skin;
    this.blush = blush;
    this.browColor = browColor;

    this.tex = new THREE.CanvasTexture(this.canvas);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.minFilter = THREE.LinearFilter;
    this.tex.magFilter = THREE.LinearFilter;

    this.mat = new THREE.MeshBasicMaterial({
      map: this.tex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    this.lastKey = '';
  }

  draw(state) {
    // state: { expr, mouthOpen, blink, lookX, lookY, gloom }
    const {
      expr = 'neutral',
      mouthOpen = 0,
      blink = 0,
      lookX = 0,
      lookY = 0,
      gloom = 0,
    } = state;

    const qOpen = Math.round(mouthOpen * 20) / 20;
    const qBlink = Math.round(blink * 10) / 10;
    const qLX = Math.round(lookX * 10) / 10;
    const qLY = Math.round(lookY * 10) / 10;
    const qGloom = Math.round(gloom * 10) / 10;
    const key = `${expr}|${qOpen}|${qBlink}|${qLX}|${qLY}|${qGloom}`;
    if (key === this.lastKey) return;
    this.lastKey = key;

    const c = this.ctx;
    c.clearRect(0, 0, 512, 512);

    // Soft dread/gloom forehead shadow for panic / annoyance beats
    if (qGloom > 0.01) {
      const grad = c.createLinearGradient(0, 20, 0, 215);
      grad.addColorStop(0, `rgba(45, 58, 88, ${0.38 * qGloom})`);
      grad.addColorStop(0.65, `rgba(45, 58, 88, ${0.14 * qGloom})`);
      grad.addColorStop(1, 'rgba(45, 58, 88, 0)');
      c.fillStyle = grad;
      c.fillRect(24, 20, 464, 195);
      // Clean subtle vertical manga gloom ticks
      c.strokeStyle = `rgba(35, 27, 20, ${0.26 * qGloom})`;
      c.lineWidth = 3;
      c.lineCap = 'round';
      for (let x = 76; x <= 436; x += 32) {
        c.beginPath();
        c.moveTo(x, 38);
        c.lineTo(x, 86 + ((x * 13) % 34));
        c.stroke();
      }
    }

    // Cheek blush (soft & warm on happy/smug/calm/motivator/panic)
    if (['smug', 'motivator', 'zen', 'sweet_sly', 'wink', 'panic', 'horror'].includes(expr)) {
      c.fillStyle = expr === 'panic' || expr === 'horror' ? 'rgba(232, 92, 78, 0.32)' : this.blush;
      for (const cx of [118, 394]) {
        c.beginPath();
        c.ellipse(cx, 308, 42, 22, 0, 0, Math.PI * 2);
        c.fill();
      }
    }

    // —— EYES ——
    const eyeY = 235;
    const leftX = 166;
    const rightX = 346;

    const drawSingleEye = (cx, side) => {
      c.save();
      c.translate(cx, eyeY);

      // Forced blink or closed zen/happy eyes
      if (qBlink > 0.65) {
        c.strokeStyle = INK;
        c.lineWidth = 13;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(-42, 4);
        c.quadraticCurveTo(0, 14, 42, 4);
        c.stroke();
        c.restore();
        return;
      }

      if (expr === 'zen' || (expr === 'wink' && side === 1)) {
        // Happy curved ^ ^ arc (or wink on right eye)
        c.strokeStyle = INK;
        c.lineWidth = 14;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(-42, 12);
        c.quadraticCurveTo(0, -30, 42, 12);
        c.stroke();
        c.restore();
        return;
      }

      if (expr === 'sweet_sly') {
        // Eerily calm smiling closed-ish crescents
        c.strokeStyle = INK;
        c.lineWidth = 14;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(-44, 10);
        c.quadraticCurveTo(0, -24, 44, 10);
        c.stroke();
        c.restore();
        return;
      }

      // Open sclera
      let rx = 44, ry = 54;
      if (expr === 'wide' || expr === 'panic' || expr === 'horror') { rx = 54; ry = 66; }
      else if (expr === 'shock') { rx = 50; ry = 60; }
      else if (expr === 'deadpan' || expr === 'suspicious') { rx = 44; ry = 44; }
      else if (expr === 'smug' || expr === 'motivator') { rx = 44; ry = 46; }

      // White eye oval
      c.fillStyle = '#fffdf8';
      c.strokeStyle = INK;
      c.lineWidth = 10;
      c.beginPath();
      c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      c.fill();

      // Clip inside sclera for pupil & eyelids
      c.save();
      c.beginPath();
      c.ellipse(0, 0, rx - 3, ry - 3, 0, 0, Math.PI * 2);
      c.clip();

      // Pupil
      let prx = 22, pry = 27;
      let px = qLX * 16;
      let py = qLY * 12;
      if (expr === 'panic' || expr === 'horror') {
        prx = 11; pry = 12; // tiny horrified pinpoint pupils!
      } else if (expr === 'shock') {
        prx = 14; pry = 16;
      } else if (expr === 'deadpan' || expr === 'suspicious') {
        prx = 20; pry = 22; py += 6;
      }

      c.fillStyle = INK;
      c.beginPath();
      c.ellipse(px, py, prx, pry, 0, 0, Math.PI * 2);
      c.fill();

      // Eye shine highlights (skipped on tiny horror pupils for maximum shock)
      if (expr !== 'horror') {
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.arc(px - prx * 0.35, py - pry * 0.35, Math.max(4, prx * 0.34), 0, Math.PI * 2);
        c.fill();
        if (expr !== 'panic') {
          c.beginPath();
          c.arc(px + prx * 0.3, py + pry * 0.35, Math.max(2.5, prx * 0.16), 0, Math.PI * 2);
          c.fill();
        }
      }

      // Eyelids for deadpan / suspicious / smug / partial blink
      let topLid = -ry - 10;
      if (expr === 'deadpan') topLid = -6;
      else if (expr === 'suspicious') topLid = side === -1 ? -14 : 2;
      else if (expr === 'smug' || expr === 'motivator') topLid = -16;
      else if (expr === 'annoyed') topLid = -14;
      if (qBlink > 0.15) topLid = Math.max(topLid, -ry + qBlink * (ry * 1.9));

      if (topLid > -ry) {
        c.fillStyle = this.skin;
        c.fillRect(-rx - 10, -ry - 12, (rx + 10) * 2, topLid + ry + 12);
        c.strokeStyle = INK;
        c.lineWidth = 10;
        c.beginPath();
        c.moveTo(-rx - 6, topLid);
        c.lineTo(rx + 6, topLid);
        c.stroke();
      }

      // Lower lid squint for smug / annoyed
      if (expr === 'smug' || expr === 'annoyed') {
        const botLid = ry - 14;
        c.fillStyle = this.skin;
        c.fillRect(-rx - 10, botLid, (rx + 10) * 2, 30);
        c.strokeStyle = INK;
        c.lineWidth = 8;
        c.beginPath();
        c.moveTo(-rx - 6, botLid);
        c.lineTo(rx + 6, botLid);
        c.stroke();
      }
      c.restore();

      // Re-stroke crisp outer eye rim
      c.strokeStyle = INK;
      c.lineWidth = 10;
      c.beginPath();
      c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      c.stroke();

      c.restore();
    };

    drawSingleEye(leftX, -1);
    drawSingleEye(rightX, 1);

    // —— EYEBROWS ——
    c.strokeStyle = this.browColor;
    c.lineWidth = 16;
    c.lineCap = 'round';
    const drawBrow = (cx, side) => {
      c.save();
      c.translate(cx, eyeY - 82);
      let y0 = 0, y1 = 0, cy = -14;
      if (expr === 'annoyed') { y0 = side * -16; y1 = side * 18; cy = 0; }
      else if (expr === 'suspicious') {
        if (side === -1) { y0 = 8; y1 = 4; cy = -4; }
        else { y0 = -16; y1 = -24; cy = -36; } // skeptical arched right brow!
      } else if (expr === 'deadpan') { y0 = 14; y1 = 14; cy = 12; }
      else if (expr === 'wide' || expr === 'shock') { y0 = -24; y1 = -24; cy = -44; }
      else if (expr === 'panic' || expr === 'horror') {
        y0 = side * 22 - 18; y1 = side * -20 - 18; cy = -34;
      } else if (expr === 'smug' || expr === 'motivator' || expr === 'wink') {
        y0 = -10; y1 = -16; cy = -28;
      } else if (expr === 'zen' || expr === 'sweet_sly') {
        y0 = -8; y1 = -8; cy = -24;
      }
      c.beginPath();
      c.moveTo(-44, y0);
      c.quadraticCurveTo(0, cy, 44, y1);
      c.stroke();
      c.restore();
    };
    drawBrow(leftX, -1);
    drawBrow(rightX, 1);

    // Tiny subtle nose tick
    c.strokeStyle = 'rgba(35, 27, 20, 0.35)';
    c.lineWidth = 6;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(252, 290);
    c.quadraticCurveTo(262, 300, 250, 307);
    c.stroke();

    // —— MOUTH (driven by expression + real WAV amplitude!) ——
    c.save();
    c.translate(256, 366);

    const open = qOpen;
    const isBigYell = expr === 'panic' || expr === 'horror';
    const isHappy = ['smug', 'motivator', 'zen', 'sweet_sly', 'wink'].includes(expr);
    const isShock = expr === 'shock' || expr === 'wide';

    if (isBigYell) {
      // Big cartoon shouting / horrified mouth (stays dramatically open/tense even on brief pauses between words!)
      const yellOpen = Math.max(open, expr === 'horror' ? 0.65 : 0.42);
      const mw = 68 + yellOpen * 32;
      const mh = 34 + yellOpen * 48;
      c.fillStyle = '#5a1a1d';
      c.strokeStyle = INK;
      c.lineWidth = 10;
      c.beginPath();
      c.moveTo(-mw, -mh * 0.45);
      c.quadraticCurveTo(0, -mh * 0.85, mw, -mh * 0.45);
      c.quadraticCurveTo(mw * 0.95, mh * 0.75, 0, mh * 0.82);
      c.quadraticCurveTo(-mw * 0.95, mh * 0.75, -mw, -mh * 0.45);
      c.closePath();
      c.fill();

      c.save();
      c.clip();
      // Upper white teeth strip
      c.fillStyle = '#fffdf8';
      c.fillRect(-mw, -mh, mw * 2, mh * 0.56);
      c.strokeStyle = INK;
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(-mw, -mh * 0.44);
      c.lineTo(mw, -mh * 0.44);
      c.stroke();
      // Tongue
      c.fillStyle = '#e56f73';
      c.beginPath();
      c.ellipse(0, mh * 0.55, mw * 0.52, mh * 0.42, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();

      c.strokeStyle = INK;
      c.lineWidth = 10;
      c.beginPath();
      c.moveTo(-mw, -mh * 0.45);
      c.quadraticCurveTo(0, -mh * 0.85, mw, -mh * 0.45);
      c.quadraticCurveTo(mw * 0.95, mh * 0.75, 0, mh * 0.82);
      c.quadraticCurveTo(-mw * 0.95, mh * 0.75, -mw, -mh * 0.45);
      c.closePath();
      c.stroke();
    } else if (open > 0.10) {
      // Speaking cartoon mouth (D-shape or oval)
      const mw = 40 + open * 34;
      const mh = 18 + open * 42;
      c.fillStyle = '#5e2022';
      c.strokeStyle = INK;
      c.lineWidth = 10;
      c.beginPath();
      if (isHappy) {
        c.moveTo(-mw, -mh * 0.35);
        c.quadraticCurveTo(0, -mh * 0.15, mw, -mh * 0.35);
        c.quadraticCurveTo(mw * 0.85, mh * 0.95, 0, mh * 0.95);
        c.quadraticCurveTo(-mw * 0.85, mh * 0.95, -mw, -mh * 0.35);
      } else {
        c.ellipse(0, 4, mw * 0.82, mh * 0.75, 0, 0, Math.PI * 2);
      }
      c.closePath();
      c.fill();

      c.save();
      c.clip();
      if (open > 0.35) {
        // Upper teeth hint
        c.fillStyle = '#fffdf8';
        c.fillRect(-mw, -mh, mw * 2, mh * 0.52);
      }
      c.fillStyle = '#e56f73';
      c.beginPath();
      c.ellipse(0, mh * 0.62, mw * 0.48, mh * 0.42, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();

      c.strokeStyle = INK;
      c.lineWidth = 10;
      c.stroke();
    } else {
      // Closed expressive mouths
      c.strokeStyle = INK;
      c.lineWidth = 11;
      c.lineCap = 'round';
      if (isHappy) {
        c.beginPath();
        c.moveTo(-48, -6);
        c.quadraticCurveTo(0, 34, 52, -10);
        c.stroke();
      } else if (isShock) {
        // Small shocked "o"
        c.fillStyle = '#5e2022';
        c.beginPath();
        c.ellipse(0, 6, 22, 26, 0, 0, Math.PI * 2);
        c.fill();
        c.stroke();
      } else if (expr === 'annoyed' || expr === 'deadpan') {
        c.beginPath();
        c.moveTo(-42, 8);
        c.quadraticCurveTo(0, 2, 42, 10);
        c.stroke();
      } else if (expr === 'suspicious') {
        c.beginPath();
        c.moveTo(-36, 12);
        c.quadraticCurveTo(10, 4, 42, -6);
        c.stroke();
      } else {
        c.beginPath();
        c.moveTo(-36, 4);
        c.quadraticCurveTo(0, 18, 38, 2);
        c.stroke();
      }
    }

    c.restore();
    this.tex.needsUpdate = true;
  }
}

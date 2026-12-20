// Original chunky beveled 3D characters for Blocky Toon 3D Shorts: DIKA, RAKA & blurred background patrons
import * as THREE from 'three';
import { clamp, lerp, seg, ss, eo, back } from '/core/lib.js';
import { bevelBox, toonMat, addToonMesh } from './toon.js';
import { FaceRig } from './face.js';

function makeArm(skinMat, sleeveMat, outline, side, hasWatch = false) {
  // side: -1 = left arm (+x in local? Wait: character faces +Z, so character's LEFT is +X, RIGHT is -X)
  const shoulder = new THREE.Group();
  shoulder.position.set(side * 0.34, 0.22, 0.0);

  // Sleeve / upper arm
  addToonMesh(shoulder, bevelBox(0.18, 0.28, 0.18, 0.05), sleeveMat, {
    outline, pos: [side * 0.02, -0.10, 0],
  });

  // Elbow pivot
  const elbow = new THREE.Group();
  elbow.position.set(side * 0.02, -0.22, 0.0);
  shoulder.add(elbow);

  // Forearm
  addToonMesh(elbow, bevelBox(0.15, 0.24, 0.15, 0.045), skinMat, {
    outline, pos: [0, -0.11, 0],
  });

  if (hasWatch) {
    addToonMesh(elbow, bevelBox(0.165, 0.05, 0.165, 0.015), toonMat(0x3a322d), {
      outline: outline * 0.7, pos: [0, -0.18, 0],
    });
  }

  // Rounded mitten hand
  const hand = new THREE.Group();
  hand.position.set(0, -0.24, 0.02);
  elbow.add(hand);

  addToonMesh(hand, bevelBox(0.15, 0.14, 0.15, 0.055), skinMat, { outline });
  // Little thumb nub on inner side
  addToonMesh(hand, bevelBox(0.06, 0.07, 0.07, 0.025), skinMat, {
    outline: outline * 0.75, pos: [-side * 0.07, 0.01, 0.04],
  });

  // Socket for attaching handheld props (gorengan / es kopi cup)
  const socket = new THREE.Group();
  socket.position.set(0, -0.02, 0.09);
  hand.add(socket);

  return { shoulder, elbow, hand, socket };
}

export function buildCharacter({
  name,
  skinHex,
  skinCss,
  shirtHex,
  innerHex = null,
  collarHex = 0xf4ede2,
  hairHex,
  pantsHex = 0x3b444d,
  hairStyle = 'quiff',
  hasWatch = false,
  outline = 0.012,
  withFace = true,
}) {
  const root = new THREE.Group();
  root.name = name;

  const skinMat = toonMat(skinHex);
  const shirtMat = toonMat(shirtHex);
  const collarMat = toonMat(collarHex);
  const hairMat = toonMat(hairHex);
  const pantsMat = toonMat(pantsHex);

  // Seated hips & thighs (resting on warkop stool y = 0.45)
  const hips = new THREE.Group();
  hips.position.set(0, 0.52, 0);
  root.add(hips);
  addToonMesh(hips, bevelBox(0.50, 0.20, 0.36, 0.05), pantsMat, { outline });
  for (const sx of [-0.14, 0.14]) {
    addToonMesh(hips, bevelBox(0.20, 0.18, 0.42, 0.05), pantsMat, {
      outline, pos: [sx, -0.02, 0.22],
    });
  }

  // Torso pivot (breathes, leans, squashes & stretches)
  const torso = new THREE.Group();
  torso.position.set(0, 0.62, 0);
  root.add(torso);

  // Chunky beveled torso body
  const torsoVisual = new THREE.Group();
  torsoVisual.position.set(0, 0.28, 0);
  torso.add(torsoVisual);

  addToonMesh(torsoVisual, bevelBox(0.56, 0.56, 0.36, 0.07), shirtMat, { outline });

  if (innerHex) {
    // Open overshirt look (Raka): crisp off-white inner t-shirt panel + neat symmetric V-collar
    addToonMesh(torsoVisual, bevelBox(0.24, 0.54, 0.05, 0.015), toonMat(innerHex), {
      outline: outline * 0.6, pos: [0, 0.0, 0.168],
    });
    // Clean symmetric shirt collar around neck
    addToonMesh(torsoVisual, bevelBox(0.32, 0.09, 0.28, 0.025), shirtMat, {
      outline: outline * 0.75, pos: [0, 0.27, -0.01],
    });
  } else {
    // Neat polo collar + pocket (Dika)
    addToonMesh(torsoVisual, bevelBox(0.30, 0.10, 0.28, 0.03), collarMat, {
      outline: outline * 0.75, pos: [0, 0.27, 0.02],
    });
    // Small polo placket
    addToonMesh(torsoVisual, bevelBox(0.08, 0.18, 0.04, 0.01), collarMat, {
      outline: outline * 0.65, pos: [0, 0.15, 0.172],
    });
    // Chest pocket
    addToonMesh(torsoVisual, bevelBox(0.13, 0.13, 0.03, 0.015), toonMat(0x41766c), {
      outline: outline * 0.65, pos: [0.14, 0.06, 0.175],
    });
  }

  // Neck
  addToonMesh(torsoVisual, bevelBox(0.16, 0.14, 0.16, 0.04), skinMat, {
    outline: outline * 0.7, pos: [0, 0.32, 0],
  });

  // Head group (oversized expressive blocky-toon head)
  const head = new THREE.Group();
  head.position.set(0, 0.62, 0.02);
  torsoVisual.add(head);

  // Main head cube with soft bevels
  addToonMesh(head, bevelBox(0.50, 0.48, 0.46, 0.095), skinMat, { outline });

  // Chunky ears
  for (const sx of [-0.26, 0.26]) {
    addToonMesh(head, bevelBox(0.07, 0.13, 0.09, 0.03), skinMat, {
      outline: outline * 0.85, pos: [sx, -0.02, -0.02],
    });
  }

  // Hair sculpted from chunky beveled tufts
  if (hairStyle === 'quiff') {
    // Dika: neat dark cap + front swept quiff + sideburns
    addToonMesh(head, bevelBox(0.54, 0.17, 0.50, 0.06), hairMat, {
      outline, pos: [0, 0.22, -0.02],
    });
    addToonMesh(head, bevelBox(0.32, 0.16, 0.22, 0.055), hairMat, {
      outline, pos: [-0.07, 0.27, 0.17], rot: [-0.15, 0.18, 0.14],
    });
    addToonMesh(head, bevelBox(0.18, 0.13, 0.18, 0.05), hairMat, {
      outline, pos: [0.16, 0.24, 0.15], rot: [-0.1, -0.15, -0.18],
    });
    // Back hair block
    addToonMesh(head, bevelBox(0.52, 0.36, 0.14, 0.05), hairMat, {
      outline, pos: [0, 0.05, -0.21],
    });
    // Side blocks
    for (const sx of [-0.24, 0.24]) {
      addToonMesh(head, bevelBox(0.08, 0.22, 0.28, 0.03), hairMat, {
        outline: outline * 0.85, pos: [sx, 0.11, -0.08],
      });
    }
  } else {
    // Raka: fluffier wavy/layered chunky tufts with charismatic motivator volume
    addToonMesh(head, bevelBox(0.56, 0.20, 0.52, 0.07), hairMat, {
      outline, pos: [0, 0.23, -0.02],
    });
    // Fluffy front bangs / wave
    addToonMesh(head, bevelBox(0.28, 0.17, 0.22, 0.06), hairMat, {
      outline, pos: [0.11, 0.27, 0.18], rot: [0.12, -0.22, -0.20],
    });
    addToonMesh(head, bevelBox(0.24, 0.15, 0.20, 0.055), hairMat, {
      outline, pos: [-0.15, 0.25, 0.16], rot: [0.08, 0.20, 0.22],
    });
    addToonMesh(head, bevelBox(0.18, 0.14, 0.16, 0.05), hairMat, {
      outline, pos: [0.02, 0.31, 0.04], rot: [0.05, 0.1, -0.12],
    });
    // Back & fuller sides
    addToonMesh(head, bevelBox(0.54, 0.38, 0.16, 0.055), hairMat, {
      outline, pos: [0, 0.05, -0.21],
    });
    for (const sx of [-0.25, 0.25]) {
      addToonMesh(head, bevelBox(0.10, 0.26, 0.30, 0.035), hairMat, {
        outline: outline * 0.85, pos: [sx, 0.11, -0.06],
      });
    }
  }

  // 2D Expressive Face Decal glued slightly in front of head (+Z = +0.23 + 0.024 = 0.254)
  let faceRig = null;
  if (withFace) {
    faceRig = new FaceRig({ skin: skinCss });
    const faceGeo = new THREE.PlaneGeometry(0.45, 0.45);
    const faceMesh = new THREE.Mesh(faceGeo, faceRig.mat);
    faceMesh.position.set(0, -0.02, 0.252);
    faceMesh.castShadow = false;
    faceMesh.receiveShadow = false;
    head.add(faceMesh);
  }

  // Arms (character's left = +1 on X, right = -1 on X)
  const leftArm = makeArm(skinMat, shirtMat, outline, +1, hasWatch);
  const rightArm = makeArm(skinMat, shirtMat, outline, -1, false);
  torsoVisual.add(leftArm.shoulder);
  torsoVisual.add(rightArm.shoulder);

  // Anchor points in head space for 2D comic overlays (sweat drop, shock mark)
  const sweatAnchor = new THREE.Object3D();
  sweatAnchor.position.set(0.28, 0.16, 0.18);
  head.add(sweatAnchor);

  const topAnchor = new THREE.Object3D();
  topAnchor.position.set(0, 0.42, 0.05);
  head.add(topAnchor);

  return {
    root, hips, torso, torsoVisual, head,
    leftArm, rightArm, faceRig, sweatAnchor, topAnchor,
  };
}

// Deterministic periodic blink (every ~3.1s, 0.14s blink duration)
function autoBlink(t, phase = 0) {
  const period = 3.2;
  const u = (t + phase) % period;
  if (u > period - 0.14) {
    const k = (u - (period - 0.14)) / 0.14;
    return Math.sin(k * Math.PI);
  }
  return 0;
}

// Subtle snappy squash-and-stretch scale pulse at hit times
function hitPulse(t, times, amp = 0.075, dur = 0.22) {
  let p = 0;
  for (const h of times) {
    if (t >= h && t <= h + dur) {
      const u = (t - h) / dur;
      p = Math.max(p, Math.sin(u * Math.PI) * (1 - u * 0.35) * amp);
    }
  }
  return p;
}

// —— DIKA'S PERFORMANCE ——
export function poseDika(rig, t, mouthOpen) {
  const breathe = Math.sin(t * 2.5) * 0.012;
  const pulse = hitPulse(t, [0.85, 1.50, 11.78, 18.62, 20.68, 31.12, 34.76, 39.22, 45.36, 48.08], 0.075);

  rig.torso.position.y = 0.62 + breathe;
  rig.torso.scale.set(1 - pulse * 0.45, 1 + pulse, 1 - pulse * 0.45);

  // Determine expression & acting beat
  let expr = 'neutral';
  let gloom = 0;
  let lookX = 0.22; // glancing slightly right toward Raka
  let lookY = 0;
  let headRx = 0, headRy = 0.10, headRz = 0;
  let torsoRx = 0.04, torsoRy = 0;

  // Arm defaults (resting casually near table)
  let lShX = -0.52, lShZ = 0.14, lElX = -0.68;
  let rShX = -0.58, rShZ = -0.14, rElX = -0.65;

  if (t < 3.92) {
    // L01: "Rak, ini udah enam bulan loh. Yang 50 ribu kapan balik?"
    expr = t > 1.45 ? 'annoyed' : 'neutral';
    torsoRx = 0.10;
    headRy = 0.14 + Math.sin(t * 3.5) * 0.04;
    headRz = Math.sin(t * 2.2) * 0.05;
    // Left arm gestures impatiently on "enam bulan" & "50 ribu"
    const g = ss(seg(t, 0.85, 1.2)) * (1 - ss(seg(t, 3.5, 3.9)));
    lShX = lerp(-0.52, -1.05, g) + Math.sin(t * 7) * 0.08 * g;
    lShZ = 0.25;
    lElX = lerp(-0.68, -0.95, g);
  } else if (t < 11.45) {
    // Listening to Raka's motivator speech — growing suspicious
    expr = t > 8.6 ? 'suspicious' : 'deadpan';
    headRz = -0.07;
    headRy = 0.18;
  } else if (t < 14.55) {
    // L04: "Ilusi gimana?! Itu duit bensin gue."
    expr = t < 12.9 ? 'suspicious' : 'annoyed';
    torsoRx = 0.14;
    const g = ss(seg(t, 11.75, 12.0));
    lShX = lerp(-0.55, -1.15, g) + Math.sin(t * 8) * 0.09;
    lShZ = 0.38;
    lElX = -0.75;
    rShX = lerp(-0.55, -1.02, g);
    rShZ = -0.32;
    rElX = -0.72;
    headRz = Math.sin(t * 5) * 0.06;
  } else if (t < 18.45) {
    // Listening to "latihan ikhlas"
    expr = 'deadpan';
    gloom = 0.35;
  } else if (t < 21.75) {
    // L06: PANIC ZOOM-IN! "Latihan ikhlas... sambil minum es kopi susu jumbo?!"
    expr = t > 20.6 ? 'panic' : 'shock';
    gloom = t > 20.6 ? 0.92 : 0.65;
    lookX = t > 19.85 ? 0.45 : 0.15;
    lookY = t > 19.85 ? 0.28 : 0.0;
    torsoRx = 0.12;
    headRx = -0.05;
    headRy = 0.08 + Math.sin(t * 28) * (t > 20.65 ? 0.03 : 0.0);
    // Pointing disbelief toward Raka's jumbo iced coffee
    lShX = -1.10; lShZ = 0.18; lElX = -0.35;
    rShX = -0.70; rShZ = -0.25; rElX = -0.90;
  } else if (t < 30.85) {
    // Listening to Raka ordering 20k gorengan — totally deadpan then plotting
    expr = t > 28.5 ? 'suspicious' : 'deadpan';
    gloom = t < 29.0 ? 0.5 : 0.0;
  } else if (t < 33.92) {
    // L09: SPEAKER-TAG FLIP — Eerily calm, sweet sly smile!
    expr = 'sweet_sly';
    torsoRx = 0.02;
    headRz = 0.09 * Math.sin(t * 1.8);
    headRy = 0.12;
    // Calmly folded/gentle welcoming wave
    lShX = -0.78; lShZ = 0.18; lElX = -0.95;
    rShX = -0.78; rShZ = -0.18; rElX = -0.95;
  } else if (t < 34.78) {
    // Silent beat (off-camera, smiling smugly)
    expr = 'smug';
  } else if (t < 40.48) {
    // L10: THE TWIST — "MAS! Yang tadi saya bayar dulu pake 50 ribu... catat atas nama Raka, ya!"
    expr = t < 35.4 ? 'smug' : (t > 38.5 ? 'wink' : 'motivator');
    lookX = t < 38.4 ? -0.45 : 0.30; // looks off-screen left to cashier, then back at Raka!
    headRy = t < 38.4 ? -0.32 : 0.18;
    // Raises right arm high waving to the cashier "MAS!"
    const wave = ss(seg(t, 34.74, 34.96)) * (1 - ss(seg(t, 38.3, 38.7)));
    rShX = lerp(-0.60, -2.25, wave);
    rShZ = lerp(-0.15, -0.45, wave) + Math.sin(t * 14) * 0.12 * wave;
    rElX = lerp(-0.65, -0.35, wave);
    // Left arm points casually toward Raka on "atas nama Raka"
    const pt = ss(seg(t, 37.2, 37.5));
    lShX = lerp(-0.55, -1.05, pt);
    lShZ = lerp(0.15, -0.25, pt);
    lElX = lerp(-0.65, -0.30, pt);
  } else if (t < 45.18) {
    // Enjoying Raka's meltdown
    expr = 'smug';
    headRy = 0.22;
  } else {
    // L12 & outro: PUNCHLINE CALLBACK — lifts Raka's jumbo Es Kopi Susu triumphantly!
    expr = t > 48.05 ? 'wink' : 'smug';
    torsoRx = -0.03;
    headRy = 0.10;
    headRz = 0.07;
    const lift = eo(seg(t, 45.25, 45.75));
    // Left arm reaches & lifts Raka's jumbo iced coffee up cleanly in front of Dika's chest/shoulder so BOTH are in frame!
    lShX = lerp(-0.65, -1.42, lift);
    lShZ = lerp(0.15, -0.14, lift);
    lElX = lerp(-0.65, -0.92, lift);
    rShX = -0.60; rShZ = -0.22; rElX = -0.82;
  }

  rig.torso.rotation.set(torsoRx, torsoRy, 0);
  rig.head.rotation.set(headRx, headRy, headRz);

  rig.leftArm.shoulder.rotation.set(lShX, 0, lShZ);
  rig.leftArm.elbow.rotation.set(lElX, 0, 0);
  rig.rightArm.shoulder.rotation.set(rShX, 0, rShZ);
  rig.rightArm.elbow.rotation.set(rElX, 0, 0);

  const blink = ['panic', 'shock', 'sweet_sly', 'wink'].includes(expr) ? 0 : autoBlink(t, 0.4);
  rig.faceRig.draw({ expr, mouthOpen, blink, lookX, lookY, gloom });
}

// —— RAKA'S PERFORMANCE ——
export function poseRaka(rig, t, mouthOpen) {
  const breathe = Math.sin(t * 2.3 + 1.1) * 0.012;
  const pulse = hitPulse(t, [4.24, 7.58, 9.62, 14.76, 17.34, 21.96, 26.34, 28.55, 40.62, 41.96, 44.18, 49.34, 50.00], 0.085);

  rig.torso.position.y = 0.62 + breathe;
  rig.torso.scale.set(1 - pulse * 0.45, 1 + pulse, 1 - pulse * 0.45);

  let expr = 'smug';
  let gloom = 0;
  let blink = autoBlink(t, 1.7);
  let lookX = -0.20; // glancing left toward Dika
  let lookY = 0;
  let headRx = 0, headRy = -0.10, headRz = 0;
  let torsoRx = 0.02, torsoRy = 0;

  let lShX = -0.52, lShZ = 0.14, lElX = -0.68;
  let rShX = -0.55, rShZ = -0.14, rElX = -0.68;

  if (t < 3.92) {
    // Relaxed sipping / chilling while Dika asks for money
    expr = 'smug';
    rShX = -0.90; rElX = -0.95;
  } else if (t < 7.25) {
    // L02: "Wih, santai dulu, Dik. Duduk."
    expr = 'motivator';
    torsoRx = -0.04;
    headRz = Math.sin(t * 2.8) * 0.07;
    // Calming downward hand wave with left hand, holding coffee briefly with right
    const calm = ss(seg(t, 4.2, 4.55));
    lShX = lerp(-0.52, -1.05, calm) + Math.sin(t * 6.5) * 0.12;
    lShZ = 0.25;
    lElX = -0.55;
    const sip = ss(seg(t, 4.0, 4.3)) * (1 - ss(seg(t, 5.4, 5.9)));
    rShX = lerp(-0.55, -1.18, sip);
    rElX = lerp(-0.68, -1.05, sip);
  } else if (t < 11.45) {
    // L03: "Kamu tau nggak sih... uang itu cuma ilusi duniawi?"
    expr = t > 9.55 ? 'zen' : 'motivator';
    torsoRx = 0.06;
    headRx = t > 9.55 ? -0.06 : 0;
    headRz = Math.sin(t * 2.2) * 0.08;
    // Wise motivator raised hand gesture!
    const preach = eo(seg(t, 7.6, 8.1));
    rShX = lerp(-0.55, -1.55, preach) + Math.sin(t * 4.5) * 0.07;
    rShZ = -0.28;
    rElX = -0.82;
    lShX = lerp(-0.52, -0.92, preach);
    lShZ = 0.22;
    lElX = -0.85;
  } else if (t < 14.55) {
    // Listening unbothered to Dika
    expr = 'smug';
    headRz = 0.06;
  } else if (t < 18.45) {
    // L05: "Justru... aku tuh lagi bantu kamu latihan ikhlas!"
    expr = t > 17.25 ? 'zen' : 'motivator';
    torsoRx = 0.08;
    headRz = -0.06 + Math.sin(t * 3.5) * 0.06;
    // Both arms open in zen guru blessing on "latihan ikhlas!"
    const guru = back(seg(t, 15.8, 16.35), 1.4);
    lShX = lerp(-0.55, -1.22, guru); lShZ = lerp(0.14, 0.55, guru); lElX = -0.55;
    rShX = lerp(-0.55, -1.22, guru); rShZ = lerp(-0.14, -0.55, guru); rElX = -0.55;
  } else if (t < 21.75) {
    // Happily sipping while Dika panics
    expr = 'zen';
  } else if (t < 30.85) {
    // L07 & L08: munching gorengan & calling to order 20k gorengan
    expr = t > 26.3 ? 'motivator' : 'smug';
    // Right hand holds golden gorengan near chest/mouth!
    const hold = eo(seg(t, 21.95, 22.35));
    rShX = lerp(-0.55, -1.25, hold) + Math.sin(t * 3.2) * 0.06;
    rShZ = -0.18;
    rElX = lerp(-0.68, -1.10, hold);
    // Left arm waves to order "gorengan 20 ribu ya"
    const ord = ss(seg(t, 26.35, 26.7)) * (1 - ss(seg(t, 30.2, 30.7)));
    lShX = lerp(-0.55, -1.85, ord);
    lShZ = lerp(0.15, 0.38, ord) + Math.sin(t * 10) * 0.1 * ord;
    lElX = lerp(-0.68, -0.42, ord);
    lookX = ord > 0.3 ? 0.35 : -0.22;
    headRy = lerp(-0.12, 0.25, ord);
  } else if (t < 33.92) {
    // Listening happily to Dika saying "Boleh, Rak..."
    expr = 'smug';
    rShX = -1.28; rShZ = -0.15; rElX = -1.15; // still holding gorengan!
  } else if (t < 34.78) {
    // NATIVE MOVE 3: SILENT BEAT! Frozen solid with gorengan hovering near mouth!
    expr = 'wide';
    lookX = -0.15;
    headRy = -0.05;
    headRz = 0.02;
    // Explicit comedic slow single blink at 34.22 - 34.48s!
    blink = (t >= 34.22 && t <= 34.48) ? Math.sin(seg(t, 34.22, 34.48) * Math.PI) : 0;
    // Frozen arm with golden gorengan suspended clearly beside Raka's chin in frame!
    rShX = -1.62; rShZ = 0.04; rElX = -1.28;
    lShX = -0.52; lShZ = 0.14; lElX = -0.68;
  } else if (t < 40.48) {
    // Realization dawning while Dika talks to cashier!
    expr = t > 38.4 ? 'shock' : 'wide';
    gloom = ss(seg(t, 37.5, 39.8)) * 0.65;
    blink = 0;
    headRy = lerp(-0.08, -0.26, ss(seg(t, 35.0, 38.8)));
    rShX = -1.20; rElX = -1.05;
  } else if (t < 45.18) {
    // L11: TOTAL PANIC! "HAH?! Lah terus aku bayar pake apa?! Dompetku aja ketinggalan!"
    expr = t > 43.35 ? 'horror' : 'panic';
    gloom = 0.85;
    blink = 0;
    torsoRx = -0.06;
    // Trembling panic jitter!
    headRy = -0.12 + Math.sin(t * 42) * 0.04;
    headRz = Math.cos(t * 36) * 0.05;
    // Both hands fly up to clutch head/cheeks in cartoon panic!
    const freak = back(seg(t, 40.58, 40.82), 1.6);
    lShX = lerp(-0.6, -2.05, freak) + Math.sin(t * 24) * 0.06;
    lShZ = lerp(0.15, 0.32, freak);
    lElX = lerp(-0.7, -1.45, freak);
    rShX = lerp(-0.6, -2.05, freak) + Math.cos(t * 24) * 0.06;
    rShZ = lerp(-0.15, -0.32, freak);
    rElX = lerp(-0.7, -1.45, freak);
  } else if (t < 49.20) {
    // Stunned despair while Dika delivers the callback
    expr = 'shock';
    gloom = 0.75;
    blink = 0;
    lShX = -0.75; lElX = -0.95;
    rShX = -0.75; rElX = -0.95;
  } else {
    // L13 & FINAL FREEZE HOLD: "WEH, DIK—!!"
    expr = 'horror';
    gloom = 1.0;
    blink = 0;
    const freeze = t > 50.25;
    const jitter = freeze ? 0 : 1;
    torsoRx = 0.14;
    headRx = -0.08;
    headRy = -0.06 + Math.sin(t * 50) * 0.045 * jitter;
    headRz = Math.cos(t * 44) * 0.06 * jitter;
    // Lunging forward reaching for his iced coffee!
    const lunge = eo(seg(t, 49.28, 49.55));
    lShX = lerp(-0.8, -1.78, lunge); lShZ = 0.25; lElX = -0.25;
    rShX = lerp(-0.8, -1.78, lunge); rShZ = -0.25; rElX = -0.25;
  }

  rig.torso.rotation.set(torsoRx, torsoRy, 0);
  rig.head.rotation.set(headRx, headRy, headRz);

  rig.leftArm.shoulder.rotation.set(lShX, 0, lShZ);
  rig.leftArm.elbow.rotation.set(lElX, 0, 0);
  rig.rightArm.shoulder.rotation.set(rShX, 0, rShZ);
  rig.rightArm.elbow.rotation.set(rElX, 0, 0);

  rig.faceRig.draw({ expr, mouthOpen, blink, lookX, lookY, gloom });
}

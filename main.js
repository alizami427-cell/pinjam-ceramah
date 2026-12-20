// Main renderer for "Pinjam Seratus, Balik Ceramah" — Blocky Toon 3D Shorts (1080x1920, 24fps)
import * as THREE from 'three';
import { clamp, lerp, seg, ss, eo } from '/core/lib.js';
import { makePost } from '/core/three/post.js';
import { DUR, FPS, EV, SHOTS, SHAKES, activeSpeaker } from './timeline.js';
import { buildCharacter, poseDika, poseRaka } from './characters.js';
import { buildWarkop } from './warkop.js';
import { drawOverlay, getVisibleTexts } from './overlay.js';

const W = window.innerWidth || 1080;
const H = window.innerHeight || 1920;

const stage = document.getElementById('stage');
const ov = document.getElementById('ov');
ov.width = W;
ov.height = H;
ov.style.width = W + 'px';
ov.style.height = H + 'px';
const octx = ov.getContext('2d');

// —— THREE.JS SCENE & WARM WARKOP LIGHTING ——
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.setSize(W, H);
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xe6d3b7);
scene.fog = new THREE.Fog(0xe6d3b7, 5.5, 11.5);

const camera = new THREE.PerspectiveCamera(38, W / H, 0.1, 25);

// Warm directional key light from upper front-left (STYLE.md §2)
const keyLight = new THREE.DirectionalLight(0xfff0d4, 2.05);
keyLight.position.set(-2.4, 4.2, 3.4);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
keyLight.shadow.camera.near = 0.5;
keyLight.shadow.camera.far = 12;
keyLight.shadow.camera.left = -3;
keyLight.shadow.camera.right = 3;
keyLight.shadow.camera.top = 3;
keyLight.shadow.camera.bottom = -1;
keyLight.shadow.bias = -0.0015;
scene.add(keyLight);

// Soft warm ambient/hemisphere fill so shadows stay warm brown-olive (never pure black)
const hemiLight = new THREE.HemisphereLight(0xfff4df, 0x9b7e5c, 1.15);
scene.add(hemiLight);

// Subtle warm rim separation from back-right on hair & shoulders
const rimLight = new THREE.DirectionalLight(0xffe0ad, 0.72);
rimLight.position.set(2.8, 2.8, -2.5);
scene.add(rimLight);

// Warm hanging lamp point accent above table
const lampLight = new THREE.PointLight(0xffdf9e, 1.4, 5.5, 1.6);
lampLight.position.set(0, 2.55, 0.0);
scene.add(lampLight);

// —— BUILD WARKOP ENVIRONMENT & HERO CHARACTERS ——
const warkop = buildWarkop(scene);

const dika = buildCharacter({
  name: 'DIKA',
  skinHex: 0xdca478,
  skinCss: '#dca478',
  shirtHex: 0x4f8e83,   // muted sage-teal polo
  collarHex: 0xf4ede2,
  hairHex: 0x2d2119,
  pantsHex: 0x3b4550,
  hairStyle: 'quiff',
  hasWatch: true,
  outline: 0.012,
});
dika.root.position.set(-0.64, 0, 0.05);
dika.root.rotation.y = 0.44;
scene.add(dika.root);

const raka = buildCharacter({
  name: 'RAKA',
  skinHex: 0xd29c73,
  skinCss: '#d29c73',
  shirtHex: 0xe0ab4c,   // warm mustard-ochre open casual shirt
  innerHex: 0xf6f0e6,   // crisp off-white inner tee
  hairHex: 0x452f21,
  pantsHex: 0x443d39,
  hairStyle: 'fluffy',
  outline: 0.012,
});
raka.root.position.set(0.64, 0, 0.05);
raka.root.rotation.y = -0.44;
scene.add(raka.root);

// Physical Depth of Field post-processing (ssaa: 1 for crisp 4x MSAA + SwiftShader CI reliability)
const post = makePost(renderer, scene, camera, W, H, { ssaa: 1, ao: false });
post.dof.maxCoc = 11;
post.bloom.strength = 0.08;
post.bloom.threshold = 1.25;
post.vig.uniforms.amt.value = 0.22;
post.vig.uniforms.warm.value = 0.28;
post.vig.uniforms.contrast.value = 0.06;
post.vig.uniforms.sat.value = 1.04;

// —— VOICE ENVELOPE FOR FRAME-ACCURATE LIP SYNC ——
let voiceEnv = [];
async function loadVoiceEnv() {
  try {
    const r = await fetch('audio/voice_env.json');
    if (r.ok) {
      const j = await r.json();
      voiceEnv = j.env || [];
    }
  } catch { /* fallback to rhythmic syllable proxy if absent */ }
}

function getMouthOpen(t, speaker) {
  const act = activeSpeaker(t);
  if (act !== speaker) return 0;
  if (voiceEnv.length > 0) {
    const fi = clamp(Math.floor(t * FPS), 0, voiceEnv.length - 1);
    const f1 = clamp(fi + 1, 0, voiceEnv.length - 1);
    const frac = (t * FPS) - fi;
    return lerp(voiceEnv[fi], voiceEnv[f1], frac);
  }
  return 0.45 + 0.35 * Math.abs(Math.sin(t * 14));
}

// One world → screen helper for 2D comic overlays (TECHNIQUE.md §2)
const _v3 = new THREE.Vector3();
function worldToScreen(obj) {
  obj.getWorldPosition(_v3);
  _v3.project(camera);
  return {
    x: (_v3.x * 0.5 + 0.5) * W,
    y: (-_v3.y * 0.5 + 0.5) * H,
    visible: _v3.z < 1,
  };
}

// Camera solver from SHOTS + SHAKES (deterministic)
function updateCamera(t) {
  let shot = SHOTS[SHOTS.length - 1];
  for (const s of SHOTS) {
    if (t >= s.t0 && t < s.t1) { shot = s; break; }
  }
  const dt = t - shot.t0;
  const dur = Math.max(0.01, shot.t1 - shot.t0);
  const u = clamp(dt / dur);

  let px = shot.pos[0], py = shot.pos[1], pz = shot.pos[2];
  let tx = shot.target[0], ty = shot.target[1], tz = shot.target[2];
  let fov = shot.fov;

  // Optional smooth slow push-in drift
  if (shot.driftPos) {
    const d = ss(u);
    px += shot.driftPos[0] * d; py += shot.driftPos[1] * d; pz += shot.driftPos[2] * d;
    if (shot.driftTarget) {
      tx += shot.driftTarget[0] * d; ty += shot.driftTarget[1] * d; tz += shot.driftTarget[2] * d;
    }
    if (shot.driftFov) fov += shot.driftFov * d;
  }

  // Optional snappy ease-out whip-in / panic zoom-in (0.16 - 0.24s)
  if (shot.whip && dt < shot.whip.dur) {
    const w = eo(dt / shot.whip.dur);
    px = lerp(shot.whip.fromPos[0], px, w);
    py = lerp(shot.whip.fromPos[1], py, w);
    pz = lerp(shot.whip.fromPos[2], pz, w);
    tx = lerp(shot.whip.fromTarget[0], tx, w);
    ty = lerp(shot.whip.fromTarget[1], ty, w);
    tz = lerp(shot.whip.fromTarget[2], tz, w);
    fov = lerp(shot.whip.fromFov, fov, w);
  }

  // Subtle handheld life (frozen completely during Silent Beat & final freeze!)
  const isSilentFreeze = (t >= 33.92 && t <= 34.78) || (t > 50.25);
  if (!isSilentFreeze) {
    px += Math.sin(t * 1.15) * 0.008;
    py += Math.cos(t * 0.95) * 0.006;
  }

  // Micro camera shake on shouted words & comic impacts (STYLE.md §6)
  let shakeAmp = 0;
  for (const sh of SHAKES) {
    if (t >= sh.t0 && t <= sh.t1) {
      const decay = 1 - seg(t, sh.t0, sh.t1) * 0.6;
      shakeAmp = Math.max(shakeAmp, sh.amp * decay);
    }
  }
  if (shakeAmp > 0 && t <= 50.35) {
    const f = Math.floor(t * 24);
    const sx = Math.sin(f * 41.3) * shakeAmp * 0.0028;
    const sy = Math.cos(f * 59.7) * shakeAmp * 0.0028;
    px += sx; py += sy;
    tx += sx * 0.7; ty += sy * 0.7;
  }

  camera.fov = fov;
  camera.position.set(px, py, pz);
  camera.lookAt(tx, ty, tz);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();

  // Dynamic DoF locked precisely to active speaker's head distance
  const dist = Math.hypot(px - tx, py - ty, pz - tz);
  post.dof.focus = dist;
  post.dof.aper = shot.aper ?? 7.0;
}

// Handheld props animation (Jumbo Es Kopi Susu & Hero Gorengan)
const _tmpPos = new THREE.Vector3();
function updateProps(t) {
  // Wall fan smoothly spins (freezes during final comic freeze)
  const fanT = t > 50.25 ? 50.25 : t;
  warkop.fanBlades.rotation.z = -fanT * 7.2;

  // Background extras gentle idle life
  warkop.extra1.torso.position.y = 0.62 + Math.sin(fanT * 2.0) * 0.01;
  warkop.extra1.head.rotation.y = Math.sin(fanT * 0.8) * 0.14;
  warkop.extra2.torso.position.y = 0.62 + Math.sin(fanT * 2.2 + 1.5) * 0.01;
  warkop.extra2.head.rotation.x = Math.sin(fanT * 1.1) * 0.08;

  // Update character matrices before querying hand socket positions
  dika.root.updateMatrixWorld(true);
  raka.root.updateMatrixWorld(true);

  // 1. Hero Gorengan: plate (0..21.95) → Raka's right hand (22.35..40.55) → drops back on plate when Raka panics!
  const tableGPos = new THREE.Vector3(-0.02, 0.90, 0.34);
  raka.rightArm.socket.getWorldPosition(_tmpPos);
  const holdG = eo(seg(t, 21.95, 22.38)) * (1 - eo(seg(t, 40.52, 40.70)));
  warkop.heroGorengan.position.lerpVectors(tableGPos, _tmpPos, holdG);
  warkop.heroGorengan.rotation.set(holdG * 0.4, holdG * -0.5, holdG * 0.25);

  // 2. Jumbo Es Kopi Susu:
  //    table (0.34, 0.78, 0.28) → Raka brief sip (4.05..5.90) → table → DIKA LIFTS IT IN CALLBACK (45.25..51.60)!
  const tableKPos = new THREE.Vector3(0.34, 0.78, 0.28);
  const rakaSipK = ss(seg(t, 4.02, 4.35)) * (1 - ss(seg(t, 5.45, 5.95)));
  const dikaTakeK = eo(seg(t, 45.25, 45.78));

  if (dikaTakeK > 0.001) {
    dika.leftArm.socket.getWorldPosition(_tmpPos);
    _tmpPos.y -= 0.12;
    warkop.kopi.position.lerpVectors(tableKPos, _tmpPos, dikaTakeK);
    warkop.kopi.rotation.set(0, 0, dikaTakeK * -0.08);
  } else if (rakaSipK > 0.001) {
    raka.rightArm.socket.getWorldPosition(_tmpPos);
    _tmpPos.y -= 0.14;
    warkop.kopi.position.lerpVectors(tableKPos, _tmpPos, rakaSipK);
    warkop.kopi.rotation.set(0, 0, rakaSipK * 0.12);
  } else {
    warkop.kopi.position.copy(tableKPos);
    warkop.kopi.rotation.set(0, 0, 0);
  }
}

// —— DETERMINISTIC FRAME RENDERER ——
window.DUR = DUR;
window.EV = EV;
window.TEXTS = getVisibleTexts;

window.render = function render(t) {
  const tc = clamp(t, 0, DUR);
  poseDika(dika, tc, getMouthOpen(tc, 'DIKA'));
  poseRaka(raka, tc, getMouthOpen(tc, 'RAKA'));
  updateProps(tc);
  updateCamera(tc);

  // Render 3D scene with DoF + warm color grade
  post.composer.render();

  // Project 3D anchors and draw 2D comic overlays + speaker-tag pop-in captions
  const anchors = {
    dikaSweat: worldToScreen(dika.sweatAnchor),
    dikaTop: worldToScreen(dika.topAnchor),
    rakaSweat: worldToScreen(raka.sweatAnchor),
    rakaTop: worldToScreen(raka.topAnchor),
  };
  drawOverlay(octx, W, H, tc, anchors);
};

// Boot: load fonts + voice envelope → draw frame 0 → signal READY
Promise.all([
  loadVoiceEnv(),
  document.fonts.ready,
  document.fonts.load('700 74px Fredoka'),
  document.fonts.load('400 94px "Lilita One"'),
]).then(() => {
  window.render(0);
  window.READY = true;
});

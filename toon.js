// Cel-shading & uniform inverted-hull outline helpers for Blocky Toon 3D Shorts
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const INK_HEX = 0x231b14;

// Crisp 3-step toon gradient with warm lifted shadows (never pure black)
let _gradTex = null;
export function getToonGrad() {
  if (_gradTex) return _gradTex;
  const data = new Uint8Array([
    138, 138, 138, 255,
    205, 205, 205, 255,
    255, 255, 255, 255,
  ]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  _gradTex = tex;
  return tex;
}

export function toonMat(color, opts = {}) {
  return new THREE.MeshToonMaterial({
    color,
    gradientMap: getToonGrad(),
    ...opts,
  });
}

export const OUTLINE_MAT = new THREE.MeshBasicMaterial({
  color: INK_HEX,
  side: THREE.BackSide,
});

// Uniformly expand a geometry outward along smoothed vertex normals so inverted-hull outlines stay even on thin & stretched parts
export function expandGeo(srcGeo, thickness) {
  const g = srcGeo.clone();
  if (!g.attributes.normal) g.computeVertexNormals();
  const pos = g.attributes.position;
  // Average normals at identical vertex positions so beveled/hard seams don't split apart
  const map = new Map();
  const nrm = g.attributes.normal;
  for (let i = 0; i < pos.count; i++) {
    const key = `${Math.round(pos.getX(i) * 1000)},${Math.round(pos.getY(i) * 1000)},${Math.round(pos.getZ(i) * 1000)}`;
    let acc = map.get(key);
    if (!acc) { acc = [0, 0, 0]; map.set(key, acc); }
    acc[0] += nrm.getX(i); acc[1] += nrm.getY(i); acc[2] += nrm.getZ(i);
  }
  for (let i = 0; i < pos.count; i++) {
    const key = `${Math.round(pos.getX(i) * 1000)},${Math.round(pos.getY(i) * 1000)},${Math.round(pos.getZ(i) * 1000)}`;
    const acc = map.get(key);
    const len = Math.hypot(acc[0], acc[1], acc[2]) || 1;
    pos.setXYZ(
      i,
      pos.getX(i) + (acc[0] / len) * thickness,
      pos.getY(i) + (acc[1] / len) * thickness,
      pos.getZ(i) + (acc[2] / len) * thickness
    );
  }
  pos.needsUpdate = true;
  return g;
}

export function bevelBox(w, h, d, r = 0.035, segs = 3) {
  const rr = Math.min(r, w * 0.45, h * 0.45, d * 0.45);
  return new RoundedBoxGeometry(w, h, d, segs, rr);
}

export function addToonMesh(parent, geo, mat, { outline = 0.011, pos = null, rot = null, cast = true, receive = true } = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = cast;
  m.receiveShadow = receive;
  if (pos) m.position.set(pos[0], pos[1], pos[2]);
  if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
  if (outline > 0) {
    const o = new THREE.Mesh(expandGeo(geo, outline), OUTLINE_MAT);
    o.castShadow = false;
    o.receiveShadow = false;
    m.add(o);
  }
  parent.add(m);
  return m;
}

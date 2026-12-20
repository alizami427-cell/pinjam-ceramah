// Cozy warm Indonesian warkop interior + hero props (Es Kopi Susu Jumbo, Gorengan, Teh, Nota, Tissue Box)
import * as THREE from 'three';
import { bevelBox, toonMat, addToonMesh } from './toon.js';
import { buildCharacter } from './characters.js';

export function buildWarkop(scene) {
  const env = new THREE.Group();
  scene.add(env);

  // —— ROOM SHELL (muted everyday warm colors, no outlines so bokeh stays creamy) ——
  // Floor
  addToonMesh(env, new THREE.BoxGeometry(10, 0.2, 10), toonMat(0xc8b59a), {
    outline: 0, pos: [0, -0.1, -1.0], cast: false, receive: true,
  });

  // Back wall (warm cream plaster + lower sage-green warkop wainscot + wooden rail)
  addToonMesh(env, new THREE.BoxGeometry(10, 5.2, 0.2), toonMat(0xebd9be), {
    outline: 0, pos: [0, 2.5, -3.5], cast: false, receive: true,
  });
  addToonMesh(env, new THREE.BoxGeometry(10, 1.35, 0.24), toonMat(0x788a76), {
    outline: 0, pos: [0, 0.67, -3.48], cast: false, receive: true,
  });
  addToonMesh(env, new THREE.BoxGeometry(10, 0.09, 0.28), toonMat(0x8c633e), {
    outline: 0, pos: [0, 1.37, -3.46], cast: false, receive: true,
  });

  // Side walls (enclosing cozy warm light)
  addToonMesh(env, new THREE.BoxGeometry(0.2, 5.2, 9), toonMat(0xe5d1b4), {
    outline: 0, pos: [-3.9, 2.5, -0.5], cast: false, receive: true,
  });
  addToonMesh(env, new THREE.BoxGeometry(0.2, 5.2, 9), toonMat(0xe5d1b4), {
    outline: 0, pos: [3.9, 2.5, -0.5], cast: false, receive: true,
  });

  // —— BACKGROUND WARKOP PROPS (soft bokeh silhouettes, outline = 0) ——
  // Hanging warm vintage lamp
  const lampGroup = new THREE.Group();
  lampGroup.position.set(0, 2.75, -0.2);
  env.add(lampGroup);
  addToonMesh(lampGroup, new THREE.CylinderGeometry(0.015, 0.015, 1.2, 8), toonMat(0x3a2e25), {
    outline: 0, pos: [0, 0.6, 0], cast: false,
  });
  addToonMesh(lampGroup, new THREE.ConeGeometry(0.38, 0.22, 16, 1, true), toonMat(0x4b6e5c, { side: THREE.DoubleSide }), {
    outline: 0, pos: [0, 0.02, 0], cast: false,
  });
  addToonMesh(lampGroup, new THREE.SphereGeometry(0.11, 12, 12), new THREE.MeshBasicMaterial({ color: 0xfff2c6 }), {
    outline: 0, pos: [0, -0.05, 0], cast: false,
  });

  // Back wall menu board (stylized warm wood frame + green chalkboard + colorful horizontal menu strips)
  const board = new THREE.Group();
  board.position.set(-0.2, 2.30, -3.34);
  env.add(board);
  addToonMesh(board, bevelBox(1.9, 1.05, 0.08, 0.02), toonMat(0x7c5434), { outline: 0, cast: false });
  addToonMesh(board, bevelBox(1.74, 0.89, 0.09, 0.01), toonMat(0x344a3c), { outline: 0, pos: [0, 0, 0.01], cast: false });
  // Abstract menu price stripes (not unreadable text, clean bokeh visual interest)
  const stripColors = [0xf2c96d, 0xe8dfd0, 0xe8dfd0, 0xd88c5b, 0xe8dfd0];
  stripColors.forEach((col, i) => {
    addToonMesh(board, new THREE.BoxGeometry(i === 0 ? 0.9 : 1.35, 0.06, 0.02), toonMat(col), {
      outline: 0, pos: [i === 0 ? 0 : -0.1, 0.28 - i * 0.14, 0.06], cast: false,
    });
  });

  // Wall shelf with classic glass krupuk jars & coffee sachet rack
  const shelf = new THREE.Group();
  shelf.position.set(1.85, 1.95, -3.20);
  env.add(shelf);
  addToonMesh(shelf, bevelBox(1.5, 0.08, 0.36, 0.02), toonMat(0x8a5e39), { outline: 0, cast: false });
  // Krupuk jars (big warm cream-colored cylinders with red/green lids)
  for (const [jx, lidCol] of [[-0.45, 0xc75c4a], [0.02, 0x4f8a6e], [0.48, 0xdca03c]]) {
    addToonMesh(shelf, new THREE.CylinderGeometry(0.14, 0.14, 0.34, 12), toonMat(0xf1e7d2), {
      outline: 0, pos: [jx, 0.21, 0], cast: false,
    });
    addToonMesh(shelf, new THREE.CylinderGeometry(0.15, 0.15, 0.07, 12), toonMat(lidCol), {
      outline: 0, pos: [jx, 0.40, 0], cast: false,
    });
  }

  // Spinning wall fan (left-back wall)
  const fanGroup = new THREE.Group();
  fanGroup.position.set(-2.05, 2.35, -3.22);
  env.add(fanGroup);
  addToonMesh(fanGroup, new THREE.CylinderGeometry(0.28, 0.28, 0.06, 16), toonMat(0xaebbb2), {
    outline: 0, rot: [Math.PI / 2, 0, 0], cast: false,
  });
  const fanBlades = new THREE.Group();
  fanBlades.position.set(0, 0, 0.06);
  fanGroup.add(fanBlades);
  for (let i = 0; i < 3; i++) {
    const b = new THREE.Mesh(bevelBox(0.09, 0.26, 0.02, 0.015), toonMat(0x52807a));
    const ang = (i * Math.PI * 2) / 3;
    b.position.set(Math.cos(ang) * 0.11, Math.sin(ang) * 0.11, 0);
    b.rotation.z = ang - Math.PI / 2;
    fanBlades.add(b);
  }

  // Background warkop table + 2 blurred blocky extras (lower contrast, no outlines)
  const bgTable = new THREE.Group();
  bgTable.position.set(-1.35, 0, -2.25);
  env.add(bgTable);
  addToonMesh(bgTable, bevelBox(1.3, 0.08, 0.72, 0.02), toonMat(0x9a7554), { outline: 0, pos: [0, 0.74, 0], cast: false });
  addToonMesh(bgTable, bevelBox(0.08, 0.72, 0.08, 0.02), toonMat(0x7c5c42), { outline: 0, pos: [-0.55, 0.36, -0.25], cast: false });
  addToonMesh(bgTable, bevelBox(0.08, 0.72, 0.08, 0.02), toonMat(0x7c5c42), { outline: 0, pos: [0.55, 0.36, -0.25], cast: false });

  const extra1 = buildCharacter({
    name: 'extra1', skinHex: 0xc99c7a, skinCss: '#c99c7a', shirtHex: 0x768591,
    hairHex: 0x3b312a, hairStyle: 'quiff', outline: 0, withFace: false,
  });
  extra1.root.position.set(-1.75, 0, -2.25);
  extra1.root.rotation.y = 1.25;
  env.add(extra1.root);

  const extra2 = buildCharacter({
    name: 'extra2', skinHex: 0xd0a684, skinCss: '#d0a684', shirtHex: 0x9c7b67,
    hairHex: 0x45352c, hairStyle: 'fluffy', outline: 0, withFace: false,
  });
  extra2.root.position.set(1.70, 0, -2.35);
  extra2.root.rotation.y = -0.95;
  env.add(extra2.root);

  // —— HERO FOREGROUND WARKOP TABLE & STOOLS (crisp outlines!) ——
  const table = new THREE.Group();
  table.position.set(0, 0, 0.42);
  env.add(table);

  // Tabletop top surface at y = 0.78
  addToonMesh(table, bevelBox(1.96, 0.08, 0.88, 0.025), toonMat(0xa57044), {
    outline: 0.011, pos: [0, 0.74, 0], cast: true, receive: true,
  });
  // Apron rail under table
  addToonMesh(table, bevelBox(1.76, 0.10, 0.72, 0.02), toonMat(0x885934), {
    outline: 0.009, pos: [0, 0.65, 0], cast: true, receive: true,
  });
  // 4 sturdy beveled legs
  for (const [lx, lz] of [[-0.84, -0.32], [0.84, -0.32], [-0.84, 0.32], [0.84, 0.32]]) {
    addToonMesh(table, bevelBox(0.09, 0.70, 0.09, 0.02), toonMat(0x855632), {
      outline: 0.009, pos: [lx, 0.35, lz],
    });
  }

  // Plastic warkop stools for Dika (-0.64) and Raka (+0.64)
  for (const sx of [-0.64, 0.64]) {
    const stool = new THREE.Group();
    stool.position.set(sx, 0, 0.02);
    env.add(stool);
    addToonMesh(stool, bevelBox(0.46, 0.07, 0.44, 0.025), toonMat(0x528067), { outline: 0.01, pos: [0, 0.43, 0] });
    for (const [ax, az] of [[-0.17, -0.16], [0.17, -0.16], [-0.17, 0.16], [0.17, 0.16]]) {
      addToonMesh(stool, bevelBox(0.06, 0.42, 0.06, 0.015), toonMat(0x446c56), { outline: 0.008, pos: [ax, 0.21, az] });
    }
  }

  // —— HERO TABLETOP PROPS (y = 0.78) ——
  // 1. RAKA'S JUMBO ES KOPI SUSU (hero comedic prop!)
  const kopi = new THREE.Group();
  kopi.position.set(0.34, 0.78, 0.28);
  scene.add(kopi);
  // Lower milk swirl base
  addToonMesh(kopi, new THREE.CylinderGeometry(0.088, 0.066, 0.11, 14), toonMat(0xf0e0c4), {
    outline: 0.009, pos: [0, 0.055, 0],
  });
  // Upper rich iced coffee layer
  addToonMesh(kopi, new THREE.CylinderGeometry(0.104, 0.088, 0.19, 14), toonMat(0xb67947), {
    outline: 0.009, pos: [0, 0.205, 0],
  });
  // Cute coffee cup sleeve band
  addToonMesh(kopi, new THREE.CylinderGeometry(0.100, 0.090, 0.075, 14), toonMat(0xd99c52), {
    outline: 0.007, pos: [0, 0.16, 0],
  });
  // Dome lid
  addToonMesh(kopi, new THREE.CylinderGeometry(0.108, 0.112, 0.035, 14), toonMat(0xf8f3eb), {
    outline: 0.008, pos: [0, 0.31, 0],
  });
  // Chunky green-white straw sticking out!
  addToonMesh(kopi, new THREE.CylinderGeometry(0.015, 0.015, 0.22, 8), toonMat(0x2da896), {
    outline: 0.005, pos: [0.02, 0.38, 0], rot: [0, 0, -0.18],
  });

  // 2. PLATE OF GOLDEN GORENGAN (center table)
  const plateGroup = new THREE.Group();
  plateGroup.position.set(0.02, 0.78, 0.30);
  scene.add(plateGroup);
  addToonMesh(plateGroup, new THREE.CylinderGeometry(0.22, 0.15, 0.04, 16), toonMat(0xede6da), {
    outline: 0.009, pos: [0, 0.02, 0],
  });
  // Pile of chunky golden tahu/bakwan/tempe goreng
  const frySpecs = [
    [-0.07, 0.065, 0.03, 0.11, 0.065, 0.08, 0xd88f35, 0.2],
    [0.06, 0.065, -0.02, 0.12, 0.06, 0.09, 0xcf802c, -0.3],
    [-0.02, 0.068, -0.07, 0.10, 0.06, 0.08, 0xe09c41, 0.5],
    [0.05, 0.115, 0.04, 0.11, 0.055, 0.075, 0xd98f32, 0.15],
  ];
  for (const [x, y, z, w, h, d, col, ry] of frySpecs) {
    addToonMesh(plateGroup, bevelBox(w, h, d, 0.022), toonMat(col), {
      outline: 0.007, pos: [x, y, z], rot: [0.08, ry, 0.06],
    });
  }
  // Tiny green cabe rawit on edge of plate
  addToonMesh(plateGroup, bevelBox(0.028, 0.024, 0.075, 0.01), toonMat(0x4c933a), {
    outline: 0.005, pos: [-0.11, 0.055, 0.09], rot: [0, 0.6, 0],
  });

  // Hero detachable gorengan piece (moves into Raka's hand & freezes mid-air during Silent Beat!)
  const heroGorengan = new THREE.Group();
  heroGorengan.position.set(-0.02, 0.90, 0.34);
  scene.add(heroGorengan);
  addToonMesh(heroGorengan, bevelBox(0.115, 0.062, 0.082, 0.024), toonMat(0xe29a3b), {
    outline: 0.008,
  });

  // 3. DIKA'S MODEST GLASS OF WARM TEA
  const tea = new THREE.Group();
  tea.position.set(-0.38, 0.78, 0.32);
  scene.add(tea);
  addToonMesh(tea, new THREE.CylinderGeometry(0.062, 0.052, 0.14, 12), toonMat(0xc4823c), {
    outline: 0.008, pos: [0, 0.07, 0],
  });
  addToonMesh(tea, new THREE.CylinderGeometry(0.065, 0.065, 0.025, 12), toonMat(0xe8eff0), {
    outline: 0.006, pos: [0, 0.145, 0],
  });

  // 4. SMALL RECEIPT / NOTE PAD + PEN (in front of Dika)
  const notePad = new THREE.Group();
  notePad.position.set(-0.24, 0.785, 0.50);
  notePad.rotation.y = 0.24;
  scene.add(notePad);
  addToonMesh(notePad, bevelBox(0.16, 0.018, 0.21, 0.006), toonMat(0xfaf4e6), { outline: 0.006 });
  addToonMesh(notePad, bevelBox(0.018, 0.018, 0.18, 0.006), toonMat(0x2869a6), {
    outline: 0.004, pos: [0.11, 0.012, 0.01], rot: [0, -0.35, 0],
  });

  // 5. CLASSIC WARKOP TERRACOTTA TISSUE BOX
  const tissue = new THREE.Group();
  tissue.position.set(-0.68, 0.78, 0.56);
  tissue.rotation.y = -0.35;
  scene.add(tissue);
  addToonMesh(tissue, bevelBox(0.24, 0.12, 0.15, 0.022), toonMat(0xd46e4e), { outline: 0.008, pos: [0, 0.06, 0] });
  addToonMesh(tissue, bevelBox(0.09, 0.08, 0.025, 0.008), toonMat(0xfdfbf7), {
    outline: 0.005, pos: [0, 0.14, 0], rot: [0.15, 0.2, 0.12],
  });

  return {
    fanBlades,
    extra1,
    extra2,
    kopi,
    heroGorengan,
  };
}

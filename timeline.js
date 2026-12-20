// Single source of truth for "Pinjam Seratus, Balik Ceramah"
// Locked to the user's real voice recording (audio/voice.wav, 50.13s) + 1.47s comedic freeze hold.
export const DUR = 51.6;
export const FPS = 24;

export const SPEAKERS = {
  DIKA: { name: 'DIKA', color: '#18b6a4', hi: '#6ef7e6', text: '#ffffff' },
  RAKA: { name: 'RAKA', color: '#f2a22a', hi: '#ffe169', text: '#231b14' },
};

// 1-3 word pop-in captions synced tightly to the measured speech islands in audio/voice.wav
// hi = optional substring highlighted with speaker accent color
export const CAPTIONS = [
  // L01 DIKA (0.06 - 3.60)
  { t0: 0.04, t1: 0.80, sp: 'DIKA', text: 'Rak,' },
  { t0: 0.82, t1: 1.48, sp: 'DIKA', text: 'ini udah' },
  { t0: 1.48, t1: 2.22, sp: 'DIKA', text: 'ENAM BULAN loh!', hi: 'ENAM BULAN' },
  { t0: 2.28, t1: 2.98, sp: 'DIKA', text: 'Yang 50 ribu', hi: '50 ribu' },
  { t0: 2.98, t1: 3.78, sp: 'DIKA', text: 'kapan balik?' },

  // L02 RAKA (4.26 - 6.50)
  { t0: 4.22, t1: 5.05, sp: 'RAKA', text: 'Wih, santai' },
  { t0: 5.05, t1: 5.88, sp: 'RAKA', text: 'dulu, Dik.' },
  { t0: 5.98, t1: 6.85, sp: 'RAKA', text: 'Duduk.' },

  // L03 RAKA (7.60 - 11.00)
  { t0: 7.56, t1: 8.42, sp: 'RAKA', text: 'Kamu tau nggak sih...' },
  { t0: 8.56, t1: 9.48, sp: 'RAKA', text: 'uang itu' },
  { t0: 9.60, t1: 11.25, sp: 'RAKA', text: 'cuma ILUSI DUNIAWI?', hi: 'ILUSI DUNIAWI' },

  // L04 DIKA (11.80 - 14.18)
  { t0: 11.76, t1: 12.88, sp: 'DIKA', text: 'Ilusi gimana?!', hi: 'Ilusi' },
  { t0: 13.02, t1: 14.38, sp: 'DIKA', text: 'Itu duit bensin gue.', hi: 'duit bensin' },

  // L05 RAKA (14.78 - 18.08)
  { t0: 14.74, t1: 15.70, sp: 'RAKA', text: 'Justru...' },
  { t0: 15.78, t1: 16.72, sp: 'RAKA', text: 'aku tuh lagi bantu' },
  { t0: 16.72, t1: 17.34, sp: 'RAKA', text: 'kamu...' },
  { t0: 17.34, t1: 18.30, sp: 'RAKA', text: 'LATIHAN IKHLAS!', hi: 'LATIHAN IKHLAS', big: true },

  // L06 DIKA (18.64 - 21.44) — PANIC ZOOM-IN
  { t0: 18.60, t1: 19.65, sp: 'DIKA', text: 'Latihan ikhlas...', hi: 'Latihan ikhlas' },
  { t0: 19.88, t1: 20.68, sp: 'DIKA', text: 'sambil minum' },
  { t0: 20.68, t1: 21.65, sp: 'DIKA', text: 'ES KOPI JUMBO?!', hi: 'ES KOPI JUMBO', shake: true, big: true },

  // L07 RAKA (21.98 - 25.74)
  { t0: 21.94, t1: 22.46, sp: 'RAKA', text: 'Nah,' },
  { t0: 22.46, t1: 23.40, sp: 'RAKA', text: 'ini namanya' },
  { t0: 23.40, t1: 24.85, sp: 'RAKA', text: 'kesehatan mental,', hi: 'kesehatan mental' },
  { t0: 24.85, t1: 25.95, sp: 'RAKA', text: 'biar rezeki lancar!', hi: 'rezeki lancar' },

  // L08 RAKA (26.36 - 30.26)
  { t0: 26.32, t1: 27.18, sp: 'RAKA', text: 'Eh, bentar.' },
  { t0: 27.42, t1: 28.55, sp: 'RAKA', text: 'Aku sekalian bungkus' },
  { t0: 28.55, t1: 29.74, sp: 'RAKA', text: 'GORENGAN 20 RIBU ya,', hi: 'GORENGAN 20 RIBU' },
  { t0: 29.80, t1: 30.55, sp: 'RAKA', text: 'buat di rumah.' },

  // L09 DIKA (31.14 - 33.92) — SPEAKER-TAG FLIP (eerily calm)
  { t0: 31.10, t1: 32.22, sp: 'DIKA', text: 'Boleh, Rak.' },
  { t0: 32.40, t1: 33.18, sp: 'DIKA', text: 'Es kopinya nambah' },
  { t0: 33.18, t1: 33.92, sp: 'DIKA', text: 'satu lagi, ya.', hi: 'satu lagi' },

  // SILENT BEAT: 33.92 - 34.78 (no caption! pure visual comic beat!)

  // L10 DIKA (34.78 - 39.92) — THE TWIST
  { t0: 34.74, t1: 35.34, sp: 'DIKA', text: 'MAS!', hi: 'MAS!', big: true },
  { t0: 35.40, t1: 36.46, sp: 'DIKA', text: 'Yang tadi saya bayar' },
  { t0: 36.46, t1: 37.38, sp: 'DIKA', text: 'pake 50 ribu', hi: '50 ribu' },
  { t0: 37.38, t1: 38.30, sp: 'DIKA', text: 'yang dipinjem Raka.' },
  { t0: 38.48, t1: 39.22, sp: 'DIKA', text: 'Sisanya catat' },
  { t0: 39.22, t1: 40.15, sp: 'DIKA', text: 'ATAS NAMA RAKA!', hi: 'ATAS NAMA RAKA', big: true },

  // L11 RAKA (40.66 - 44.80) — TOTAL PANIC
  { t0: 40.62, t1: 41.32, sp: 'RAKA', text: 'HAH?!', hi: 'HAH?!', big: true, shake: true },
  { t0: 41.38, t1: 41.94, sp: 'RAKA', text: 'Lah,' },
  { t0: 41.94, t1: 43.18, sp: 'RAKA', text: 'aku bayar pake apa?!', hi: 'pake apa?!', shake: true },
  { t0: 43.40, t1: 44.20, sp: 'RAKA', text: 'Dompetku aja' },
  { t0: 44.20, t1: 45.05, sp: 'RAKA', text: 'KETINGGALAN!', hi: 'KETINGGALAN!', big: true, shake: true },

  // L12 DIKA (45.38 - 48.82) — PUNCHLINE CALLBACK
  { t0: 45.34, t1: 46.45, sp: 'DIKA', text: 'Ya udah...' },
  { t0: 46.62, t1: 47.42, sp: 'DIKA', text: 'anggep aja sekarang' },
  { t0: 47.42, t1: 48.08, sp: 'DIKA', text: 'giliran kamu yang' },
  { t0: 48.08, t1: 49.05, sp: 'DIKA', text: 'LATIHAN IKHLAS!', hi: 'LATIHAN IKHLAS', big: true },

  // L13 RAKA (49.36 - 51.55) — FINAL CUT-OFF SCREAM + FREEZE HOLD
  { t0: 49.32, t1: 49.95, sp: 'RAKA', text: 'WEH,', hi: 'WEH,', big: true, shake: true },
  { t0: 49.98, t1: 51.55, sp: 'RAKA', text: 'DIK—!!', hi: 'DIK—!!', big: true, shake: true },
];

// Active speaker spans (for lip-sync routing & subtle speaker highlight)
export const SPANS = [
  { t0: 0.00, t1: 3.75, sp: 'DIKA' },
  { t0: 4.10, t1: 11.20, sp: 'RAKA' },
  { t0: 11.65, t1: 14.35, sp: 'DIKA' },
  { t0: 14.65, t1: 18.25, sp: 'RAKA' },
  { t0: 18.50, t1: 21.60, sp: 'DIKA' },
  { t0: 21.85, t1: 30.45, sp: 'RAKA' },
  { t0: 31.00, t1: 34.05, sp: 'DIKA' },
  { t0: 34.70, t1: 40.10, sp: 'DIKA' },
  { t0: 40.55, t1: 44.95, sp: 'RAKA' },
  { t0: 45.25, t1: 49.00, sp: 'DIKA' },
  { t0: 49.25, t1: 50.30, sp: 'RAKA' },
];

export function activeSpeaker(t) {
  for (const s of SPANS) if (t >= s.t0 && t <= s.t1) return s.sp;
  return null;
}

// Camera shots: each shot defines pos, target, fov, focus, aper, and optional whip-in [fromPos, fromTarget, fromFov, whipDur]
// Dika seated at x = -0.64, z = 0.05 (head y ≈ 1.46)
// Raka seated at x = +0.64, z = 0.05 (head y ≈ 1.46)
export const SHOTS = [
  // 0: Opening two-shot establishing warm warkop (0.0 - 0.82)
  {
    id: 'open_two', t0: 0.00, t1: 0.82,
    pos: [0.0, 1.48, 4.40], target: [0.0, 1.16, 0.05], fov: 45, focus: 4.35, aper: 5.5,
  },
  // 1: Dika asking for his 50k back (0.82 - 3.92)
  {
    id: 'dika_nagih', t0: 0.82, t1: 3.92,
    pos: [-0.18, 1.45, 2.48], target: [-0.60, 1.20, 0.05], fov: 39, focus: 2.48, aper: 6.8,
    whip: { fromPos: [0.0, 1.48, 3.55], fromTarget: [-0.28, 1.20, 0.05], fromFov: 43, dur: 0.24 },
  },
  // 2: Raka chill sip & motivator speech (3.92 - 11.45) — slow confident push-in during "ilusi duniawi"
  {
    id: 'raka_motivator', t0: 3.92, t1: 11.45,
    pos: [0.18, 1.45, 2.52], target: [0.60, 1.20, 0.05], fov: 39, focus: 2.52, aper: 6.8,
    driftPos: [-0.05, 0.01, -0.34], driftTarget: [0.02, 0.03, 0], driftFov: -2.0,
  },
  // 3: Dika deadpan disbelief (11.45 - 14.55)
  {
    id: 'dika_ilusi', t0: 11.45, t1: 14.55,
    pos: [-0.20, 1.45, 2.42], target: [-0.62, 1.20, 0.05], fov: 39, focus: 2.42, aper: 7.2,
  },
  // 4: Raka preaching "latihan ikhlas!" (14.55 - 18.45)
  {
    id: 'raka_ikhlas', t0: 14.55, t1: 18.45,
    pos: [0.18, 1.45, 2.38], target: [0.61, 1.22, 0.05], fov: 39, focus: 2.38, aper: 7.2,
    whip: { fromPos: [0.22, 1.45, 2.72], fromTarget: [0.60, 1.20, 0.05], fromFov: 41, dur: 0.22 },
  },
  // 5: NATIVE MOVE 1 — PANIC ZOOM-IN on Dika (18.45 - 21.75) — full head + sweat drops + ?! inside frame!
  {
    id: 'dika_panic_zoom', t0: 18.45, t1: 21.75,
    pos: [-0.30, 1.47, 2.04], target: [-0.62, 1.25, 0.05], fov: 37, focus: 2.04, aper: 8.6,
    whip: { fromPos: [-0.14, 1.45, 2.85], fromTarget: [-0.58, 1.20, 0.05], fromFov: 41, dur: 0.24 },
  },
  // 6: Raka munching gorengan & ordering 20k more (21.75 - 30.85)
  {
    id: 'raka_gorengan', t0: 21.75, t1: 30.85,
    pos: [0.14, 1.44, 2.58], target: [0.54, 1.18, 0.08], fov: 40, focus: 2.58, aper: 6.5,
  },
  // 7: NATIVE MOVE 2 — SPEAKER-TAG FLIP: Dika eerily calm & sweet (30.85 - 33.92)
  {
    id: 'dika_calm_flip', t0: 30.85, t1: 33.92,
    pos: [-0.20, 1.45, 2.36], target: [-0.62, 1.22, 0.05], fov: 38, focus: 2.36, aper: 7.4,
    whip: { fromPos: [-0.14, 1.45, 2.68], fromTarget: [-0.58, 1.20, 0.05], fromFov: 40, dur: 0.18 },
  },
  // 8: NATIVE MOVE 3 — SILENT BEAT! Tight on Raka frozen with gorengan visible in hand (33.92 - 34.78)
  {
    id: 'raka_silent_beat', t0: 33.92, t1: 34.78,
    pos: [0.24, 1.46, 2.12], target: [0.58, 1.24, 0.08], fov: 38, focus: 2.12, aper: 8.4,
  },
  // 9: THE TWIST — Dika cheerfully calling "MAS!" off-screen (34.78 - 38.42)
  {
    id: 'dika_mas_twist', t0: 34.78, t1: 38.42,
    pos: [-0.10, 1.45, 2.58], target: [-0.56, 1.20, 0.06], fov: 40, focus: 2.58, aper: 6.6,
    whip: { fromPos: [-0.24, 1.46, 2.22], fromTarget: [-0.60, 1.24, 0.05], fromFov: 38, dur: 0.20 },
  },
  // 10: Two-shot reaction as Dika finishes "catat atas nama Raka, ya!" (38.42 - 40.48)
  {
    id: 'twist_two_shot', t0: 38.42, t1: 40.48,
    pos: [0.02, 1.46, 4.15], target: [0.02, 1.18, 0.05], fov: 45, focus: 4.15, aper: 5.2,
  },
  // 11: TOTAL PANIC — Close-up on Raka "HAH?! Dompetku aja ketinggalan!" (40.48 - 45.18)
  {
    id: 'raka_total_panic', t0: 40.48, t1: 45.18,
    pos: [0.30, 1.47, 2.02], target: [0.62, 1.26, 0.05], fov: 37, focus: 2.02, aper: 8.8,
    whip: { fromPos: [0.18, 1.45, 2.75], fromTarget: [0.60, 1.22, 0.05], fromFov: 41, dur: 0.18 },
  },
  // 12: PUNCHLINE CALLBACK — Dika winking while lifting Raka's jumbo iced coffee RIGHT IN FRAME! (45.18 - 49.20)
  {
    id: 'dika_callback', t0: 45.18, t1: 49.20,
    pos: [-0.08, 1.44, 2.56], target: [-0.46, 1.22, 0.12], fov: 40, focus: 2.52, aper: 7.4,
    driftPos: [-0.06, 0.01, -0.22], driftTarget: [-0.04, 0.03, 0], driftFov: -1.5,
  },
  // 13: FINAL SCREAM & FREEZE HOLD — Raka "WEH, DIK—!!" (49.20 - 51.60)
  {
    id: 'raka_final_scream', t0: 49.20, t1: 51.65,
    pos: [0.32, 1.48, 1.96], target: [0.62, 1.27, 0.05], fov: 37, focus: 1.96, aper: 9.0,
    whip: { fromPos: [0.18, 1.45, 2.70], fromTarget: [0.60, 1.22, 0.05], fromFov: 41, dur: 0.16 },
  },
];

// Camera shake impulses: { t0, t1, amp (px) }
export const SHAKES = [
  { t0: 20.68, t1: 21.35, amp: 5.0 },  // "ES KOPI JUMBO?!"
  { t0: 34.76, t1: 35.12, amp: 4.0 },  // "MAS!"
  { t0: 40.62, t1: 41.32, amp: 7.5 },  // "HAH?!"
  { t0: 42.00, t1: 42.85, amp: 4.5 },  // "pake apa?!"
  { t0: 44.18, t1: 44.85, amp: 6.5 },  // "KETINGGALAN!"
  { t0: 49.34, t1: 50.45, amp: 8.0 },  // "WEH, DIK—!!"
];

// Sound & cue events exported as window.EV for mix.py
export const EV = [
  { t: 0.82, type: 'whoosh', v: 0.35 },
  { t: 3.92, type: 'whoosh', v: 0.30 },
  { t: 4.18, type: 'slurp', v: 0.45 },
  { t: 9.60, type: 'sparkle', v: 0.50 },
  { t: 11.45, type: 'whoosh', v: 0.35 },
  { t: 14.55, type: 'whoosh', v: 0.35 },
  { t: 17.34, type: 'sparkle', v: 0.60 },
  { t: 18.45, type: 'whoosh', v: 0.65 },   // Panic zoom-in!
  { t: 18.72, type: 'pop', v: 0.55 },      // Sweat drop 1
  { t: 19.92, type: 'pop', v: 0.50 },      // Sweat drop 2
  { t: 20.68, type: 'thump', v: 0.55 },    // "ES KOPI JUMBO?!"
  { t: 21.75, type: 'whoosh', v: 0.30 },
  { t: 22.10, type: 'clack', v: 0.40 },    // Grabbing gorengan from plate
  { t: 30.85, type: 'whoosh', v: 0.45 },   // Speaker-tag flip to Dika
  { t: 33.92, type: 'silence_start', v: 1.0 }, // Silent beat begins!
  { t: 34.26, type: 'blink', v: 0.35 },    // Tiny comic blink sound
  { t: 34.78, type: 'ding', v: 0.70 },     // "MAS!" bright twist ding
  { t: 38.48, type: 'whoosh', v: 0.40 },
  { t: 39.22, type: 'clack', v: 0.45 },    // Pen tap / note check
  { t: 40.62, type: 'thump', v: 0.90 },    // "HAH?!" bass slam!
  { t: 40.72, type: 'pop', v: 0.60 },      // Panic sweat drop
  { t: 42.05, type: 'pop', v: 0.50 },
  { t: 44.20, type: 'thump', v: 0.65 },    // "KETINGGALAN!"
  { t: 45.18, type: 'whoosh', v: 0.40 },
  { t: 45.38, type: 'ding', v: 0.55 },     // Smug callback chime
  { t: 48.08, type: 'sparkle', v: 0.65 },  // "LATIHAN IKHLAS!"
  { t: 49.25, type: 'whoosh', v: 0.70 },
  { t: 49.36, type: 'pop', v: 0.65 },
  { t: 50.12, type: 'thump', v: 1.00 },    // Final freeze bass thud!
  { t: 50.32, type: 'sting', v: 0.80 },    // Comic marimba sting out
];

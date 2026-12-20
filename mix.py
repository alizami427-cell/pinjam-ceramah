#!/usr/bin/env python3
"""Audio mixer for 'Pinjam Seratus, Balik Ceramah' (Blocky Toon 3D Shorts).
Mixes the user's real voice recording (audio/voice.wav) + original playful marimba/pizzicato bed
(with automatic -12 dB voice ducking and dead silence on the Silent Beat) + procedural comic SFX from events.json.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly
from scipy.ndimage import uniform_filter1d

HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB') or os.path.expanduser('~/lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
import sfx

SR = sfx.SR  # 48000 Hz


def marimba_note(midi, dur=0.28, v=0.5):
    f = 440.0 * (2.0 ** ((midi - 69) / 12.0))
    tt = sfx.t_(dur)
    # Warm wooden marimba: fundamental + 4th harmonic (2 octaves) + gentle mallet click
    body = (
        np.sin(2 * np.pi * f * tt) * np.exp(-tt / (dur * 0.42))
        + 0.24 * np.sin(2 * np.pi * (f * 3.98) * tt) * np.exp(-tt / 0.045)
        + 0.08 * np.sin(2 * np.pi * (f * 2.0) * tt) * np.exp(-tt / 0.09)
    )
    attack = np.minimum(1.0, tt / 0.004)
    mallet = sfx.bp(sfx.noise(dur), 1400, 3600) * np.exp(-tt / 0.004) * 0.12
    return (body * attack + mallet) * v


def pizz_bass(midi, dur=0.42, v=0.5):
    f = 440.0 * (2.0 ** ((midi - 69) / 12.0))
    tt = sfx.t_(dur)
    # Plucked upright bass with warm 2nd & 3rd harmonics so it speaks clearly on phone speakers
    x = (
        0.75 * np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.22)
        + 0.35 * np.sin(2 * np.pi * f * 2 * tt) * np.exp(-tt / 0.14)
        + 0.16 * np.sin(2 * np.pi * f * 3 * tt) * np.exp(-tt / 0.09)
    )
    attack = np.minimum(1.0, tt / 0.006)
    return sfx.hp(x * attack, 55) * v


def woodblock(pitch=1.0, v=0.35):
    d = 0.075
    tt = sfx.t_(d)
    f = 820 * pitch
    x = (
        np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.018)
        + 0.45 * np.sin(2 * np.pi * f * 1.48 * tt) * np.exp(-tt / 0.011)
        + sfx.bp(sfx.noise(d), 1800, 4200) * np.exp(-tt / 0.003) * 0.2
    )
    return sfx.norm(x) * v


def shaker(v=0.14):
    d = 0.055
    tt = sfx.t_(d)
    n = sfx.hp(sfx.noise(d), 5500)
    e = np.sin(np.pi * tt / d) ** 1.6
    return sfx.norm(n * e) * v


def sfx_sparkle(v=0.55):
    d = 0.65
    out = np.zeros(int(d * SR))
    for i, midi in enumerate([88, 92, 95, 100]):  # E6-G#6-B6-E7 bright chime
        note = marimba_note(midi, 0.36, 0.55)
        s = int(i * 0.055 * SR)
        out[s:s + len(note)] += note[:len(out) - s]
    return sfx.norm(out) * v


def sfx_slurp(v=0.45):
    d = 0.32
    tt = sfx.t_(d)
    f = 420 + 900 * (tt / d) ** 1.4 + 90 * np.sin(2 * np.pi * 28 * tt)
    bub = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.45
    air = sfx.bp(sfx.noise(d), 900, 3200) * (0.6 + 0.4 * np.sin(2 * np.pi * 24 * tt))
    e = np.sin(np.pi * tt / d) ** 1.2
    return sfx.norm((bub + air * 0.7) * e) * v


def sfx_blink(v=0.35):
    d = 0.09
    tt = sfx.t_(d)
    f = 950 - 380 * (tt / d)
    return sfx.norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.025)) * v


def sfx_sting(v=0.80):
    d = 1.15
    out = np.zeros(int(d * SR))
    # Playful comedic ending turnaround: G4 -> F#4 -> F4 -> E4 + bass thump
    for i, (m, dt) in enumerate([(67, 0.0), (66, 0.11), (65, 0.22), (64, 0.34)]):
        n = marimba_note(m, 0.55 if i == 3 else 0.16, 0.85 if i == 3 else 0.55)
        s = int(dt * SR)
        out[s:s + len(n)] += n[:len(out) - s]
    b = pizz_bass(40, 0.7, 0.85)  # E2
    s = int(0.34 * SR)
    out[s:s + len(b)] += b[:len(out) - s]
    return sfx.norm(out) * v


def build_music(dur):
    """Light, bouncy Indonesian warkop slice-of-life comedy score (116 BPM) in C major / A minor."""
    n_samp = int(round(dur * SR))
    buf = np.zeros((n_samp, 2), dtype=np.float64)
    beat = 60.0 / 116.0  # ~0.5172s per beat

    # Playful 4-bar chord/bass & marimba loop (C - Am - Dm - G7)
    bass_prog = [48, 55, 45, 52, 50, 57, 43, 50]  # C3 G3 A2 E3 D3 A3 G2 D3
    mel_prog = [
        (0.0, 72), (0.5, 76), (1.0, 79), (1.5, 76),
        (2.0, 72), (2.75, 74), (3.0, 76), (3.5, 72),
        (4.0, 69), (4.5, 72), (5.0, 76), (5.5, 74),
        (6.0, 71), (6.5, 74), (7.0, 79), (7.5, 74),
    ]

    # Music active windows:
    # 0.00 -> 33.90 (HARD CUT TO DEAD SILENCE at 33.92 for Silent Beat!)
    # 34.80 -> 40.58 (jaunty mischievous twist return; drops out for Raka's panic meltdown!)
    # 45.25 -> 49.26 (smug callback return; cuts right before final scream & sting!)
    def music_gate(t):
        if 33.88 <= t <= 34.82:
            return 0.0
        if 40.56 <= t <= 45.22:
            return 0.0
        if t >= 49.26:
            return 0.0
        return 1.0

    # Place bars across full duration
    total_beats = int(dur / beat) + 2
    for b in range(total_beats):
        t = b * beat
        if music_gate(t) <= 0:
            continue
        idx8 = b % 8
        # Upright pizzicato bass on every beat
        sfx.add(buf, pizz_bass(bass_prog[idx8], 0.36, 0.36), t, gain=1.0, pan=-0.10)
        # Soft woodblock off-beats
        if b % 2 == 1:
            sfx.add(buf, woodblock(1.0 if (b % 4 == 1) else 1.24, 0.16), t, gain=1.0, pan=0.22)
        # Crisp light shaker on eighth notes
        sfx.add(buf, shaker(0.11), t + beat * 0.5, gain=1.0, pan=-0.24)

    # Marimba bouncy motif every 8 beats
    bar8 = 8 * beat
    k = 0
    while k * bar8 < dur:
        t0 = k * bar8
        for off, midi in mel_prog:
            t = t0 + off * beat
            if t >= dur or music_gate(t) <= 0:
                continue
            pan = 0.18 if (midi % 2 == 0) else -0.15
            sfx.add(buf, marimba_note(midi, 0.24, 0.26), t, gain=1.0, pan=pan)
        k += 1

    # Hard sample-accurate silence gates with 25ms anti-click ramps
    times = np.arange(n_samp) / SR
    gate = np.ones(n_samp, dtype=np.float64)
    for a, b in [(33.90, 34.78), (40.60, 45.22), (49.28, dur + 1.0)]:
        fade = 0.025
        m = np.ones(n_samp)
        m[(times >= a) & (times <= b)] = 0.0
        # smooth edge out
        out_m = (times >= a - fade) & (times < a)
        m[out_m] = (a - times[out_m]) / fade
        in_m = (times > b) & (times <= b + fade)
        m[in_m] = (times[in_m] - b) / fade
        gate *= m

    buf[:, 0] *= gate
    buf[:, 1] *= gate
    return buf


def main():
    ev_path = os.path.join(HERE, 'events.json')
    if os.path.exists(ev_path):
        ev_data = json.load(open(ev_path))
        dur = float(ev_data.get('dur', 51.6))
        evs = ev_data.get('ev', [])
    else:
        dur = 51.6
        evs = []

    n_samp = int(round(dur * SR))

    # 1. Load user's real voice recording
    voice_path = os.path.join(HERE, 'audio', 'voice.wav')
    v_raw, v_sr = sf.read(voice_path, dtype='float32')
    if v_raw.ndim > 1:
        v_raw = v_raw.mean(axis=1)
    if v_sr != SR:
        v_raw = resample_poly(v_raw, SR, v_sr)

    # Light gentle voice polish (high-pass rumble + gentle compression so peaks sit smoothly)
    v_clean = sfx.hp(v_raw, 80)
    v_clean = sfx.compress(v_clean, thr=0.22, ratio=2.6, att=0.005, rel=0.09)
    # Normalize voice RMS gently to ~0.16 (plenty of headroom before loudnorm)
    v_rms = np.sqrt(np.mean(v_clean[np.abs(v_clean) > 0.015] ** 2))
    if v_rms > 1e-6:
        v_clean = v_clean * (0.165 / v_rms)

    voice_buf = np.zeros((n_samp, 2), dtype=np.float64)
    L = min(n_samp, len(v_clean))
    voice_buf[:L, 0] = v_clean[:L]
    voice_buf[:L, 1] = v_clean[:L]

    # 2. Voice activity ducking curve (ducks music -12 dB = 0.25x whenever voice is active)
    v_abs = np.zeros(n_samp, dtype=np.float64)
    v_abs[:L] = np.abs(v_clean[:L])
    v_env = uniform_filter1d(v_abs, size=int(0.18 * SR))
    speaking = np.clip((v_env - 0.012) / 0.04, 0.0, 1.0)
    duck = 1.0 - 0.72 * speaking  # 1.0 when silent, 0.28 (-11 dB) while speaking

    # 3. Music bed
    music_buf = build_music(dur)
    # Balance music level cleanly ~11 dB under voice
    music_buf[:, 0] *= 0.24 * duck
    music_buf[:, 1] *= 0.24 * duck

    # 4. Procedural comic SFX synced to events.json
    sfx_buf = np.zeros((n_samp, 2), dtype=np.float64)
    for e in evs:
        t = float(e['t'])
        kind = e['type']
        v = float(e.get('v', 0.5))
        if kind == 'whoosh':
            sfx.add(sfx_buf, sfx.whoosh(0.22, v * 0.26), t, gain=1.0, pan=0.0)
        elif kind == 'pop':
            sfx.add(sfx_buf, sfx.pop(v * 0.36), t, gain=1.0, pan=0.18)
        elif kind == 'clack':
            sfx.add(sfx_buf, sfx.clack(1.05, v * 0.32), t, gain=1.0, pan=0.10)
        elif kind == 'slurp':
            sfx.add(sfx_buf, sfx_slurp(v * 0.35), t, gain=1.0, pan=0.15)
        elif kind == 'sparkle':
            sfx.add(sfx_buf, sfx_sparkle(v * 0.32), t, gain=1.0, pan=0.0)
        elif kind == 'blink':
            sfx.add(sfx_buf, sfx_blink(v * 0.30), t, gain=1.0, pan=0.0)
        elif kind == 'ding':
            sfx.add(sfx_buf, sfx.ding(v * 0.36), t, gain=1.0, pan=-0.12)
        elif kind == 'thump':
            sfx.add(sfx_buf, sfx.thump(v * 0.52, f=68), t, gain=1.0, pan=0.0)
        elif kind == 'sting':
            sfx.add(sfx_buf, sfx_sting(v * 0.45), t, gain=1.0, pan=0.0)

    # 5. Sum & soft-limit
    mix = voice_buf + music_buf + sfx_buf
    mix[:, 0] = sfx.limit(mix[:, 0], ceil=0.88)
    mix[:, 1] = sfx.limit(mix[:, 1], ceil=0.88)

    out_dir = os.path.join(HERE, 'out')
    os.makedirs(out_dir, exist_ok=True)
    out_wav = os.path.join(out_dir, 'mix.wav')
    sf.write(out_wav, mix.astype(np.float32), SR, subtype='PCM_24')
    print(f'wrote {out_wav} ({dur:.2f}s, {SR}Hz stereo, peak={np.abs(mix).max():.3f})')


if __name__ == '__main__':
    main()

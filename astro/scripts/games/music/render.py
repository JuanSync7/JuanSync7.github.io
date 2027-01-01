#!/usr/bin/env python3
"""Renders Meltdown's soundtrack from a written score and recorded instruments.

The instruments are the VSCO 2 Community Edition orchestra (CC0 1.0, Versilian Studios):
https://github.com/sgossner/VSCO-2-CE. The score, the stream, the wind and the plant's alarm are made here.

  calm.mp3    a slow piece in D for harp, piano, flute and strings by a stream, looping (90 s)
  alert.mp3   the same players on edge in D minor, with the plant's alarm over them, looping (30 s)
  impact.mp3  a gong and drums, once, as a meltdown lands

Each loop is rendered in a ring: a note or an echo that runs past the end carries on at the start.
The file holds the loop with PAD seconds of itself on both sides, so the player can loop inside it
whatever silence an MP3 encoder adds. The run fails if any file peaks above -6 dBFS.

Usage: python3 render.py <VSCO-2-CE folder> <output folder>     (needs numpy, scipy and ffmpeg)
"""
import glob, json, os, re, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt

SR = 44100
PAD = 0.5
STEPS = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
rng = np.random.default_rng(21)


def read(path):
    out = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(out, np.float32).reshape(-1, 2).astype(np.float64)


class Instrument:
    """A folder of recordings, one to a pitch: a note is the nearest one, played faster or slower."""

    def __init__(self, root, pattern, octave=12, index=None):
        self.notes, self.cache = {}, {}
        for path in sorted(glob.glob(os.path.join(root, pattern))):
            name = os.path.basename(path)
            if index:
                midi = index(name)
            else:
                m = re.search(r'_([A-G])(#?)(\d)[_.]', name)
                midi = STEPS[m[1]] + bool(m[2]) + 12 * (int(m[3]) + 1) + octave
            self.notes.setdefault(midi, path)
        assert self.notes, pattern

    def note(self, midi, seconds, attack=0.005, release=0.4):
        near = min(self.notes, key=lambda m: abs(m - midi))
        if near not in self.cache:
            x = read(self.notes[near])
            e = np.abs(x).max(1)
            x = x[max(0, int(np.argmax(e > 0.06 * e.max())) - 60):]
            loud = np.sqrt(np.mean(x[: int(1.5 * SR)] ** 2))
            self.cache[near] = x / loud * 0.1
        x = self.cache[near]
        rate = 2 ** ((midi - near) / 12)
        n = min(int((seconds + release) * SR), int(len(x) / rate) - 2)
        at = np.arange(n) * rate
        y = np.stack([np.interp(at, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
        env = np.ones(n)
        a, r = min(n, int(attack * SR)), min(n, int(release * SR))
        env[:a] = np.sin(np.linspace(0, np.pi / 2, a)) ** 2
        env[n - r:] *= np.cos(np.linspace(0, np.pi / 2, r)) ** 2
        return y * env[:, None]


def put(ring, t, y, gain, pan=0.0):
    """Lay a sound on the ring at a time, wrapping past its end. Pan runs -1 (left) to 1."""
    n = len(ring)
    i = (int(t * SR) + np.arange(len(y))) % n
    left, right = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    np.add.at(ring, i, y * gain * np.array([left, right]) * np.sqrt(2))


def band(x, lo=None, hi=None, order=2):
    """Filtered with no seam: the ring is laid three times over and the middle kept."""
    kind, freq = ('bandpass', [lo, hi]) if lo and hi else ('highpass', lo) if lo else ('lowpass', hi)
    y = sosfilt(butter(order, freq, kind, fs=SR, output='sos'), np.concatenate([x, x, x]), axis=0)
    return y[len(x): 2 * len(x)]


def hall(ring, seconds, wet, dark=3800):
    """A hall: the ring convolved, round and round, with noise that dies away and darkens."""
    n = len(ring)
    m = min(n, int(seconds * 1.4 * SR))
    t = np.arange(m) / SR
    ir = rng.standard_normal((m, 2)) * (10 ** (-3 * t / seconds))[:, None]
    ir[: int(0.018 * SR)] = 0
    ir = sosfilt(butter(1, dark, fs=SR, output='sos'), ir, axis=0)
    ir = sosfilt(butter(2, 160, 'highpass', fs=SR, output='sos'), ir, axis=0)
    ir /= np.sqrt((ir ** 2).sum(0))
    out = np.fft.irfft(np.fft.rfft(ring, axis=0) * np.fft.rfft(ir, n, axis=0), n, axis=0)
    return ring + wet * out


def swell(n, turns, depth):
    """A slow rise and fall that meets itself at the loop."""
    t = np.linspace(0, 2 * np.pi, n, endpoint=False)
    s = sum(np.sin(k * t + rng.uniform(0, 6.28)) for k in turns) / len(turns)
    return (1 + depth * s)[:, None]


def stream(n):
    """Water over stones: soft noise, and small bubbles that each ring and rise for a moment."""
    out = band(rng.standard_normal((n, 2)), 350, 2600, 1) * 0.02 * swell(n, (3, 7, 11), 0.35)
    for _ in range(int(n / SR * 26)):
        f, d = rng.uniform(420, 1500), rng.uniform(0.02, 0.07)
        t = np.arange(int(d * 5 * SR)) / SR
        drop = np.sin(2 * np.pi * f * t * (1 + 1.4 * t)) * np.exp(-t / d) * np.minimum(1, t / 0.003)
        put(out, rng.uniform(0, n / SR), np.stack([drop, drop], 1), rng.uniform(0.002, 0.012), rng.uniform(-0.8, 0.8))
    return out


def wind(n):
    return band(rng.standard_normal((n, 2)), 120, 700, 1) * 0.016 * swell(n, (2, 3, 5), 0.8)


# --- Calm: 24 bars of four at 64 beats a minute, in D. Bass, cello, viola, violin for each bar. ---
BARS = [
    (38, 50, 57, 66), (37, 49, 57, 64), (35, 47, 57, 62), (43, 50, 59, 66),
    (42, 50, 57, 66), (40, 52, 59, 67), (43, 50, 59, 69), (45, 52, 62, 69),
    (43, 50, 59, 71), (42, 50, 57, 69), (40, 52, 59, 67), (35, 54, 62, 66),
    (43, 50, 59, 67), (45, 52, 61, 69), (42, 52, 57, 69), (47, 54, 62, 74),
    (43, 55, 62, 71), (45, 52, 61, 69), (38, 50, 57, 66), (35, 50, 57, 66),
    (40, 52, 59, 67), (43, 50, 59, 67), (45, 50, 57, 66), (45, 52, 61, 64),
]
HARP = ['D A E F', 'C E A E', 'B F A D', 'G D F B', 'F A D E', 'E B D G', 'G D A B', 'A E D A'] + \
       ['G D B D', 'F A D A', 'E B G D', 'B F D F', 'G D B F', 'A E C E', 'F C E A', 'B F D F'] + \
       ['G D B D', 'A E C E', 'D A F E', 'B F A D', 'E B D G', 'G D A B', 'A F D A', 'A E C E']
KEY = {**STEPS, 'F': 6, 'C': 1}
# (bar, beat, note, beats held)
PIANO = [(0, 0, 78, 2), (0, 2, 76, 1), (0, 3, 74, 1), (1, 0, 76, 3), (1, 3, 69, 1), (2, 0, 74, 2), (2, 2, 73, 1),
         (2, 3, 74, 1), (3, 0, 71, 4), (4, 0, 78, 2), (4, 2, 81, 2), (5, 0, 79, 3), (5, 3, 78, 1), (6, 0, 76, 2),
         (6, 2, 74, 2), (7, 0, 76, 4),
         (16, 0, 71, 1), (16, 1, 74, 1), (16, 2, 79, 2), (17, 0, 76, 3), (17, 3, 73, 1), (18, 0, 78, 2), (18, 2, 81, 2),
         (19, 0, 78, 3), (19, 3, 76, 1), (20, 0, 79, 2), (20, 2, 76, 2), (21, 0, 74, 3), (21, 3, 71, 1), (22, 0, 74, 2),
         (22, 2, 78, 2), (23, 0, 76, 4)]
FLUTE = [(8, 0, 79, 2), (8, 2, 78, 1), (8, 3, 76, 1), (9, 0, 78, 3), (9, 3, 74, 1), (10, 0, 76, 2), (10, 2, 79, 2),
         (11, 0, 78, 4), (12, 0, 79, 2), (12, 2, 83, 2), (13, 0, 81, 3), (13, 3, 79, 1), (14, 0, 78, 2), (14, 2, 76, 2),
         (15, 0, 74, 4), (21, 1, 74, 3), (22, 0, 69, 4)]
GLOCK = [(3, 2, 90), (7, 2, 88), (11, 2, 86), (15, 2, 90), (19, 2, 86), (23, 2, 88)]


def calm(p):
    beat = 60 / 64
    bar = 4 * beat
    n = int(round(24 * bar * SR))
    dry = np.zeros((n, 2))
    for i, (bass, cello, viola, violin) in enumerate(BARS):
        t = i * bar
        lift = 1.0 + 0.25 * (8 <= i < 20)
        put(dry, t - 0.2, p['bass'].note(bass, bar, 0.7, 1.2), 0.26, 0.15)
        put(dry, t - 0.25, p['cello'].note(cello, bar, 0.9, 1.4), 0.24 * lift, 0.35)
        put(dry, t - 0.25, p['viola'].note(viola, bar, 0.9, 1.4), 0.2 * lift, 0.1)
        put(dry, t - 0.25, p['violin'].note(violin, bar, 1.1, 1.5), 0.17 * lift, -0.35)
        # The harp rolls through the bar's four notes over two octaves, up and part of the way back.
        tones, last = [], 47
        for name in HARP[i].split() * 2:
            last += (KEY[name] - last) % 12 or 12
            if last > 80:
                last -= 12
            tones.append(last)
        for k, step in enumerate((0, 1, 2, 3, 4, 3, 2, 1)):
            late = rng.uniform(-0.012, 0.018)
            put(dry, t + k * beat / 2 + late, p['harp'].note(tones[step], 3, 0.002, 1.0),
                (0.2 if k == 0 else 0.13) * rng.uniform(0.8, 1.1), -0.2 + 0.08 * step)
    for b, at, note, held in PIANO:
        put(dry, b * bar + at * beat + rng.uniform(0, 0.02), p['piano'].note(note, held * beat * 1.3, 0.004, 0.9), 0.3 * rng.uniform(0.85, 1.05), 0.05)
    for b, at, note, held in FLUTE:
        put(dry, b * bar + at * beat, p['flute'].note(note, held * beat * 0.97, 0.12, 0.3), 0.25, -0.12)
    for b, at, note in GLOCK:
        put(dry, b * bar + at * beat, p['glock'].note(note, 2.5, 0.002, 1.0), 0.05, 0.4)
    return hall(band(dry, hi=9000, order=1), 3.2, 0.55) + stream(n) + wind(n)


# --- Alert: 12 bars of four at 96, in D minor: Dm Dm Bb Gm Dm A, two bars each. ---
def alarm(high, low, each):
    """The plant's alarm, as heard down a hall: a horn between two notes, no edge on it."""
    t = np.arange(int(each * 2 * SR)) / SR
    f = np.where((t % (2 * each)) < each, high, low).astype(float)
    glide = np.exp(-np.arange(0, 0.12, 1 / SR) / 0.02)
    f = np.convolve(np.concatenate([np.full(len(glide), high), f]), glide / glide.sum(), 'full')[len(glide): len(glide) + len(t)]
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(a * np.sin(k * ph) for k, a in ((1, 1), (2, 0.5), (3, 0.28), (4, 0.12), (5, 0.06)))
    edge = np.minimum(1, np.minimum(t, t[-1] - t) / 0.05)
    return np.stack([x * edge] * 2, 1) * 0.1


def alert(p):
    beat = 60 / 96
    bar = 4 * beat
    n = int(round(12 * bar * SR))
    dry, far = np.zeros((n, 2)), np.zeros((n, 2))
    chords = [(38, 50, (62, 65, 69)), (38, 50, (62, 65, 69)), (34, 46, (62, 65, 70)), (31, 43, (62, 67, 70)),
              (38, 50, (62, 65, 69)), (33, 45, (61, 64, 69))]
    for i, (bass, root, upper) in enumerate(chords):
        t = i * 2 * bar
        put(dry, t, p['bass'].note(bass + (12 if bass < 34 else 0), 2 * bar, 0.15, 0.6), 0.34, 0.15)
        for k, note in enumerate(upper):
            who = 'violatrem' if k < 2 else 'violintrem'
            put(dry, t, p[who].note(note, 2 * bar, 0.5, 0.7), 0.13, 0.3 - 0.35 * k)
        for k in range(16):
            note = root + (0, 0, 7, 0, 3 if i != 5 else 4, 0, 7, 0)[k % 8]
            put(dry, t + k * beat / 2, p['spic'].note(note, 0.5, 0.002, 0.2), (0.34 if k % 4 == 0 else 0.21) * rng.uniform(0.9, 1.05), 0.3)
        for b in (0, 2, 4, 6, 7):
            put(dry, t + b * beat, p['timpani'].note(bass + (12 if bass < 38 else 0), 1.6, 0.001, 0.6), 0.36 if b in (0, 4) else 0.22, -0.15)
    # Loudest as it breaks out, then every second bar, further off.
    for b, gain in ((0, 0.62), (1, 0.55), (3, 0.36), (5, 0.36), (7, 0.36), (9, 0.36), (11, 0.36)):
        put(far, b * bar, alarm(587.33, 440.0, bar * 0.36), gain, -0.25)
    far = band(far, 300, 2400, 1)
    return hall(band(dry, hi=8500, order=1), 2.0, 0.4) + hall(far, 2.6, 0.7) * 0.8


def impact(p, root):
    n = int(5.5 * SR)
    dry = np.zeros((n, 2))
    gong = read(os.path.join(root, 'VSCO 1 Percussion/varMetal/Gong/gong_hit_mf.wav'))[: int(4.4 * SR)]
    put(dry, 0.02, gong / np.abs(gong).max(), 0.3)
    for at, note, gain in ((0, 38, 0.8), (0.16, 38, 0.4), (0.0, 45, 0.3)):
        put(dry, at, p['timpani'].note(note, 2.5, 0.001, 1.2), gain)
    out = hall(dry, 2.2, 0.45)
    out *= np.minimum(1, np.linspace(5.5, 0, n) / 2.0)[:, None] ** 1.5
    return out


def finish(x, rms_db, looped):
    """Rumble out, level set, and the pad laid on. No limiter: the headroom is real."""
    x = band(x, 32) if looped else sosfilt(butter(2, 32, 'highpass', fs=SR, output='sos'), x, axis=0)
    x = x * 10 ** (rms_db / 20) / np.sqrt(np.mean(x ** 2))
    pad = int(PAD * SR)
    return np.concatenate([x[-pad:], x, x[:pad]]) if looped else x


def write(x, path, kbps):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-map_metadata', '-1',
                    '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', path], input=x.astype(np.float32).tobytes(), check=True)


def main(root, out):
    s = lambda pattern, **k: Instrument(root, pattern, **k)
    p = {
        'harp': s('Strings/Harp/*_mf.wav', octave=0),
        'piano': s('Keys/Upright Piano/Player_dyn1_rr1_*.wav', index=lambda f: 21 + 2 * int(f[-7:-4])),
        'flute': s('Woodwinds/Flute/susvib/*_v1_1.wav'),
        'glock': s('Percussion/Glock/*.wav'),
        'bass': s('Strings/Solo Contrabass/SusVib/*_v1_*.wav'),
        'cello': s('Strings/Cello Section/susvib/*_v1_1.wav'),
        'viola': s('Strings/Viola Section/susvib/*_v1_1.wav'),
        'violin': s('Strings/Violin Section/susVib/*_v1.wav'),
        'spic': s('Strings/Cello Section/spic/*_v2_RR1.wav'),
        'violatrem': s('Strings/Viola Section/trem/*_v1_*.wav'),
        'violintrem': s('Strings/Violin Section/Trem/*v1*.wav'),
        'timpani': s('Percussion/Timpani/Timpani*_Hit_v3_rr1_Sum.wav', index=lambda f: TIMPANI[f[7]]),
    }
    made = {'calm': (finish(calm(p), -24, True), 112), 'alert': (finish(alert(p), -22.5, True), 112), 'impact': (finish(impact(p, root), -28, False), 96)}
    report = {}
    for name, (x, kbps) in made.items():
        path = os.path.join(out, f'{name}.mp3')
        write(x, path, kbps)
        back = read(path)
        report[name] = dict(seconds=round(len(x) / SR, 3), peak=round(float(20 * np.log10(np.abs(back).max())), 1),
                            rms=round(float(10 * np.log10(np.mean(back ** 2))), 1), kb=os.path.getsize(path) // 1024)
    print(json.dumps(report, indent=1))
    # Any two of them at once, at full level and in step, stay under 0 dB, before the player turns
    # the whole mix down (sound.ts), so nothing can clip and no limiter is needed.
    if any(r['peak'] > -6 for r in report.values()):
        sys.exit('a file peaks above -6 dBFS: lower its level in main()')


# The five drums' own pitches (measured).
TIMPANI = {'1': 41.46, '2': 46.47, '3': 49.4, '4': 52.4, '5': 54.1}

if __name__ == '__main__':
    main(*sys.argv[1:3])

"""Original music and sound effects for the ads, synthesized from scratch (no samples, no licensing issues).
python3 audio.py music <viral|cozy|disc> <seconds> <out.wav>
python3 audio.py sfx <outdir>          -> one wav per effect name used by the recorders
"""
import numpy as np, wave, sys, os
SR = 44100
rng = np.random.default_rng(7)
BPM = {'viral': 128, 'cozy': 85, 'disc': 100}

def save(path, x):
    x = np.asarray(x, float)
    if x.ndim == 1: x = np.stack([x, x], 1)
    pk = np.max(np.abs(x)) or 1
    x = x / pk * 0.89
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())

def hz(n): return 440 * 2 ** ((n - 69) / 12)
NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def m(s):
    o = int(s[-1]); b = NOTE[s[0]] + (1 if '#' in s else 0) - (1 if 'b' in s[1:-1] else 0)
    return 12 * (o + 1) + b
def T(d): return np.arange(int(SR * d)) / SR
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def lp(x, a):  # one-pole low-pass, a in (0,1): smaller = darker
    y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x): s += a * (v - s); y[i] = s
    return y
def noise(d): return rng.standard_normal(int(SR * d))

# ---------- instruments ----------
def kick(punch=1.0):
    t = T(0.35); f = 45 + 110 * punch * np.exp(-t / 0.035)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16) + 0.25 * noise(0.35) * np.exp(-t / 0.004)
def snare(soft=False):
    t = T(0.25); n = noise(0.25); n = n - lp(n, 0.25)
    body = np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.05)
    return (n * np.exp(-t / (0.09 if soft else 0.06)) * (0.5 if soft else 0.8) + body * 0.5)
def clap():
    t = T(0.22); n = noise(0.22); n = n - lp(n, 0.3)
    e = sum(np.exp(-np.maximum(0, t - k * 0.011) / 0.008) * (t >= k * 0.011) for k in range(3)) + np.exp(-t / 0.07)
    return n * e * 0.4
def hat(open_=False):
    d = 0.18 if open_ else 0.05; t = T(d); n = noise(d); n = n - lp(n, 0.6)
    return n * np.exp(-t / (0.06 if open_ else 0.012)) * 0.35
def pluck(f, d=0.35, bright=1.0):
    t = T(d); s = sum((1 / k) * np.sin(2 * np.pi * f * k * t) * np.exp(-t * k * 6 / bright) for k in range(1, 6))
    return s * env(len(t), 0.002, d / 2.2)
def marimba(f, d=0.5):
    t = T(d); s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t / 0.05) + 0.15 * np.sin(2 * np.pi * f * 2 * t)
    return s * env(len(t), 0.003, 0.2)
def musicbox(f, d=1.2):
    t = T(d); s = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t / 0.15) + 0.2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / 0.05)
    return s * env(len(t), 0.002, 0.45)
def rhodes(fs, d):
    t = T(d)
    s = sum(np.sin(2 * np.pi * f * t + 0.8 * np.sin(2 * np.pi * f * t) * np.exp(-t / 0.3)) * (1 + 0.15 * np.sin(2 * np.pi * 5 * t)) for f in fs) / len(fs)
    return s * env(len(t), 0.01, d * 0.7) * np.minimum(1, (d - t) / 0.08)
def pad(fs, d):
    t = T(d); s = sum(np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 1.003 * t) + 0.15 * np.sin(2 * np.pi * 2 * f * t) for f in fs) / len(fs)
    return s * np.minimum(1, t / 0.3) * np.minimum(1, (d - t) / 0.3)
def bass(f, d, saw=False):
    t = T(d)
    s = np.sin(2 * np.pi * f * t) + (0.45 * np.sin(4 * np.pi * f * t) + 0.25 * np.sin(6 * np.pi * f * t) if saw else 0.2 * np.sin(4 * np.pi * f * t))
    return s * np.minimum(1, t / 0.006) * np.exp(-t / (d * 0.8))
def riser(d):
    t = T(d); n = noise(d); y = np.zeros_like(n); s = 0.0
    a = 0.02 + 0.6 * (t / d) ** 2
    for i in range(len(n)): s += a[i] * (n[i] - s); y[i] = s
    return y * (t / d) ** 2 * 1.4 + 0.3 * np.sin(2 * np.pi * np.cumsum(200 + 1400 * (t / d) ** 2) / SR) * (t / d) ** 3
def boom():
    t = T(1.2); f = 38 + 60 * np.exp(-t / 0.08)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.45) + 0.4 * lp(noise(1.2), 0.05) * np.exp(-t / 0.3)

class Track:
    def __init__(self, dur): self.N = int(SR * dur); self.x = np.zeros((self.N, 2))
    def add(self, s, t, g=1.0, pan=0.0):
        i = int(t * SR)
        if i >= self.N or i < 0: return
        j = min(self.N, i + len(s)); s = s[:j - i] * g
        self.x[i:j, 0] += s * (1 - max(0, pan)); self.x[i:j, 1] += s * (1 + min(0, pan))

def music(style, dur):
    bpm = BPM[style]; b = 60 / bpm; bar = 4 * b; tr = Track(dur); nb = int(dur / bar) + 2
    if style == 'viral':
        # starts at full energy (no intro), short break + riser before the CTA, drop on the CTA
        chords = [('A2', ['A3', 'C4', 'E4']), ('F2', ['A3', 'C4', 'F4']), ('C3', ['G3', 'C4', 'E4']), ('G2', ['G3', 'B3', 'D4'])]
        lead = [['A4', 'C5', 'E5', 'A5', 'G5', 'E5', 'C5', 'E5'], ['F5', 'E5', 'C5', 'A4', 'C5', 'F5', 'E5', 'C5'],
                ['E5', 'G5', 'C6', 'G5', 'E5', 'G5', 'D5', 'E5'], ['D5', 'B4', 'G4', 'B4', 'D5', 'G5', 'F#5', 'D5']]
        cta = float(os.environ.get('CTA', dur - 4))
        for k in range(nb):
            t0 = k * bar; root, ch = chords[k % 4]
            brk = t0 + bar > cta - bar and t0 < cta  # the bar before the CTA
            tr.add(pad([hz(m(x)) for x in ch], bar), t0, 0.07)
            for i in range(8):
                tt = t0 + i * b / 2
                if not brk or i < 4:
                    if i % 2 == 0: tr.add(kick(), tt, 0.75)
                    else: tr.add(bass(hz(m(root)), b / 2, True), tt, 0.32)
                    tr.add(hat(i % 2 == 1), tt + (0.01 if i % 2 else 0), 0.10 if i % 2 else 0.06, -0.3)
                if i in (2, 6) and not brk: tr.add(clap(), tt, 0.5, 0.1)
                nt = lead[k % 4][i]
                tr.add(pluck(hz(m(nt)), 0.3, 1.4), tt, 0.32, 0.2 * (1 if i % 2 else -1))
                tr.add(pluck(hz(m(nt) + 12), 0.2), tt + b / 4, 0.07, 0.4)
        tr.add(riser(bar * 0.98), cta - bar, 0.35)
        tr.add(boom(), cta, 0.9)
        for i, nt in enumerate(['A5', 'C6', 'E6', 'A6']): tr.add(marimba(hz(m(nt)), 0.8), cta + i * b / 4, 0.25, 0.3)
    elif style == 'cozy':
        # lo-fi: rhodes 7th chords, lazy swung drums, music-box melody, vinyl crackle
        chords = [['F3', 'A3', 'C4', 'E4'], ['E3', 'G3', 'B3', 'D4'], ['D3', 'F3', 'A3', 'C4'], ['C3', 'E3', 'G3', 'B3']]
        roots = ['F2', 'E2', 'D2', 'C2']
        mel = [['C6', None, 'A5', None, 'G5', None, 'E5', None], ['D5', None, 'E5', 'G5', None, None, 'B5', None],
               ['A5', None, 'F5', None, 'E5', 'D5', None, None], ['E5', None, 'G5', None, 'C6', None, None, None]]
        sw = b / 2 * 0.12
        for k in range(nb):
            t0 = k * bar
            tr.add(rhodes([hz(m(x)) for x in chords[k % 4]], bar), t0, 0.28)
            tr.add(bass(hz(m(roots[k % 4])), b * 1.6), t0, 0.35); tr.add(bass(hz(m(roots[k % 4])), b * 1.2), t0 + 2.5 * b, 0.25)
            if k >= 1:
                tr.add(kick(0.6), t0, 0.45); tr.add(kick(0.6), t0 + 2.5 * b, 0.35)
                tr.add(snare(True), t0 + b, 0.22); tr.add(snare(True), t0 + 3 * b, 0.22)
                for i in range(8): tr.add(hat(), t0 + i * b / 2 + (sw if i % 2 else 0), 0.05 if i % 2 else 0.08, -0.25)
            for i, nt in enumerate(mel[k % 4]):
                if nt: tr.add(musicbox(hz(m(nt))), t0 + i * b / 2 + (sw if i % 2 else 0), 0.16, 0.25)
        cr = np.zeros(tr.N); idx = rng.integers(0, tr.N, int(dur * 25)); cr[idx] = rng.standard_normal(len(idx)) * 0.5
        cr = cr - lp(cr, 0.5); tr.x += np.stack([cr, cr], 1) * 0.05
        tr.x += np.stack([lp(noise(dur)[:tr.N], 0.02)] * 2, 1) * 0.02
        tr.x[:, 0] = lp(tr.x[:, 0], 0.5); tr.x[:, 1] = lp(tr.x[:, 1], 0.5)  # warm, slightly muffled
    else:  # disc: light and bright, sits under the voice
        chords = [('C3', ['E4', 'G4', 'C5']), ('A2', ['E4', 'A4', 'C5']), ('F2', ['F4', 'A4', 'C5']), ('G2', ['D4', 'G4', 'B4'])]
        for k in range(nb):
            t0 = k * bar; root, ch = chords[k % 4]
            tr.add(pad([hz(m(x)) for x in ch], bar), t0, 0.08)
            for i in range(8):
                tt = t0 + i * b / 2
                tr.add(pluck(hz(m(ch[i % 3]) + (12 if i in (3, 7) else 0)), 0.3), tt, 0.16, 0.25 * (1 if i % 2 else -1))
                if i % 2 == 0: tr.add(hat(), tt + b / 4, 0.05, -0.3)
            tr.add(bass(hz(m(root)), b * 1.5), t0, 0.3); tr.add(bass(hz(m(root)), b), t0 + 2 * b, 0.2)
            if k >= 1:
                tr.add(kick(0.7), t0, 0.4); tr.add(kick(0.7), t0 + 2 * b, 0.4)
                tr.add(snare(True), t0 + b, 0.15); tr.add(snare(True), t0 + 3 * b, 0.15)
    t = np.arange(tr.N) / SR
    tr.x *= (np.minimum(1, t / 0.03) * np.minimum(1, (dur - t) / 1.2))[:, None]
    x = tr.x / np.max(np.abs(tr.x)); return np.tanh(x * 1.3) / np.tanh(1.3)

# ---------- sound effects ----------
def at(x, delay, total):  # x delayed by `delay` s, cut/padded to `total` s
    n = int(SR * total); y = np.zeros(n); i = int(SR * delay); j = min(n, i + len(x))
    if i < n: y[i:j] = x[:j - i]
    return y
def sfx_bank():
    S = {}
    t = T(0.45); n = noise(0.45); y = np.zeros_like(n); s = 0.0; a = 0.05 + 0.5 * np.sin(np.pi * t / 0.45) ** 2
    for i in range(len(n)): s += a[i] * (n[i] - s); y[i] = s
    S['whoosh'] = y * np.sin(np.pi * t / 0.45) ** 2 * 2.5
    S['pop'] = np.sin(2 * np.pi * np.cumsum(500 + 900 * np.exp(-T(0.12) / 0.02)) / SR) * env(int(SR * 0.12), 0.001, 0.035)
    c = T(0.5); S['coin'] = (np.sin(2 * np.pi * 1975 * c) * (c < 0.07) + np.sin(2 * np.pi * 2637 * c) * (c >= 0.07)) * np.exp(-np.maximum(0, c - 0.07) / 0.15) * np.minimum(1, c / 0.002) * 0.6
    S['coins'] = sum(at(S['coin'], k * 0.06, 0.8) * (0.9 ** k) for k in range(5)) / 2
    sp = noise(0.7); sp = sp - lp(sp, 0.2); te = T(0.7)
    S['splash'] = sp * (np.exp(-te / 0.12) + 0.4 * np.exp(-te / 0.3)) * 0.8 + 0.4 * np.sin(2 * np.pi * np.cumsum(300 + 600 * te) / SR) * np.exp(-te / 0.08)
    S['chime'] = sum(at(marimba(hz(m(nt)), 0.9), i * 0.07, 1.2) for i, nt in enumerate(['E6', 'G6', 'B6', 'E7'])) / 3
    th = lp(noise(2.5), 0.03); tt = T(2.5); S['thunder'] = th * (np.exp(-tt / 0.15) * 3 + np.exp(-tt / 0.9)) * (1 + 0.5 * np.sin(2 * np.pi * 3 * tt))
    hb = T(0.3); S['heart'] = (np.sin(2 * np.pi * np.cumsum(400 + 500 * hb / 0.3) / SR)) * env(len(hb), 0.005, 0.08)
    S['tap'] = (noise(0.03) - lp(noise(0.03), 0.3)) * np.exp(-T(0.03) / 0.004) + 0.5 * np.sin(2 * np.pi * 1200 * T(0.03)) * np.exp(-T(0.03) / 0.006)
    S['type'] = (noise(0.04) - lp(noise(0.04), 0.4)) * np.exp(-T(0.04) / 0.006) * 0.6
    S['ding'] = (at(marimba(hz(m('G5')), 0.6), 0, 0.7) + at(marimba(hz(m('D6')), 0.6), 0.09, 0.7)) / 2
    S['boom'] = boom()
    S['rise'] = riser(0.6)
    S['level'] = sum(at(pluck(hz(m(nt)), 0.5, 2), i * 0.06, 0.9) for i, nt in enumerate(['C5', 'E5', 'G5', 'C6']))
    S['bubble'] = sum(at(np.sin(2 * np.pi * np.cumsum(300 + 900 * T(0.08) / 0.08) / SR) * env(int(SR * 0.08), 0.002, 0.03), k * 0.09, 0.4) for k in range(3))
    return S

if __name__ == '__main__':
    if sys.argv[1] == 'music':
        save(sys.argv[4], music(sys.argv[2], float(sys.argv[3])))
    else:
        os.makedirs(sys.argv[2], exist_ok=True)
        for k, v in sfx_bank().items(): save(os.path.join(sys.argv[2], k + '.wav'), v)
    print('ok')

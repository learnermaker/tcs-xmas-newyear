"""Music-box "Auld Lang Syne" (traditional, public domain), synthesised from scratch. Writes music.wav, 54 s."""
import numpy as np, wave, pathlib
SR, DUR = 48000, 54
rng = np.random.default_rng(1968)
L = np.zeros((SR * (DUR + 6), 2))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def put(sig, t, pan=0.0, g=1.0):
    i = int(t * SR); sig = sig[: len(L) - i] * g
    L[i:i + len(sig), 0] += sig * np.sqrt((1 - pan) / 2); L[i:i + len(sig), 1] += sig * np.sqrt((1 + pan) / 2)

def bell(m, g=1.0, dur=3.2):
    t = np.arange(int(dur * SR)) / SR; f = hz(m)
    s = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * d) for r, a, d in [(1, 1, 1.7), (2, .35, 2.6), (3.01, .16, 4.5), (5.4, .09, 9), (8.9, .04, 16)])
    return s * np.minimum(1, t / .003) * np.minimum(1, (dur - t) / .1) * g

def pad(m, dur, g=1.0):
    t = np.arange(int((dur + 1.6) * SR)) / SR
    s = sum(np.sin(2 * np.pi * hz(m) * (1 + c) * t + p) + .3 * np.sin(4 * np.pi * hz(m) * (1 + c) * t) for c, p in [(-.0016, 0), (0, 1), (.0018, 2)])
    return s * np.minimum(1, t / 1.1) * np.clip((dur + 1.6 - t) / 1.6, 0, 1) ** 1.5 * g / 3

beat = 60 / 84; start = 5.2  # the tune begins as the others join
C, D, E, F, G_, A, Bb, C5, D5 = 60, 62, 64, 65, 67, 69, 70, 72, 74
verse = [(F, 1.5), (E, .5), (F, 1), (A, 1), (G_, 1.5), (F, .5), (G_, 1), (A, 1), (F, 1.5), (F, .5), (A, 1), (C5, 1), (D5, 3), (D5, 1),
         (C5, 1.5), (A, .5), (A, 1), (F, 1), (G_, 1.5), (F, .5), (G_, 1), (A, 1), (F, 1.5), (D, .5), (D, 1), (C, 1), (F, 3), (D5, 1)]
chorus = [(C5, 1.5), (A, .5), (A, 1), (F, 1), (G_, 1.5), (F, .5), (G_, 1), (D5, 1), (C5, 1.5), (A, .5), (A, 1), (C5, 1), (D5, 3), (D5, 1),
          (C5, 1.5), (A, .5), (A, 1), (F, 1), (G_, 1.5), (F, .5), (G_, 1), (A, 1), (F, 1.5), (D, .5), (D, 1), (C, 1), (F, 4)]
assert sum(b for _, b in verse) == 32 and sum(b for _, b in chorus) == 32  # 8 bars each
chords = [(53, 57, 60), (48, 55, 64), (53, 57, 60), (46, 58, 62), (53, 57, 60), (48, 55, 64), (46, 58, 62), (53, 57, 60)]

put(bell(84, .5, 5), .35, .1); put(bell(89, .28, 5), 2.2, -.3); put(pad(53, 5, .10), .2)  # one light, one note
put(bell(C, .55), start - beat)
t = start
for k, (m, b) in enumerate(verse + chorus):
    full = k >= len(verse)
    put(bell(m + 12, .62), t, .12)
    if full: put(bell(m, .34), t, -.18); put(bell(m + 24, .10), t + .01, .4)
    t += b * beat
for bar in range(16):
    ch = chords[bar % 8]; t = start + bar * 4 * beat; lift = .6 + .4 * bar / 15
    for j, m in enumerate(ch): put(pad(m, 4 * beat, .16 * lift), t, (j - 1) * .5)
    put(pad(ch[0] - 12, 4 * beat, .20 * lift), t)
    if bar >= 4:
        for j in range(8): put(bell(ch[j % 3] + 12 * (1 + (j // 3) % 2), .10 * lift, 1.6), t + j * beat / 2, .55 * (-1) ** j)
end = start + 64 * beat
for j, m in enumerate([65, 69, 72, 77, 81, 84, 89]): put(bell(m, .3, 5), end - 2 * beat + j * .16, (j - 3) / 6)

n = int(2.8 * SR); tt = np.arange(n) / SR  # room
ir = rng.normal(size=(n, 2)) * np.exp(-tt * 2.3)[:, None]
ir = np.apply_along_axis(lambda x: np.convolve(x, np.ones(9) / 9, 'same'), 0, ir); ir /= np.sqrt((ir ** 2).sum(0))
N = len(L) + n
wet = np.fft.irfft(np.fft.rfft(L, N, axis=0) * np.fft.rfft(ir, N, axis=0), N, axis=0)[: len(L)]
mixd = (L + .38 * wet)[: SR * DUR]
mixd *= np.clip((DUR - np.arange(len(mixd)) / SR) / 2.5, 0, 1)[:, None]
mixd = np.tanh(mixd / np.abs(mixd).max() * 1.25); mixd *= .56 / np.abs(mixd).max()
with wave.open(str(pathlib.Path(__file__).with_name('music.wav')), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mixd * 32767).astype('<i2').tobytes())
print('melody ends at %.1fs of %ds' % (end, DUR))

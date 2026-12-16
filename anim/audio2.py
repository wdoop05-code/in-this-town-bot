import numpy as np, soundfile as sf, json
SR = 44100
d = json.load(open('lines2.json')); TOTAL = d['total'] + 1.6
N = int(TOTAL * SR); t = np.arange(N) / SR
rng = np.random.default_rng(3)
def env(n, a=.005, r=.2):
    e = np.ones(n); ai = int(a * SR); e[:ai] = np.linspace(0, 1, ai)
    e *= np.exp(-np.arange(n) / (r * SR)); return e
def note(f, dur, kind='pluck', vol=.2):
    n = int(dur * SR); tt = np.arange(n) / SR
    if kind == 'pluck': w = np.sign(np.sin(2*np.pi*f*tt)) * .35 + np.sin(2*np.pi*f*tt) * .65; return w * env(n, .003, .12) * vol
    if kind == 'bass': w = np.sin(2*np.pi*f*tt) + .3*np.sin(4*np.pi*f*tt); return w * env(n, .005, .35) * vol
    if kind == 'pad': w = sum(np.sin(2*np.pi*f*k*tt + k) / k for k in (1, 2, 3)); e = np.minimum(1, tt / .4) * np.minimum(1, (dur - tt) / .4); return w * e * vol
music = np.zeros(N)
def add(buf, x, at):
    i = int(at * SR); j = min(N, i + len(x));
    if i < N: buf[i:j] += x[:j - i]
mid = lambda m: 440 * 2 ** ((m - 69) / 12)
bpm = 118; beat = 60 / bpm
chords = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]  # C G Am F
dark_s, dark_e = -1, -1
b = 0
while b * beat < TOTAL:
    tb = b * beat; ch = chords[(b // 8) % 4]
    dark = dark_s <= tb < dark_e
    if not dark:
        add(music, note(mid(ch[0] - 24), beat * .9, 'bass', .32), tb)
        for k in range(2):
            m = ch[(b * 2 + k) % 3] + 12 + (12 if (b % 4 == 3 and k) else 0)
            add(music, note(mid(m), beat / 2, 'pluck', .085), tb + k * beat / 2)
        # kick + hat
        n = int(.12 * SR); tt = np.arange(n) / SR
        if b % 2 == 0: add(music, np.sin(2*np.pi*(50 + 90*np.exp(-tt*40))*tt) * np.exp(-tt*25) * .5, tb)
        hn = int(.04 * SR); add(music, rng.normal(0, 1, hn) * np.exp(-np.arange(hn) / (SR * .008)) * .06, tb + beat / 2)
    elif b % 8 == 0:
        for m in [57, 60, 64]:
            add(music, note(mid(m - 12), beat * 8, 'pad', .05), tb)
    b += 1
sfx = np.zeros(N)
L = d['lines']
def whoosh(at, dur=.6, vol=.25):
    n = int(dur * SR); x = rng.normal(0, 1, n)
    x = np.convolve(x, np.ones(30) / 30, 'same'); e = np.sin(np.linspace(0, np.pi, n)) ** 2
    add(sfx, x * e * vol, at)
for i in (1, 5, 10, 13): whoosh(L[i]['start'] - .3)
# shimmer when shadows wake up glowing, and coins
for s0 in (L[6]['start'] + .6,):
    for k, m in enumerate([72, 76, 79, 84, 88, 91]): add(sfx, note(mid(m), .8, 'pluck', .09), s0 + k * .12)
for k in range(8): add(sfx, note(mid(96 + (k % 3) * 2), .25, 'pluck', .06), L[14]['start'] + .05 + k * .07)
# drum roll on 'guess whose'
for k in range(14): add(sfx, rng.normal(0, 1, 2000) * np.exp(-np.arange(2000) / 300) * .25, L[12]['start'] - .1 + k * .07)
voice, vsr = sf.read('../voice/narration2.wav')
if voice.ndim > 1: voice = voice.mean(1)
vi = np.interp(np.arange(int(len(voice) * SR / vsr)) / SR, np.arange(len(voice)) / vsr, voice)
vo = np.zeros(N); vo[:min(N, len(vi))] = vi[:N]
# duck music under voice
venv = np.convolve(np.abs(vo), np.ones(4410) / 4410, 'same'); duck = 1 - .45 * np.clip(venv / (venv.max() * .3), 0, 1)
mix = vo * 1.0 / np.abs(vo).max() * .9 + music * duck * .55 + sfx
fade = int(.6 * SR); mix[-fade:] *= np.linspace(1, 0, fade)
mix /= max(1, np.abs(mix).max() / .97)
sf.write('mix2.wav', mix.astype(np.float32), SR)
print('ok', TOTAL)

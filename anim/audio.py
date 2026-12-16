import numpy as np, soundfile as sf, json
SR = 44100
d = json.load(open('lines.json')); TOTAL = d['total'] + 1.2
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
dark_s, dark_e = 27.75, 38.05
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
# whoosh for the shadow peel (~3.0s) and stand (~17.2)
def whoosh(at, dur=.6, vol=.25):
    n = int(dur * SR); x = rng.normal(0, 1, n)
    x = np.convolve(x, np.ones(30) / 30, 'same'); e = np.sin(np.linspace(0, np.pi, n)) ** 2
    add(sfx, x * e * vol, at)
whoosh(2.6); whoosh(17.0)
# thunder at the flashes
L = d['lines']; s9 = L[9]['start'] - .05
for at, vol in [(s9 + 1.4, .9), (s9 + 1.7, .6)]:
    n = int(2.5 * SR); x = rng.normal(0, 1, n); x = np.convolve(x, np.ones(200) / 200, 'same') * 12
    add(sfx, x * env(n, .01, .8) * vol, at)
# power-down clunk
n = int(.5 * SR); tt = np.arange(n) / SR
add(sfx, np.sin(2*np.pi*(120 - 80*tt)*tt) * np.exp(-tt*6) * .4, s9 + 1.75)
# rain bed for shots 3 and 9-10
for a, bb in [(L[3]['start'] - .05, L[4]['start'] - .05), (s9, L[11]['start'] - .05)]:
    n = int((bb - a) * SR); x = rng.normal(0, 1, n); x = x - np.convolve(x, np.ones(8) / 8, 'same')
    e = np.minimum(1, np.minimum(np.arange(n), n - np.arange(n)) / (.2 * SR)); add(sfx, x * e * .05, a)
# shimmer when it glows
s13 = L[13]['start'] - .05
for k, m in enumerate([72, 76, 79, 84, 88, 91]):
    add(sfx, note(mid(m), .8, 'pluck', .09), s13 + k * .12)
add(sfx, note(mid(60), 2.5, 'pad', .1), s13)
voice, vsr = sf.read('../voice/narration.wav')
if voice.ndim > 1: voice = voice.mean(1)
vi = np.interp(np.arange(int(len(voice) * SR / vsr)) / SR, np.arange(len(voice)) / vsr, voice)
vo = np.zeros(N); vo[:min(N, len(vi))] = vi[:N]
# duck music under voice
venv = np.convolve(np.abs(vo), np.ones(4410) / 4410, 'same'); duck = 1 - .45 * np.clip(venv / (venv.max() * .3), 0, 1)
mix = vo * 1.0 / np.abs(vo).max() * .9 + music * duck * .55 + sfx
fade = int(.6 * SR); mix[-fade:] *= np.linspace(1, 0, fade)
mix /= max(1, np.abs(mix).max() / .97)
sf.write('mix.wav', mix.astype(np.float32), SR)
print('ok', TOTAL)

import sys
import numpy as np, soundfile as sf, json
SR = 44100
d = json.load(open(sys.argv[1])); TOTAL = d['total'] + 1.6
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
    i = int(at * SR)
    if i < 0: x = x[-i:]; i = 0
    j = min(N, i + len(x))
    if i < N and j > i: buf[i:j] += x[:j - i]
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
def bwoop(at, f0=900, f1=180, dur=.7, vol=.25):
    n = int(dur * SR); tt = np.arange(n) / SR; f = np.geomspace(f0, f1, n); ph = 2*np.pi*np.cumsum(f)/SR
    add(sfx, np.sin(ph) * np.sin(np.linspace(0, np.pi, n)) * vol, at)
def chime(at, notes=(72, 76, 79, 84, 88, 91), vol=.09):
    for k, m in enumerate(notes): add(sfx, note(mid(m), .8, 'pluck', vol), at + k * .12)
MODE = sys.argv[4]
if MODE == 'p3':
    for i in (1, 3, 4, 10): whoosh(L[i]['start'] - .3)
    chime(L[8]['start']); chime(L[9]['start'] + 1, (76, 79, 84, 88, 91, 96))
    for k in range(10): add(sfx, note(mid(84 + (k % 2) * 5), .12, 'pluck', .05), L[12]['start'] + 1.0 + k * .1)
elif MODE == 'grav':
    bwoop(L[0]['start'] + .6, 300, 900, 1.2, .18)
    for k in range(6): add(sfx, note(mid(88 if k % 2 else 83), .18, 'pluck', .12), L[1]['start'] + k * .22)
    bwoop(L[6]['start'] + .5, 250, 800, 1.0, .2); whoosh(L[7]['start'], 1.2, .3)
    n = int(.5 * SR); tt = np.arange(n) / SR
    add(sfx, np.sin(2*np.pi*(90 - 50*tt)*tt) * np.exp(-tt*8) * .6, L[8]['start'] + .3)
    chime(L[10]['start'] + .2); whoosh(L[12]['start'] - .3)
elif MODE == 'sneeze':
    def pop(at): bwoop(at, 1400, 500, .25, .25); whoosh(at, .35, .2)
    for i, off in [(0, 1.4), (0, 1.6), (1, 1.4), (2, .0), (3, 1.6), (4, .0), (12, 1.05)]: pop(L[i]['start'] - .05 + off)
    for k in range(6): pop(L[7]['start'] - .05 + 1.1 + k * .12)
    d8 = L[9]['start'] - L[8]['start']
    for k in range(7):
        for c in range(3): pop(L[8]['start'] - .05 + ((c - k * .37) % 1 + 0.75 / 1) / 2.2 + 0)
    pop(L[9]['start'] - .05); pop(L[9]['start'] - .05 + (L[10]['start'] - L[9]['start']) / 2)
elif MODE == 'pets':
    for i in (0, 4): whoosh(L[i]['start'] - .3)
    chime(L[4]['start'] + .8, (84, 88, 91), .08)
    a0, b0 = L[9]['start'] + .4, L[12]['start']
    n = int((b0 - a0) * SR); x = rng.normal(0, 1, n); x = np.convolve(x, np.ones(400) / 400, 'same') * 14
    add(sfx, x * np.minimum(1, np.arange(n) / (.5 * SR)) * .5, a0)
    bwoop(L[10]['start'], 120, 400, 2.4, .25); bwoop(L[11]['start'], 150, 600, 1.5, .3)
    chime(L[13]['start'])
elif MODE == 'yawn':
    def S(i): return L[i]['start'] - .05
    def D(i): return (L[i + 1]['start'] if i + 1 < len(L) else TOTAL) - L[i]['start']
    def yawn(at, dur=.8, vol=.16): bwoop(at, 520, 210, dur, vol)
    def thud(at, vol=.45):
        n = int(.3 * SR); tt = np.arange(n) / SR; add(sfx, np.sin(2*np.pi*(70 - 30*tt)*tt) * np.exp(-tt*14) * vol, at)
    def bang(at, vol=.22):
        n = int(.5 * SR); x = rng.normal(0, 1, n) * np.exp(-np.arange(n) / (SR * .09)); add(sfx, x * vol, at)
        for k in range(5): add(sfx, note(mid(96 + (k % 3) * 2), .08, 'pluck', .025), at + .15 + k * .05)
    yawn(S(0) + D(0) * .08); thud(S(0) + D(0) * .55)
    yawn(S(1) + D(1) * .03)
    for i in range(6): thud(S(1) + D(1) * (.5 + i * .06), .3)
    yawn(S(2) + D(2) * .03); whoosh(S(2) + D(2) * .4, .5, .15)
    chime(S(3) + D(3) * .2, (72, 76, 79), .08)
    yawn(S(5)); yawn(S(5) + .15, .7, .1)
    chime(S(6) + .6, (84, 88, 91), .08)
    tb = S(7)
    while tb < S(13): bang(tb + .1); tb += .55
    yawn(S(8) + D(8) * .2, .7, .12)
    bwoop(S(9), 560, 150, S(11) - S(9), .2)
    thud(S(11) + .1, .35)
    yawn(S(13) + D(13) * .05, .9, .16); chime(S(13) + D(13) * .7)
elif MODE == 'clap':
    def S(i): return L[i]['start'] - .05
    def D(i): return (L[i + 1]['start'] if i + 1 < len(L) else TOTAL) - L[i]['start']
    def P(i, f): return S(i) + D(i) * f
    def clap(at, vol=.35):
        n = int(.09 * SR); x = rng.normal(0, 1, n); x = np.diff(np.concatenate([[0], x])) * np.exp(-np.arange(n) / (SR * .012)); add(sfx, x * vol, at)
    def snap(at, vol=.4):
        n = int(.05 * SR); x = rng.normal(0, 1, n) * np.exp(-np.arange(n) / (SR * .004)); add(sfx, np.diff(np.concatenate([[0], x])) * vol, at)
        add(sfx, note(mid(100), .1, 'pluck', .05), at)
    for i, f in [(0, .5), (1, .4), (2, .42), (3, .38), (4, .26), (4, .4)]: clap(P(i, f) - .03)
    bwoop(P(0, .5), 700, 140, .8, .2); chime(P(1, .4), (72, 76, 79, 84), .08)
    bwoop(P(2, .44), 600, 160, .6, .15); bwoop(P(3, .4), 600, 160, .6, .15); bwoop(P(4, .41), 500, 120, .9, .2)
    k = P(5, .3)
    while k < S(6): clap(k, .25); k += 1 / 7
    chime(P(6, .3), (72, 76, 79), .08)
    snap(P(8, .55)); chime(P(8, .6), (84, 88, 91), .08)
    for i, nsn in [(9, 1), (10, 2), (11, 3)]:
        for j in range(nsn): snap(S(i) + .05 + j * .18)
        chime(S(i) + .1 + nsn * .18, (76, 79, 84, 88), .07)
    whoosh(S(12) - .2, .5, .15); chime(P(13, .6), (84, 79, 76, 72), .08)
elif MODE == 'hiccup':
    def S(i): return L[i]['start'] - .05
    def D(i): return (L[i + 1]['start'] if i + 1 < len(L) else TOTAL) - L[i]['start']
    def P(i, f): return S(i) + D(i) * f
    def hic(at, vol=.22):
        bwoop(at, 380, 1100, .12, vol)
        n = int(.06 * SR); add(sfx, rng.normal(0, 1, n) * np.exp(-np.arange(n) / (SR * .01)) * .08, at)
    def grow(at, dur=.5, vol=.15): bwoop(at + .08, 200, 520, dur, vol)
    for i, f, g in [(0, .55, .4), (1, .08, .4), (1, .55, .6), (2, .3, .3), (6, .6, .3), (7, .1, .6), (8, .08, 1.0)]:
        hic(P(i, f)); grow(P(i, f), g)
    whoosh(P(2, .42), .8, .25); grow(P(2, .42), 1.0, .18)
    whoosh(S(3), .7, .3)
    bwoop(P(4, .5), 900, 200, .5, .2); whoosh(P(4, .5), .4, .2)
    whoosh(P(5, .38), .3, .2); bwoop(P(5, .5), 1000, 160, .8, .25)
    for k in range(3): chime(P(9, .02 + k * .33), (79 + k * 2, 83 + k * 2, 86 + k * 2), .06)
    chime(P(11, .58), (72, 68, 65), .1)
    bwoop(P(12, .05), 1200, 120, 1.2, .25); add(sfx, note(mid(96), .15, 'pluck', .08), P(12, .45))
    chime(P(13, .35), (84, 79, 76, 72), .08)
elif MODE == 'rain':
    def S(i): return L[i]['start'] - .05
    def D(i): return (L[i + 1]['start'] if i + 1 < len(L) else TOTAL) - L[i]['start']
    def P(i, f): return S(i) + D(i) * f
    def rainn(a, b, vol=.12, fade=.4):
        n = int((b - a) * SR)
        if n <= 0: return
        x = rng.normal(0, 1, n); x = x - np.convolve(x, np.ones(8) / 8, 'same')
        e = np.minimum(1, np.minimum(np.arange(n), n - np.arange(n)) / (fade * SR)); add(sfx, x * e * vol, a)
    def thunder(at, vol=.5):
        n = int(1.6 * SR); x = np.convolve(rng.normal(0, 1, n), np.ones(250) / 250, 'same') * 12
        add(sfx, x * np.exp(-np.arange(n) / (SR * .45)) * vol, at)
    def offkey(at, dur, sp=.22, vol=.06, bad=1.0):
        k = 0
        while k * sp < dur:
            m = 67 + [0, 4, 7, 5, 2][k % 5] + rng.normal(0, .8 * bad); add(sfx, note(mid(m), sp * .9, 'pluck', vol), at + k * sp); k += 1
    offkey(P(0, .02), D(0) * .9, .2, .05, .6); rainn(P(0, .35), S(1), .07)
    for k in range(6): add(sfx, note(mid(79 + [0, 4, 7, 12, 7, 4][k]), .3, 'pluck', .05), P(1, .05) + k * .28)
    chime(P(1, .45), (84, 88, 91, 96), .08)
    offkey(P(2, .02), D(2) * .95, .14, .07, 3); rainn(P(2, .1), S(3), .14); thunder(P(2, .5)); thunder(P(2, .62), .3)
    offkey(S(3), D(3) * .9, .14, .05, 3); rainn(S(3), S(4), .1)
    offkey(P(6, .02), D(6) * .5, .12, .07, 4)
    for k in range(4): add(sfx, note(mid(96), .08, 'pluck', .05), P(6, .62) + k * .35)
    whoosh(S(8) - .2, .5, .15)
    bwoop(P(9, .05), 200, 520, D(9) * .9, .14)
    offkey(S(10), D(10), .12, .08, 5); rainn(S(10), P(11, .95), .18); thunder(P(10, .15), .6); thunder(P(10, .55), .4); thunder(P(10, .8), .3)
    bwoop(P(11, .02), 150, 400, D(11) * .3, .12); whoosh(P(11, .32), .8, .25); whoosh(P(11, .62), 1.0, .3)
    chime(P(12, .1), (72, 76, 79), .07)
    bwoop(P(13, .3), 300, 260, .5, .12); chime(P(13, .55), (84, 79, 76, 72), .08)
elif MODE == 'float':
    def S(i): return L[i]['start'] - .05
    def D(i): return (L[i + 1]['start'] if i + 1 < len(L) else TOTAL) - L[i]['start']
    def P(i, f): return S(i) + D(i) * f
    def rise(at, dur=.9, vol=.14): bwoop(at, 260, 900, dur, vol); chime(at + dur * .6, (84, 88, 91), .05)
    def thud(at, vol=.6):
        n = int(.5 * SR); tt = np.arange(n) / SR
        add(sfx, np.sin(2*np.pi*(90 - 50*tt)*tt) * np.exp(-tt*8) * vol, at)
    rise(P(0, .3), 1.2); rise(P(1, .35), .6)
    rise(P(2, .05), .8, .08)
    for k in range(3): bwoop(P(3, .1) + k * .4, 300, 220, .2, .12)
    chime(P(4, .2), (72, 76, 79, 84), .07)
    for f in (0, .3, .6): add(sfx, note(mid(84 + f * 10), .25, 'pluck', .1), P(5, f)); whoosh(P(5, f), .3, .12)
    rise(P(5, .25), 1.6, .1)
    thud(P(6, .12), .45); whoosh(P(6, .12), 1.2, .35); bwoop(P(6, .12), 200, 1400, 1.3, .18)
    whoosh(P(7, .0), 1.5, .3); whoosh(P(7, .5), 1.0, .2)
    whoosh(S(8) - .1, .4, .12)
    bwoop(P(9, .25), 700, 650, .25, .15)
    bwoop(P(10, .0), 1400, 200, D(10) * .4, .22); whoosh(P(10, .0), D(10) * .42, .3); thud(P(10, .42), .8)
    chime(P(11, .4), (76, 79, 84), .07); rise(P(11, .75), 1.0, .1)
    rise(P(12, .0), D(12) * 1.1, .16); whoosh(P(12, .2), 1.0, .2)
    chime(P(13, .55), (84, 79, 76, 72), .08)
elif MODE == 'glow':
    def S(i): return L[i]['start'] - .05
    def D(i): return (L[i + 1]['start'] if i + 1 < len(L) else TOTAL) - L[i]['start']
    def P(i, f): return S(i) + D(i) * f
    def thud(at, vol=.6):
        n = int(.5 * SR); tt = np.arange(n) / SR
        add(sfx, np.sin(2*np.pi*(90 - 50*tt)*tt) * np.exp(-tt*8) * vol, at)
    def shine(at, vol=.07): bwoop(at, 400, 1200, .7, vol * 1.6); chime(at + .3, (84, 88, 91, 96), vol)
    def crickets(at, dur, vol=.05):
        k = 0
        while k * .5 < dur:
            for j in range(3): add(sfx, note(4200, .03, 'pluck', vol), at + k * .5 + j * .06)
            k += 1
    def cluck(at, n=6, vol=.08):
        for k in range(n): bwoop(at + k * .28, 700, 380, .12, vol)
    shine(P(0, .3))
    add(sfx, note(mid(91), .3, 'pluck', .06), P(1, .08)); shine(P(1, .48), .09); whoosh(P(1, .5), .8, .15)
    shine(P(2, .1), .05)
    for k in range(2): bwoop(P(3, .45) + k * .35, 320, 240, .25, .1)
    bwoop(P(4, .5), 900, 80, .9, .22); thud(P(4, .5), .5)
    add(sfx, note(mid(60), .4, 'pluck', .08), P(5, .55)); add(sfx, note(mid(64), .4, 'pluck', .08), P(5, .7))
    crickets(P(6, .05), D(6) * .95)
    for k in range(10): add(sfx, note(mid(84 + (k % 3) * 3), .08, 'pluck', .06), P(7, .02) + k * .09)
    shine(P(7, .35), .1); whoosh(P(7, .35), 1.0, .2)
    bwoop(P(8, .1), 500, 300, .5, .1); whoosh(P(8, .55), .4, .12)
    cluck(P(9, .1), 7)
    shine(P(10, .25), .1)
    whoosh(P(11, .0), 1.6, .3); bwoop(P(11, .0), 300, 1600, 1.4, .16); chime(P(11, .45), (72, 76, 79, 84, 88, 91, 96), .08)
    for k in range(4): add(sfx, note(1760, .12, 'pluck', .07), P(12, .05) + k * .25)
    thud(P(13, .55), .4); cluck(P(13, .1), 5, .06); chime(P(13, .75), (84, 79, 76, 72), .08)
elif MODE == 'stone':
    def S(i): return L[i]['start'] - .05
    def D(i): return (L[i + 1]['start'] if i + 1 < len(L) else TOTAL) - L[i]['start']
    def P(i, f): return S(i) + D(i) * f
    def grind(at, dur=.45, vol=.3):
        n = int(dur * SR); x = rng.normal(0, 1, n); x = np.convolve(x, np.ones(60) / 60, 'same') * 6
        add(sfx, x * np.exp(-np.arange(n) / (dur * .5 * SR)) * vol, at)
        nn = int(.4 * SR); tt = np.arange(nn) / SR
        add(sfx, np.sin(2*np.pi*(70 - 30*tt)*tt) * np.exp(-tt*9) * vol * 1.3, at)
    def crack(at, vol=.3):
        for k in range(3):
            n = int(.05 * SR); add(sfx, rng.normal(0, 1, n) * np.exp(-np.arange(n) / (SR * .01)) * vol, at + k * .07)
    def sigh(at, vol=.12): bwoop(at, 420, 180, .8, vol)
    def splash(at, vol=.5):
        n = int(1.6 * SR); x = rng.normal(0, 1, n); x = np.convolve(x, np.ones(8) / 8, 'same')
        add(sfx, x * np.exp(-np.arange(n) / (.45 * SR)) * vol, at)
        nn = int(.5 * SR); tt = np.arange(nn) / SR
        add(sfx, np.sin(2*np.pi*(80 - 40*tt)*tt) * np.exp(-tt*7) * .7, at)
    grind(P(0, .4), .4, .2)
    sigh(P(1, .1)); grind(P(1, .45))
    grind(P(2, .4), .5, .25)
    for k in range(3): add(sfx, note(mid(84), .06, 'pluck', .05), P(3, .1) + k * .12)
    bwoop(P(3, .45), 600, 900, .3, .1)
    for k in range(8): add(sfx, note(mid(72 + [0, 4, 7, 12][k % 4]), .12, 'pluck', .07), P(4, .45) + k * .06)
    crack(P(4, .5), .2)
    for k in range(5): grind(P(6, .22 + k * .12), .35, .18)
    sigh(P(7, .3)); grind(P(7, .42), .5, .3)
    for k in range(6): add(sfx, note(mid(76 + k * 2), .1, 'pluck', .06), P(8, .05) + k * .2)
    bwoop(P(8, .85), 300, 700, .3, .12)
    whoosh(P(9, .05), 1.0, .25); bwoop(P(9, .05), 500, 1200, .5, .12); bwoop(P(9, .3), 1200, 250, .6, .15); splash(P(9, .55))
    for k in range(4): crack(P(10, .15 + k * .07), .22)
    chime(P(10, .45))
    bwoop(P(11, .3), 500, 300, .6, .1)
    grind(P(12, .05), .3, .15)
    thud_n = int(.4 * SR); tt = np.arange(thud_n) / SR
    add(sfx, np.sin(2*np.pi*(90 - 50*tt)*tt) * np.exp(-tt*8) * .5, P(13, .1))
    chime(P(13, .65), (84, 79, 76, 72), .08)
elif MODE == 'late':
    def S(i): return L[i]['start'] - .05
    def D(i): return (L[i + 1]['start'] if i + 1 < len(L) else TOTAL) - L[i]['start']
    def P(i, f): return S(i) + D(i) * f
    def vanish(at, vol=.2): whoosh(at, .4, vol); bwoop(at, 1500, 300, .45, vol * .8); chime(at + .15, (91, 88, 84), .05)
    def tick(at, n=4, vol=.07):
        for k in range(n): add(sfx, note(mid(96 if k % 2 else 91), .05, 'pluck', vol), at + k * .25)
    def bonk(at, vol=.4):
        nn = int(.3 * SR); tt = np.arange(nn) / SR
        add(sfx, np.sin(2*np.pi*(320 - 200*tt)*tt) * np.exp(-tt*14) * vol, at); chime(at + .1, (84, 88, 84, 88), .05)
    def munch(at, vol=.12):
        n = int(.08 * SR); add(sfx, np.convolve(rng.normal(0, 1, n), np.ones(20) / 20, 'same') * 5 * np.exp(-np.arange(n) / (SR * .03)) * vol, at)
    tick(P(0, .05), 3); vanish(P(0, .48))
    vanish(P(1, .28))
    bonk(P(3, .45))
    tick(P(4, .05), 4); vanish(P(4, .53))
    for k in range(6): bwoop(P(5, .15) + k * .3, 260, 180, .2, .1)
    vanish(P(6, .23))
    for k in range(5): add(sfx, note(mid(72 + [0, 4, 7, 12, 7][k]), .14, 'pluck', .06), P(7, .1) + k * .18)
    for k in range(4): munch(P(8, .18 + k * .14))
    bwoop(P(8, .8), 600, 300, .4, .12)
    tick(P(9, .05), 4); vanish(P(9, .4)); chime(P(9, .6))
    for k in range(4): add(sfx, note(mid(67 - k * 3), .12, 'pluck', .05), P(10, .05) + k * .25)
    bwoop(P(11, .55), 400, 900, .25, .15)
    bwoop(P(12, .3), 700, 200, .5, .12)
    nn = int(.4 * SR); tt = np.arange(nn) / SR
    add(sfx, np.sin(2*np.pi*(90 - 50*tt)*tt) * np.exp(-tt*8) * .5, P(13, .05))
    chime(P(13, .45), (84, 79, 76, 72), .08)
elif MODE == 'veggie':
    def S(i): return L[i]['start'] - .05
    def D(i): return (L[i + 1]['start'] if i + 1 < len(L) else TOTAL) - L[i]['start']
    def P(i, f): return S(i) + D(i) * f
    def munch(at, n=3, vol=.13):
        for k in range(n):
            m = int(.08 * SR); add(sfx, np.convolve(rng.normal(0, 1, m), np.ones(20) / 20, 'same') * 5 * np.exp(-np.arange(m) / (SR * .03)) * vol, at + k * .14)
    def power(at, vol=.14): bwoop(at, 260, 900, .6, vol); chime(at + .35, (84, 88, 91), .05)
    def thud(at, vol=.6):
        nn = int(.5 * SR); tt = np.arange(nn) / SR
        add(sfx, np.sin(2*np.pi*(90 - 50*tt)*tt) * np.exp(-tt*8) * vol, at)
    def woof(at, vol=.2): bwoop(at, 520, 260, .16, vol); bwoop(at + .22, 540, 250, .16, vol)
    munch(P(0, .05), 4); power(P(0, .45))
    munch(P(1, .02), 3); power(P(1, .3)); whoosh(P(1, .32), .5, .2)
    for k in range(4): thud(P(2, .1 + k * .2), .15)
    munch(P(3, .05), 3); power(P(3, .36)); bwoop(P(3, .4), 120, 260, 1.0, .2)
    whoosh(P(4, .05), .7, .3); thud(P(4, .55), .8)
    bwoop(P(5, .5), 500, 250, .6, .12)
    for k in range(3): bwoop(P(6, .1 + k * .15), 200, 160, .12, .08)
    thud(P(6, .65), .35)
    for k in range(3): add(sfx, note(mid(76 - k * 2), .1, 'pluck', .04), P(7, .1) + k * .3)
    whoosh(P(7, .5), .4, .12); munch(P(7, .8), 2)
    power(P(8, .15), .18); bwoop(P(8, .2), 150, 500, .9, .2); woof(P(8, .7), .25)
    woof(P(9, .02)); whoosh(P(9, .05), D(9) * .9, .35)
    bwoop(P(10, .1), 700, 300, .5, .1)
    munch(P(11, .32), 4); power(P(11, .55), .18)
    for k in range(6): thud(P(12, .05 + k * .15), .15)
    chime(P(12, .6), (84, 79, 76, 72), .08)
else:
    st = [(0, .8), (1, .7), (3, .9), (6, -.2), (11, .1), (12, .1)]
    for i, off in st: bwoop(L[i]['start'] + off)
    bwoop(L[7]['start'] + .6, 180, 700, .6, .2)
    chime(L[13]['start'] + .9, (84, 79, 76, 72), .1)
    for i in (5, 8): whoosh(L[i]['start'] - .3)
voice, vsr = sf.read(sys.argv[2])
if voice.ndim > 1: voice = voice.mean(1)
vi = np.interp(np.arange(int(len(voice) * SR / vsr)) / SR, np.arange(len(voice)) / vsr, voice)
vo = np.zeros(N); vo[:min(N, len(vi))] = vi[:N]
# duck music under voice
venv = np.convolve(np.abs(vo), np.ones(4410) / 4410, 'same'); duck = 1 - .45 * np.clip(venv / (venv.max() * .3), 0, 1)
mix = vo * 1.0 / np.abs(vo).max() * .9 + music * duck * .55 + sfx
fade = int(.6 * SR); mix[-fade:] *= np.linspace(1, 0, fade)
mix /= max(1, np.abs(mix).max() / .97)
sf.write(sys.argv[3], mix.astype(np.float32), SR)
print('ok', TOTAL)

import json, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

LINES = [l.strip() for l in open(sys.argv[2]).read().splitlines() if l.strip()]

PAUSES = set(int(x) for x in (sys.argv[4].split(',') if len(sys.argv) > 4 else []))
k = Kokoro("kokoro.onnx", "voices.bin")
voice = sys.argv[1] if len(sys.argv) > 1 else "am_michael"
sr = 24000
out, meta, t = [], [], 0.0
gap = 0.18
for i, line in enumerate(LINES):
    a, sr = k.create(line, voice=voice, speed=1.08, lang="en-us")
    # trim silence
    thr = 0.01
    idx = np.where(np.abs(a) > thr)[0]
    a = a[max(idx[0] - 600, 0): idx[-1] + 1200]
    d = len(a) / sr
    meta.append({"i": i, "text": line, "start": t, "dur": d})
    out.append(a)
    pause = 0.45 if line.endswith('?') or i in PAUSES else gap
    out.append(np.zeros(int(pause * sr), dtype=a.dtype))
    t += d + pause
audio = np.concatenate(out)
sf.write(sys.argv[3]+".wav", audio, sr)
json.dump({"total": t, "lines": meta}, open(sys.argv[3]+".json", "w"), indent=1)
print(voice, round(t, 2))

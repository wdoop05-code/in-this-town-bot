import json, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

LINES = [
    "In this town, shadows come alive.",
    "On your tenth birthday, your shadow peels right off the ground.",
    "Kevin's shadow does his homework every single night.",
    "Linda's shadow walks her dog in the rain.",
    "And Grandma's shadow does her push-ups while she naps.",
    "So on my birthday, I waited by the window.",
    "My shadow stood up, stretched... and lay back down.",
    "It wouldn't fetch snacks. It wouldn't clean my room.",
    "It just slept on the couch. All day long.",
    "Then a giant storm knocked out the whole town's power.",
    "With no light, every shadow in town vanished.",
    "Every shadow... except mine. Still snoring on the couch.",
    "Turns out, it wasn't lazy at all.",
    "It was saving its energy for the dark.",
    "Now it lights up the whole town at night.",
    "And yeah... it still sleeps all day.",
]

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
    pause = 0.45 if i in (0, 4, 8, 11, 13) else gap
    out.append(np.zeros(int(pause * sr), dtype=a.dtype))
    t += d + pause
audio = np.concatenate(out)
sf.write("narration.wav", audio, sr)
json.dump({"total": t, "lines": meta}, open("lines.json", "w"), indent=1)
print(voice, round(t, 2))

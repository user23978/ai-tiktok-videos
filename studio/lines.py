# usage: python3 lines.py lines.json out_dir   -> voice.wav + phrases.json (start/end seconds per line)
import sys, json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
L = json.load(open(sys.argv[1])); out = sys.argv[2]
k = Kokoro("/home/claude/tts/kokoro-v1.0.onnx", "/home/claude/tts/voices-v1.0.bin")
sr = 24000; t = 0.25; parts = [np.zeros(int(sr * t))]; ph = []
for item in L["lines"]:
    a, r = k.create(item["say"], voice=L.get("voice", "am_adam"), speed=L.get("speed", 1.05), lang="en-us")
    # trim leading/trailing silence
    nz = np.where(np.abs(a) > 0.01)[0]; a = a[max(0, nz[0] - 600): nz[-1] + 1200]
    ph.append({"say": item["say"], "a": round(t, 3), "b": round(t + len(a) / sr, 3)})
    gap = item.get("gap", 0.3); parts += [a, np.zeros(int(sr * gap))]; t += len(a) / sr + gap
parts.append(np.zeros(int(sr * 0.5))); v = np.concatenate(parts)
sf.write(f"{out}/voice.wav", v, sr); json.dump({"dur": round(len(v) / sr, 3), "frames": round(len(v) / sr * 30), "phrases": ph}, open(f"{out}/phrases.json", "w"), indent=1)
print(json.dumps(ph, indent=0), round(len(v) / sr, 2))

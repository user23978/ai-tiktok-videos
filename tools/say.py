import sys, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro("/home/claude/tts/kokoro-v1.0.onnx", "/home/claude/tts/voices-v1.0.bin")
voice, speed, text, out = sys.argv[1], float(sys.argv[2]), sys.argv[3], sys.argv[4]
s, sr = k.create(text, voice=voice, speed=speed, lang="en-us")
sf.write(out, s, sr)
print(out, round(len(s)/sr, 2))

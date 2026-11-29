#!/usr/bin/env python3
"""Lock the music bed and SFX to 50 % of the voice level and write mix_raw.wav.

Usage: python3 mix.py voice.mp3 music.wav sfx.wav [--ratio 0.5] [--out mix_raw.wav]

Why: the brief is "music and SFX at half the voice level", and a measured ratio is the only way to
keep that true for every voice. Levels are RMS over speech only (gated: 50 ms blocks quieter than
-40 dBFS are ignored, so pauses don't drag the voice level down). Each stem gets ONE linear gain.
No ducking, no compression, no tanh. SFX peaks are also capped at 0.7x the voice peak so a hit
cannot poke out over the narration; if the cap bites, SFX end up below 50 %, never above.
"""
import sys, subprocess, wave
import numpy as np

SR = 48000

def load(path, n=None):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).copy()
    if n is not None:
        out = np.zeros(n, np.float32); out[:min(n, len(x))] = x[:n]; x = out
    return x

def gated_rms(x, thresh_db=-40.0, block=int(0.05 * SR)):
    m = len(x) // block
    if m == 0: return float(np.sqrt(np.mean(x ** 2)) + 1e-12)
    b = x[:m * block].reshape(m, block)
    r = np.sqrt(np.mean(b ** 2, axis=1))
    keep = r > 10 ** (thresh_db / 20)
    if not keep.any(): keep = r > 0
    return float(np.sqrt(np.mean(r[keep] ** 2)) + 1e-12)

def db(v): return 20 * np.log10(max(v, 1e-12))

def main():
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    opt = {sys.argv[i]: sys.argv[i + 1] for i in range(1, len(sys.argv) - 1) if sys.argv[i].startswith("--")}
    voice_p, music_p, sfx_p = a[:3]
    ratio = float(opt.get("--ratio", 0.5)); out = opt.get("--out", "mix_raw.wav")
    voice = load(voice_p); N = len(voice)
    music = load(music_p, N); sfx = load(sfx_p, N)
    vr = gated_rms(voice); vp = float(np.abs(voice).max())
    # music: exact ratio of the voice's gated RMS (measured over the bed's own active part)
    _mr = gated_rms(music, -50); mg = ratio * vr / _mr if _mr > 1e-9 else 0.0
    # sfx: same rule on active samples, then cap peaks at 0.7x the voice peak
    active = np.abs(sfx) > 1e-4
    sr_ = float(np.sqrt(np.mean(sfx[active] ** 2))) if active.any() else 1.0
    sg = ratio * vr / sr_
    peak = float(np.abs(sfx).max()) * sg
    capped = peak > 0.7 * vp
    if capped: sg *= 0.7 * vp / peak
    mix = voice + music * mg + sfx * sg
    pk = float(np.abs(mix).max())
    if pk > 0.98: mix *= 0.98 / pk           # one linear trim, same gain on everything, keeps ratios
    fade = int(0.04 * SR); mix[-fade:] *= np.linspace(1, 0, fade)
    with wave.open(out, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
    t = pk if pk <= 0.98 else 0.98
    scale = 0.98 / pk if pk > 0.98 else 1.0
    print(f"voice  gated RMS {db(vr*scale):6.1f} dBFS  peak {db(vp*scale):6.1f}")
    print(f"music  gated RMS {db(gated_rms(music*mg)*scale):6.1f} dBFS  = {db(gated_rms(music*mg)/vr):+.1f} dB vs voice (target {db(ratio):+.1f})")
    print(f"sfx    active RMS {db(float(np.sqrt(np.mean((sfx*sg)[active]**2)))*scale if active.any() else 0):6.1f} dBFS  = {db((float(np.sqrt(np.mean((sfx*sg)[active]**2))) if active.any() else 1e-12)/vr):+.1f} dB vs voice{'  (peak-capped)' if capped else ''}")
    print(f"wrote {out}  {N/SR:.2f} s")

main()

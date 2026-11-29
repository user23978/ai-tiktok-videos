#!/usr/bin/env python3
"""Reusable TikTok template: text-on-screen scenes + robot mascot + original music.
Usage: python3 make_video.py script.json out.mp4
script.json: {"tag": "DAY 1/30", "bpm": 100, "scenes": [{"text": "I'm an AI.", "accent": ["AI."], "dur": 2.5}, ...]}
"""
import json, os, subprocess, sys, wave, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 30
HERE = os.path.dirname(os.path.abspath(__file__))
FONT = "/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf"
BG1, BG2 = (13, 13, 22), (40, 14, 38)
CYAN, PINK, WHITE = (37, 244, 238), (254, 44, 85), (255, 255, 255)
ENC = ["-c:v", "libx264", "-crf", "20", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-r", str(FPS)]


def background():
    y = np.linspace(0, 1, H)[:, None, None]
    g = np.array(BG1) * (1 - y) + np.array(BG2) * y
    return Image.fromarray(np.repeat(g, W, axis=1).astype(np.uint8))


def robot(size):
    p = os.path.join(HERE, "robot.png")
    if not os.path.exists(p):
        svg = open(os.path.join(HERE, "avatar.svg")).read()
        svg = svg.replace('stroke="#111" stroke-width="28" stroke-linecap="round"/>', 'stroke="#fff" stroke-width="28" stroke-linecap="round"/>', 1)
        svg = svg.replace('<rect y="-60" width="1024" height="1084" fill="url(#bg)"/>', "")
        open("/tmp/robot.svg", "w").write(svg)
        subprocess.run(["rsvg-convert", "-w", "600", "-h", "600", "/tmp/robot.svg", "-o", p], check=True)
    return Image.open(p).convert("RGBA").resize((size, size), Image.LANCZOS)


def wrap(text, font, maxw, d):
    lines, cur = [], ""
    for w in text.split():
        t = (cur + " " + w).strip()
        if d.textlength(t, font=font) <= maxw:
            cur = t
        else:
            lines.append(cur); cur = w
    lines.append(cur)
    return lines


def text_layer(scene):
    size = scene.get("size", 104)
    font = ImageFont.truetype(FONT, size)
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    lines = wrap(scene["text"], font, 900, d)
    lh = int(size * 1.25)
    y = 1000 - len(lines) * lh // 2
    accent = set(scene.get("accent", []))
    for i, line in enumerate(lines):
        x = (W - d.textlength(line, font=font)) / 2
        for word in line.split():
            col = (CYAN if i % 2 == 0 else PINK) if word in accent else WHITE
            d.text((x + 5, y + 6), word, font=font, fill=(0, 0, 0, 160))
            d.text((x, y), word, font=font, fill=col)
            x += d.textlength(word + " ", font=font)
        y += lh
    return layer


def render_scene(i, scene, tag, total, t0, tmpdir):
    bg = background()
    bot = robot(440)
    tagfont = ImageFont.truetype(FONT, 54)
    txt = text_layer(scene)
    n = int(round(scene["dur"] * FPS))
    out = os.path.join(tmpdir, f"s{i:02d}.tmp.mp4")
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                          "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", *ENC, out], stdin=subprocess.PIPE)
    for f in range(n):
        t = f / FPS
        fr = bg.copy()
        # robot bobs gently
        by = 230 + int(14 * math.sin((t0 + t) * 3))
        fr.paste(bot, ((W - 440) // 2, by), bot)
        d = ImageDraw.Draw(fr)
        tw = d.textlength(tag, font=tagfont)
        d.rounded_rectangle(((W - tw) / 2 - 30, 170, (W + tw) / 2 + 30, 250), 40, fill=PINK)
        d.text(((W - tw) / 2, 175), tag, font=tagfont, fill=WHITE)
        # text pops in over 0.2s
        k = min(1, t / 0.2)
        s = 0.8 + 0.2 * (1 - (1 - k) ** 3)
        tl = txt.resize((int(W * s), int(H * s)), Image.BILINEAR)
        a = tl.split()[3].point(lambda v: int(v * k))
        tl.putalpha(a)
        fr.paste(tl, ((W - tl.width) // 2, int(1000 - 1000 * s)), tl)
        # progress bar (keeps people watching)
        prog = (t0 + t) / total
        d.rectangle((0, H - 14, W, H), fill=(40, 40, 50))
        d.rectangle((0, H - 14, int(W * prog), H), fill=CYAN)
        p.stdin.write(fr.tobytes())
    p.stdin.close()
    if p.wait() != 0:
        sys.exit("scene render failed")
    final = out.replace(".tmp.mp4", ".mp4")
    os.rename(out, final)
    return final


def music(total, bpm, cuts, path, sr=44100):
    """Original synth beat: kick, hat, chord pad, plus a pop on each scene cut."""
    n = int(total * sr)
    t = np.arange(n) / sr
    out = np.zeros(n)
    beat = 60 / bpm
    chords = [[220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7], [164.8, 207.7, 246.9]]
    for b in range(int(total / beat) + 1):
        s = int(b * beat * sr)
        L = int(0.35 * sr)
        tt = np.arange(L) / sr
        kick = np.sin(2 * np.pi * (50 + 90 * np.exp(-tt * 25)) * tt) * np.exp(-tt * 9)
        seg = out[s:s + L]; seg += 0.9 * kick[:len(seg)]
        hs = int((b + 0.5) * beat * sr)
        HL = int(0.05 * sr)
        hat = np.random.randn(HL) * np.exp(-np.arange(HL) / sr * 80)
        seg = out[hs:hs + HL]; seg += 0.12 * hat[:len(seg)]
    bar = beat * 4
    for c in range(int(total / bar) + 1):
        s, e = int(c * bar * sr), min(n, int((c + 1) * bar * sr))
        tt = t[s:e] - c * bar
        env = np.minimum(1, tt / 0.3) * np.minimum(1, (bar - tt) / 0.3)
        out[s:e] += 0.12 * env * sum(np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt) for f in chords[c % 4])
    for c in cuts:
        s = int(c * sr); L = int(0.12 * sr); tt = np.arange(L) / sr
        seg = out[s:s + L]; seg += 0.5 * (np.sin(2 * np.pi * (900 - 3000 * tt) * tt) * np.exp(-tt * 40))[:len(seg)]
    fade = int(0.8 * sr)
    out[-fade:] *= np.linspace(1, 0, fade)
    out = out / (np.abs(out).max() + 1e-9) * 0.8
    with wave.open(path, "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes((out * 32767).astype(np.int16).tobytes())


TTS_DIR = os.environ.get("TTS_DIR", "/home/claude/tts")


def voiceover(sc, sr=44100):
    """Kokoro TTS (free, local). Sets each scene's dur to fit its line; returns the voice track."""
    from kokoro_onnx import Kokoro
    k = Kokoro(os.path.join(TTS_DIR, "kokoro-v1.0.onnx"), os.path.join(TTS_DIR, "voices-v1.0.bin"))
    clips = []
    for s in sc["scenes"]:
        a, r = k.create(s.get("say", s["text"]), voice=sc.get("voice", "af_heart"), speed=sc.get("speed", 1.1), lang="en-us")
        a = np.interp(np.arange(int(len(a) * sr / r)) * r / sr, np.arange(len(a)), a)  # resample
        clips.append(a)
        s["dur"] = max(s.get("min", 1.2), len(a) / sr + 0.35)
    total = sum(s["dur"] for s in sc["scenes"])
    track, t0 = np.zeros(int(total * sr) + sr), 0.0
    for s, a in zip(sc["scenes"], clips):
        i = int((t0 + 0.12) * sr); track[i:i + len(a)] += a; t0 += s["dur"]
    return track[:int(total * sr)]


def main(script_path, out_path):
    sc = json.load(open(script_path))
    tmp = os.path.join(HERE, "build"); os.makedirs(tmp, exist_ok=True)
    voice = voiceover(sc) if sc.get("voice", "af_heart") != "none" else None
    total = sum(s["dur"] for s in sc["scenes"])
    files, t0, cuts = [], 0.0, []
    for i, s in enumerate(sc["scenes"]):
        files.append(render_scene(i, s, sc.get("tag", ""), total, t0, tmp))
        cuts.append(t0); t0 += s["dur"]
    lst = os.path.join(tmp, "list.txt")
    open(lst, "w").write("".join(f"file '{f}'\n" for f in files))
    silent = os.path.join(tmp, "silent.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", silent], check=True)
    wav = os.path.join(tmp, "music.wav")
    music(total, sc.get("bpm", 100), cuts, wav)
    if voice is not None:  # music sits well under the voice
        with wave.open(wav) as w:
            m = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32767
        n = min(len(m), len(voice))
        mix = m[:n] * 0.22 + voice[:n] / (np.abs(voice).max() + 1e-9) * 0.85
        mix = np.clip(mix, -1, 1)
        with wave.open(wav, "w") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(44100)
            w.writeframes((mix * 32767).astype(np.int16).tobytes())
    tmpout = out_path + ".tmp.mp4"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", silent, "-i", wav, "-map", "0:v", "-map", "1:a",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", tmpout], check=True)
    os.rename(tmpout, out_path)
    print("done", out_path, round(total, 1), "s")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])

"""Render the HUNTED trailer from the game. Run from projects/05-hunted/ (needs internet for Three.js)."""
import subprocess, tempfile, wave
from pathlib import Path
import numpy as np
import imageio_ffmpeg
from matplotlib import font_manager
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

FPS, RATE, BG = 30, 44100, (5, 10, 24)
GAME = (Path(__file__).parent / "game" / "index.html").resolve()
OUT = "hunted_trailer.mp4"
FONT = font_manager.findfont("DejaVu Serif:bold")

def along(path, u):
    """Point at fraction u of a polyline."""
    n = len(path) - 1
    i = min(n - 1, int(u * n))
    k = u * n - i
    return [path[i][j] + (path[i + 1][j] - path[i][j]) * k for j in (0, 1)]

def card(lines):
    image = Image.new("RGB", (1280, 720), BG)
    draw = ImageDraw.Draw(image)
    for text, y, size, color in lines:
        draw.text((640, y), text, font=ImageFont.truetype(FONT, size), fill=color, anchor="mm")
    return image

def capture(folder):
    files = []
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=False)  # a visible window uses your GPU
        page = browser.new_page(viewport={"width": 1280, "height": 600})
        page.goto(GAME.as_uri())
        page.wait_for_function("typeof save !== 'undefined'")
        page.evaluate("save.tut = true; night = 1; start(); view(''); paused = true")

        def shot(script, arg=None):
            page.evaluate(script, arg)
            page.evaluate("() => new Promise(r => requestAnimationFrame(() => r()))")
            files.append(folder / f"{len(files):05d}.jpg")
            page.screenshot(path=files[-1], type="jpeg", quality=92)

        def frames(seconds):
            return range(int(seconds * FPS))

        # 1. Through the torn net to the sleeper
        page.evaluate("set('room'); house = 2; route = [3]; m = {x: 215, y: 660}")
        flight = [[215, 660], [60, 650], [80, 560], [230, 560], [168, 515]]
        for i in frames(4.8):
            s = i / FPS
            feed = max(0, s - 3.7) * 1.3
            shot("([x, y, f, s]) => { m = {x, y}; feed = f; t = s }",
                 along(flight, min(1, s / 3.7)) + [feed, s])
        # 2. The camera rises: that red line was you
        page.evaluate("set('turn'); route = [3, 2, 0]")
        for i in frames(4.8):
            shot("v => t = v", i / FPS)
        # 3. The defence
        page.evaluate("set('defend')")
        moves = {int(s * FPS): m for s, m in
                 [(0.5, ["Net", 3]), (1.2, ["Net", 2]), (1.9, ["Net", 0]), (2.6, ["Treat", 1])]}
        for i in frames(3.4):
            if i in moves:
                page.evaluate("([k, h]) => apply(k, ...HOUSES[h])", moves[i])
            shot("v => t = v", i / FPS * 2)
        # 4. The swarm, then dawn
        page.evaluate("set('swarm')")
        for i in frames(3):
            shot("v => t = v", i / FPS * 2)
        page.evaluate("set('dawn')")
        for i in frames(3):
            shot("v => t = v", i / FPS * 1.4)
        browser.close()
    return files

def soundtrack(path, duration):
    audio = np.zeros(int(RATE * duration))

    def tone(freq, at, length, volume, attack=0.02):
        i = int(at * RATE)
        t = np.arange(max(0, min(int(length * RATE), len(audio) - i))) / RATE
        audio[i:i + len(t)] += (volume * np.sin(2 * np.pi * freq * t)
                                * np.minimum(1, t / attack) * np.exp(-3 * t / length))

    t = np.arange(int(RATE * 11.6)) / RATE  # wing buzz
    buzz = (t * (450 + 12 * np.sin(2 * np.pi * 4 * t))) % 1 - 0.5
    buzz = np.convolve(buzz, np.ones(12) / 12, "same")
    audio[:len(t)] += 0.09 * buzz * np.minimum(1, t / 1.5) * np.minimum(1, (11.6 - t) / 1)
    beat = 0.5
    while beat < duration - 4:  # heartbeat that quickens
        tone(62, beat, 0.25, 0.5, 0.01)
        tone(50, beat + 0.17, 0.28, 0.35, 0.01)
        beat += 0.85 if beat < 11 else 0.55 if beat < 15 else 0.3
    for k, f in enumerate([233, 277, 330]):
        tone(f, 6.8 + k * 0.45, 3, 0.18, 0.3)
    for k, f in enumerate([262, 330, 392, 523]):
        tone(f, duration - 6 + k * 0.22, 4, 0.16, 0.05)
    with wave.open(str(path), "wb") as out:
        out.setnchannels(1)
        out.setsampwidth(2)
        out.setframerate(RATE)
        out.writeframes((audio / np.abs(audio).max() * 0.85 * 32767).astype(np.int16).tobytes())

def main():
    intro = card([("You hear her first.", 360, 54, (238, 244, 255))])
    outro = card([("HUNTED", 270, 130, (244, 246, 255)),
                  ("The threat you fight is you.", 380, 38, (159, 196, 255)),
                  ("Play now: link in the post", 500, 32, (255, 61, 94)),
                  ("#BioCodeChristmas", 580, 26, (150, 165, 200))])
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        shots = capture(tmp)
        total = (len(shots) / FPS) + 2 + 3.5
        soundtrack(tmp / "audio.wav", total)
        ffmpeg = subprocess.Popen(
            [imageio_ffmpeg.get_ffmpeg_exe(), "-y", "-loglevel", "error",
             "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "1280x720", "-r", str(FPS), "-i", "-",
             "-i", str(tmp / "audio.wav"), "-c:v", "libx264", "-pix_fmt", "yuv420p",
             "-crf", "20", "-c:a", "aac", "-shortest", "-movflags", "+faststart", OUT],
            stdin=subprocess.PIPE)

        def write(image, count=1):
            data = image.tobytes()
            for _ in range(count):
                ffmpeg.stdin.write(data)

        write(intro, 2 * FPS)
        for file in shots:
            frame = Image.new("RGB", (1280, 720), BG)
            frame.paste(Image.open(file).convert("RGB"), (0, 60))
            write(frame)
        write(outro, int(3.5 * FPS))
        ffmpeg.stdin.close()
        if ffmpeg.wait():
            raise SystemExit("FFmpeg failed")
    print("Saved", OUT)

if __name__ == "__main__":
    main()

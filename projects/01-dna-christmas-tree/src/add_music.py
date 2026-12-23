import subprocess
import wave
import numpy as np
import imageio_ffmpeg

RATE = 44100
DURATION = 12.7                       # 127 frames at 10 fps
BEAT = DURATION / 32                  # the chorus lasts 32 beats
FREQ = {"C": 523.25, "D": 587.33, "E": 659.25, "F": 698.46, "G": 783.99}

MELODY = (
    "E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 "
    "F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 G1 G1 F1 D1 C4"
)

def bell(freq, seconds):
    """A decaying tone with one harmonic, similar to a small bell."""
    t = np.arange(int(RATE * seconds)) / RATE
    tone = np.sin(2 * np.pi * freq * t) + 0.3 * np.sin(4 * np.pi * freq * t)
    attack = np.minimum(1, t / 0.01)
    release = np.minimum(1, (seconds - t) / 0.02)
    return tone * attack * release * np.exp(-3 * t)

song = np.concatenate(
    [bell(FREQ[n[0]], float(n[1:]) * BEAT) for n in MELODY.split()]
)
samples = (0.6 * song / np.abs(song).max() * 32767).astype(np.int16)

with wave.open("jingle.wav", "wb") as out:
    out.setnchannels(1)
    out.setsampwidth(2)
    out.setframerate(RATE)
    out.writeframes(samples.tobytes())

subprocess.run([
    imageio_ffmpeg.get_ffmpeg_exe(), "-y",
    "-i", "dna_tree.gif", "-i", "jingle.wav",
    "-vf", "fps=10,tpad=stop_mode=clone:stop_duration=3",
    "-t", str(DURATION),
    "-c:v", "libx264", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "dna_tree.mp4",
], check=True)

"""Generate three original, windowed ambient cues and encode web-ready MP3 files."""
import argparse
import math
from array import array
from pathlib import Path
import subprocess
import tempfile
import wave

RATE = 24000
ROOT = Path(__file__).resolve().parents[1]
TRACKS = (
    ("beyond-the-signal", 144, 48.0, (0, 3, 7, 10, 5, 12), .14),
    ("unknown-frequency", 120, 55.0, (0, 5, 7, 14, 3, 10), .30),
    ("return-to-the-stars", 120, 43.65, (0, 7, 10, 3, 12, 5), .10),
)


def score(seconds, base, motif, pulse):
    sin, tau = math.sin, math.tau
    beat = seconds / (len(motif) * 4)
    partials = [base, base * 1.5, base * 2, base * 2.5]
    hues = [base * 4 * 2 ** (note / 12) for note in motif]
    count = RATE * seconds
    data = array("h")
    append = data.append
    for i in range(count):
        t = i / RATE
        phase = t / seconds
        index = int(t / beat)
        pos = (t / beat) - index
        tone = hues[index % len(hues)]
        env = sin(math.pi * pos) ** 4
        shimmer = sin(tau * phase * 3)
        floor = sum((.105 / (1 + j * .72)) *
                    sin(tau * (round(f * seconds) * phase + .035 * shimmer) + j * .66)
                    for j, f in enumerate(partials))
        air = .025 * (.62 + .38 * sin(tau * phase * 5)) * (
            sin(tau * phase * round(base * 7.01 * seconds)) +
            .32 * sin(tau * phase * round(base * 11.02 * seconds)))
        echo = .036 * env * (sin(tau * tone * t) +
                            .24 * sin(tau * (tone * .496) * (t-.17)))
        gate = ((1 + sin(tau * phase * round(seconds / 1.6))) / 2) ** 9
        tick = pulse * .085 * gate * sin(tau * phase * round(base * 2.03 * seconds))
        left = floor + air + echo * (.72 + .20 * shimmer) + tick
        right = floor + air * .75 + echo * (.72 - .20 * shimmer) - tick * .24
        append(round(left * 32767))
        append(round(right * 32767))
    return data


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("ffmpeg", help="Path to an FFmpeg executable with libmp3lame")
    args = parser.parse_args()
    with tempfile.TemporaryDirectory(prefix="c26-score-") as folder:
        for name, seconds, base, motif, pulse in TRACKS:
            temporary = Path(folder) / (name + ".wav")
            with wave.open(str(temporary), "wb") as wav:
                wav.setparams((2, 2, RATE, 0, "NONE", "not compressed"))
                wav.writeframes(score(seconds, base, motif, pulse).tobytes())
            subprocess.run([args.ffmpeg, "-loglevel", "error", "-y", "-i", str(temporary),
                            "-c:a", "libmp3lame", "-b:a", "56k", "-map_metadata", "-1",
                            str(ROOT / "assets" / "audio" / (name + ".mp3"))], check=True)


if __name__ == "__main__":
    main()

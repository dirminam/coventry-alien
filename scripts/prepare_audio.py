"""Render the original C-26 ambient loop using the site's established drone frequencies."""
import math
import wave
from array import array
from pathlib import Path

RATE = 22050
PERIOD = 20
DESTINATION = Path(__file__).resolve().parents[1] / "assets/audio/c26-ambient.wav"


def main():
    # Integer cycle counts across the twenty-second period keep the loop seamless.
    def tone(freq, time, phase=0):
        return math.sin(math.tau * freq * time + phase)

    def sample(time):
        low = .075 * tone(48, time + .0016 * tone(.1, time))
        mid = (.067 + .026 * tone(.15, time)) * tone(72, time, 1.6)
        upper = (.033 + .014 * tone(.10, time, 2)) * tone(108, time, .4)
        shimmer = (.025 + .021 * tone(.20, time, 3.1)) * (
            .62 * tone(192, time + .0021 * tone(.05, time)) + .38 * tone(288, time, 1.1))
        motif = sum(.020 * ((1 + tone(.10, time, phase)) / 2) ** 4 * tone(freq, time, phase)
                    for freq, phase in [(216, 0), (256, 2.7), (324, 4.9)])
        return low + mid + upper + shimmer + motif

    DESTINATION.parent.mkdir(exist_ok=True)
    samples = array("h", (round(30000 * sample(i / RATE)) for i in range(RATE * PERIOD)))
    with wave.open(str(DESTINATION), "wb") as target:
        target.setparams((1, 2, RATE, len(samples), "NONE", "not compressed"))
        target.writeframes(samples.tobytes())


if __name__ == "__main__":
    main()

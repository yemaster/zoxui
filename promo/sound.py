"""Conform the sampled score and spot the UI effects on the motion timeline."""
from pathlib import Path
import wave
import numpy as np

path = Path("artifacts/film/audio")
path.mkdir(parents=True, exist_ok=True)
sr = 48000

def read(name):
    with wave.open(str(Path("promo/media") / (name + ".wav")), "rb") as w:
        assert (w.getframerate(), w.getnchannels(), w.getsampwidth()) == (sr, 2, 2)
        return np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(float).reshape(-1, 2) / 32768

music, sounds = read("Score"), read("Foley")
mix = music.copy()
assert mix.shape == (sr*40, 2)
# The sound-design take includes low rumble below the kick. Roll that off
# before placing effects. The mechanics are kept independent of the score.
hz = np.fft.rfftfreq(len(sounds), 1/sr)
roll = 1 / np.sqrt(1 + (145 / np.maximum(.1, hz)) ** 6)
sounds = np.fft.irfft(np.fft.rfft(sounds, axis=0) * roll[:, None], axis=0)
def cue(src, target, gain, rate=1, pan=0, reverse=False):
    a, peak, b = src
    event = sounds[round(a*sr):round(b*sr)]
    x = np.arange(0, len(event)-1, rate)
    ins = np.column_stack([np.interp(x, np.arange(len(event)), ch) for ch in event.T])
    if reverse:
        ins = ins[::-1]
        peak = a + (b-peak)
    start = round(sr * (target-(peak-a)/rate))
    n = min(len(ins)//8, 225)
    ins[:n] *= np.linspace(0, 1, n)[:, None]
    ins[-n:] *= np.linspace(1, 0, n)[:, None]
    mix[start:start+len(ins)] += ins * gain * np.sqrt([1-pan, 1+pan])

air = (0, .674, 2.05)
snap = (6.5, 6.803, 7.17)
drop = (4.45, 4.583, 4.82)
keys = (9.14, 9.18, 9.95)
glass = (11.69, 11.834, 13.22)
# The clock here follows the motion peaks rather than the beginning of an ease.
cue(air, 1.33, 1.08, .77, -.12)
cue(glass, 2.76, 2.14, .805, -.22)
cue(air, 4.50, .93, 1.46, .16)
cue(snap, 5.17, .68, .95)
cue(snap, 5.96, .91, .89)
cue(drop, 5.985, .63, .85, .15)
cue(air, 6.97, .84, 1.05, -.2, True)
cue(snap, 7.49, .63, 1.34, .35)
cue(air, 9.77, 1.02, .95, .05)
cue(glass, 10.37, 1.7, .675)
cue(drop, 11.48, .83, 1.03, -.3)
cue(air, 12.10, .58, 1.55, .32)
cue(snap, 13.41, .71, 1.15, -.22)
cue(air, 14.08, .69, .88)
cue(air, 16.14, .62, 1.26, -.24, True)
cue(snap, 16.6, .46, .94, .22)
cue(air, 17.63, .88, .76, -.08)
cue(air, 19.81, .84, 1.11, -.09, True)
cue(glass, 20.36, .82, .95, .21)
cue(air, 23.745, 1.14, .88, 0, True)
cue(keys, 24.82, 1.85, .94, -.15)
cue(keys, 25.63, 1.7, .95, .14)
cue(drop, 27.395, .62, .85, .55)
cue(air, 27.91, .94, 1.14)
for i in range(3):
    cue(snap, 28.33+.15*i, .53, .93+.16*i, .12*i)
cue(air, 29.858, .94, .84)
cue(snap, 30.73, .69, .84, .29)
cue(drop, 31.43, .42, 1.14, .28)
cue(air, 32.47, .84, 1.52, .52)
cue(air, 33.63, .98, .76, -.34)
cue(air, 35.47, 1.05, 1.03, .15, True)
cue(glass, 36.0, 2.0, .897)
cue(glass, 37.246, 1.85, .675)
mix[-24000:] *= np.linspace(1, 0, 24000)[:, None]
mix *= min(1.18, .85 / np.max(np.abs(mix)))
print("Stereo master, dBFS peak", 20*np.log10(abs(mix).max()), "rms", 10*np.log10((mix**2).mean()))
with wave.open(str(path / "Mix.wav"), "wb") as w:
    w.setparams((2, 2, sr, 0, "NONE", "not compressed"))
    w.writeframes(np.round(mix*32767).astype("<i2").tobytes())

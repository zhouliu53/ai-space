import glob
import math
import os

import numpy as np
import soundfile as sf


ROOT = "/hy-tmp/echo-inn-audio"
OUT = f"{ROOT}/selected"

SELECTIONS = {
    "ambient-weiyang-rain.wav": (
        f"{ROOT}/ambient-candidates/*/Warm late-night library room tone*.wav",
        -29.0,
    ),
    "ambient-boming-wind.wav": (
        f"{ROOT}/ambient-candidates/*/Open city rooftop after rain*.wav",
        -30.0,
    ),
    "ambient-fangxian-store.wav": (
        f"{ROOT}/ambient-candidates/*/Outside a small convenience store at 3 a.m.*.wav",
        -28.5,
    ),
}


def db_to_amp(db):
    return 10 ** (db / 20)


def rms_db(data):
    mono = data.mean(axis=1) if data.ndim == 2 else data
    return 20 * math.log10(float(np.sqrt(np.mean(mono**2))) + 1e-12)


def normalize(data, target_db):
    current = rms_db(data)
    gain = db_to_amp(target_db - current)
    out = data * gain
    peak = float(np.max(np.abs(out))) + 1e-12
    if peak > db_to_amp(-6):
        out *= db_to_amp(-6) / peak
    return out


def make_long_soft_loop(data, sr, target_seconds=92, crossfade_seconds=2.5):
    if data.ndim == 1:
        data = data[:, None]
    cf = int(sr * crossfade_seconds)
    target = int(sr * target_seconds)
    pieces = []
    current = data.copy()
    while len(current) < target + cf:
        if not pieces:
            pieces.append(current)
        prev = pieces[-1]
        overlap = min(cf, len(prev) // 3, len(data) // 3)
        fade_out = np.linspace(1, 0, overlap)[:, None]
        fade_in = np.linspace(0, 1, overlap)[:, None]
        blended = prev[-overlap:] * fade_out + data[:overlap] * fade_in
        pieces[-1] = np.concatenate([prev[:-overlap], blended, data[overlap:]], axis=0)
        current = pieces[-1]
    out = pieces[-1][:target]
    # Very tiny edge smoothing to avoid a hard click if browser loops.
    edge = min(int(sr * 0.08), len(out) // 10)
    if edge > 0:
        out[:edge] *= np.linspace(0.92, 1.0, edge)[:, None]
        out[-edge:] *= np.linspace(1.0, 0.92, edge)[:, None]
    return out


def main():
    os.makedirs(OUT, exist_ok=True)
    for name, (pattern, target_db) in SELECTIONS.items():
        matches = glob.glob(pattern)
        if not matches:
            raise FileNotFoundError(pattern)
        src = matches[0]
        data, sr = sf.read(src, always_2d=True)
        data = normalize(data, target_db)
        data = make_long_soft_loop(data, sr)
        data = normalize(data, target_db)
        dest = f"{OUT}/{name}"
        sf.write(dest, data, sr, subtype="PCM_16")
        print(name, "from", os.path.basename(src), "rms", round(rms_db(data), 1), "seconds", round(len(data) / sr, 2))


if __name__ == "__main__":
    main()

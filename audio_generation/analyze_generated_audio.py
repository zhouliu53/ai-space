import glob
import json
import math
import os

import numpy as np
import soundfile as sf


ROOT = "/hy-tmp/echo-inn-audio"


def audio_metrics(path):
    data, sr = sf.read(path, always_2d=True)
    mono = data.mean(axis=1)
    peak = float(np.max(np.abs(mono))) if len(mono) else 0.0
    rms = float(np.sqrt(np.mean(mono**2))) if len(mono) else 0.0
    rms_db = 20 * math.log10(rms + 1e-12)
    peak_db = 20 * math.log10(peak + 1e-12)

    n = min(len(mono), sr * 10)
    seg = mono[:n]
    if len(seg):
        spec = np.abs(np.fft.rfft(seg * np.hanning(len(seg))))
        freqs = np.fft.rfftfreq(len(seg), 1 / sr)
        total = float(np.sum(spec**2) + 1e-12)
        high_ratio = float(np.sum(spec[freqs > 7000] ** 2) / total)
        low_ratio = float(np.sum(spec[freqs < 160] ** 2) / total)
    else:
        high_ratio = 0.0
        low_ratio = 0.0

    window = min(sr, len(mono) // 4)
    if window:
        edge = float(np.sqrt(np.mean((mono[:window] - mono[-window:]) ** 2)))
        edge_db = 20 * math.log10(edge + 1e-12)
    else:
        edge_db = -240.0

    return {
        "duration": round(len(mono) / sr, 2),
        "sr": sr,
        "channels": data.shape[1],
        "peak_db": round(peak_db, 1),
        "rms_db": round(rms_db, 1),
        "high_ratio": round(high_ratio, 4),
        "low_ratio": round(low_ratio, 4),
        "edge_db": round(edge_db, 1),
        "size": os.path.getsize(path),
    }


def main():
    sets = {
        "ambient": sorted(glob.glob(f"{ROOT}/ambient-candidates/*/*.wav")),
        "events": sorted(glob.glob(f"{ROOT}/events/*/*.wav")),
        "transitions": sorted(glob.glob(f"{ROOT}/transitions/*/*.wav")),
    }

    report = []
    for group, files in sets.items():
        for index, path in enumerate(files, 1):
            row = {
                "group": group,
                "index": index,
                "path": path,
                "name": os.path.basename(path),
                **audio_metrics(path),
            }
            report.append(row)

    out = f"{ROOT}/AUDIO_ANALYSIS.json"
    with open(out, "w", encoding="utf-8") as handle:
        json.dump(report, handle, ensure_ascii=False, indent=2)

    for row in report:
        print(
            f"{row['group']:11s} {row['index']:02d} "
            f"dur={row['duration']:5.1f}s rms={row['rms_db']:6.1f} "
            f"peak={row['peak_db']:6.1f} edge={row['edge_db']:6.1f} "
            f"high={row['high_ratio']:.4f} {row['name'][:72]}"
        )
    print("REPORT", out)


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Condense the published model files into the a-e maps shown on the model page.

SOURCE_DIR holds NEOSSat1model.txt, granvik2018.txt and neomod3.txt.

    pip install numpy pandas
    python tools/make_model_map.py SOURCE_DIR docs/_static

Writes model-map-<model>.js for each model. Inclinations are summed. So are the
absolute magnitudes H within each 1 mag slice, for the models that have H.
"""
import base64
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd

DECADES = 6  # range of the logarithmic density layer


def read(path, skip):
    return pd.read_csv(path, sep=r"\s+", header=None, skiprows=skip, dtype=float).to_numpy()


def greenstreet(src):
    v = read(src / "NEOSSat1model.txt", 0)
    return dict(v=v, density=v[:, 3], sources=v[:, 5:10], lo=(0, 0), step=(.05, .02), shape=(84, 50),
                names=["nu6", "MMR3to1", "IMC", "OMB", "JFC"])


def granvik(src):
    v = read(src / "granvik2018.txt", 11)
    return dict(v=v, H=v[:, 3], density=v[:, 4], sources=v[:, 6:13], lo=(.3, 0), step=(.1, .04), shape=(39, 25),
                names=["nu6", "MMR5to2", "MMR2to1", "HUN", "MMR3to1", "PHO", "JFC"], h=(15, 25))


def neomod3(src):
    v = read(src / "neomod3.txt", 13)
    # The columns iH ia ie ii are bin numbers that start at 1
    H, a, e = 15 + (v[:, 0] - .5) * .25, (v[:, 1] - .5) * .1, (v[:, 2] - .5) * .04
    return dict(v=np.column_stack([a, e]), H=H, density=v[:, 4], sources=v[:, 5:17] / v[:, 5:17].sum(axis=1, keepdims=True),
                lo=(0, 0), step=(.1, .04), shape=(42, 25), h=(15, 28),
                names=["nu6", "MMR3to1", "MMR5to2", "MMR7to3", "MMR8to3", "MMR9to4", "MMR11to5", "MMR2to1", "inner", "HUN", "PHO", "JFC"])


def condense(m):
    na, ne = m["shape"]
    nh = m["h"][1] - m["h"][0] if "h" in m else 1
    a, e = (np.floor((m["v"][:, k] - m["lo"][k]) / m["step"][k]).astype(int) for k in (0, 1))
    h = np.floor(m["H"] - m["h"][0]).astype(int) if nh > 1 else 0
    cell = (h * na + a) * ne + e
    total = np.bincount(cell, m["density"], nh * na * ne)
    layers = {}
    for name, p in zip(m["names"], m["sources"].T):
        # Weighted by density, so inclinations and magnitudes with more objects count more
        share = np.bincount(cell, p * m["density"], nh * na * ne) / np.where(total > 0, total, 1)
        layers[name] = np.round(share * 250)
    # Density on a log scale in each H slice: 0 is empty, 1 to 250 spans DECADES below the peak
    total = total.reshape(nh, -1)
    peak = total.max(axis=1, keepdims=True)
    with np.errstate(divide="ignore"):
        layers["density"] = np.where(total > 0, np.clip(250 + np.log10(total / peak) * 249 / DECADES, 1, 250), 0)
    return {"na": na, "ne": ne, "a0": m["lo"][0], "da": m["step"][0], "de": m["step"][1],
            "h0": m["h"][0] if nh > 1 else None, "nh": nh, "peak": [float(f"{p:.4g}") for p in peak.ravel()],
            "layers": {k: base64.b64encode(np.round(v).astype(np.uint8).tobytes()).decode() for k, v in layers.items()}}


def main():
    src, out = map(Path, sys.argv[1:3])
    for name, load in (("greenstreet2012", greenstreet), ("granvik2018", granvik), ("neomod3", neomod3)):
        data = json.dumps(condense(load(src)), separators=(",", ":"))
        (out / f"model-map-{name}.js").write_text(
            "/* Written by tools/make_model_map.py. Do not edit. */\n"
            f"(window.RR_MODELS ||= {{}}).{name}={data};\n")


if __name__ == "__main__":
    main()

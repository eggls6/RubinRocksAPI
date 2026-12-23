#!/usr/bin/env python3
"""Condense NEOSSat1model.txt into the a-e map shown on the model page.

    pip install numpy
    python tools/make_model_map.py NEOSSat1model.txt docs/_static/model-map.js
"""
import base64
import json
import sys

import numpy as np

NA, NE, NI = 84, 50, 90
m = np.loadtxt(sys.argv[1]).reshape(NA, NE, NI, 10)
rt = m[..., 3]
total = rt.sum(axis=2)
# Source fractions weighted by residence time, so inclinations with more objects count more
frac = (m[..., 5:] * rt[..., None]).sum(axis=2) / np.where(total > 0, total, 1)[..., None]
layers = {k: np.round(frac[..., n] * 200) for n, k in enumerate(["nu6", "MMR3to1", "IMC", "OMB", "JFC"])}
# Residence time on a log scale: 0 is empty, 1 to 200 spans six decades below the peak
peak = total.max()
with np.errstate(divide="ignore"):
    layers["residence_time"] = np.where(total > 0, np.clip(200 + np.log10(total / peak) * 199 / 6, 1, 200), 0)
out = {"na": NA, "ne": NE, "peak": float(peak),
       "layers": {k: base64.b64encode(np.round(v).astype(np.uint8).tobytes()).decode() for k, v in layers.items()}}
with open(sys.argv[2], "w") as f:
    f.write("/* Written by tools/make_model_map.py. Do not edit. */\nwindow.RR_MODEL=")
    json.dump(out, f, separators=(",", ":"))
    f.write(";\n")

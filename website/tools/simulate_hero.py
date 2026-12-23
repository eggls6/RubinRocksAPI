#!/usr/bin/env python3
"""Integrate the orbits shown in the landing-page animation.

Real asteroids and comets near the five source regions of the NEOSSat-1.0 model
(tools/hero-asteroids.json, osculating elements from the JPL Small-Body Database)
are followed as massless particles under the Sun and Venus to Neptune (Mercury is
left out, as in the model). MERCURIUS switches to an adaptive integrator during close
encounters. The result is an illustration of how source regions feed the
near-Earth population. It is not the model the API serves, and because the orbits
are chaotic, each track is one possible future of its object, not a prediction.

    pip install rebound numpy
    python tools/simulate_hero.py docs/_static/hero-orbits.js
"""
import argparse
import base64
import json
import multiprocessing as mp
from pathlib import Path

import numpy as np
import rebound

AU_PER_KM = 1 / 149597870.7
# a [au], e, i, mean longitude, longitude of perihelion, node [deg] at J2000
# (Standish approximate elements, JPL; only the mean longitude is moved to EPOCH,
# with its rate in deg per century), 1/mass [solar], radius [km], rate
PLANETS = {
    "Venus": (0.72333566, 0.00677672, 3.39467605, 181.97909950, 131.60246718, 76.67984255, 408523.7, 6052, 58517.81538729),
    "Earth": (1.00000261, 0.01671123, 0.0, 100.46457166, 102.93768193, 0.0, 328900.6, 6378, 35999.37244981),
    "Mars": (1.52371034, 0.09339410, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 3098708.0, 3396, 19140.30268499),
    "Jupiter": (5.20288700, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, 1047.3486, 71492, 3034.74612775),
    "Saturn": (9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, 3497.898, 60268, 1222.49362201),
    "Uranus": (19.18916464, 0.04725744, 0.77263783, 313.23810451, 170.95427630, 74.01692503, 22902.98, 25559, 428.48202785),
    "Neptune": (30.06992276, 0.00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574, 19412.24, 24764, 218.45945325),
}
EPOCH = 2461200.5  # JD
REGIONS = ["nu6", "MMR3to1", "IMC", "OMB", "JFC"]
SUN_RADIUS = 0.00465
Q_MIN, A_MAX = 0.08, 7.0
GROUPS = 4  # simulations per batch
# Picked by eye from the integrated objects: they become near-Earth objects and stay for a while
SHOWN = ["100485", "351192", "92664", "455513", "3833", "338113", "333970", "452561"]


def run(job):
    bodies, years, every = job
    sim = rebound.Simulation()
    sim.units = ("yr", "AU", "Msun")
    sim.add(m=1.0, r=SUN_RADIUS)
    d = np.pi / 180
    for a, e, i, L, peri, node, inv_m, radius, rate in PLANETS.values():
        sim.add(m=1 / inv_m, a=a, e=e, inc=i * d, Omega=node * d, omega=(peri - node) * d,
                M=(L + rate * (EPOCH - 2451545) / 36525 - peri) * d, r=radius * AU_PER_KM, primary=sim.particles[0])
    sim.N_active = sim.N
    sim.move_to_com()
    for b in bodies:                         # comets have older epochs: move them along their orbit
        M = b["M"] + 360 * (EPOCH - b["epoch"]) / 365.25 / b["a"] ** 1.5
        sim.add(a=b["a"], e=b["e"], inc=b["inc"] * d, Omega=b["node"] * d, omega=b["peri"] * d,
                M=M * d, primary=sim.particles[0])
    sim.integrator = "mercurius"
    sim.dt = 4 / 365.25
    first = len(PLANETS) + 1
    alive = list(range(len(bodies)))         # alive[j] is the particle at first + j
    steps = int(years / every) + 1
    out = np.full((len(bodies), steps, 5), np.nan)
    for s in range(steps):
        if s:
            sim.integrate(s * every, exact_finish_time=0)
        for j in reversed(range(len(alive))):
            o = sim.particles[first + j].orbit(primary=sim.particles[0])
            if not (0 < o.a < A_MAX) or o.e >= 1 or o.a * (1 - o.e) < Q_MIN:
                sim.remove(first + j)
                del alive[j]
                continue
            out[alive[j], s] = o.a, o.e, o.inc, o.Omega, o.omega
        if not alive:
            break
    return out


def main():
    p = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    p.add_argument("output")
    p.add_argument("--years", type=float, default=1.5e6)
    p.add_argument("--every", type=float, default=2500, help="years between stored orbits")
    p.add_argument("--jobs", type=int, default=4)
    p.add_argument("--batches", nargs="+", type=int, default=[1, 2], help="batches of hero-asteroids.json to run")
    p.add_argument("--show", nargs="+", default=SHOWN, help="designations to write to the output")
    p.add_argument("--raw", help="also save every track to this .npz file")
    a = p.parse_args()
    bodies = json.loads(Path(__file__).with_name("hero-asteroids.json").read_text())
    # Close encounters are chaotic, so the grouping is fixed to keep results repeatable
    groups = [[n for n, b in enumerate(bodies) if b["batch"] == batch][k::GROUPS]
              for batch in a.batches for k in range(GROUPS)]
    with mp.Pool(a.jobs) as pool:
        res = pool.map(run, [([bodies[n] for n in g], a.years, a.every) for g in groups], chunksize=1)
    tracks = np.full((len(bodies), *res[0].shape[1:]), np.nan)
    for g, r in zip(groups, res):
        tracks[g] = r
    if a.raw:
        np.savez_compressed(a.raw, names=[b["designation"] for b in bodies], tracks=tracks)
    order = [b["designation"] for b in bodies]
    write(a.output, bodies, tracks, [order.index(x) for x in a.show], a.every)


def label(b):
    """(433) Eros, 46P/Wirtanen, or (12345) 2000 AB1 for an asteroid without a name."""
    if not b["designation"].isdigit():
        return f"{b['designation']}/{b['name']}"
    return f"({b['designation']}) {b['name'] or b['provisional']}"


def write(output, bodies, tracks, keep, every):
    t = tracks[keep]
    # a in 1/9000 au (A_MAX then fits in 16 bits), e in 1/65534, angles in 1/65534 of a turn; 65535 marks "gone"
    scale = np.array([9e3, 65534, 65534 / np.pi, 65534 / (2 * np.pi), 65534 / (2 * np.pi)])
    t[:, :, 3:] %= 2 * np.pi
    packed = np.where(np.isnan(t), 65535, np.round(t * scale)).astype("<u2")
    data = {
        "everyYears": every,
        "steps": int(packed.shape[1]),
        "regions": [bodies[k]["region"] for k in keep],
        "names": [label(bodies[k]) for k in keep],
        "orbits": base64.b64encode(packed.tobytes()).decode(),
    }
    with open(output, "w") as f:
        f.write("/* Written by tools/simulate_hero.py. Do not edit. */\nwindow.RR_ORBITS=")
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Integrate the orbits shown in the landing-page animation.

Massless test particles start in the five source regions of the NEOSSat-1.0
model and are followed under the Sun and Venus to Neptune (Mercury is left out,
as in the model). MERCURIUS switches to an adaptive integrator during close
encounters. The result is an illustration of how source regions feed the
near-Earth population. It is not the model the API serves.

    pip install rebound numpy
    python tools/simulate_hero.py docs/_static/hero-orbits.js
"""
import argparse
import base64
import json
import multiprocessing as mp

import numpy as np
import rebound

AU_PER_KM = 1 / 149597870.7
# a [au], e, i, mean longitude, longitude of perihelion, node [deg] at J2000
# (Standish approximate elements, JPL), 1/mass [solar], radius [km]
PLANETS = {
    "Venus": (0.72333566, 0.00677672, 3.39467605, 181.97909950, 131.60246718, 76.67984255, 408523.7, 6052),
    "Earth": (1.00000261, 0.01671123, 0.0, 100.46457166, 102.93768193, 0.0, 328900.6, 6378),
    "Mars": (1.52371034, 0.09339410, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 3098708.0, 3396),
    "Jupiter": (5.20288700, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, 1047.3486, 71492),
    "Saturn": (9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, 3497.898, 60268),
    "Uranus": (19.18916464, 0.04725744, 0.77263783, 313.23810451, 170.95427630, 74.01692503, 22902.98, 25559),
    "Neptune": (30.06992276, 0.00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574, 19412.24, 24764),
}
REGIONS = ["nu6", "MMR3to1", "IMC", "OMB", "JFC"]
SUN_RADIUS = 0.00465
Q_MIN, A_MAX = 0.08, 7.0


def start(region, rng):
    """Draw (a, e, inc) for one particle inside a source region."""
    if region == "nu6":
        return rng.uniform(2.05, 2.16), rng.uniform(0.10, 0.25), rng.uniform(1, 8)
    if region == "MMR3to1":
        return rng.uniform(2.485, 2.515), rng.uniform(0.15, 0.30), rng.uniform(1, 14)
    if region == "IMC":
        a = rng.uniform(2.1, 2.45)
        return a, 1 - rng.uniform(1.32, 1.5) / a, rng.uniform(2, 14)
    if region == "OMB":
        return rng.uniform(2.80, 2.85), rng.uniform(0.20, 0.38), rng.uniform(2, 16)
    a = rng.uniform(2.9, 3.9)
    return a, 1 - rng.uniform(0.9, 1.5) / a, rng.uniform(3, 18)


def run(job):
    seed, per_region, years, every = job
    rng = np.random.default_rng(seed)
    sim = rebound.Simulation()
    sim.units = ("yr", "AU", "Msun")
    sim.add(m=1.0, r=SUN_RADIUS)
    d = np.pi / 180
    for a, e, i, L, peri, node, inv_m, radius in PLANETS.values():
        sim.add(m=1 / inv_m, a=a, e=e, inc=i * d, Omega=node * d, omega=(peri - node) * d,
                M=(L - peri) * d, r=radius * AU_PER_KM, primary=sim.particles[0])
    sim.N_active = sim.N
    sim.move_to_com()
    names = []
    for region in REGIONS:
        for k in range(per_region):
            a, e, i = start(region, rng)
            names.append(f"{region}-{seed}-{k}")
            sim.add(a=a, e=e, inc=i * d, Omega=rng.uniform(0, 2 * np.pi),
                    omega=rng.uniform(0, 2 * np.pi), M=rng.uniform(0, 2 * np.pi),
                    primary=sim.particles[0])
    sim.integrator = "mercurius"
    sim.dt = 4 / 365.25
    first = len(PLANETS) + 1
    alive = list(range(len(names)))          # alive[j] is the particle at first + j
    steps = int(years / every) + 1
    out = np.full((len(names), steps, 5), np.nan)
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
    return names, out


def pick(names, tracks, per_region, extra):
    """Keep the particles that spend longest as NEOs (q < 1.3 au) in each region.

    Regions named in extra get one more particle.
    """
    q = tracks[:, :, 0] * (1 - tracks[:, :, 1])
    neo = np.nansum(q < 1.3, axis=1)
    keep = []
    for region in REGIONS:
        idx = [n for n, name in enumerate(names) if name.startswith(region + "-") and neo[n] > 0]
        keep += sorted(idx, key=lambda n: -neo[n])[:per_region + extra.count(region)]
    return keep


def main():
    p = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    p.add_argument("output")
    p.add_argument("--years", type=float, default=3e6)
    p.add_argument("--every", type=float, default=4e3, help="years between stored orbits")
    p.add_argument("--jobs", type=int, default=4)
    p.add_argument("--per-region", type=int, default=5, help="particles per region and job")
    p.add_argument("--keep", type=int, default=1, help="particles per region in the output")
    p.add_argument("--extra", nargs="*", default=["nu6", "MMR3to1", "OMB"], choices=REGIONS, help="regions that get one more")
    p.add_argument("--raw", help="also save every track to this .npz file")
    a = p.parse_args()
    with mp.Pool(a.jobs) as pool:
        res = pool.map(run, [(seed + 1, a.per_region, a.years, a.every) for seed in range(a.jobs)])
    names = sum((r[0] for r in res), [])
    tracks = np.concatenate([r[1] for r in res])
    if a.raw:
        np.savez_compressed(a.raw, names=names, tracks=tracks)
    write(a.output, names, tracks, pick(names, tracks, a.keep, a.extra), a.every)


def write(output, names, tracks, keep, every):
    t = tracks[keep]
    # a in 1/9000 au (A_MAX then fits in 16 bits), e in 1/65534, angles in 1/65534 of a turn; 65535 marks "gone"
    scale = np.array([9e3, 65534, 65534 / np.pi, 65534 / (2 * np.pi), 65534 / (2 * np.pi)])
    t[:, :, 3:] %= 2 * np.pi
    packed = np.where(np.isnan(t), 65535, np.round(t * scale)).astype("<u2")
    data = {
        "everyYears": every,
        "steps": int(packed.shape[1]),
        "regions": [names[k].split("-")[0] for k in keep],
        "orbits": base64.b64encode(packed.tobytes()).decode(),
    }
    with open(output, "w") as f:
        f.write("/* Written by tools/simulate_hero.py. Do not edit. */\nwindow.RR_ORBITS=")
        json.dump(data, f, separators=(",", ":"))
        f.write(";\n")
    print(f"{len(keep)} of {len(names)} particles kept:", {r: data["regions"].count(r) for r in REGIONS})


if __name__ == "__main__":
    main()

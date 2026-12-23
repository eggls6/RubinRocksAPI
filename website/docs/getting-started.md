# Get started

This page takes one near-Earth object from its designation to its likely source region. You need `curl` or Python with `requests`. There is no key and no sign-up.

## Ask by designation

[2026 AB1](https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=2026%20AB1) is an Apollo asteroid observed for 15 days in January 2026. If an object is in the JPL Small-Body Database, its designation is all the API needs:

::::{tab-set}
:::{tab-item} curl
```bash
curl "https://apexgroup.web.illinois.edu/rubinrocks3/source_regions_from_id/?designation=2026%20AB1"
```
:::
:::{tab-item} Python
```python
import requests

BASE = "https://apexgroup.web.illinois.edu/rubinrocks3"

r = requests.get(
    f"{BASE}/source_regions_from_id/",
    params={"designation": "2026 AB1"},
    timeout=60,
)
r.raise_for_status()
result = r.json()
```
:::
::::

## Read the answer

The probabilities are in `data.mean`, and their standard deviations are in `data.sigma`:

```python
mean, sigma = result["data"]["mean"], result["data"]["sigma"]

for region in ("nu6", "MMR3to1", "IMC", "OMB", "JFC"):
    print(f"{region:8} {mean[region]:.3f} ± {sigma[region]:.3f}")
```

```text
nu6      0.486 ± 0.002
MMR3to1  0.064 ± 0.002
IMC      0.450 ± 0.004
OMB      0.000 ± 0.000
JFC      0.000 ± 0.000
```

2026 AB1 is about equally likely to have come through the ν<sub>6</sub> secular resonance or from the population of intermediate Mars crossers. In the model, no objects on such orbits came from the outer main belt or from the Jupiter-family comets.

The probabilities add up to 1. If all of them are 0, the model has no objects near this orbit. See [orbits the model does not cover](api.md#orbits-the-model-does-not-cover).

:::{note}
The values are Monte Carlo estimates from 100 draws by default, so the last digits change from one request to the next. Set `samples` to draw more, or `seed` to get the same numbers every time.
:::

## Ask another model

The answer above comes from the default model, Greenstreet et al. (2012). Add `model` to ask Granvik et al. (2018) or NEOMOD3 instead:

```python
r = requests.get(
    f"{BASE}/source_regions_from_id/",
    params={"designation": "2026 AB1", "model": "neomod3"},
    timeout=60,
)
```

NEOMOD3 gives a probability of 0.74 ± 0.02 for the ν<sub>6</sub> resonance and 0.16 ± 0.01 for the 3:1 resonance. The models divide the asteroid belt into different source regions, so [compare them with care](model.md#source-regions).

## Ask with your own orbit

For a discovery that JPL does not list yet, send the orbit and its uncertainty yourself:

```python
r = requests.get(
    f"{BASE}/source_regions_sigma/",
    params={
        "a": 2.5, "e": 0.6, "i": 45,             # au, none, degrees
        "siga": 0.1, "sige": 0.1, "sigi": 2,     # 1-sigma, same units
        "samples": 1000,
    },
    timeout=60,
)
```

If your orbit fit gives you a covariance matrix, use [`/source_regions_covariance/`](api.md#by-orbit-with-a-covariance-matrix) instead. In most orbit fits a and e are strongly correlated, and separate sigmas lose that. From version 3.1 on, the matrix can also be in [cometary or Cartesian elements](api.md#full-covariance), or come as a [JPL or MPC record](api.md#jpl-and-mpc-records).

## Ask about a whole catalogue

Upload a CSV file with up to 500,000 objects, and download one row of results for each. See [bulk requests](bulk.md) for the file format, a Python example and which job size to use.

## Build a request

Fill in what you have and copy the request.

<div class="tool" id="builder">
<div class="row"><label>Model<select id="b-model"><option value="greenstreet2012">Greenstreet 2012 (default)</option><option value="granvik2018">Granvik 2018</option><option value="neomod3">NEOMOD3</option></select></label><label>What do you have?<select id="b-kind"><option value="id">A designation</option><option value="orbit">An orbit</option><option value="sigma">An orbit and 1-sigma errors</option><option value="cov">An orbit and a covariance matrix</option></select></label></div>
<div class="row" id="b-fields"></div>
<p class="msg" id="b-msg" role="alert" hidden></p>
<div class="highlight"><pre id="b-out" aria-live="polite"></pre></div>
<div class="acts"><a class="btn" id="b-open" target="_blank" rel="noopener">Run in a new tab</a><button type="button" id="b-copy">Copy URL</button></div>
</div>

<script defer src="../_static/builder.js"></script>

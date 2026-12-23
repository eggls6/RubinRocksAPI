# Many objects

Send a whole discovery catalogue in one request, as a CSV file or as JSON.

| Request | Size | Answer |
|---|---|---|
| [`POST /jobs/`](#run-a-job) | Up to 500,000 objects | A job that runs in the background, to check and download |
| [`POST /source_regions_batch/`](#small-batches) | Up to 1,000 objects | In the response |

## Choose a job size

Send everything you have in one job. Larger jobs process more objects per second, and jobs run one after another, so splitting a catalogue makes it slower.

| Objects in the job | Upload to download | Objects per second |
|---|---|---|
| 1,000 | 6.2 s | 162 |
| 10,000 | 7.0 s | 1,419 |
| 100,000 | 37.3 s | 2,684 |

- **For the shortest total time**, use one job, up to the limit of 500,000 objects.
- **For an answer within seconds**, for example while discoveries are still arriving, send about 10,000 objects at a time. That takes hardly longer than 1,000.

:::{note}
Each size was timed once on the live service on 23 December 2026, with `neomod3` and 100 samples per object. Times vary with your connection and with other users' jobs. Jobs above 100,000 objects have not been timed there.
:::

## Input file

Upload a CSV file, which may be gzipped, with one object per row:

```text
id,a,e,i,H,siga,sige,sigi,sigH
2027 AA,1.5,0.4,10,20.1,0.01,0.005,0.1,0.2
2027 AB,2.5,0.6,5,18.3,,,,
```

| Column | Required | Meaning |
|---|---|---|
| `id` | no | Your name for the object. `designation`, `desig`, `name`, `ssObjectId` and `provID` also work. The row number is used if there is none |
| `a`, `e`, `i` | yes | [Orbital elements](api.md#orbital-elements) in au and degrees. `q` may replace `a`, and `incl` or `inc` may replace `i` |
| `H` | for `granvik2018` and `neomod3` | Absolute magnitude. `mpcH` also works |
| `siga`, `sige`, `sigi`, `sigH` | no | 1-sigma uncertainties. Empty means 0 |
| `cov_ae`, `cov_ai`, `cov_ei` | no | Covariances between the elements |

Upper and lower case do not matter in column names, and other columns are ignored.

In JSON, put the objects in a list called `objects`, with the same names. An object may carry `cov`, a 3×3 matrix, in place of the separate uncertainties of a, e and i.

### Full covariances

:::{admonition} Needs version 3.1
:class: note
Check `version` in [`/models/`](https://apexgroup.web.illinois.edu/rubinrocks3/models/) before you use this. If that field is missing, the service still runs 3.0.
:::

A bulk request takes the same elements as [a single one](api.md#full-covariance). In CSV, each element, uncertainty and covariance has its own column:

| Elements | Values | Uncertainties | Covariances |
|---|---|---|---|
| Keplerian | `a`, `e`, `i` | `siga`, `sige`, `sigi` | `cov_a_e`, `cov_a_i`, `cov_e_i` |
| Cometary | `q`, `e`, `i` | `sigq`, `sige`, `sigi` | `cov_q_e`, `cov_q_i`, `cov_e_i` |
| Cartesian | `x`, `y`, `z`, `vx`, `vy`, `vz` | `sigx` to `sigvz` | `cov_x_y` to `cov_vy_vz` |

```text
id,q,e,i,H,sigq,sige,sigi,sigH,cov_q_e,cov_q_i,cov_e_i
2027 AA,0.9,0.4,10,20.1,0.004,0.005,0.1,0.2,-1.8e-5,1e-5,1e-5
```

- For cometary elements, leave out `siga` and the `cov_a_` columns. They would select a, e and i instead.
- If H is correlated with the orbit, add columns such as `cov_q_H`.
- The MPC table `mpc_orbits`, which Rubin also uses, can be sent as CSV. If it has the column `mpc_orb_jsonb`, the full covariance is read from there. Otherwise the orbit is taken from `q`, `e`, `i` and their uncertainties, without correlations.

In JSON, each object may carry `labels` and `cov`, or be a [JPL or MPC record](api.md#jpl-and-mpc-records), and you can mix these in one request:

```json
{
  "model": "neomod3",
  "objects": [
    {"id": "2027 AA", "q": 0.9, "e": 0.4, "i": 10, "H": 20.1, "sigH": 0.2,
     "labels": ["q", "e", "i"], "cov": [1.6e-5, -1.8e-5, 2.5e-5, 1e-5, 1e-5, 1e-2]},
    {"id": "2027 AB", "a": 2.5, "e": 0.6, "i": 5, "H": 18.3}
  ]
}
```

Above about 50,000 objects, prefer CSV. It uploads much faster than JSON with matrices.

## Options

Send these as form fields, in the query string, or next to `objects` in the JSON.

| Option | Default | Meaning |
|---|---|---|
| `model` | `greenstreet2012` | [Population model](model.md#choose-a-model) |
| `samples` | 100 | Monte Carlo draws per object, 2 to 1,000 |
| `seed` | random | Whole number. The same file, options and seed give the same results |

## Run a job

`POST /jobs/`

::::{tab-set}
:::{tab-item} curl
```bash
curl -F file=@discoveries.csv -F model=neomod3 -F samples=100 \
  https://apexgroup.web.illinois.edu/rubinrocks3/jobs/
```
:::
:::{tab-item} Python
```python
import io
import time

import pandas as pd
import requests

BASE = "https://apexgroup.web.illinois.edu/rubinrocks3"

with open("discoveries.csv", "rb") as f:
    r = requests.post(f"{BASE}/jobs/", files={"file": f}, data={"model": "neomod3"})
r.raise_for_status()
job = r.json()

while job["state"] in ("queued", "running"):
    time.sleep(5)
    r = requests.get(job["status_url"])
    r.raise_for_status()
    job = r.json()

if job["state"] == "failed":
    raise RuntimeError(job["error"])
r = requests.get(job["results_url"])
r.raise_for_status()
results = pd.read_csv(io.BytesIO(r.content))
```
:::
::::

The answer comes at once, with status 202:

```json
{
  "id": "JO2fxQswq4GqngI8d_GsLA",
  "state": "queued",
  "model": "neomod3",
  "samples": 100,
  "seed": 1,
  "objects": 3,
  "processed": 0,
  "counts": {},
  "error": null,
  "created": "2026-12-23T13:52:39Z",
  "started": null,
  "finished": null,
  "expires": null,
  "status_url": "https://apexgroup.web.illinois.edu/rubinrocks3/jobs/JO2fxQswq4GqngI8d_GsLA/",
  "results_url": "https://apexgroup.web.illinois.edu/rubinrocks3/jobs/JO2fxQswq4GqngI8d_GsLA/results/"
}
```

| Request | Purpose |
|---|---|
| `GET /jobs/<id>/` | Progress. `state` is `queued`, `running`, `done` or `failed`, and `processed` counts the finished objects. Asking every 5 to 10 seconds is enough |
| `GET /jobs/<id>/results/` | Results. Add `?format=csv.gz` or `?format=json` for another format than CSV |
| `DELETE /jobs/<id>/` | Cancel the job, or delete its results |

:::{important}
Results are kept for 7 days. Anyone who has the job's id can read or delete it, so treat the id as private.
:::

## Small batches

`POST /source_regions_batch/`

Takes the same input for up to 1,000 objects and answers in the same response. Add `?format=csv` for CSV in place of JSON.

```bash
curl -X POST -H "Content-Type: application/json" \
  https://apexgroup.web.illinois.edu/rubinrocks3/source_regions_batch/ -d '{
  "model": "granvik2018", "samples": 100,
  "objects": [
    {"id": "2027 AA", "a": 1.5, "e": 0.4, "i": 10, "H": 20.1,
     "siga": 0.01, "sige": 0.005, "sigi": 0.1, "sigH": 0.2},
    {"id": "2027 AB", "a": 2.5, "e": 0.6, "i": 5, "H": 18.3}
  ]}'
```

The rows are in the list `results`.

## Results

There is one row per object, in the order you sent them. Each has `id`, `status`, `message` and `coverage`, then the [model quantities](model.md#output-quantities), then the same names with the prefix `sigma_`. The `sigma_` values are empty for objects sent without uncertainties. A row with an error does not stop the others.

| `status` | Meaning |
|---|---|
| `ok` | The values are given. `message` says so if H is outside the model's range |
| `no_model_data` | The model holds nothing at this orbit |
| `error` | The row could not be used, and `message` says why |

`coverage` is the fraction of Monte Carlo draws that fell where the model has data. The statistics use only those draws.

## Limits

| Limit | Value |
|---|---|
| Objects in a job | 500,000 |
| Draws in a job (objects times `samples`) | 100 million, so 500,000 objects can have up to 200 samples each |
| Upload | 100 MB, also after unzipping |
| Unfinished jobs for one client address | 3 |

The [rate limits](api.md#rate-limits) apply here too.

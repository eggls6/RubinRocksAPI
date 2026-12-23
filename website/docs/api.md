# API reference

The API answers below this address:

```text
https://apexgroup.web.illinois.edu/rubinrocks3
```

| Endpoint | Input | Returns |
|---|---|---|
| [`/source_regions_from_id/`](#by-designation) | Designation | Means, sigmas and covariance |
| [`/source_regions/`](#by-orbit) | a, e, i | Interpolated values |
| [`/source_regions_sigma/`](#by-orbit-with-uncertainties) | a, e, i and 1-sigma errors | Means, sigmas and covariance |
| [`/source_regions_sigma_table/`](#individual-samples) | a, e, i and 1-sigma errors | Every Monte Carlo sample |
| [`/source_regions_covariance/`](#by-orbit-with-a-covariance-matrix) | An orbit and its covariance, or a JPL or MPC orbit record | Means, sigmas and covariance |
| [`/source_regions_covariance_table/`](#individual-samples) | The same | Every Monte Carlo sample |
| [`/source_regions_slice/`](#model-slice) | a, e, i and the variable to hold | Model grid cells |
| [`/models/`](#list-the-models) | Nothing | The models, with their ranges and columns |

These take `GET` requests about one object. The two covariance endpoints also take [`POST`](#full-covariance). For a list of objects, see [bulk requests](bulk.md).

Keep the slash at the end of each path. Without it the server first answers with a redirect.

:::{admonition} Coming from rubinrocks2?
:class: note
Change `rubinrocks2` to `rubinrocks3` in the address. Paths and parameters are the same, but [some answers differ](#changes-from-rubinrocks2).
:::

## Common parameters

### Model

Every endpoint about an orbit takes `model`:

| `model` | Also accepted | Needs H |
|---|---|---|
| `greenstreet2012` (default) | `greenstreet`, `neossat1`, `2` | no |
| `granvik2018` | `granvik`, `1` | yes |
| `neomod3` | `neomod`, `nesvorny2024`, `0` | yes |

[Choose a model](model.md#choose-a-model) says what each one covers and which source regions it has.

### Orbital elements

| Parameter | Meaning | Unit | Allowed |
|---|---|---|---|
| `a` | Semimajor axis | au | Above 0 |
| `e` | Eccentricity | none | 0 up to, but not including, 1 |
| `i` | Inclination | degrees | 0 to 180 |
| `H` | Absolute magnitude, required for `granvik2018` and `neomod3` and ignored otherwise | mag | Any. Outside the model's range, the nearest H bin is used |

### Sampling

The endpoints that carry uncertainties through the model also take these. All are optional.

| Parameter | Default | Meaning |
|---|---|---|
| `samples` | 100 | Number of Monte Carlo draws, 2 to 10,000 |
| `seed` | random | Whole number. The same seed gives the same numbers |
| `sigH` | 0 | 1-sigma uncertainty of H, independent of a, e and i |

## By designation

`GET /source_regions_from_id/`

Looks up the orbit and covariance in the [JPL Small-Body Database](https://ssd-api.jpl.nasa.gov/doc/sbdb.html) and samples them. H and its uncertainty come from the same database. If it has no covariance for the object, the 1-sigma uncertainties of the elements are used.

| Parameter | Required | Default | Meaning |
|---|---|---|---|
| `designation` | yes | | Any name or designation that the JPL database resolves to one object, such as `2026 AB1` or `Apophis` |
| `model`, `samples`, `seed` | no | | [Common parameters](#common-parameters) |

```bash
curl "https://apexgroup.web.illinois.edu/rubinrocks3/source_regions_from_id/?designation=2026%20AB1"
```

The response has the [statistics](#statistics-response) under `data`, and two more objects passed on from JPL: `object` (designation, SPK-ID, orbit class) and `orbit` (elements, covariance, observation arc, solution date). Shortened:

```json
{
  "model": "greenstreet2012",
  "author": "Rubin Rocks",
  "object": {
    "des": "2026 AB1",
    "fullname": "(2026 AB1)",
    "spkid": "54575232",
    "neo": true,
    "pha": false,
    "orbit_class": {"code": "APO", "name": "Apollo"}
  },
  "data": {
    "mean": {
      "a": 1.3058642775, "e": 0.2541371796, "i": 22.5579859223,
      "nu6": 0.4859441392,
      "MMR3to1": 0.0634266646,
      "IMC": 0.4506265972,
      "OMB": 0.0,
      "JFC": 0.0,
      "residence_time": 2.92311e-05,
      "cumulative_residence_time": 0.166801766
    },
    "coverage": 1.0
  }
}
```

## By orbit

`GET /source_regions/`

Interpolates the model at one orbit, without uncertainties. `a`, `e` and `i` are required, and so is `H` for `granvik2018` and `neomod3`.

```bash
curl "https://apexgroup.web.illinois.edu/rubinrocks3/source_regions/?a=2.5&e=0.6&i=45"
```

```json
{
  "model": "greenstreet2012",
  "author": "Rubin Rocks",
  "data": {
    "values": {
      "a": 2.5, "e": 0.6, "i": 45.0,
      "nu6": 0.1050466508,
      "MMR3to1": 0.6602536172,
      "IMC": 0.1670546396,
      "OMB": 0.0676440411,
      "JFC": 0.0,
      "residence_time": 1.23651e-05,
      "cumulative_residence_time": 0.8165048718
    },
    "units": {"a": "au", "e": "", "i": "deg", "nu6": "", "...": ""}
  }
}
```

The values are under `data.values` here, and under `data.mean` in the endpoints that sample. The echoed elements are rounded to four decimals. The calculation uses what you sent.

The same kind of request to NEOMOD3:

```bash
curl "https://apexgroup.web.illinois.edu/rubinrocks3/source_regions/?a=1.5&e=0.4&i=10&H=20.1&model=neomod3"
```

## By orbit with uncertainties

`GET /source_regions_sigma/`

Draws orbits from independent normal distributions around `a`, `e` and `i`, and returns statistics over the draws.

| Parameter | Required | Default | Meaning |
|---|---|---|---|
| `a`, `e`, `i` | yes | | [Orbital elements](#orbital-elements) |
| `siga` | yes | | 1-sigma uncertainty of a, in au |
| `sige` | yes | | 1-sigma uncertainty of e |
| `sigi` | yes | | 1-sigma uncertainty of i, in degrees |
| `model`, `samples`, `seed` | no | | [Common parameters](#common-parameters) |

```bash
curl "https://apexgroup.web.illinois.edu/rubinrocks3/source_regions_sigma/?a=2.5&e=0.6&i=45&siga=0.1&sige=0.1&sigi=2"
```

See [statistics response](#statistics-response) for the result.

## By orbit with a covariance matrix

`GET /source_regions_covariance/`

The same calculation, with correlations between the elements.

| Parameter | Required | Default | Meaning |
|---|---|---|---|
| `a`, `e`, `i` | yes | | [Orbital elements](#orbital-elements) |
| `cov` | yes | | Nine comma-separated numbers: the 3×3 covariance of (a, e, i), row by row, in au and degrees |
| `model`, `samples`, `seed` | no | | [Common parameters](#common-parameters) |

```bash
curl "https://apexgroup.web.illinois.edu/rubinrocks3/source_regions_covariance/?a=2.5&e=0.6&i=45&cov=1e-4,2e-5,0,2e-5,3e-4,1e-5,0,1e-5,2e-4"
```

From a NumPy array:

```python
params = {"a": 2.5, "e": 0.6, "i": 45, "cov": ",".join(map(str, cov.ravel()))}
```

### Full covariance

:::{admonition} Needs version 3.1
:class: note
This section and the next need version 3.1 of the API. [`/models/`](https://apexgroup.web.illinois.edu/rubinrocks3/models/) shows the version that is running under `version`. If that field is missing, the service still runs 3.0, which only takes the 3×3 matrix above.
:::

You can send the covariance matrix as your orbit fit produced it, without converting it to a, e and i first. Name its rows with `labels`, in any order. Three sets of elements work:

| Elements | `labels` must include | Units |
|---|---|---|
| Keplerian | `a`, `e`, `i` | au and degrees |
| Cometary | `q`, `e`, `i` | au and degrees |
| Cartesian | `x`, `y`, `z`, `vx`, `vy`, `vz` | au and au/day, heliocentric, ecliptic J2000 |

Send the value of each of these as a parameter of the same name. The draws are made in your elements, with all their correlations, and each draw is then converted to a, e and i.

| Parameter | Required | Meaning |
|---|---|---|
| `labels` | no | Names of the rows of `cov`. Without it, they are a, e and i |
| `cov` | yes | The full matrix, or one triangle of it in the order 11, 12, 22, 13, 23, 33 and so on, which is what JPL calls `cov=vec` |
| `sigH` | no | 1-sigma uncertainty of H, if `H` is not one of the labels |

- **H** can be a row of the matrix, if your fit correlates it with the orbit.
- **Other rows can stay in the matrix**: `node`, `peri`, `tp`, `M`, and the non-gravitational terms `A1`, `A2`, `A3` and `DT`. The models depend only on a, e, i and H, so these rows do not change the result and you need not send their values.
- **Keep all the digits.** Rounding a matrix of strongly correlated elements can make it an invalid covariance, and the request then fails with status 400.
- **Do not send JPL's `cov=src`.** It is a square root of the covariance and gives wrong results without an error.

Draws on unbound orbits are left out, which lowers `coverage`.

With `POST`, send JSON:

```python
import requests

r = requests.post(
    "https://apexgroup.web.illinois.edu/rubinrocks3/source_regions_covariance/",
    json={
        "model": "neomod3", "samples": 1000,
        "q": 0.9, "e": 0.4, "i": 10, "H": 20.1, "sigH": 0.2,
        "labels": ["q", "e", "i"],
        "cov": [[1.6e-5, -1.8e-5, 1.0e-5],
                [-1.8e-5, 2.5e-5, 1.0e-5],
                [1.0e-5, 1.0e-5, 1.0e-2]],
    },
    timeout=60,
)
r.raise_for_status()
result = r.json()
```

With `GET`, separate the labels and the numbers with commas. This is the same request, with one triangle of the matrix:

```bash
curl "https://apexgroup.web.illinois.edu/rubinrocks3/source_regions_covariance/?model=neomod3&samples=1000&q=0.9&e=0.4&i=10&H=20.1&sigH=0.2&labels=q,e,i&cov=1.6e-5,-1.8e-5,2.5e-5,1e-5,1e-5,1e-2"
```

### JPL and MPC records

You can also `POST` an orbit record from JPL or the Minor Planet Center unchanged. `model`, `samples` and `seed` then go in the query string.

- **JPL Small-Body Database.** Ask it for `cov=mat`, `full-prec=true` and `phys-par=true`. H and its uncertainty are taken from the record.
- **Minor Planet Center.** Send the orbit in MPC_ORB JSON, as the [MPC orbits API](https://docs.minorplanetcenter.net/mpc-ops-docs/apis/get-orb/) returns it. MPC gives no uncertainty for H. If you have one, add it to the record as `sigH`.

```python
import requests

record = requests.get(
    "https://ssd-api.jpl.nasa.gov/sbdb.api",
    params={"sstr": "2026 AB1", "cov": "mat", "full-prec": "true", "phys-par": "true"},
    timeout=60,
).json()

r = requests.post(
    "https://apexgroup.web.illinois.edu/rubinrocks3/source_regions_covariance/",
    params={"model": "neomod3"}, json=record, timeout=60,
)
r.raise_for_status()
result = r.json()
```

For an object that JPL already lists, [`/source_regions_from_id/`](#by-designation) does this in one request.

## Statistics response

`/source_regions_from_id/`, `/source_regions_sigma/` and `/source_regions_covariance/` return these fields under `data`:

| Field | Content |
|---|---|
| `mean` | Mean of each quantity over the draws |
| `sigma` | Standard deviation of each quantity |
| `units` | Unit of each quantity, empty when it has none |
| `cov.labels` | Order of the rows and columns in `cov.values` |
| `cov.values` | Covariance matrix of the elements and the model quantities |
| `coverage` | Fraction of the draws that fell where the model has data. The statistics use only those |

The two endpoints that take an orbit also return `input`, with your orbit and the covariance that was sampled. [Output quantities](model.md#output-quantities) explains what each quantity means.

Repeated requests differ slightly unless you set `seed`.

## Individual samples

`GET /source_regions_sigma_table/`
`GET` or `POST /source_regions_covariance_table/`

These take the same parameters as the endpoints without `_table` and return the draws instead of the statistics, for histograms or your own analysis. Draws that fall where the model has no data are left out, so there can be fewer than `samples`.

| Parameter | Required | Default | Meaning |
|---|---|---|---|
| `output` | no | `table` | Layout of the JSON: `table`, `records`, `split`, `index`, `columns` or `values`, as in [pandas `to_json`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_json.html) |

```python
import pandas as pd
import requests

r = requests.get(
    "https://apexgroup.web.illinois.edu/rubinrocks3/source_regions_sigma_table/",
    params={"a": 2.5, "e": 0.6, "i": 45, "siga": 0.1, "sige": 0.1, "sigi": 2,
            "samples": 500, "output": "records"},
    timeout=60,
)
draws = pd.DataFrame(r.json())
```

## Model slice

`GET /source_regions_slice/`

Returns every model grid cell that shares one value of a, e or i. For `granvik2018` and `neomod3`, the cells are also at the H nearest to yours.

| Parameter | Required | Default | Meaning |
|---|---|---|---|
| `a`, `e`, `i` | yes | | [Orbital elements](#orbital-elements), and `H` where the model needs it. Only the one named in `slicevariable` selects the slice, but all three must be present |
| `slicevariable` | no | `i` | Element to hold constant: `a`, `e` or `i`. The nearest grid value is used |
| `output` | no | `table` | JSON layout, as for [individual samples](#individual-samples) |

This request returns all cells at i = 25°, whatever `a` and `e` are:

```bash
curl "https://apexgroup.web.illinois.edu/rubinrocks3/source_regions_slice/?a=1.5&e=0.5&i=25&slicevariable=i&output=records"
```

For `greenstreet2012`, a slice at constant i holds 4,200 cells and is about 1 MB. Its columns `an`, `en` and `in` are the elements scaled for the nearest-neighbour search. You can ignore them.

## List the models

`GET /models/`

Returns every model with its reference, range, bin width, source regions and columns. From version 3.1 on, `version` gives the version of the API.

## Errors

Errors are JSON:

```json
{"error": {"code": 400, "name": "Bad Request", "message": "parameter 'H' is required for neomod3"}}
```

| Status | Cause |
|---|---|
| 400 | A parameter or file is missing or invalid |
| 404 | No such endpoint, object or job, or a designation that JPL does not list or that matches several objects. Also an orbit where `granvik2018` or `neomod3` has no data |
| 409 | Job results requested before the job is done |
| 413 | Too many objects or draws, or the upload is too large |
| 422 | The JPL database has no elliptical orbit, or no H, for the object |
| 429 | Too many requests, or too many unfinished jobs |
| 502 | The JPL database did not answer |

### Rate limits

Each client address may send 100 requests per second and 2,000 per minute.

### Orbits the model does not cover

Where a model holds no objects, `granvik2018` and `neomod3` answer with status 404. `greenstreet2012` answers with status 200 and all five probabilities at 0, as it always has. Comet 1P/Halley, with a = 17.9 au, is an example. In a [bulk request](bulk.md#results), such an object gets the status `no_model_data`, whatever the model.

An H outside a model's range is not an error. The nearest H bin is used.

## Use from a web page

Any web page may call the API from the browser, because its responses allow requests from other sites (CORS).

## Changes in version 3.1

- [Full covariances](#full-covariance) in Keplerian, cometary or Cartesian elements, for one object and [in bulk](bulk.md#full-covariances).
- [JPL and MPC orbit records](#jpl-and-mpc-records) are accepted unchanged.
- `/source_regions_from_id/` draws the correlated e and q themselves, where 3.0 approximated a from them. For well-observed objects the difference is negligible.
- `/models/` gives the `version`.

Requests that work with 3.0 keep working. With a `seed`, they return the same numbers, except those with correlated elements.

## Changes from rubinrocks2

The earlier version at `https://apexgroup.web.illinois.edu/rubinrocks2` still runs, but it is due to be retired. No date is set. Its endpoints are all in rubinrocks3, with the same paths and parameters. What differs:

- **Probabilities add up to 1.** Near empty cells of the Greenstreet model, the old values added up to less. In a synthetic population of 300,000 near-Earth objects, this changes about 10% of them.
- **Empty draws are left out.** Monte Carlo draws that fall where the model has no data no longer count in the statistics, and are missing from the `_table` responses. `coverage` gives the fraction that remains.
- **Errors are JSON.** Bad input that gave status 500 now gives 400 or 404.
- **`samples` has a limit** of 10,000.
- **More digits.** `/source_regions/` echoes the elements with four decimals instead of two.
- **New fields.** Responses gain `model`, and those with statistics gain `coverage`.

New in rubinrocks3 are the [choice of model](model.md#choose-a-model), [bulk requests](bulk.md), `seed`, and calls from web pages.

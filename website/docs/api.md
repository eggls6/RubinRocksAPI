# API reference

All endpoints answer `GET` requests below this address:

```text
https://apexgroup.web.illinois.edu/rubinrocks2
```

| Endpoint | Input | Returns |
|---|---|---|
| [`/source_regions_from_id/`](#by-designation) | Designation | Means, sigmas and covariance |
| [`/source_regions/`](#by-orbit) | a, e, i | Interpolated values |
| [`/source_regions_sigma/`](#by-orbit-with-uncertainties) | a, e, i and 1-sigma errors | Means, sigmas and covariance |
| [`/source_regions_sigma_table/`](#individual-samples) | a, e, i and 1-sigma errors | Every Monte Carlo sample |
| [`/source_regions_covariance/`](#by-orbit-with-a-covariance-matrix) | a, e, i and a 3×3 covariance | Means, sigmas and covariance |
| [`/source_regions_covariance_table/`](#individual-samples) | a, e, i and a 3×3 covariance | Every Monte Carlo sample |
| [`/source_regions_slice/`](#model-slice) | a, e, i and the variable to hold | Model grid cells |

Keep the slash at the end of each path. Without it the server first answers with a redirect.

## Orbital elements

These parameters mean the same in every endpoint that takes an orbit.

| Parameter | Meaning | Unit | Model covers |
|---|---|---|---|
| `a` | Semimajor axis | au | 0 to 4.2 |
| `e` | Eccentricity | none | 0 to 1 |
| `i` | Inclination | degrees | 0 to 180 |

## By designation

`GET /source_regions_from_id/`

Looks up the orbit and covariance in the [JPL Small-Body Database](https://ssd-api.jpl.nasa.gov/doc/sbdb.html), converts the covariance to a, e and i, and samples it.

| Parameter | Required | Default | Meaning |
|---|---|---|---|
| `designation` | yes | | Any name or designation that the JPL database resolves to one object, such as `2026 AB1` or `Apophis` |
| `samples` | no | 100 | Number of Monte Carlo draws |

```bash
curl "https://apexgroup.web.illinois.edu/rubinrocks2/source_regions_from_id/?designation=2026%20AB1"
```

The response has the [statistics](#statistics-response) under `data`, and two more objects passed on from JPL: `object` (designation, SPK-ID, orbit class) and `orbit` (elements, covariance, observation arc, solution date). Shortened:

```json
{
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
      "a": 1.31, "e": 0.25, "i": 22.56,
      "nu6": 0.4860651667,
      "MMR3to1": 0.0635165391,
      "IMC": 0.4504156954,
      "OMB": 0.0,
      "JFC": 0.0,
      "residence_time": 2.92106e-05,
      "cumulative_residence_time": 0.1667358599
    }
  }
}
```

## By orbit

`GET /source_regions/`

Interpolates the model at one orbit, without uncertainties. `a`, `e` and `i` are required.

```bash
curl "https://apexgroup.web.illinois.edu/rubinrocks2/source_regions/?a=2.5&e=0.6&i=45"
```

```json
{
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

The values are under `data.values` here, and under `data.mean` in the endpoints that sample. The echoed `a`, `e` and `i` are rounded to two decimals. The calculation uses what you sent.

## By orbit with uncertainties

`GET /source_regions_sigma/`

Draws orbits from independent normal distributions around `a`, `e` and `i`, and returns statistics over the draws.

| Parameter | Required | Default | Meaning |
|---|---|---|---|
| `a`, `e`, `i` | yes | | [Orbital elements](#orbital-elements) |
| `siga` | yes | | 1-sigma uncertainty of a, in au |
| `sige` | yes | | 1-sigma uncertainty of e |
| `sigi` | yes | | 1-sigma uncertainty of i, in degrees |
| `samples` | no | 100 | Number of Monte Carlo draws |

```bash
curl "https://apexgroup.web.illinois.edu/rubinrocks2/source_regions_sigma/?a=2.5&e=0.6&i=45&siga=0.1&sige=0.1&sigi=2"
```

See [statistics response](#statistics-response) for the result.

## By orbit with a covariance matrix

`GET /source_regions_covariance/`

The same calculation, with correlations between the elements.

| Parameter | Required | Default | Meaning |
|---|---|---|---|
| `a`, `e`, `i` | yes | | [Orbital elements](#orbital-elements) |
| `cov` | yes | | Nine comma-separated numbers: the 3×3 covariance of (a, e, i), row by row, in au and degrees |
| `samples` | no | 100 | Number of Monte Carlo draws |

```bash
curl "https://apexgroup.web.illinois.edu/rubinrocks2/source_regions_covariance/?a=2.5&e=0.6&i=45&cov=1e-4,2e-5,0,2e-5,3e-4,1e-5,0,1e-5,2e-4"
```

From a NumPy array:

```python
params = {"a": 2.5, "e": 0.6, "i": 45, "cov": ",".join(map(str, cov.ravel()))}
```

## Statistics response

`/source_regions_from_id/`, `/source_regions_sigma/` and `/source_regions_covariance/` return these fields under `data`:

| Field | Content |
|---|---|
| `mean` | Mean of each quantity over the draws |
| `sigma` | Standard deviation of each quantity |
| `units` | Unit of each quantity, empty when it has none |
| `cov.labels` | Order of the rows and columns in `cov.values` |
| `cov.values` | 10×10 covariance matrix of the three elements and the seven model quantities |

The two endpoints that take an orbit also return `input`, with your orbit and the covariance that was sampled. [Output quantities](model.md#output-quantities) explains what each quantity means.

Draws are not seeded, so repeated requests differ slightly. A draw that falls outside the model is moved to the edge of the grid.

## Individual samples

`GET /source_regions_sigma_table/`
`GET /source_regions_covariance_table/`

These take the same parameters as the endpoints without `_table` and return every draw instead of the statistics, for histograms or your own analysis.

| Parameter | Required | Default | Meaning |
|---|---|---|---|
| `output` | no | `table` | Layout of the JSON: `table`, `records`, `split`, `index`, `columns` or `values`, as in [pandas `to_json`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_json.html) |

```python
import pandas as pd
import requests

r = requests.get(
    "https://apexgroup.web.illinois.edu/rubinrocks2/source_regions_sigma_table/",
    params={"a": 2.5, "e": 0.6, "i": 45, "siga": 0.1, "sige": 0.1, "sigi": 2,
            "samples": 500, "output": "records"},
    timeout=60,
)
draws = pd.DataFrame(r.json())
```

## Model slice

`GET /source_regions_slice/`

Returns every model grid cell that shares one value of a, e or i.

| Parameter | Required | Default | Meaning |
|---|---|---|---|
| `a`, `e`, `i` | yes | | [Orbital elements](#orbital-elements). Only the one named in `slicevariable` selects the slice, but all three must be present |
| `slicevariable` | no | `i` | Element to hold constant: `a`, `e` or `i`. The nearest grid value is used |
| `output` | no | `table` | JSON layout, as for [individual samples](#individual-samples) |

This request returns all cells at i = 25°, whatever `a` and `e` are:

```bash
curl "https://apexgroup.web.illinois.edu/rubinrocks2/source_regions_slice/?a=1.5&e=0.5&i=25&slicevariable=i&output=records"
```

A slice at constant i holds 4,200 cells and is about 1 MB. The columns `an`, `en` and `in` are the elements scaled for the nearest-neighbour search. You can ignore them.

## Errors

Errors come back as short HTML text, not JSON, so check the status code before you parse the body.

| Status | Cause |
|---|---|
| 400 | A required parameter is missing or is not a number, `cov` does not have nine values, or `slicevariable` is not `a`, `e` or `i` |
| 404 | No such endpoint |
| 429 | Too many requests |
| 500 | The JPL database does not resolve the designation to one object, or has no covariance for it. Also a negative sigma, a `samples` value that is not a whole number, or an unknown `output` |

### Rate limits

Each client address may send 100 requests per second and 2,000 per minute.

### Orbits the model does not cover

An orbit outside the grid does not raise an error. The API takes the nearest cells at the edge of the model, which often hold no objects, and then all five probabilities are 0. Comet 1P/Halley, with a = 17.9 au, is an example. Close to the edge of the populated region, some of the eight cells are empty and the probabilities add up to less than 1. Check that a is below 4.2 au, and divide by the sum if you need probabilities that add up to 1.

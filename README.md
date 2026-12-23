# RubinRocksAPI
Rubin Rocks API for near-Earth asteroid dynamical histories and evolution models.

The current version is **rubinrocks3**, at `https://apexgroup.web.illinois.edu/rubinrocks3`. Ask about one object:

```bash
curl "https://apexgroup.web.illinois.edu/rubinrocks3/source_regions_from_id/?designation=2026%20AB1&model=neomod3"
```

or about a whole catalogue of up to 500,000 objects:

```bash
curl -F file=@discoveries.csv -F model=neomod3 https://apexgroup.web.illinois.edu/rubinrocks3/jobs/
```

You can choose between three population models: `greenstreet2012` (default), `granvik2018` and `neomod3`.

The earlier version, rubinrocks2, still runs but is due to be retired. To move a request over, change `rubinrocks2` to `rubinrocks3` in its address.

For more information please visit the [Rubin Rocks documentation website](https://eggls6.github.io/RubinRocksAPI/) or the documentation on [Read the Docs](https://rubinrocks.readthedocs.io/).

## Acknowledgments
This material is based upon work supported by the National Science Foundation under Grant No. AST 23-07570.

## Disclaimer
Any opinions, findings, and conclusions or recommendations expressed in this material are those of the author(s) and do not necessarily reflect the views of the National Science Foundation.

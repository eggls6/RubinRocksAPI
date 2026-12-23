# Models

Rubin Rocks reads its answers from three published models of the near-Earth object population. Each says how many objects to expect on every kind of orbit, and what share of them came from each source region.

## Choose a model

| `model` | Reference | Range | Needs H |
|---|---|---|---|
| `greenstreet2012` (default) | [Greenstreet, Ngo and Gladman (2012)](https://www.sciencedirect.com/science/article/pii/S0019103511004374), NEOSSat-1.0 | a < 4.2 au | no |
| `granvik2018` | Granvik et al. (2018) | 0.3 < a < 4.2 au, 15 < H < 25 | yes |
| `neomod3` | Nesvorný et al. (2024) | a < 4.2 au, i < 88°, 15 < H < 28 | yes |

Use `granvik2018` or `neomod3` if you know the absolute magnitude H and want the answer to depend on it. An H outside the range is evaluated in the nearest H bin, so treat those results with care.

## Source regions

The models divide the asteroid belt differently, so compare their probabilities with care.

| Name in the API | Source region | Greenstreet | Granvik | NEOMOD3 |
|---|---|---|---|---|
| `nu6` | The ν<sub>6</sub> secular resonance, at the inner edge of the main belt | yes | yes | yes |
| `MMR3to1` | The 3:1 mean-motion resonance with Jupiter, near 2.5 au | yes | yes | yes |
| `MMR5to2` | The 5:2 resonance with Jupiter | | yes | yes |
| `MMR2to1` | The 2:1 resonance with Jupiter | | yes | yes |
| `MMR7to3`, `MMR8to3`, `MMR9to4`, `MMR11to5` | The 7:3, 8:3, 9:4 and 11:5 resonances with Jupiter | | | yes |
| `inner` | Weak resonances of the inner belt | | | yes |
| `HUN` | Hungarias | | yes | yes |
| `PHO` | Phocaeas | | yes | yes |
| `IMC` | Intermediate Mars crossers | yes | | |
| `OMB` | The outer main belt | yes | | |
| `JFC` | Jupiter-family comets | yes | yes | yes |

## Output quantities

Source regions
: Each name above holds the probability that an object on this orbit came from that region. The probabilities of one model add up to 1 wherever it has data.

`residence_time` (Greenstreet)
: The residence time distribution R<sub>NEO</sub>(a, e, i): the share of the whole population's time that is spent in one grid cell. It adds up to 1 over the full grid. A larger value means more objects are expected on such orbits.

`cumulative_residence_time` (Greenstreet)
: Running sum of `residence_time` through the model table, which is ordered by a, then e, then i. It is therefore close to the share of the population with a smaller semimajor axis than the cell.

`N` (Granvik and NEOMOD3)
: The modelled number of objects in the grid cell.

`sigN`, `sig_…` (Granvik)
: The model's own uncertainty of `N` and of each probability. Do not confuse them with the `sigma` of a response, which comes from the uncertainty of your orbit.

`albedo_cat_…`, `collprob`, `MOID` (Granvik)
: Two albedo-category fractions with their uncertainties, and two more columns as given in the published file. Bulk results leave out these and the `sig_…` columns of the probabilities.

## Explore the models

Choose a model and a source region to see which orbits that region feeds. Dark cells are orbits where most objects came from that source, averaged over all inclinations. Granvik 2018 and NEOMOD3 also depend on the absolute magnitude H: move the slider from bright, large objects to faint, small ones.

<div class="tool" id="explorer">
<div class="row"><label>Model<select id="m-model"><option value="greenstreet2012">Greenstreet 2012 (default)</option><option value="granvik2018">Granvik 2018</option><option value="neomod3">NEOMOD3</option></select></label><label id="m-h-box" hidden>Absolute magnitude H: <span id="m-h-text"></span><input id="m-h" type="range" step="1"></label></div>
<div class="pick" role="group" aria-label="Quantity shown"></div>
<canvas id="map" role="img" aria-label="Map of the chosen model by semimajor axis and eccentricity"></canvas>
<p id="read" aria-live="off"></p>
</div>

The maps are condensed from the published model files. Each value in the Granvik and NEOMOD3 maps covers a slice of 1 mag in H, while the API uses bins of 0.25 mag.

<script defer src="../_static/explorer.js"></script>

## Grids

| Model | a | e | i | H |
|---|---|---|---|---|
| `greenstreet2012` | 0 to 4.2 au in steps of 0.05 | 0 to 1 in steps of 0.02 | 0 to 180° in steps of 2° | |
| `granvik2018` | 0.3 to 4.2 au in steps of 0.1 | 0 to 1 in steps of 0.04 | 0 to 180° in steps of 4° | 15 to 25 in steps of 0.25 |
| `neomod3` | 0 to 4.2 au in steps of 0.1 | 0 to 1 in steps of 0.04 | 0 to 88° in steps of 4° | 15 to 28 in steps of 0.25 |

The Greenstreet grid has 378,000 cells, of which 31% hold objects.

## How values are interpolated

**`greenstreet2012`:** the API scales a, e and i by the extent of the grid and finds the eight nearest cell centres. It averages their values with weights of one over distance. Cells that no test particle visited are left out of the source probabilities, so these add up to 1. An orbit exactly on a cell centre returns that cell unchanged.

**`granvik2018` and `neomod3`:** the API interpolates the number of objects from each source linearly between cell centres, then divides by the total.

## How the Greenstreet integrations were run

The model followed test particles from five source regions until they hit the Sun or a planet, went beyond 19 au, or reached the end of the integration. The time that particles spend in each part of orbit space shows where near-Earth objects should be found, and which source they came from.

The integrations used the N-body code SWIFT-RMVS4 with a default time step of 6 hours, and included the planets from Venus to Neptune but not Mercury. Particles were followed for up to 150 million years per source region, and their orbits were recorded every 1,000 years. In total the integrations took about 1,000 CPU years.

## What the uncertainties leave out

The means and sigmas carry the uncertainty of your orbit through the model. They do not include the uncertainty or bias of the model itself, so the true uncertainty of a source probability is larger. Asking more than one model gives an impression of how much the choice matters.

## References

- Greenstreet, S., Ngo, H., and Gladman, B. (2012). The orbital distribution of near-Earth objects inside Earth's orbit. *Icarus*, 217(1), 355–366. [ScienceDirect](https://www.sciencedirect.com/science/article/pii/S0019103511004374), [ADS](https://ui.adsabs.harvard.edu/abs/2012Icar..217..355G)
- Granvik, M., et al. (2018). Debiased orbit and absolute-magnitude distributions for near-Earth objects. *Icarus*, 312, 181–207. [DOI](https://doi.org/10.1016/j.icarus.2018.04.018)
- Nesvorný, D., et al. (2024). NEOMOD 3: The debiased size distribution of Near Earth Objects. *Icarus*, 417, 116110. [DOI](https://doi.org/10.1016/j.icarus.2024.116110)

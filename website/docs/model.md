# Dynamical model

Rubin Rocks reads its answers from NEOSSat-1.0, the model of the near-Earth object population by [Greenstreet, Ngo and Gladman (2012)](https://www.sciencedirect.com/science/article/pii/S0019103511004374). The model followed test particles from five source regions until they hit the Sun or a planet, went beyond 19 au, or reached the end of the integration. The time that particles spend in each part of orbit space shows where near-Earth objects should be found, and which source they came from.

## Explore the model

Pick a source region to see which orbits it feeds. Dark cells are orbits where most objects came from that source, averaged over all inclinations.

<div class="tool" id="explorer">
<div class="pick" role="group" aria-label="Quantity shown"></div>
<canvas id="map" role="img" aria-label="Map of the model by semimajor axis and eccentricity"></canvas>
<p id="read" aria-live="off"></p>
</div>

<script defer src="../_static/model-map.js"></script>
<script defer src="../_static/explorer.js"></script>

## Source regions

| Name in the API | Source region |
|---|---|
| `nu6` | The ν<sub>6</sub> secular resonance, at the inner edge of the main belt |
| `MMR3to1` | The 3:1 mean-motion resonance with Jupiter, near 2.5 au |
| `IMC` | Intermediate Mars crossers |
| `OMB` | The outer main belt |
| `JFC` | Jupiter-family comets |

## Output quantities

`nu6`, `MMR3to1`, `IMC`, `OMB`, `JFC`
: Probability that an object on this orbit came from the source region. The five add up to 1 in every cell that holds objects.

`residence_time`
: The residence time distribution R<sub>NEO</sub>(a, e, i): the share of the whole population's time that is spent in one grid cell. It adds up to 1 over the full grid. A larger value means more objects are expected on such orbits.

`cumulative_residence_time`
: Running sum of `residence_time` through the model table, which is ordered by a, then e, then i. It is therefore close to the share of the population with a smaller semimajor axis than the cell.

## Grid

| Element | Range | Cell size | Cells |
|---|---|---|---|
| a | 0 to 4.2 au | 0.05 au | 84 |
| e | 0 to 1 | 0.02 | 50 |
| i | 0 to 180° | 2° | 90 |

That makes 378,000 cells, of which 31% hold objects.

## How values are interpolated

The API scales a, e and i by the extent of the grid and finds the eight nearest cell centres. It averages their values with weights of one over distance. An orbit exactly on a cell centre returns that cell unchanged.

## How the integrations were run

The integrations used the N-body code SWIFT-RMVS4 with a default time step of 6 hours, and included the planets from Venus to Neptune but not Mercury. Particles were followed for up to 150 million years per source region, and their orbits were recorded every 1,000 years. In total the integrations took about 1,000 CPU years.

## What the uncertainties leave out

The means and sigmas carry the uncertainty of your orbit through the model. They do not include the uncertainty or bias of the model itself, so the true uncertainty of a source probability is larger.

## Reference

Greenstreet, S., Ngo, H., and Gladman, B. (2012). The orbital distribution of near-Earth objects inside Earth's orbit. *Icarus*, 217(1), 355–366. [ScienceDirect](https://www.sciencedirect.com/science/article/pii/S0019103511004374), [ADS](https://ui.adsabs.harvard.edu/abs/2012Icar..217..355G)

# About Rubin Rocks

The [Vera C. Rubin Observatory](https://rubinobservatory.org/) will find near-Earth objects far faster than anyone can integrate their orbits one by one. Rubin Rocks gives each discovery a dynamical history from integrations that have already been run, through an API that a survey pipeline can call.

Its authors are Samuel Cornwall, Siegfried Eggl, Sarah Greenstreet and Dmitrii Vavilov. It is developed by the [APEX group](https://apexgroup.web.illinois.edu/) at the University of Illinois Urbana-Champaign and the [DiRAC Institute](https://dirac.astro.washington.edu/) at the University of Washington. There is also a [web form](https://apexgroup.web.illinois.edu/rubinrocks2/html/rubinrocks2) that plots the results, and an earlier edition of this documentation on [Read the Docs](https://rubinrocks.readthedocs.io/).

<div class="logos"><img src="../_static/img/uiuc.png" alt="University of Illinois Urbana-Champaign"><img src="../_static/img/uw.png" alt="University of Washington"></div>

## Cite the service

If Rubin Rocks was useful in your work, please add this sentence to your acknowledgements:

> This research made use of Rubin Rocks, a service supported by the National Science Foundation under Grant No. #AST 23-07570.

Please also cite the [model](model.md#reference) that the results come from.

## Acknowledgements

This material is based upon work supported by the National Science Foundation under grants AST-2307569 and AST-2307570. The award is partially funded by a gift from Charles Simonyi to the NSF Division of Astronomical Sciences and recognizes contributions to Rubin Observatory's Legacy Survey of Space and Time.

## Disclaimer

Any opinions, findings, and conclusions or recommendations expressed in this material are those of the authors and do not necessarily reflect the views of the National Science Foundation.

## The landing-page animation

The animation shows eight test particles that start in the five source regions and move under the gravity of the Sun and the planets from Venus to Neptune for 1.5 million years. It was computed with the [REBOUND](https://rebound.readthedocs.io/) integrator MERCURIUS. Of the 80 particles integrated, it shows the one from each region that spent the longest as a near-Earth object, and a second one each from the ν<sub>6</sub> resonance, the 3:1 resonance and the outer main belt, so it is an illustration of the process and not a sample of the population. It does not use the model that the API serves.

Colours follow the Rubin Observatory palette, taken from its open-source [style dictionary](https://github.com/lsst-sqre/squareone). This site is not an official Rubin Observatory publication.

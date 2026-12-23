About Rubin Rocks
==================
Rubin Rocks is an API service that returns dynamical information for near-Earth objects given a user defined
set of orbital parameters.


Dynamical Models
----------------

The API offers three models of the near-Earth object population, see :ref:`models`.

#. Greenstreet et al. (2012) / NEOSSat1, ``greenstreet2012``, the default
#. Granvik et al. (2018), ``granvik2018``
#. Nesvorný et al. (2024) / NEOMOD3, ``neomod3``

The last two also depend on the absolute magnitude H. The references below describe how they were made.

The Greenstreet et al. (2012) model contains the probability distribution of residence time held
by near-Earth object like test-particles in (a,e,i) cells of size (0.05 au,0.02, 2.0 degrees), respectively, 
originating in the five source regions, i.e. Intermediate Mars Crosser (IMC) population, Jupiter Family Comet (JFC) population, The 3:1 mean-motion resonance with Jupiter, Outer Main-Belt (OMB) population,
and the secular resonance nu6. Here, a is the semimajor axis, e the orbital eccentricity and i the inclination of a test particle.	
The N-body code SWIFT-RMVS4 was used to create the dynamical dataset. The default timestep was 6h,
which allowed high-speed encounters with Earth and Venus to be correctly resolved. 
A record of the orbital elements of all test particles was logged every 1000 years. 
The gravitational perturbations of Venus–Neptune were included. 
Mercury was not present in these integrations. 
Once a test particle reached the NEO region it was tracked until it either struck the Sun, 
struck a planet, travelled outside 19 au from the Sun, or the final integration time was reached. 
Test particles were monitored for 150 Myr in each asteroidal source region.
For details see Greenstreet et al. (2012).

API Output
------------
Estimated probabilities that a given near-Earth Object comes from a particular source region:

* nu6: secular resonance nu6 (all models),
* MMR3to1: The 3:1 mean-motion resonance with Jupiter (all models),
* JFC: Jupiter Family Comet (JFC) population (all models),
* IMC: Intermediate Mars Crosser (IMC) population (Greenstreet),
* OMB: Outer Main-Belt (OMB) population (Greenstreet),
* MMR5to2, MMR2to1: The 5:2 and 2:1 resonances with Jupiter (Granvik, NEOMOD3),
* HUN, PHO: Hungarias and Phocaeas (Granvik, NEOMOD3),
* MMR7to3, MMR8to3, MMR9to4, MMR11to5: The 7:3, 8:3, 9:4 and 11:5 resonances with Jupiter (NEOMOD3),
* inner: Weak resonances of the inner belt (NEOMOD3).

Other quantities:

* residence_time: residence time probability distribution R_NEO (a,e,i) (Greenstreet),
* cumulative_residence_time: cumulative residence time (Greenstreet),
* N: modelled number of objects in the grid cell (Granvik, NEOMOD3).

The query interpolates values for the orbital element set provided by the user. 
If uncertainties are provided mean and covariance for the above quantities are calculated through Monte Carlo sampling. Please note, that those statistics do not account for potential model bias. 


References
----------
`Greenstreet, S., Ngo, H. and Gladman, B., 2012. The orbital distribution of near-Earth objects inside Earth’s orbit. Icarus, 217(1), pp.355-366. <https://www.sciencedirect.com/science/article/pii/S0019103511004374>`_

`Granvik, M. et al., 2018. Debiased orbit and absolute-magnitude distributions for near-Earth objects. Icarus, 312, pp.181-207. <https://doi.org/10.1016/j.icarus.2018.04.018>`_

`Nesvorný, D. et al., 2024. NEOMOD 3: The debiased size distribution of Near Earth Objects. Icarus, 417, 116110. <https://doi.org/10.1016/j.icarus.2024.116110>`_

.. api

Rubin Rocks API
===============
This page contains a list of various Rubin Rocks API endpoints that can be used to extract dynamical information for near-Earth objects.
The API endpoints simply follow the main URL `https://apexgroup.web.illinois.edu/rubinrocks3 <https://apexgroup.web.illinois.edu/rubinrocks3>`_ .

This is version 3 of the API. To move a request over from ``rubinrocks2``, change ``rubinrocks2`` to ``rubinrocks3`` in its address. Paths and parameters are the same.
The `new documentation website <https://eggls6.github.io/RubinRocksAPI/>`_ describes every endpoint in more detail and lists `what differs from rubinrocks2 <https://eggls6.github.io/RubinRocksAPI/api/#changes-from-rubinrocks2>`_ .

.. _models:

Choose a model
--------------
Add ``model`` to any request to choose the near-Earth object population model.

.. list-table::
   :header-rows: 1

   * - ``model``
     - Reference
     - Range
     - Needs H
   * - ``greenstreet2012`` (default)
     - Greenstreet et al. (2012)
     - a < 4.2 au
     - no
   * - ``granvik2018``
     - Granvik et al. (2018)
     - 0.3 < a < 4.2 au, 15 < H < 25
     - yes
   * - ``neomod3``
     - Nesvorný et al. (2024)
     - a < 4.2 au, i < 88 deg, 15 < H < 28
     - yes

``H`` is the absolute magnitude. An H outside a model's range is evaluated in the nearest H bin. The source probabilities of a model add up to 1 wherever it has data.
The endpoint `/models/ <https://apexgroup.web.illinois.edu/rubinrocks3/models/>`_ lists the ranges, source regions and columns of every model.

Retrieve dynamical information of a near-Earth Object by Name
-------------------------------------------------------------
This API endpoint provides dynamical histories of objects by name or designation. The names and orbits are resolved through `NASA's Small-Body Database (SBDB) <https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/>`_ . 

.. http:get:: /source_regions_from_id/
   :noindex:

   Retrieve dynamical information of a near-Earth Object by Designation

   :query designation: (*required*) -- designation of object (as defined in NASA SBDB)
   :query model: ``greenstreet2012`` (default), ``granvik2018`` or ``neomod3``. See :ref:`models`
   :query samples: Number of Monte Carlo samples, 2 to 10,000 (default 100)
   :query seed: Integer. The same seed gives the same numbers

**Example Request**
    .. tab-set::

        .. tab-item:: Browser

            `https://apexgroup.web.illinois.edu/rubinrocks3/source_regions_from_id/?designation=2026%20AB1 <https://apexgroup.web.illinois.edu/rubinrocks3/source_regions_from_id/?designation=2026%20AB1>`_

        .. tab-item:: Python

            .. code-block:: python

                import requests
                import json

                url = 'https://apexgroup.web.illinois.edu/rubinrocks3/source_regions_from_id/'
                params = {      'designation': '2026 AB1'
                                }
                r = requests.get(url, params=params)
                print(json.dumps(r.json(), indent=4))

        .. tab-item:: Bash

            .. code-block:: bash

                curl -X GET "https://apexgroup.web.illinois.edu/rubinrocks3/source_regions_from_id/?designation=2026%20AB1" -H "accept: application/json"


**Example Response**

.. code-block:: json

    {
      "object": {
        "orbit_id": "6",
        "orbit_class": {"code": "APO", "name": "Apollo"},
        "kind": "au",
        "neo": true,
        "pha": false,
        "prefix": null,
        "des": "2026 AB1",
        "fullname": "(2026 AB1)",
        "spkid": "54575232"
      },
      "orbit": {
        "not_valid_before": null,
        "comment": null,
        "source": "JPL",
        "epoch": "2461056.5",
        "n_dop_obs_used": null,
        "moid": ".0471142",
        "condition_code": "8",
        "elements": [
          {"title": "eccentricity", "name": "e", "units": null, "value": ".2541511801421507", "sigma": ".00070834", "label": "e"},
          {"label": "a", "sigma": ".0012985", "value": "1.305890611769641", "units": "au", "name": "a", "title": "semi-major axis"},
          {"sigma": "4.3673E-5", "label": "q", "value": ".9739969716518319", "units": "au", "title": "perihelion distance", "name": "q"},
          {"value": "22.55876193656924", "units": "deg", "sigma": ".037746", "label": "i", "title": "inclination; angle with respect to x-y ecliptic plane", "name": "i"},
          {"name": "om", "title": "longitude of the ascending node", "value": "286.5618122288996", "units": "deg", "label": "node", "sigma": ".00068953"},
          {"value": "135.5576458019445", "units": "deg", "label": "peri", "sigma": ".036009", "name": "w", "title": "argument of perihelion"},
          {"label": "M", "sigma": ".075318", "value": "32.64478206793237", "units": "deg", "name": "ma", "title": "mean anomaly"},
          {"value": "2461007.072357222534", "units": "TDB", "label": "tp", "sigma": ".040322", "name": "tp", "title": "time of perihelion passage"},
          {"units": "d", "value": "545.0779656871141", "label": "period", "sigma": ".81298", "name": "per", "title": "sidereal orbital period"},
          {"sigma": ".00098506", "label": "n", "value": ".660455976322931", "units": "deg/d", "title": "mean motion", "name": "n"},
          {"name": "ad", "title": "aphelion distance", "label": "Q", "sigma": ".0016285", "units": "au", "value": "1.637784251887451"}
        ],
        "pe_used": "DE441",
        "sb_used": "SB441-N16",
        "n_obs_used": 36,
        "covariance": {
          "data": [
            ["5.017398019079587E-7", "3.077682146129497E-8", "2.855629239880995E-5", "4.865930507002469E-7", "2.549381095447013E-5", "2.673632592132924E-5"],
            ["3.077682146129497E-8", "1.907324220499756E-9", "1.755008063448325E-6", "2.960021854076751E-8", "1.568758073555719E-6", "1.640799670709472E-6"],
            ["2.855629239880995E-5", "1.755008063448325E-6", ".00162586163739686", "2.765224715214904E-5", ".001451837099941707", ".001521813097641808"],
            ["4.865930507002469E-7", "2.960021854076751E-8", "2.765224715214904E-5", "4.754466649009584E-7", "2.466142733365025E-5", "2.591958302107099E-5"],
            ["2.549381095447013E-5", "1.568758073555719E-6", ".001451837099941707", "2.466142733365025E-5", ".0012966376023672", ".001358686960196477"],
            ["2.673632592132924E-5", "1.640799670709472E-6", ".001521813097641808", "2.591958302107099E-5", ".001358686960196477", ".001424744885074608"]
          ],
          "labels": ["e", "q", "tp", "node", "peri", "i"],
          "epoch": "2461056.5"
        },
        "not_valid_after": null,
        "producer": "Otto Matic",
        "rms": ".46653",
        "t_jup": "4.879",
        "last_obs": "2026-01-25",
        "moid_jup": "3.67442",
        "orbit_id": "6",
        "soln_date": "2026-03-02 05:20:06",
        "equinox": "J2000",
        "two_body": null,
        "first_obs": "2026-01-10",
        "model_pars": [],
        "data_arc": "15",
        "n_del_obs_used": null
      },
      "data": {
        "mean": {
          "a": 1.3058467746,
          "e": 0.254127484,
          "i": 22.5574832052,
          "residence_time": 2.91427e-05,
          "cumulative_residence_time": 0.1665870873,
          "nu6": 0.4864301102,
          "MMR3to1": 0.0637870477,
          "IMC": 0.4497802124,
          "OMB": 0.0,
          "JFC": 0.0
        },
        "sigma": {
          "a": 0.0013439417,
          "e": 0.0007335523,
          "i": 0.039070927,
          "residence_time": 5.563e-07,
          "cumulative_residence_time": 0.0011262349,
          "nu6": 0.003012553,
          "MMR3to1": 0.0018161055,
          "IMC": 0.004709871,
          "OMB": 0.0,
          "JFC": 0.0
        },
        "units": {
          "a": "au",
          "e": "",
          "i": "deg",
          "residence_time": "",
          "cumulative_residence_time": "",
          "nu6": "",
          "MMR3to1": "",
          "IMC": "",
          "OMB": "",
          "JFC": ""
        },
        "cov": {
          "labels": ["a", "e", "i", "residence_time", "cumulative_residence_time", "nu6", "MMR3to1", "IMC", "OMB", "JFC"],
          "values": [
            [1.8062e-06, 9.858e-07, 5.25089e-05, -4e-10, -3.98e-07, 1.9803e-06, 2.16e-07, -2.1964e-06, 0.0, 0.0],
            [9.858e-07, 5.381e-07, 2.86602e-05, -2e-10, -2.174e-07, 1.0818e-06, 1.183e-07, -1.2001e-06, 0.0, 0.0],
            [5.25089e-05, 2.86602e-05, 0.0015265373, -1.06e-08, -1.15753e-05, 5.75798e-05, 6.2861e-06, -6.38698e-05, 0.0, 0.0],
            [-4e-10, -2e-10, -1.06e-08, 0.0, 6e-10, -1.7e-09, -9e-10, 2.6e-09, 0.0, 0.0],
            [-3.98e-07, -2.174e-07, -1.15753e-05, 6e-10, 1.2684e-06, -3.2156e-06, -2.0114e-06, 5.2272e-06, 0.0, 0.0],
            [1.9803e-06, 1.0818e-06, 5.75798e-05, -1.7e-09, -3.2156e-06, 9.0755e-06, 4.9036e-06, -1.39797e-05, 0.0, 0.0],
            [2.16e-07, 1.183e-07, 6.2861e-06, -9e-10, -2.0114e-06, 4.9036e-06, 3.2982e-06, -8.2022e-06, 0.0, 0.0],
            [-2.1964e-06, -1.2001e-06, -6.38698e-05, 2.6e-09, 5.2272e-06, -1.39797e-05, -8.2022e-06, 2.21829e-05, 0.0, 0.0],
            [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
            [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
          ]
        },
        "coverage": 1.0
      },
      "model": "greenstreet2012",
      "author": "Rubin Rocks"
    }


Retrieve dynamical information of a near-Earth Object by Orbit 
--------------------------------------------------------------
This API endpoint provides dynamical histories of objects by requesting orbital elements semimajor axis (a), eccentricity (e) and inclination(i) as input.  

.. http:get:: /source_regions/
   :noindex:

   Retrieve dynamical information of a near-Earth Object

   :query a: (*required*) -- Semimajor axis [au]
   :query e: (*required*) -- Orbital eccentricity [0-1)
   :query i: (*required*) -- Inclination [deg] (< 180 deg)
   :query model: ``greenstreet2012`` (default), ``granvik2018`` or ``neomod3``. See :ref:`models`
   :query H: Absolute magnitude (*required* for ``granvik2018`` and ``neomod3``)


**Example Request**
    .. tab-set::

        .. tab-item:: Browser

            `https://apexgroup.web.illinois.edu/rubinrocks3/source_regions/?a=2.5&e=0.6&i=45 <https://apexgroup.web.illinois.edu/rubinrocks3/source_regions/?a=2.5&e=0.6&i=45>`_

        .. tab-item:: Python

            .. code-block:: python

                import requests
                import json

                url = 'https://apexgroup.web.illinois.edu/rubinrocks3/source_regions/'
                params = {      'a': 2.5,
                                'e': 0.6,
                                'i': 45
                                }
                r = requests.get(url, params=params)
                print(json.dumps(r.json(), indent=4))

        .. tab-item:: Bash

            .. code-block:: bash

                curl -X GET "https://apexgroup.web.illinois.edu/rubinrocks3/source_regions/?a=2.5&e=0.6&i=45" -H "accept: application/json"


**Example Response**

.. code-block:: json

    {
      "data": {
        "values": {
          "a": 2.5,
          "e": 0.6,
          "i": 45.0,
          "residence_time": 1.23651e-05,
          "cumulative_residence_time": 0.8165048718,
          "nu6": 0.1050466508,
          "MMR3to1": 0.6602536172,
          "IMC": 0.1670546396,
          "OMB": 0.0676440411,
          "JFC": 0.0
        },
        "units": {
          "a": "au",
          "e": "",
          "i": "deg",
          "residence_time": "",
          "cumulative_residence_time": "",
          "nu6": "",
          "MMR3to1": "",
          "IMC": "",
          "OMB": "",
          "JFC": ""
        }
      },
      "model": "greenstreet2012",
      "author": "Rubin Rocks"
    }


Retrieve dynamical information of a near-Earth Object by Orbit with Uncertainty
-------------------------------------------------------------------------------
This API endpoint provides dynamical histories of objects by requesting orbital elements semimajor axis (a), eccentricity (e) and inclination(i) as input. Uncertainties for the orbital elements can also be provided.  

.. http:get:: /source_regions_sigma/
   :noindex:

   Retrieve dynamical information of a near-Earth Object

   :query a: (*required*) -- Semimajor axis [au]
   :query e: (*required*) -- Orbital eccentricity [0-1)
   :query i: (*required*) -- Inclination [deg] (< 180 deg)
   :query siga: (*required*) -- Uncertainty in semimajor axis (1-sigma) [au]
   :query sige: (*required*) -- Uncertainty in orbital eccentricity (1-sigma) [0-1)
   :query sigi: (*required*) -- Uncertainty in inclination (1-sigma) [deg] (< 180 deg)
   :query model: ``greenstreet2012`` (default), ``granvik2018`` or ``neomod3``. See :ref:`models`
   :query H: Absolute magnitude (*required* for ``granvik2018`` and ``neomod3``)
   :query sigH: Uncertainty in absolute magnitude (1-sigma) (default 0)
   :query samples: Number of Monte Carlo samples, 2 to 10,000 (default 100)
   :query seed: Integer. The same seed gives the same numbers


**Example Request**
    .. tab-set::

        .. tab-item:: Browser 

            `https://apexgroup.web.illinois.edu/rubinrocks3/source_regions_sigma/?a=2.5&e=0.6&i=45&siga=0.1&sige=0.1&sigi=2 <https://apexgroup.web.illinois.edu/rubinrocks3/source_regions_sigma/?a=2.5&e=0.6&i=45&siga=0.1&sige=0.1&sigi=2>`_

        .. tab-item:: Python

            .. code-block:: python

                import requests
                import json

                url = 'https://apexgroup.web.illinois.edu/rubinrocks3/source_regions_sigma/'
                params = {      'a': 2.5,
                                'e': 0.6,
                                'i': 45,
                                'siga': 0.1,
                                'sige': 0.1,
                                'sigi': 2
                                }
                r = requests.get(url, params=params)
                print(json.dumps(r.json(), indent=4))

        .. tab-item:: Bash

            .. code-block:: bash

                curl -X GET "https://apexgroup.web.illinois.edu/rubinrocks3/source_regions_sigma/?a=2.5&e=0.6&i=45&siga=0.1&sige=0.1&sigi=2" -H "accept: application/json"


**Example Response**

.. code-block:: json

    {
      "input": {"a": 2.5, "e": 0.6, "i": 45.0, "cov": [[0.01, 0.0, 0.0], [0.0, 0.01, 0.0], [0.0, 0.0, 4.0]]},
      "data": {
        "mean": {
          "a": 2.4956677409,
          "e": 0.609596714,
          "i": 45.195326534,
          "residence_time": 1.05033e-05,
          "cumulative_residence_time": 0.8109698463,
          "nu6": 0.1293496326,
          "MMR3to1": 0.6079681754,
          "IMC": 0.1997701531,
          "OMB": 0.0549419131,
          "JFC": 0.0079696128
        },
        "sigma": {
          "a": 0.1128136621,
          "e": 0.0806035343,
          "i": 2.2598647347,
          "residence_time": 3.1202e-06,
          "cumulative_residence_time": 0.0506815434,
          "nu6": 0.038819388,
          "MMR3to1": 0.0826203925,
          "IMC": 0.0644579847,
          "OMB": 0.0552982855,
          "JFC": 0.0361749656
        },
        "units": {
          "a": "au",
          "e": "",
          "i": "deg",
          "residence_time": "",
          "cumulative_residence_time": "",
          "nu6": "",
          "MMR3to1": "",
          "IMC": "",
          "OMB": "",
          "JFC": ""
        },
        "cov": {
          "labels": ["a", "e", "i", "residence_time", "cumulative_residence_time", "nu6", "MMR3to1", "IMC", "OMB", "JFC"],
          "values": [
            [0.0127269224, 0.0001532952, -0.0235355453, -6.31e-08, 0.0056525494, -0.0034476443, -0.0029315432, 0.0025167265, 0.0022728237, 0.0015896192],
            [0.0001532952, 0.0064969297, 0.0097694285, 6.54e-08, 0.000376942, -8.347e-05, -0.0020340513, -0.0008078194, 0.002163554, 0.0007617931],
            [-0.0235355453, 0.0097694285, 5.106988619, -2.8269e-06, -0.0098969123, 0.0100052827, -0.0151826687, 0.0008820469, -0.0122701405, 0.0165655637],
            [-6.31e-08, 6.54e-08, -2.8269e-06, 0.0, -1.76e-08, -2.74e-08, 1.016e-07, -9.71e-08, 3.84e-08, -1.54e-08],
            [0.0056525494, 0.000376942, -0.0098969123, -1.76e-08, 0.0025686188, -0.0016198198, -0.0010241776, 0.0008757184, 0.0011120334, 0.0006562337],
            [-0.0034476443, -8.347e-05, 0.0100052827, -2.74e-08, -0.0016198198, 0.0015069449, -0.0001707896, -9.12536e-05, -0.000891432, -0.0003534464],
            [-0.0029315432, -0.0020340513, -0.0151826687, 1.016e-07, -0.0010241776, -0.0001707896, 0.0068261293, -0.0027108018, -0.0019958077, -0.0019487676],
            [0.0025167265, -0.0008078194, 0.0008820469, -9.71e-08, 0.0008757184, -9.12536e-05, -0.0027108018, 0.0041548318, -0.0012585125, -9.42564e-05],
            [0.0022728237, 0.002163554, -0.0122701405, 3.84e-08, 0.0011120334, -0.000891432, -0.0019958077, -0.0012585125, 0.0030579004, 0.0010878504],
            [0.0015896192, 0.0007617931, 0.0165655637, -1.54e-08, 0.0006562337, -0.0003534464, -0.0019487676, -9.42564e-05, 0.0010878504, 0.0013086281]
          ]
        },
        "coverage": 0.87
      },
      "model": "greenstreet2012",
      "author": "Rubin Rocks"
    }


Retrieve dynamical information of a near-Earth Object by Orbit with Covariance
-------------------------------------------------------------------------------
This API endpoint provides dynamical histories of objects by requesting orbital elements semimajor axis (a), eccentricity (e) and inclination(i) as input. 
Full covariances for the orbital elements can also be provided.  

.. http:get:: /source_regions_covariance/
   :noindex:

   Retrieve dynamical information of a near-Earth Object

   :query a: (*required*) -- Semimajor axis [au]
   :query e: (*required*) -- Orbital eccentricity [0-1)
   :query i: (*required*) -- Inclination [deg] (< 180 deg)
   :query cov: (*required*) -- 3 x 3 Covariance matrix in a, e, i, as 9 comma-separated numbers
   :query model: ``greenstreet2012`` (default), ``granvik2018`` or ``neomod3``. See :ref:`models`
   :query H: Absolute magnitude (*required* for ``granvik2018`` and ``neomod3``)
   :query sigH: Uncertainty in absolute magnitude (1-sigma) (default 0)
   :query samples: Number of Monte Carlo samples, 2 to 10,000 (default 100)
   :query seed: Integer. The same seed gives the same numbers

From version 3.1 on, this endpoint also takes ``POST`` with JSON, full covariance matrices in Keplerian (a, e, i), cometary (q, e, i) or Cartesian elements with the rows named by ``labels``, and unchanged orbit records from the JPL Small-Body Database or the Minor Planet Center. The same works for many objects at once. `Full covariance <https://eggls6.github.io/RubinRocksAPI/api/#full-covariance>`_ on the new website has the details and examples. The ``version`` in `/models/ <https://apexgroup.web.illinois.edu/rubinrocks3/models/>`_ shows which version is running. If it is missing, the service still runs 3.0.

**Example Request**
    .. tab-set::

        .. tab-item:: Browser

            `https://apexgroup.web.illinois.edu/rubinrocks3/source_regions_covariance/?a=2.5&e=0.6&i=45&cov=0.2,0.1,0.4,0.1,0.1,0.2,0.4,0.2,1 <https://apexgroup.web.illinois.edu/rubinrocks3/source_regions_covariance/?a=2.5&e=0.6&i=45&cov=0.2,0.1,0.4,0.1,0.1,0.2,0.4,0.2,1>`_

        .. tab-item:: Python

            .. code-block:: python

                import requests
                import json

                url = 'https://apexgroup.web.illinois.edu/rubinrocks3/source_regions_covariance/'
                params = {      'a': 2.5,
                                'e': 0.6,
                                'i': 45,
                                'cov': '0.2,0.1,0.4,0.1,0.1,0.2,0.4,0.2,1'
                                }
                r = requests.get(url, params=params)
                print(json.dumps(r.json(), indent=4))

        .. tab-item:: Bash

            .. code-block:: bash

                curl -X GET "https://apexgroup.web.illinois.edu/rubinrocks3/source_regions_covariance/?a=2.5&e=0.6&i=45&cov=0.2,0.1,0.4,0.1,0.1,0.2,0.4,0.2,1" -H "accept: application/json"


**Example Response**

.. code-block:: json

    {
      "input": {"a": 2.5, "e": 0.6, "i": 45.0, "cov": [[0.2, 0.1, 0.4], [0.1, 0.1, 0.2], [0.4, 0.2, 1.0]]},
      "data": {
        "mean": {
          "a": 2.6683931202,
          "e": 0.7161991013,
          "i": 45.3995623814,
          "residence_time": 7.7954e-06,
          "cumulative_residence_time": 0.8299005765,
          "nu6": 0.1943229984,
          "MMR3to1": 0.4153768528,
          "IMC": 0.185575935,
          "OMB": 0.078516702,
          "JFC": 0.1262074967
        },
        "sigma": {
          "a": 0.4528720325,
          "e": 0.2002209321,
          "i": 0.9353996538,
          "residence_time": 5.6058e-06,
          "cumulative_residence_time": 0.1492841878,
          "nu6": 0.1338498252,
          "MMR3to1": 0.1818749934,
          "IMC": 0.1214384222,
          "OMB": 0.0995423664,
          "JFC": 0.2164955682
        },
        "units": {
          "a": "au",
          "e": "",
          "i": "deg",
          "residence_time": "",
          "cumulative_residence_time": "",
          "nu6": "",
          "MMR3to1": "",
          "IMC": "",
          "OMB": "",
          "JFC": ""
        },
        "cov": {
          "labels": ["a", "e", "i", "residence_time", "cumulative_residence_time", "nu6", "MMR3to1", "IMC", "OMB", "JFC"],
          "values": [
            [0.2050930778, 0.0715333931, 0.3652662246, -1.9748e-06, 0.0608187432, -0.006648252, 0.0079465683, -0.0375936636, 0.0119125816, 0.0243827749],
            [0.0715333931, 0.0400884216, 0.1131853602, -8.291e-07, 0.0233436884, -0.0035298676, 0.0035985806, -0.0176052448, 0.0085574397, 0.0089791268],
            [0.3652662246, 0.1131853602, 0.8749725123, -3.3855e-06, 0.1143320031, -0.0261583069, 0.0240512006, -0.0590548981, 0.0114481919, 0.0497140015],
            [-1.9748e-06, -8.291e-07, -3.3855e-06, 0.0, -5.843e-07, 1.23e-08, -5.21e-08, 4.482e-07, -1.566e-07, -2.519e-07],
            [0.0608187432, 0.0233436884, 0.1143320031, -5.843e-07, 0.0222857687, -0.009921546, 0.0040516145, -0.0125407714, 0.005547598, 0.0128630898],
            [-0.006648252, -0.0035298676, -0.0261583069, 1.23e-08, -0.009921546, 0.0179157757, -0.0025591632, 0.0037314942, -0.0048011385, -0.0142869537],
            [0.0079465683, 0.0035985806, 0.0240512006, -5.21e-08, 0.0040516145, -0.0025591632, 0.0330785132, -0.0033690017, -0.0028085595, -0.0243417591],
            [-0.0375936636, -0.0176052448, -0.0590548981, 4.482e-07, -0.0125407714, 0.0037314942, -0.0033690017, 0.0147472904, -0.0045835427, -0.0105262263],
            [0.0119125816, 0.0085574397, 0.0114481919, -1.566e-07, 0.005547598, -0.0048011385, -0.0028085595, -0.0045835427, 0.0099086827, 0.002284554],
            [0.0243827749, 0.0089791268, 0.0497140015, -2.519e-07, 0.0128630898, -0.0142869537, -0.0243417591, -0.0105262263, 0.002284554, 0.0468703311]
          ]
        },
        "coverage": 0.65
      },
      "model": "greenstreet2012",
      "author": "Rubin Rocks"
    }


Retrieve a slice of data from a near-Earth object model
-------------------------------------------------------
A slice of the model data can be requested along holding one orbital element fixed.

.. http:get:: /source_regions_slice/
    :noindex:

    Return gridpoints of a slice through the NEO model for a constant semimajor axis, eccentricity or inclination 

    :query a: (*required*) -- Semimajor axis [au]
    :query e: (*required*) -- Orbital eccentricity [0-1)
    :query i: (*required*) -- Inclination [deg] (< 180 deg)
    :query model: ``greenstreet2012`` (default), ``granvik2018`` or ``neomod3``. See :ref:`models`
    :query H: Absolute magnitude (*required* for ``granvik2018`` and ``neomod3``)
    :query slicevariable: Constant variable in a slice ("a", "e" or "i", default "i") 
    :query output: Orientation of JSON output (‘split’, ‘records’, ‘index’, ‘columns’, ‘values’, ‘table’, default ‘table’)

**Example Request**
    .. tab-set::
        .. tab-item:: Browser 

            `https://apexgroup.web.illinois.edu/rubinrocks3/source_regions_slice/?a=1.5&e=0.5&i=25&slicevariable=i&output=table <https://apexgroup.web.illinois.edu/rubinrocks3/source_regions_slice/?a=1.5&e=0.5&i=25&slicevariable=i&output=table>`_

        .. tab-item:: Python

            .. code-block:: python

                import requests
                import json

                url = 'https://apexgroup.web.illinois.edu/rubinrocks3/source_regions_slice/'
                params = {      'a': 1.5,
                                'e': 0.5,
                                'i': 25,
                                'slicevariable': 'i',
                                'output': 'table'
                                }
                r = requests.get(url, params=params)
                print(json.dumps(r.json(), indent=4))

        .. tab-item:: Bash

            .. code-block:: bash

                curl -X GET "https://apexgroup.web.illinois.edu/rubinrocks3/source_regions_slice/?a=1.5&e=0.5&i=25&slicevariable=i&output=table" -H "accept: application/json"


**Example Response**

.. code-block:: json

    {
      "schema": {
        "fields": [
          {"name": "index", "type": "integer"},
          {"name": "a", "type": "number"},
          {"name": "e", "type": "number"},
          {"name": "i", "type": "number"},
          {"name": "residence_time", "type": "number"},
          {"name": "cumulative_residence_time", "type": "number"},
          {"name": "nu6", "type": "number"},
          {"name": "MMR3to1", "type": "number"},
          {"name": "IMC", "type": "number"},
          {"name": "OMB", "type": "number"},
          {"name": "JFC", "type": "number"},
          {"name": "an", "type": "number"},
          {"name": "en", "type": "number"},
          {"name": "in", "type": "number"}
        ],
        "primaryKey": ["index"],
        "pandas_version": "1.4.0"
      },
      "data": [
        {"index": 27282, "a": 0.325, "e": 0.07, "i": 25.0, "residence_time": 4.87e-08, "cumulative_residence_time": 5.059e-07, "nu6": 1.0, "MMR3to1": 0.0, "IMC": 0.0, "OMB": 0.0, "JFC": 0.0, "an": 0.078313253, "en": 0.0714285714, "in": 0.1404494382},
        {"index": 27372, "a": 0.325, "e": 0.09, "i": 25.0, "residence_time": 1.008e-07, "cumulative_residence_time": 1.1472e-06, "nu6": 1.0, "MMR3to1": 0.0, "IMC": 0.0, "OMB": 0.0, "JFC": 0.0, "an": 0.078313253, "en": 0.0918367347, "in": 0.1404494382},
        {"index": 27462, "a": 0.325, "e": 0.11, "i": 25.0, "residence_time": 7.79e-08, "cumulative_residence_time": 1.5547e-06, "nu6": 1.0, "MMR3to1": 0.0, "IMC": 0.0, "OMB": 0.0, "JFC": 0.0, "an": 0.078313253, "en": 0.112244898, "in": 0.1404494382},
        {"index": 27552, "a": 0.325, "e": 0.13, "i": 25.0, "residence_time": 4.67e-08, "cumulative_residence_time": 1.9944e-06, "nu6": 1.0, "MMR3to1": 0.0, "IMC": 0.0, "OMB": 0.0, "JFC": 0.0, "an": 0.078313253, "en": 0.1326530612, "in": 0.1404494382}
      ]
    }


The response is shortened: the full slice has 4,200 rows.

    ]


Process many objects
--------------------
Upload a CSV file with up to 500,000 objects. It is processed in the background, and you download one row of results per object.

.. http:post:: /jobs/
   :noindex:

   Start a job

   :form file: (*required*) -- CSV file, may be gzipped
   :form model: ``greenstreet2012`` (default), ``granvik2018`` or ``neomod3``
   :form samples: Number of Monte Carlo samples per object, 2 to 1,000 (default 100)
   :form seed: Integer. The same seed gives the same numbers

.. http:get:: /jobs/(id)/
   :noindex:

   Progress of a job. The ``state`` is ``queued``, ``running``, ``done`` or ``failed``

.. http:get:: /jobs/(id)/results/
   :noindex:

   Download the results

   :query format: ``csv`` (default), ``csv.gz`` or ``json``

.. http:delete:: /jobs/(id)/
   :noindex:

   Cancel a job or delete its results

The columns ``a``, ``e`` and ``i`` are required, and ``H`` for ``granvik2018`` and ``neomod3``. The others are optional:

.. code-block:: text

    id,a,e,i,H,siga,sige,sigi,sigH
    2027 AA,1.5,0.4,10,20.1,0.01,0.005,0.1,0.2
    2027 AB,2.5,0.6,5,18.3,,,,

**Example Request**
    .. tab-set::

        .. tab-item:: Python

            .. code-block:: python

                import time
                import requests

                url = 'https://apexgroup.web.illinois.edu/rubinrocks3/jobs/'
                with open('discoveries.csv', 'rb') as f:
                    r = requests.post(url, files={'file': f}, data={'model': 'neomod3'})
                r.raise_for_status()
                job = r.json()
                while job['state'] in ('queued', 'running'):
                    time.sleep(5)
                    r = requests.get(job['status_url'])
                    r.raise_for_status()
                    job = r.json()
                if job['state'] == 'failed':
                    raise RuntimeError(job['error'])
                r = requests.get(job['results_url'])
                r.raise_for_status()
                with open('results.csv', 'wb') as f:
                    f.write(r.content)

        .. tab-item:: Bash

            .. code-block:: bash

                curl -F file=@discoveries.csv -F model=neomod3 -F samples=100 https://apexgroup.web.illinois.edu/rubinrocks3/jobs/

Results are kept for 7 days. Anyone who has the id of a job can read or delete it, so treat it as private.

**Which job size to use**

Send everything you have in one job. Larger jobs process more objects per second, and jobs run one after another, so splitting a catalogue makes it slower. For an answer within seconds, send about 10,000 objects at a time.

.. list-table::
   :header-rows: 1

   * - Objects in the job
     - Upload to download
     - Objects per second
   * - 1,000
     - 6.2 s
     - 162
   * - 10,000
     - 7.0 s
     - 1,419
   * - 100,000
     - 37.3 s
     - 2,684

Each size was timed once on the live service on 23 December 2026, with ``neomod3`` and 100 samples per object. Larger jobs have not been timed there.

For up to 1,000 objects, ``POST /source_regions_batch/`` takes the same input and answers immediately. See `Many objects <https://eggls6.github.io/RubinRocksAPI/bulk/>`_ on the new website for the results format and the limits.

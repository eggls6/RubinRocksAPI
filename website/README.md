# Rubin Rocks documentation

The documentation site for the Rubin Rocks API at <https://eggls6.github.io/RubinRocksAPI/>. Pages are Markdown in `docs/`, built with Sphinx and a small theme in `docs/_theme/rubinrocks`.

## Preview on your machine

Run these from this folder:

```bash
python -m venv .venv && . .venv/bin/activate
pip install -r requirements.txt
sphinx-build -W -b dirhtml docs _build/html
python -m http.server -d _build/html
```

Then open <http://localhost:8000>. Use the `dirhtml` builder as shown, because the image and script paths in the pages expect it.

## Publish

`.github/workflows/website.yml` at the root of the repository publishes this folder to <https://eggls6.github.io/RubinRocksAPI/> on every push to `main` that changes it. Pull requests are built as a check and are not published.

This needs one setting, once: in the repository, open Settings, then Pages, and set Source to "GitHub Actions".

Read the Docs is separate. It builds `docs/` as set in `.readthedocs.yaml`, and nothing in this folder affects it.

## Generated files

| File | Made by |
|---|---|
| `docs/_static/hero-orbits.js` | `tools/simulate_hero.py`, an N-body integration for the landing page (about 40 minutes on 4 cores) of the real objects listed in `tools/hero-asteroids.json` |
| `docs/_static/model-map-<model>.js` | `python tools/make_model_map.py SOURCE_DIR docs/_static`, from the published files of the three models |

```bash
python tools/simulate_hero.py docs/_static/hero-orbits.js
```

## Add a page

Write `docs/my-page.md` and list it in `docs/contents.md`. It then appears in the side menu.

## Licences of bundled material

Colours come from the Rubin Style Dictionary (MIT, AURA). Source Sans 3 and Source Code Pro are under the SIL Open Font License, included in `docs/_theme/rubinrocks/static/fonts`.

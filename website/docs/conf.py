"""Sphinx configuration for the Rubin Rocks documentation."""

project = "Rubin Rocks"
author = "Samuel Cornwall, Siegfried Eggl, Sarah Greenstreet, Dmitrii Vavilov"
copyright = "2026, UIUC APEX"

extensions = ["myst_parser", "sphinx_design", "sphinx_copybutton"]
myst_enable_extensions = ["colon_fence", "deflist", "attrs_inline"]
myst_heading_anchors = 3

exclude_patterns = ["_build", "_theme"]
root_doc = "contents"
html_theme = "rubinrocks"
html_theme_path = ["_theme"]
html_baseurl = "https://eggls6.github.io/RubinRocksAPI/"
html_title = "Rubin Rocks"
html_favicon = "_static/favicon.svg"
html_static_path = ["_static"]
html_additional_pages = {"index": "home.html"}
html_show_sourcelink = False
html_copy_source = False
html_use_index = False

copybutton_prompt_text = r"\$ "
copybutton_prompt_is_regexp = True
copybutton_selector = "div[class*=highlight-] div.highlight pre"

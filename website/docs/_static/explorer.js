/* a-e maps of the three population models (data from model-map-<model>.js, loaded when a model is chosen). */
{
  const $ = id => document.getElementById(id), canvas = $("map"), read = $("read"), pick = document.querySelector("#explorer .pick");
  const HOME = document.currentScript.src.replace(/explorer\.js.*$/, "");
  const NAMES = {
    nu6: "ν6 resonance", MMR3to1: "3:1 resonance", MMR5to2: "5:2 resonance", MMR7to3: "7:3 resonance", MMR8to3: "8:3 resonance", MMR9to4: "9:4 resonance",
    MMR11to5: "11:5 resonance", MMR2to1: "2:1 resonance", inner: "Inner-belt resonances", HUN: "Hungarias", PHO: "Phocaeas",
    IMC: "Mars crossers", OMB: "Outer main belt", JFC: "Jupiter-family comets",
  };
  const RAMP = [[217, 247, 246], [0, 186, 188], [5, 139, 140], [12, 74, 71]], AMAX = 4.2;
  const hint = "Point at a cell to read its values. Click it to keep it while you change the model or the magnitude.";
  let M, layer, regions, show = "nu6", H = 20, box, at = null, pinned = false;   // at: the chosen [a, e]

  const colour = v => { const x = v / 250 * 2.999, k = Math.floor(x), f = x - k; return `rgb(${RAMP[k].map((c, i) => Math.round(c + (RAMP[k + 1][i] - c) * f))})`; };
  const slice = () => M.h0 === null ? 0 : H - M.h0;
  const density = v => M.peak[slice()] * Math.pow(10, (v - 250) * 6 / 249);
  const densityName = () => M.h0 === null ? "Residence time" : "Number of objects";
  const cellAt = ([a, e]) => { const i = Math.floor((a - M.a0) / M.da), j = Math.floor(e / M.de); return i >= 0 && i < M.na && j >= 0 && j < M.ne ? [i, j] : null; };
  const index = (a, e) => (slice() * M.na + a) * M.ne + e;

  function draw() {
    const r = Math.min(devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight, g = canvas.getContext("2d"), css = getComputedStyle(canvas);
    canvas.width = w * r; canvas.height = h * r; g.setTransform(r, 0, 0, r, 0, 0);
    const L = 48, B = 92, T = 6, R = 10, cw = (w - L - R) / AMAX * M.da, ch = (h - B - T) / M.ne, bottom = h - B, left = L + M.a0 / M.da * cw;
    box = { L, T, au: (w - L - R) / AMAX, high: bottom - T };
    g.clearRect(0, 0, w, h);
    for (let a = 0; a < M.na; a++) for (let e = 0; e < M.ne; e++) {
      const n = index(a, e);
      if (!layer.density[n]) continue;                      // no objects here
      g.fillStyle = colour(layer[show][n]);
      // Whole pixels, so that no seams show between cells
      const x = Math.round((left + a * cw) * r) / r, y = Math.round((T + (M.ne - 1 - e) * ch) * r) / r;
      g.fillRect(x, y, Math.round((left + (a + 1) * cw) * r) / r - x, Math.round((T + (M.ne - e) * ch) * r) / r - y);
    }
    const X = a => L + a / M.da * cw, Y = e => bottom - e / M.de * ch;
    g.strokeStyle = g.fillStyle = css.color; g.lineWidth = 1.5; g.font = "15px 'Source Sans 3',sans-serif";
    g.beginPath(); for (let a = 1.3; a <= 4.21; a += .05) g[a === 1.3 ? "moveTo" : "lineTo"](X(a), Y(1 - 1.3 / a)); g.stroke();
    g.textAlign = "right"; g.fillText("Perihelion 1.3 au", X(4.1), Y(.25));
    g.lineWidth = 1; g.beginPath(); g.moveTo(L, T); g.lineTo(L, bottom); g.lineTo(w - R, bottom); g.stroke();
    g.textAlign = "center"; for (const a of [0, 1, 2, 3, 4]) g.fillText(a, X(a), bottom + 18);
    g.fillText("Semimajor axis (au)", (L + w - R) / 2, bottom + 38);
    g.textAlign = "right"; for (const e of [0, .5, 1]) g.fillText(e, L - 7, Y(e) + (e === 1 ? 11 : 5));
    g.save(); g.translate(14, bottom / 2); g.rotate(-Math.PI / 2); g.textAlign = "center"; g.fillText("Eccentricity", 0, 0); g.restore();
    // colour key
    const kw = Math.min(220, w * .6), ky = h - 32;
    for (let j = 0; j < kw; j++) { g.fillStyle = colour(j / kw * 250); g.fillRect(L + j, ky, 1.5, 10); }
    g.fillStyle = css.color; g.textAlign = "left";
    g.fillText(show === "density" ? "Fewest" : "0%", L, h - 5);
    g.textAlign = "right"; g.fillText(show === "density" ? "Most (log)" : "100%", L + kw, h - 5);
    const cell = at && cellAt(at);
    if (cell) { g.strokeStyle = "#ED4C4C"; g.lineWidth = 2; g.strokeRect(left + cell[0] * cw, T + (M.ne - 1 - cell[1]) * ch, cw, ch); }
  }
  const few = v => v >= 100 ? Number(v.toPrecision(2)).toLocaleString("en") : v >= .01 ? String(Number(v.toPrecision(2))) : v.toExponential(0);
  function describe() {
    const cell = at && cellAt(at);
    if (!at) { read.textContent = hint; return; }
    const where = cell ? `a = ${(M.a0 + (cell[0] + .5) * M.da).toFixed(3)} au, e = ${((cell[1] + .5) * M.de).toFixed(2)}` : `a = ${at[0].toFixed(2)} au, e = ${at[1].toFixed(2)}`;
    const n = cell && index(...cell), d = cell && layer.density[n];
    if (!d) { read.textContent = `${where}: the model has no objects here.`; return; }
    const parts = regions.map(k => [layer[k][n] / 2.5, NAMES[k]]).sort((x, y) => y[0] - x[0]), main = parts.filter(([v]) => v >= 1);
    read.textContent = `${where}: ${main.map(([v, k]) => `${k} ${Math.round(v)}%`).join(", ")}${main.length < parts.length ? ", others below 1%" : ""}. `
      + (M.h0 === null ? `Residence time about ${density(d).toExponential(0)}.` : `About ${few(density(d))} objects with H from ${H} to ${H + 1}.`);
  }
  const update = () => { describe(); draw(); };
  function place(ev) {
    const b = canvas.getBoundingClientRect(), a = (ev.clientX - b.left - box.L) / box.au, e = 1 - (ev.clientY - b.top - box.T) / box.high;
    return a >= 0 && a < AMAX && e >= 0 && e < 1 ? [a, e] : null;
  }

  function buttons() {
    if (show !== "density" && !regions.includes(show)) show = "nu6";
    pick.innerHTML = [...regions, "density"].map(k => `<button type="button" data-k="${k}" aria-pressed="${k === show}">${k === "density" ? densityName() : NAMES[k].replace("ν6", "ν<sub>6</sub>")}</button>`).join("");
  }
  function magnitude() { $("m-h-text").textContent = `${H} to ${H + 1}`; $("m-h").setAttribute("aria-valuetext", `H from ${H} to ${H + 1}`); }
  function use(name) {
    M = window.RR_MODELS[name];
    M.bytes ||= Object.fromEntries(Object.entries(M.layers).map(([k, v]) => [k, Uint8Array.from(atob(v), c => c.charCodeAt(0))]));
    layer = M.bytes; regions = Object.keys(NAMES).filter(k => k in layer);
    $("m-h-box").hidden = M.h0 === null;
    if (M.h0 !== null) { H = Math.min(Math.max(H, M.h0), M.h0 + M.nh - 1); $("m-h").min = M.h0; $("m-h").max = M.h0 + M.nh - 1; $("m-h").value = H; magnitude(); }
    buttons(); update();
  }
  function choose() {
    const name = $("m-model").value;
    if (window.RR_MODELS?.[name]) { use(name); return; }
    read.textContent = "Loading the model…";
    const tag = document.createElement("script"); tag.src = `${HOME}model-map-${name}.js`;
    tag.onload = () => { if ($("m-model").value === name) use(name); };
    tag.onerror = () => { tag.remove(); if ($("m-model").value === name) read.textContent = "The model could not be loaded. Choose it again to retry."; };
    document.head.append(tag);
  }

  $("m-model").addEventListener("change", choose);
  $("m-h").addEventListener("input", ev => { H = Number(ev.target.value); magnitude(); update(); });
  pick.addEventListener("click", ev => {
    const b = ev.target.closest("button"); if (!b) return;
    show = b.dataset.k; for (const x of pick.children) x.setAttribute("aria-pressed", x === b); draw();
  });
  canvas.addEventListener("pointermove", ev => { if (M && !pinned) { at = place(ev); update(); } });
  canvas.addEventListener("click", ev => {
    if (!M) return;
    const next = place(ev), same = pinned && at && next && String(cellAt(at)) === String(cellAt(next));
    at = next; pinned = !!next && !same; if (same) at = null;
    update();
  });
  canvas.addEventListener("pointerleave", () => { if (M && !pinned) { at = null; update(); } });
  const redraw = () => { if (M) draw(); };
  const sized = new ResizeObserver(redraw); sized.observe(canvas);
  const themed = new MutationObserver(redraw); themed.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", redraw);
  document.fonts.ready.then(redraw);
  choose();
}

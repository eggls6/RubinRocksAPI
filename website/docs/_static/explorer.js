/* a-e map of the NEOSSat-1.0 model (data from model-map.js). */
{
  const M = window.RR_MODEL, canvas = document.getElementById("map"), read = document.getElementById("read"), pick = document.querySelector("#explorer .pick");
  const NAMES = { nu6: "ν6 resonance", MMR3to1: "3:1 resonance", IMC: "Mars crossers", OMB: "Outer main belt", JFC: "Jupiter-family comets", residence_time: "Residence time" };
  const layer = Object.fromEntries(Object.entries(M.layers).map(([k, v]) => [k, Uint8Array.from(atob(v), c => c.charCodeAt(0))]));
  const RAMP = [[217, 247, 246], [0, 186, 188], [5, 139, 140], [12, 74, 71]];
  const hint = "Point at a cell to read its values.";
  let show = "nu6", box, cell = null;

  const colour = v => { const x = v / 200 * 2.999, k = Math.floor(x), f = x - k; return `rgb(${RAMP[k].map((c, i) => Math.round(c + (RAMP[k + 1][i] - c) * f))})`; };
  const resid = v => M.peak * Math.pow(10, (v - 200) * 6 / 199);
  function draw() {
    const r = Math.min(devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight, g = canvas.getContext("2d"), css = getComputedStyle(canvas);
    canvas.width = w * r; canvas.height = h * r; g.setTransform(r, 0, 0, r, 0, 0);
    const L = 48, B = 92, T = 6, R = 10, cw = (w - L - R) / M.na, ch = (h - B - T) / M.ne, bottom = h - B;
    box = { L, T, cw, ch };
    g.clearRect(0, 0, w, h);
    for (let a = 0; a < M.na; a++) for (let e = 0; e < M.ne; e++) {
      const n = a * M.ne + e;
      if (!layer.residence_time[n]) continue;                      // no objects here
      g.fillStyle = colour(layer[show][n]);
      g.fillRect(L + a * cw, T + (M.ne - 1 - e) * ch, cw + .4, ch + .4);
    }
    const X = a => L + a / .05 * cw, Y = e => bottom - e / .02 * ch;
    g.strokeStyle = g.fillStyle = css.color; g.lineWidth = 1.5; g.font = "15px 'Source Sans 3',sans-serif";
    g.beginPath(); for (let a = 1.3; a <= 4.21; a += .05) g[a === 1.3 ? "moveTo" : "lineTo"](X(a), Y(1 - 1.3 / a)); g.stroke();
    g.textAlign = "right"; g.fillText("Perihelion 1.3 au", X(4.1), Y(.5));
    g.lineWidth = 1; g.beginPath(); g.moveTo(L, T); g.lineTo(L, bottom); g.lineTo(w - R, bottom); g.stroke();
    g.textAlign = "center"; for (const a of [0, 1, 2, 3, 4]) g.fillText(a, X(a), bottom + 18);
    g.fillText("Semimajor axis (au)", (L + w - R) / 2, bottom + 38);
    g.textAlign = "right"; for (const e of [0, .5, 1]) g.fillText(e, L - 7, Y(e) + (e === 1 ? 11 : 5));
    g.save(); g.translate(14, bottom / 2); g.rotate(-Math.PI / 2); g.textAlign = "center"; g.fillText("Eccentricity", 0, 0); g.restore();
    // colour key
    const kw = Math.min(220, w * .4), ky = h - 32;
    for (let j = 0; j < kw; j++) { g.fillStyle = colour(j / kw * 200); g.fillRect(L + j, ky, 1.5, 10); }
    g.fillStyle = css.color; g.textAlign = "left";
    g.fillText(show === "residence_time" ? "Fewest objects" : "0%", L, h - 5);
    g.textAlign = "right"; g.fillText(show === "residence_time" ? "Most (log)" : "100%", L + kw, h - 5);
    if (cell) { g.strokeStyle = "#ED4C4C"; g.lineWidth = 2; g.strokeRect(L + cell[0] * cw, T + (M.ne - 1 - cell[1]) * ch, cw, ch); }
  }
  function point(ev) {
    const b = canvas.getBoundingClientRect(), a = Math.floor((ev.clientX - b.left - box.L) / box.cw), e = M.ne - 1 - Math.floor((ev.clientY - b.top - box.T) / box.ch);
    cell = a >= 0 && a < M.na && e >= 0 && e < M.ne ? [a, e] : null;
    if (!cell) read.textContent = hint;
    else {
      const n = a * M.ne + e, rt = layer.residence_time[n];
      read.textContent = `a = ${(a * .05 + .025).toFixed(3)} au, e = ${(e * .02 + .01).toFixed(2)}: ` + (rt
        ? Object.keys(NAMES).slice(0, 5).map(k => `${NAMES[k]} ${Math.round(layer[k][n] / 2)}%`).join(", ") + `. Residence time about ${resid(rt).toExponential(0)}.`
        : "the model has no objects here.");
    }
    draw();
  }
  pick.innerHTML = Object.entries(NAMES).map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="${k === show}">${n.replace("ν6", "ν<sub>6</sub>")}</button>`).join("");
  pick.addEventListener("click", ev => {
    const b = ev.target.closest("button"); if (!b) return;
    show = b.dataset.k; for (const x of pick.children) x.setAttribute("aria-pressed", x === b); draw();
  });
  canvas.addEventListener("pointermove", point); canvas.addEventListener("pointerdown", point);
  canvas.addEventListener("pointerleave", () => { cell = null; read.textContent = hint; draw(); });
  read.textContent = hint;
  const sized = new ResizeObserver(draw); sized.observe(canvas);
  const themed = new MutationObserver(draw); themed.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", draw);
  document.fonts.ready.then(draw);
}

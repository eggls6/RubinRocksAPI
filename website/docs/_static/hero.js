/* Landing-page animation: orbits from hero-orbits.js (see tools/simulate_hero.py). */
{
  const REGIONS = {
    nu6: ["ν6 resonance", "#00BABC"],
    MMR3to1: ["3:1 resonance", "#E8A356"],
    IMC: ["Mars crossers", "#FFE266"],
    OMB: ["Outer belt", "#B49CC8"],
    JFC: ["Jupiter-family comets", "#F57070"],
  };
  const PLANETS = [["Venus", .723, .007, 131.6], ["Earth", 1, .017, 102.9], ["Mars", 1.524, .093, 336.1], ["Jupiter", 5.203, .048, 14.7]];
  const YEARS_PER_SECOND = 2000, TRAIL = 60, TILT = .62, GONE = 65535, TAU = 2 * Math.PI;
  const $ = id => document.getElementById(id);
  const D = window.RR_ORBITS;
  const raw = Uint8Array.from(atob(D.orbits), c => c.charCodeAt(0));
  const Q = new Uint16Array(raw.buffer), steps = D.steps, span = (steps - 1) * D.everyYears;
  const shown = new Set(Object.keys(REGIONS));
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let t = still ? span * .45 : 0, playing = !still, last = 0, visible = true;

  const lerpTurn = (a, b, f) => { let d = b - a; d -= Math.round(d); return a + d * f; };
  function orbit(p, s) {                       // [a, e, inc, node, peri] at step s, or null
    const k = Math.min(Math.floor(s), steps - 2), f = s - k, i = (p * steps + k) * 5;
    let j = i + 5;
    if (Q[i] === GONE) return null;
    const lost = Q[j] === GONE;
    if (lost && f > .5) return null;
    if (lost) j = i;                            // hold the last orbit briefly before it disappears
    const m = (o, u) => (Q[i + o] + (Q[j + o] - Q[i + o]) * f) / u;
    return [m(0, 9e3), m(1, 65534), m(2, 65534) * Math.PI,
      lerpTurn(Q[i + 3] / 65534, Q[j + 3] / 65534, f) * TAU, lerpTurn(Q[i + 4] / 65534, Q[j + 4] / 65534, f) * TAU];
  }
  function fit(c) {
    const r = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight, g = c.getContext("2d");
    if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); }
    g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h);
    return [g, w, h];
  }
  // Point on an orbit at eccentric anomaly E, seen from above at an angle
  function basis([a, e, inc, O, w]) {
    const cO = Math.cos(O), sO = Math.sin(O), cw = Math.cos(w), sw = Math.sin(w), ci = Math.cos(inc), si = Math.sin(inc), b = a * Math.sqrt(1 - e * e);
    const P = [cO * cw - sO * sw * ci, sO * cw + cO * sw * ci, sw * si], R = [-cO * sw - sO * cw * ci, -sO * sw + cO * cw * ci, cw * si];
    const z = Math.sqrt(1 - TILT * TILT), y = v => v[1] * TILT + v[2] * z;
    return E => { const u = a * (Math.cos(E) - e), v = b * Math.sin(E); return [P[0] * u + R[0] * v, -(y(P) * u + y(R) * v)]; };
  }
  function path(g, at, cx, cy, k, n = 90) {
    g.beginPath();
    for (let j = 0; j <= n; j++) { const [x, y] = at(j / n * TAU); g[j ? "lineTo" : "moveTo"](cx + x * k, cy + y * k); }
    g.stroke();
  }
  function anomaly(M, e) { let E = M + e * Math.sin(M); for (let j = 0; j < 6; j++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); return E; }

  const stars = Array.from({ length: 170 }, (_, i) => { const r = n => { const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); }; return [r(1), r(2), .5 + r(3) * .9, .15 + r(4) * .4]; });

  // Names sit beside their dots. A name keeps its side until something is in the way.
  const SIDES = [[1, 0], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1], [0, 1], [0, -1]], side = [];
  function drawNames(g, dots, taken, left, w, h) {
    const size = w < 600 ? 12 : 14, H = size + 4;
    g.font = `600 ${size}px 'Source Sans 3',sans-serif`; g.textAlign = "left"; g.lineWidth = 4; g.strokeStyle = "#0F1212"; g.lineJoin = "round";
    const boxes = taken.concat(dots.map(d => [d.x - 5, d.y - 5, 10, 10]));
    for (const { p, x, y, color } of dots) {
      const name = w < 600 ? D.names[p].replace(/^\(\d+\) (?=.)/, "") : D.names[p], W = g.measureText(name).width;
      const box = n => { const [i, j] = SIDES[n]; return [i > 0 ? x + 9 : i < 0 ? x - 9 - W : x - W / 2, y - H / 2 + j * (i ? 13 : 17), W, H]; };
      const cost = n => {
        const [bx, by] = box(n);
        let c = bx < left || bx + W > w - 4 || by < 4 || by + H > h - 4 ? 1e6 : 0;
        for (const [ox, oy, ow, oh] of boxes) c += Math.max(0, Math.min(bx + W, ox + ow) - Math.max(bx, ox)) * Math.max(0, Math.min(by + H, oy + oh) - Math.max(by, oy));
        return c;
      };
      if (side[p] === undefined || cost(side[p]) > 0) side[p] = SIDES.map((_, n) => n).reduce((a, b) => cost(b) < cost(a) ? b : a);
      const b = box(side[p]); boxes.push(b);
      g.strokeText(name, b[0], b[1] + size); g.fillStyle = color; g.fillText(name, b[0], b[1] + size);
    }
  }

  function drawOrbits(s) {
    const [g, w, h] = fit($("orbits")), wide = getComputedStyle($("orbits")).position === "absolute";
    g.fillStyle = "#F5F5F5";
    for (const [x, y, r, o] of stars) { g.globalAlpha = o; g.fillRect(x * w, y * h, r, r); }
    const cx = wide ? w * .67 : w / 2, cy = wide ? h * .43 : h / 2, k = Math.min(wide ? w * .38 : w * .56, h * .82) / 4.1;
    g.font = "14px 'Source Sans 3',sans-serif";
    for (const [name, a, e, peri] of PLANETS) {
      const at = basis([a, e, 0, 0, peri * Math.PI / 180]);
      g.globalAlpha = 1; g.strokeStyle = name === "Earth" ? "#DCE0E3" : "#6A6E6E"; g.lineWidth = name === "Earth" ? 1.6 : 1; g.setLineDash(name === "Jupiter" ? [3, 6] : []);
      path(g, at, cx, cy, k, 120);
    }
    g.setLineDash([]); g.lineJoin = "round";
    const dots = [], left = wide ? w * .4 : 0, panel = [w, h, 0, 0];
    if (wide) { const a = $("orbits").getBoundingClientRect(), b = $("phase").getBoundingClientRect(); panel.splice(0, 4, b.left - a.left, b.top - a.top, b.width, b.height); }
    const open = ([x, y]) => x > left + 6 && x < w - 6 && y > 6 && y < h - 6 && !(x > panel[0] - 6 && x < panel[0] + panel[2] + 6 && y > panel[1] - 6 && y < panel[1] + panel[3] + 6);
    for (let p = 0; p < D.regions.length; p++) {
      if (!shown.has(D.regions[p])) continue;
      const o = orbit(p, s); if (!o) continue;
      const near = o[0] * (1 - o[1]) < 1.3;
      g.strokeStyle = REGIONS[D.regions[p]][1];
      g.globalAlpha = near ? .95 : .55; g.lineWidth = near ? 2.2 : 1.4;
      path(g, basis(o), cx, cy, k);
      // The dot's motion shows direction only; real periods are a few years
      const M = (t / 9e4 / Math.pow(o[0], 1.5) + p * .37) * TAU, [x, y] = basis(o)(anomaly(M % TAU, o[1]));
      g.globalAlpha = 1; g.fillStyle = g.strokeStyle; g.beginPath(); g.arc(cx + x * k, cy + y * k, near ? 4.5 : 3.2, 0, TAU); g.fill();
      // Name the dot, or another point of the orbit while the dot is out of sight
      const at = basis(o), spot = [[x, y], ...[Math.PI, 2.2, 4.1, 1.2, 5.1, 0].map(at)].map(v => [cx + v[0] * k, cy + v[1] * k]).find(open);
      if (spot) dots.push({ p, x: spot[0], y: spot[1], color: g.fillStyle });
    }
    g.globalAlpha = 1;
    if (wide) {                                  // keep the headline clear of orbit lines
      const fade = g.createLinearGradient(w * .3, 0, w * .47, 0); fade.addColorStop(0, "#0F1212E6"); fade.addColorStop(1, "#0F121200");
      g.fillStyle = fade; g.fillRect(0, 0, w * .47, h);
    }
    const sun = g.createRadialGradient(cx, cy, 0, cx, cy, 26); sun.addColorStop(0, "#FFF2C7"); sun.addColorStop(.22, "#FFE266"); sun.addColorStop(1, "#FFE26600");
    g.fillStyle = sun; g.beginPath(); g.arc(cx, cy, 26, 0, TAU); g.fill();
    g.fillStyle = "#F5F5F5"; g.textAlign = "center"; g.lineWidth = 4; g.strokeStyle = "#0F1212";
    const taken = [[cx - 12, cy - 12, 24, 24], panel];
    for (const [name, a] of PLANETS.slice(1)) {
      const y = cy + a * TILT * k + 5;
      if (y > h - 8) continue;
      g.strokeText(name, cx, y); g.fillText(name, cx, y);
      const W = g.measureText(name).width; taken.push([cx - W / 2, y - 14, W, 18]);
    }
    drawNames(g, dots, taken, left + 4, w, h);
  }

  function drawPhase(s) {
    const [g, w, h] = fit($("phase")), L = 40, B = 38, T = 8, R = 8, A0 = .7, A = 4.2;
    const X = a => L + (a - A0) / (A - A0) * (w - L - R), Y = e => h - B - e * (h - B - T);
    g.fillStyle = "#0F1212"; g.globalAlpha = .82; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
    const edge = q => { g.beginPath(); for (let a = q; a <= A + .01; a += .05) g[a === q ? "moveTo" : "lineTo"](X(a), Y(1 - q / a)); };
    edge(1.3); g.lineTo(X(A), Y(1)); g.lineTo(L, Y(1)); g.lineTo(L, Y(0)); g.closePath(); g.fillStyle = "#0C4A47"; g.globalAlpha = .6; g.fill(); g.globalAlpha = 1;
    edge(1.3); g.strokeStyle = "#B1F2EF"; g.lineWidth = 1.2; g.stroke();
    g.font = "14px 'Source Sans 3',sans-serif"; g.fillStyle = "#D9F7F6"; g.textAlign = "left"; g.fillText("Near-Earth", L + 10, Y(1) + 20); g.fillText("region", L + 10, Y(1) + 37);
    g.save(); g.beginPath(); g.rect(L, T, w - L - R, h - B - T); g.clip();
    for (let p = 0; p < D.regions.length; p++) {
      if (!shown.has(D.regions[p])) continue;
      g.strokeStyle = g.fillStyle = REGIONS[D.regions[p]][1];
      const k1 = Math.floor(s); g.globalAlpha = .4; g.lineWidth = 1; g.beginPath(); let on = false;
      for (let k = Math.max(0, k1 - TRAIL); k <= k1; k++) { const i = (p * steps + k) * 5; if (Q[i] === GONE) break; g[on ? "lineTo" : "moveTo"](X(Q[i] / 9e3), Y(Q[i + 1] / 65534)); on = true; }
      const o = orbit(p, s);
      if (!o) continue;
      g.stroke(); g.globalAlpha = 1; g.beginPath(); g.arc(X(o[0]), Y(o[1]), 3, 0, TAU); g.fill();
    }
    g.restore();
    g.strokeStyle = "#82898B"; g.lineWidth = 1; g.beginPath(); g.moveTo(L, T); g.lineTo(L, h - B); g.lineTo(w - R, h - B); g.stroke();
    g.fillStyle = "#DCE0E3"; g.textAlign = "center";
    for (const a of [1, 2, 3, 4]) g.fillText(a, X(a), h - B + 16);
    g.fillText("Semimajor axis (au)", (L + w - R) / 2, h - 4);
    g.textAlign = "right"; for (const e of [0, .5, 1]) g.fillText(e, L - 6, Y(e) + (e === 1 ? 10 : 4));
    g.save(); g.translate(12, (h - B) / 2); g.rotate(-Math.PI / 2); g.textAlign = "center"; g.fillText("Eccentricity", 0, 0); g.restore();
  }

  function draw() {
    const s = t / D.everyYears;
    drawOrbits(s); drawPhase(s);
    $("time").value = t / span * 1000;
    $("clock").textContent = (t / 1e6).toFixed(2) + " million years";
  }
  function tick(now) {
    if (playing && visible) { t += Math.min(now - last, 100) / 1000 * YEARS_PER_SECOND; if (t >= span) t = 0; draw(); }
    last = now; requestAnimationFrame(tick);
  }
  function setPlaying(on) { playing = on; $("play").textContent = on ? "Pause" : "Play"; $("play").setAttribute("aria-pressed", on); }

  $("regions").innerHTML = Object.entries(REGIONS).map(([k, [name, c]]) => `<button type="button" data-k="${k}" aria-pressed="true" style="--c:${c}"><i></i><span>${name.replace("ν6", "ν<sub>6</sub>")}</span></button>`).join("");
  $("regions").addEventListener("click", ev => {
    const b = ev.target.closest("button"); if (!b) return;
    const on = !shown.has(b.dataset.k); on ? shown.add(b.dataset.k) : shown.delete(b.dataset.k);
    b.setAttribute("aria-pressed", on); draw();
  });
  $("play").addEventListener("click", () => setPlaying(!playing));
  $("time").addEventListener("input", ev => { t = Math.min(ev.target.value / 1000 * span, span - 1); draw(); });
  const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); seen.observe($("hero"));
  const sized = new ResizeObserver(draw); sized.observe($("hero"));
  window.RR_SEEK = years => { setPlaying(false); t = years; draw(); };
  setPlaying(playing); requestAnimationFrame(tick);
}

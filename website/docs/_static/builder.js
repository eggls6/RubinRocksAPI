/* Request builder on the getting-started page. It only writes the URL. */
{
  const BASE = "https://apexgroup.web.illinois.edu/rubinrocks3/", $ = id => document.getElementById(id);
  const aei = [["a", "Semimajor axis a (au)", "2.5"], ["e", "Eccentricity e", "0.6"], ["i", "Inclination i (deg)", "45"]];
  const MODELS = { greenstreet2012: { a: [0, 4.2], i: 180 }, granvik2018: { a: [.3, 4.2], i: 180, H: 1 }, neomod3: { a: [0, 4.2], i: 88, H: 1 } };
  const H = ["H", "Absolute magnitude H", "20"], sigH = ["sigH", "Sigma of H", "0.2"];
  const samples = ["samples", "Samples", "100"];
  const KINDS = {
    id: ["source_regions_from_id", [["designation", "Designation", "2026 AB1"], samples]],
    orbit: ["source_regions", aei],
    sigma: ["source_regions_sigma", [...aei, ["siga", "Sigma of a (au)", "0.1"], ["sige", "Sigma of e", "0.1"], ["sigi", "Sigma of i (deg)", "2"], samples]],
    cov: ["source_regions_covariance", [...aei, ["cov", "Covariance, 9 values", "1e-4,2e-5,0,2e-5,3e-4,1e-5,0,1e-5,2e-4"], samples]],
  };
  const model = () => MODELS[$("b-model").value];
  // The fields of the chosen request, with H where the model needs it
  function wanted() {
    const kind = $("b-kind").value, f = [...KINDS[kind][1]];
    if (model().H && kind !== "id") f.splice(3, 0, H);
    if (model().H && (kind === "sigma" || kind === "cov")) f.splice(f.length - 1, 0, sigH);
    return f;
  }
  const isNumber = v => v.trim() !== "" && Number.isFinite(Number(v));
  function problem(k, v) {
    const n = Number(v);
    if (k === "designation") return v.trim() ? "" : "Enter a designation.";
    if (k === "cov") return v.split(",").length === 9 && v.split(",").every(isNumber) ? "" : "The covariance needs nine numbers separated by commas.";
    if (!isNumber(v)) return `${k} must be a number.`;
    if (k === "samples") return Number.isInteger(n) && n > 1 && n <= 10000 ? "" : "Samples must be a whole number from 2 to 10,000.";
    if (k === "a") { const [lo, hi] = model().a; return n > lo && n <= hi ? "" : `The model covers a from ${lo} to ${hi} au.`; }
    if (k === "e") return n >= 0 && n < 1 ? "" : "e must be at least 0 and below 1.";
    if (k === "i") return n >= 0 && n <= model().i ? "" : `The model covers i from 0 to ${model().i} degrees.`;
    if (k === "H") return "";
    return n >= 0 ? "" : `${k} cannot be negative.`;
  }
  function write() {
    const path = KINDS[$("b-kind").value][0], q = [];
    let first = "";
    for (const [k] of wanted()) {
      const el = $("b-" + k), bad = problem(k, el.value);
      el.setAttribute("aria-invalid", !!bad); first ||= bad;
      if (!(k === "samples" && el.value === "100")) q.push(`${k}=${encodeURIComponent(el.value.trim()).replaceAll("%2C", ",")}`);
    }
    if ($("b-model").value !== "greenstreet2012") q.push("model=" + $("b-model").value);
    const url = `${BASE}${path}/?${q.join("&")}`;
    $("b-msg").hidden = !first; $("b-msg").textContent = first;
    $("b-out").textContent = url;
    if (first) $("b-open").removeAttribute("href"); else $("b-open").href = url;
    $("b-copy").disabled = !!first;
  }
  function fields() {
    const typed = Object.fromEntries([...$("b-fields").querySelectorAll("input")].map(el => [el.id.slice(2), el.value]));
    $("b-fields").innerHTML = wanted().map(([k, name, v]) => `<label>${name}<input id="b-${k}" value="${(typed[k] ?? v).replaceAll('"', "&quot;")}" autocomplete="off" spellcheck="false"></label>`).join("");
    write();
  }
  $("b-kind").addEventListener("change", fields);
  $("b-model").addEventListener("change", fields);
  $("b-fields").addEventListener("input", write);
  $("b-copy").addEventListener("click", async () => {
    let ok = true;
    try { await navigator.clipboard.writeText($("b-out").textContent); } catch (e) { ok = false; }
    $("b-copy").textContent = ok ? "Copied" : "Select the URL to copy it";
    setTimeout(() => { $("b-copy").textContent = "Copy URL"; }, 1800);
  });
  fields();
}

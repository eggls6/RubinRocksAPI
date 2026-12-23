/* Request builder on the getting-started page. It only writes the URL: the API
   sends no CORS headers, so a page on another host cannot read its answers. */
{
  const BASE = "https://apexgroup.web.illinois.edu/rubinrocks2/", $ = id => document.getElementById(id);
  const aei = [["a", "Semimajor axis a (au)", "2.5"], ["e", "Eccentricity e", "0.6"], ["i", "Inclination i (deg)", "45"]];
  const samples = ["samples", "Samples", "100"];
  const KINDS = {
    id: ["source_regions_from_id", [["designation", "Designation", "2026 AB1"], samples]],
    orbit: ["source_regions", aei],
    sigma: ["source_regions_sigma", [...aei, ["siga", "Sigma of a (au)", "0.1"], ["sige", "Sigma of e", "0.1"], ["sigi", "Sigma of i (deg)", "2"], samples]],
    cov: ["source_regions_covariance", [...aei, ["cov", "Covariance, 9 values", "1e-4,2e-5,0,2e-5,3e-4,1e-5,0,1e-5,2e-4"], samples]],
  };
  const isNumber = v => v.trim() !== "" && Number.isFinite(Number(v));
  function problem(k, v) {
    const n = Number(v);
    if (k === "designation") return v.trim() ? "" : "Enter a designation.";
    if (k === "cov") return v.split(",").length === 9 && v.split(",").every(isNumber) ? "" : "The covariance needs nine numbers separated by commas.";
    if (!isNumber(v)) return `${k} must be a number.`;
    if (k === "samples") return Number.isInteger(n) && n > 1 ? "" : "Samples must be a whole number above 1.";
    if (k === "a") return n > 0 && n <= 4.2 ? "" : "The model covers a from 0 to 4.2 au.";
    if (k === "e") return n >= 0 && n < 1 ? "" : "e must be at least 0 and below 1.";
    if (k === "i") return n >= 0 && n <= 180 ? "" : "i must be between 0 and 180 degrees.";
    return n >= 0 ? "" : `${k} cannot be negative.`;
  }
  function write() {
    const [path, fields] = KINDS[$("b-kind").value], q = [];
    let first = "";
    for (const [k] of fields) {
      const el = $("b-" + k), bad = problem(k, el.value);
      el.setAttribute("aria-invalid", !!bad); first ||= bad;
      if (!(k === "samples" && el.value === "100")) q.push(`${k}=${encodeURIComponent(el.value.trim()).replaceAll("%2C", ",")}`);
    }
    const url = `${BASE}${path}/?${q.join("&")}`;
    $("b-msg").hidden = !first; $("b-msg").textContent = first;
    $("b-out").textContent = url;
    if (first) $("b-open").removeAttribute("href"); else $("b-open").href = url;
    $("b-copy").disabled = !!first;
  }
  function fields() {
    $("b-fields").innerHTML = KINDS[$("b-kind").value][1].map(([k, name, v]) => `<label>${name}<input id="b-${k}" value="${v}" autocomplete="off" spellcheck="false"></label>`).join("");
    write();
  }
  $("b-kind").addEventListener("change", fields);
  $("b-fields").addEventListener("input", write);
  $("b-copy").addEventListener("click", async () => {
    let ok = true;
    try { await navigator.clipboard.writeText($("b-out").textContent); } catch (e) { ok = false; }
    $("b-copy").textContent = ok ? "Copied" : "Select the URL to copy it";
    setTimeout(() => { $("b-copy").textContent = "Copy URL"; }, 1800);
  });
  fields();
}

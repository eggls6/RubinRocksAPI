{
  const root = document.documentElement;
  // The dark code colours follow the system setting unless the reader has chosen a theme
  const code = document.querySelector('link[href*="pygments_dark"]');
  const paint = () => { if (code && root.dataset.theme) code.media = root.dataset.theme === "dark" ? "all" : "not all"; };
  paint();
  document.getElementById("theme").addEventListener("click", () => {
    const now = root.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    root.dataset.theme = now === "dark" ? "light" : "dark";
    paint();
    try { localStorage.setItem("rr-theme", root.dataset.theme); } catch (e) { /* storage may be blocked */ }
  });
  const menu = document.querySelector(".menu");
  if (menu && matchMedia("(max-width: 820px)").matches) menu.open = false;
  for (const table of document.querySelectorAll("table.docutils")) {
    const box = document.createElement("div");
    box.className = "table-wrap";
    table.replaceWith(box);
    box.append(table);
  }
}

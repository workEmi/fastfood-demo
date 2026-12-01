(() => {
  const root = document.documentElement;
  const preference = matchMedia("(prefers-color-scheme: dark)");
  const key = "plan-bocado-tema";
  let selected;
  try { selected = localStorage.getItem(key); } catch {}

  function apply() {
    const dark = (selected === "oscuro" || selected === "claro")
      ? selected === "oscuro" : preference.matches;
    root.dataset.theme = dark ? "dark" : "light";
    document.querySelector('meta[name="theme-color"]').content = dark ? "#171411" : "#faf4e9";
    const button = document.querySelector("#theme-toggle");
    if (!button) return;
    const label = dark ? "Cambiar a tema claro" : "Cambiar a tema oscuro";
    button.setAttribute("aria-label", label);
    button.title = label;
    button.querySelector("use").setAttribute("href", dark ? "#i-sun" : "#i-moon");
  }

  apply();
  preference.addEventListener("change", apply);
  document.addEventListener("DOMContentLoaded", () => {
    apply();
    document.querySelector("#theme-toggle").addEventListener("click", () => {
      selected = root.dataset.theme === "dark" ? "claro" : "oscuro";
      try { localStorage.setItem(key, selected); } catch {}
      apply();
    });
  });
})();

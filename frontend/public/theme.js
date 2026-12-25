/* theme.js: puts the theme somebody chose on the page before it is painted, so the other one never flashes. */
try {
  const mode = localStorage.getItem("themeMode");
  if (mode === "light" || mode === "dark") document.documentElement.dataset.theme = mode;
} catch {
  /* Storage can be closed. The page then follows the device. */
}

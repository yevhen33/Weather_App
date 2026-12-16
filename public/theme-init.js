// Applies the saved theme before first paint to avoid a light/dark flash.
// Loaded as a classic blocking script from <head>; kept as a file (not inline) so the
// Content-Security-Policy can stay at script-src 'self' without a hash.
// Storage key and shape must match src/store/themeStore.ts (zustand persist).
(function () {
  var mode = 'system';
  try {
    var saved = JSON.parse(localStorage.getItem('weather-app:theme') || 'null');
    if (saved && saved.state && saved.state.mode) mode = saved.state.mode;
  } catch (e) {
    // Corrupted or unavailable storage: fall back to the system theme.
  }
  var dark =
    mode === 'dark' || (mode === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
})();

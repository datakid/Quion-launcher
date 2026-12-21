// Runs before first paint so the stored surface (Ink or Paper) never flashes.
(function () {
  var t = null;
  try { t = localStorage.getItem('quion.theme'); } catch (e) { /* storage blocked: keep Ink */ }
  document.documentElement.dataset.theme = t === 'paper' ? 'paper' : 'ink';
})();

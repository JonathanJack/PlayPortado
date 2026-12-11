(() => {
  const games = (window.PLAYPORTADO_GAMES || []).filter(game => game.url && !game.removed);
  const gameByUrl = new Map(games.map(game => [new URL(game.url, location.href).href, game.id]));

  // Registra jogos novos com zero para já aparecerem no relatório.
  fetch('/api/cliques', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ registrar: games.map(game => game.id) }),
    keepalive: true
  }).catch(() => {});

  function countGameClick(event) {
    if (!event.isTrusted || event.defaultPrevented) return;
    try { if (localStorage.getItem('playportado_ignorar_cliques') === '1') return; } catch {}
    const link = event.target.closest?.('a[href]');
    const id = link && gameByUrl.get(link.href);
    if (id) navigator.sendBeacon('/api/cliques', new URLSearchParams({ jogo: id }));
  }
  document.addEventListener('click', countGameClick);
  document.addEventListener('auxclick', event => { if (event.button === 1) countGameClick(event); });
})();

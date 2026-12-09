(() => {
  const gameByUrl = new Map(Object.entries({"https://nfsu2.xyz/": "need-for-speed-underground-2", "https://bahcity.jogada.studio/": "bah-city", "https://game.chronodivide.com/": "red-alert-2", "https://playscbw.com/?locale=pt-BR": "starcraft", "https://q3.pieter.com/": "quake-3", "https://q2.pieter.com/": "quake-2", "https://bf1942.pieter.com/": "battlefield-1942", "https://www.freecivweb.com/": "freeciv", "https://q1.pieter.com/": "quake-1", "https://d07riv.github.io/diabloweb/": "diablo", "https://quenq.com/apps/vice-city/": "vice-city", "https://classic.minecraft.net/": "minecraft-classic", "https://play.wz2100.net/": "warzone-2100", "https://black.qorp.com.br/": "black", "https://shar-wasm.cjoseph.workers.dev/": "simpsons-hit-and-run"}).map(([url, id]) => [new URL(url).href, id]));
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

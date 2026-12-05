(() => {
  const gameByUrl = new Map(Object.entries(/* GAME_URLS */ {}).map(([url, id]) => [new URL(url).href, id]));
  function countGameClick(event) {
    if (!event.isTrusted || event.defaultPrevented) return;
    try {
      if (localStorage.getItem("playportado_ignorar_cliques") === "1") return;
    } catch {
      // O navegador pode bloquear o acesso ao armazenamento.
    }
    const link = event.target.closest?.("a[href]");
    const id = link && gameByUrl.get(link.href);
    if (id) navigator.sendBeacon("/api/cliques", new URLSearchParams({ jogo: id }));
  }
  document.addEventListener("click", countGameClick);
  document.addEventListener("auxclick", event => {
    if (event.button === 1) countGameClick(event);
  });
})();
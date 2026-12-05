const ids = new Set(games.map(game => game.id));
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/cliques') {
      if (request.method !== 'POST') return new Response(null, { status: 405 });
      if (request.headers.get('Origin') !== url.origin) return new Response(null, { status: 403 });
      if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/x-www-form-urlencoded') return new Response(null, { status: 415 });
      const id = new URLSearchParams(await request.text()).get('jogo');
      if (!ids.has(id)) return new Response(null, { status: 400 });
      await env.CLICKS.prepare('INSERT INTO game_clicks (game_id,total) VALUES (?,1) ON CONFLICT(game_id) DO UPDATE SET total=total+1').bind(id).run();
      return new Response(null, { status: 204 });
    }
    if (url.pathname === '/cliques.txt') {
      const { results } = await env.CLICKS.prepare('SELECT game_id,total FROM game_clicks').all();
      const totals = new Map(results.map(row => [row.game_id,row.total]));
      const report = games.map(g => g.title + '\t' + (totals.get(g.id) || 0));
      return new Response(['Jogo\tCliques', ...report, ''].join('\n'), { headers: { 'Content-Type':'text/plain; charset=utf-8', 'Cache-Control':'no-store' } });
    }
    const response = await env.ASSETS.fetch(request);
    if (!response.headers.get('content-type')?.includes('text/html')) return response;
    return new HTMLRewriter().on('head', { element(head) {
      head.append('<script defer src="/cliques.js"></script>', { html: true });
    }}).transform(response);
  }
};

export async function onRequestGet({ env }) {
  const { results } = await env.CLICKS.prepare('SELECT game_id,total FROM game_clicks ORDER BY total DESC, game_id ASC').all();
  const lines = ['Jogo\tCliques', ...results.map(row => `${row.game_id}\t${row.total}`)];
  return new Response(lines.join('\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

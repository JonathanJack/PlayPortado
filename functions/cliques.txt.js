export async function onRequestGet({ env }) {
  const { results } = await env.CLICKS.prepare('SELECT game_id,total FROM game_clicks ORDER BY total DESC, game_id ASC').all();
  const totals = new Map(results.map(row => [row.game_id, row.total]));
  const titles = { 'need-for-speed-most-wanted': 'Need for Speed: Most Wanted' };
  const ids = [...new Set([...results.map(row => row.game_id), 'need-for-speed-most-wanted'])];
  const sorted = ids.map(id => ({ id, total: totals.get(id) || 0 }))
    .sort((a, b) => b.total - a.total || a.id.localeCompare(b.id));
  const lines = ['Jogo\\tCliques', ...sorted.map(row => `${titles[row.id] || row.id}\\t${row.total}`)];
  return new Response(lines.join('\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

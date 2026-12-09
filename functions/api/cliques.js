const gameIds = new Set([
  'need-for-speed-most-wanted', 'need-for-speed-underground-2', 'vice-city',
  'battlefield-2', 'black', 'bah-city', 'red-alert-2', 'starcraft', 'quake-3',
  'quake-2', 'battlefield-1942', 'freeciv', 'quake-1', 'diablo',
  'minecraft-classic', 'warzone-2100', 'simpsons-hit-and-run', 'war-era'
]);

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return new Response(null, { status: 403 });
  if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/x-www-form-urlencoded') {
    return new Response(null, { status: 415 });
  }
  const id = new URLSearchParams(await request.text()).get('jogo');
  if (!gameIds.has(id)) return new Response(null, { status: 400 });
  await env.CLICKS.prepare(
    'INSERT INTO game_clicks (game_id,total) VALUES (?,1) ON CONFLICT(game_id) DO UPDATE SET total=total+1'
  ).bind(id).run();
  return new Response(null, { status: 204 });
}

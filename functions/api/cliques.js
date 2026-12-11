const GAME_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return new Response(null, { status: 403 });

  const contentType = request.headers.get('Content-Type')?.split(';')[0];
  if (contentType === 'application/json') {
    const body = await request.json();
    const ids = [...new Set(Array.isArray(body.registrar) ? body.registrar : [])]
      .filter(id => typeof id === 'string' && GAME_ID_PATTERN.test(id))
      .slice(0, 100);
    if (!ids.length) return new Response(null, { status: 400 });
    await env.CLICKS.batch(ids.map(id => env.CLICKS.prepare(
      'INSERT INTO game_clicks (game_id,total) VALUES (?,0) ON CONFLICT(game_id) DO NOTHING'
    ).bind(id)));
    return new Response(null, { status: 204 });
  }

  if (contentType !== 'application/x-www-form-urlencoded') return new Response(null, { status: 415 });
  const id = new URLSearchParams(await request.text()).get('jogo');
  if (!id || !GAME_ID_PATTERN.test(id)) return new Response(null, { status: 400 });
  await env.CLICKS.prepare(
    'INSERT INTO game_clicks (game_id,total) VALUES (?,1) ON CONFLICT(game_id) DO UPDATE SET total=total+1'
  ).bind(id).run();
  return new Response(null, { status: 204 });
}

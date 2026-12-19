const GAME_TITLES = {
  'sonic-the-hedgehog': 'Sonic the Hedgehog',
  'need-for-speed-most-wanted': 'Need for Speed: Most Wanted',
  'need-for-speed-undercover': 'Need for Speed: Undercover',
  'need-for-speed-underground-2': 'Need for Speed: Underground 2',
  'vice-city': 'GTA: Vice City',
  'battlefield-2': 'Battlefield 2',
  'battlefield-1942': 'Battlefield 1942',
  'black': 'BLACK',
  'bah-city': 'Bah City',
  'red-alert-2': 'Red Alert 2',
  'starcraft': 'StarCraft: Brood War',
  'quake-3': 'Quake III Arena',
  'quake-2': 'Quake II',
  'quake-1': 'Quake',
  'freeciv': 'Freeciv',
  'diablo': 'Diablo',
  'minecraft-classic': 'Minecraft Classic',
  'warzone-2100': 'Warzone 2100',
  'simpsons-hit-and-run': 'The Simpsons: Hit & Run',
  'war-era': 'War Era'
};

export async function onRequestGet({ env }) {
  const { results } = await env.CLICKS.prepare('SELECT game_id,total FROM game_clicks').all();
  const sorted = results.sort((a, b) => b.total - a.total || a.game_id.localeCompare(b.game_id));
  const lines = ['Jogo\tCliques', ...sorted.map(row =>
    `${GAME_TITLES[row.game_id] || row.game_id}\t${row.total}`
  )];
  return new Response(lines.join('\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

import { readFileSync, writeFileSync, mkdirSync, cpSync } from 'node:fs';
import vm from 'node:vm';

const context = { window: {} };
vm.runInNewContext(readFileSync('games.js', 'utf8'), context);
const games = context.window.PLAYPORTADO_GAMES.filter(game => game.url && !game.removed)
  .map(({ id, title, url }) => ({ id, title, url }));
mkdirSync('dist', { recursive: true });
for (const file of ['assets','jogos','app.js','games.js','reviews.js','style.css','index.html','contato.html','sobre.html','privacidade.html']) {
  cpSync(file, 'dist/' + file, { recursive: true });
}
const worker = readFileSync('cloudflare/worker.js','utf8');
const client = readFileSync('cloudflare/cliques.js','utf8');
writeFileSync('dist/_worker.js', 'const games = ' + JSON.stringify(games) + ';\n' + worker);
writeFileSync('dist/cliques.js', client.replace('/* GAME_URLS */ {}', JSON.stringify(Object.fromEntries(games.map(g => [g.url,g.id])))));

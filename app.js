(() => {
  'use strict';
  const GAMES = window.PLAYPORTADO_GAMES || [];
  const REVIEWS = window.PLAYPORTADO_REVIEWS || {};
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  let currentFilter = 'todos';
  let query = '';
  let currentFeatured = 0;
  let dialogOpener = null;
  let heroTimer;
  const isNovelty = game => Boolean(game.novelty && (!game.noveltyUntil || Date.now() < Date.parse(game.noveltyUntil)));
  const playableGames = GAMES.filter(game => !game.removed);
  const featured = GAMES.filter(game => game.featured && !game.removed);
  const HERO_FIRST_DELAY_MS = 500;
  const HERO_INTERVAL_MS = 3700;
  const descriptions = {
    'red-alert-2': 'Construa sua base, comande exércitos e enfrente rivais em tempo real. Um clássico da estratégia agora acessível pelo navegador.',
    'starcraft': 'Três raças, incontáveis estratégias e partidas históricas. Reviva a guerra intergaláctica sem instalar o jogo.',
    'quake-3': 'Velocidade, precisão e ação pura: entre em uma das arenas mais icônicas dos FPS clássicos.'
  };
  const normal = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const findGame = id => GAMES.find(g => g.id === id);
  const safe = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const count = filter => filter === 'todos' ? GAMES.length : filter === 'multiplayer' ? GAMES.filter(g=>g.multiplayer).length : GAMES.filter(g=>g.category===filter).length;

  function card(game) {
    if (game.removed) {
      return `<article class="game-card game-card--removed" data-game-id="${safe(game.id)}">
        <div class="game-cover"><img src="${safe(game.image)}" alt="${safe(game.imageAlt || `Capa de ${game.fullTitle}`)}" loading="lazy">${game.year ? `<span class="game-year">${game.year}</span>` : ""}</div>
        <div class="game-copy"><h3>${safe(game.title)}</h3><div class="game-meta"><span>${safe(game.categoryLabel)}</span><span class="removed-badge">Removido temporariamente</span></div></div>
      </article>`;
    }
    return `<article class="game-card" data-game-id="${safe(game.id)}">
      <button type="button" class="game-card__main" data-details="${safe(game.id)}" aria-label="Ver detalhes de ${safe(game.fullTitle)}">
        <div class="game-cover">${game.image ? `<img src="${safe(game.image)}" alt="Capa de ${safe(game.fullTitle)}" loading="lazy">` : '<span class="game-cover-placeholder" aria-hidden="true">🎮</span>'}${game.year ? `<span class="game-year">${game.year}</span>` : ""}<span class="game-play-over">▶ Ver jogo</span></div>
        <div class="game-copy"><h3 title="${safe(game.fullTitle)}">${safe(game.title)}</h3><div class="game-meta"><span>${safe(game.categoryLabel)}</span>${game.multiplayer ? '<span class="online">● Multiplayer</span>' : '<span>◈ Clássico</span>'}${isNovelty(game) ? '<span class="novelty-badge">✨ Novidade</span>' : ''}${game.untested ? '<span class="untested-badge">⚠ Não testado</span>' : ''}${game.requirement ? `<span>${safe(game.requirement)}</span>` : ''}${game.brazilian ? '<span class="brazilian-badge"><svg width="18" height="13" viewBox="0 0 28 20" aria-hidden="true" focusable="false" style="vertical-align:-2px;margin-right:4px"><rect width="28" height="20" rx="2" fill="#149548"/><path d="m14 2.6 11 7.4-11 7.4L3 10Z" fill="#ffdf32"/><circle cx="14" cy="10" r="4.3" fill="#244aa2"/><path d="M10.1 9.1c2.8-.3 5.3.7 7.1 2.2" fill="none" stroke="#fff" stroke-width="1"/></svg>Brasileiro</span>' : ''}</div><p class="game-snippet">${safe(REVIEWS[game.id]?.tagline || game.summary)}</p></div>
      </button>
      <a class="game-review-link" href="jogos/${safe(game.id)}.html" aria-label="Ler análise de ${safe(game.fullTitle)}">Ler análise <span aria-hidden="true">↗</span></a>
    </article>`;
  }
  function getFiltered() {
    let games = GAMES.filter(g => {
      const matchesFilter = currentFilter === 'todos' || (currentFilter === 'multiplayer' && g.multiplayer) || g.category === currentFilter;
      const searchable = normal(`${g.title} ${g.fullTitle} ${g.categoryLabel} ${g.summary ?? ''} ${g.year}`);
      return matchesFilter && (!query || searchable.includes(normal(query)));
    });
    switch ($('#sort-select').value) {
      case 'az': games.sort((a,b) => a.title.localeCompare(b.title, 'pt-BR')); break;
      case 'year': games.sort((a,b) => (a.year ?? Infinity)-(b.year ?? Infinity)); break;
      case 'newest': games.sort((a,b) => (b.year ?? -Infinity)-(a.year ?? -Infinity)); break;
      default: games.sort((a,b) => (b.popular ?? 0)-(a.popular ?? 0));
    }
    return games.sort((a,b) => Number(Boolean(a.removed)) - Number(Boolean(b.removed)) || Number(Boolean(a.untested)) - Number(Boolean(b.untested)));
  }
  function renderCatalog() {
    const games = getFiltered();
    $('#all-games').innerHTML = games.map(card).join('');
    $('#results-label').textContent = `${games.length} ${games.length===1?'jogo encontrado':'jogos encontrados'}${currentFilter!=='todos'?' • filtro ativo':''}`;
    $('#empty-state').hidden = games.length !== 0;
    $('#clear-filters').hidden = currentFilter === 'todos' && !query;
    $$('[data-filter]').forEach(el => {
      const active = el.dataset.filter === currentFilter;
      el.classList.toggle('selected', active);
      if (active) el.setAttribute('aria-current', 'true'); else el.removeAttribute('aria-current');
    });
    $$('[data-count]').forEach(el => {el.textContent = count(el.dataset.count);});
  }
  function filterTo(filter, scroll=true) {
    currentFilter=filter;
    query='';
    $('#search-top').value='';
    renderCatalog();
    $('#sidebar').classList.remove('open');
    $('#mobile-menu-toggle').setAttribute('aria-expanded','false');
    if(scroll) $('#catalogo').scrollIntoView({behavior:'smooth',block:'start'});
  }
  function hero(index) {
    if(!featured.length) return;
    currentFeatured=(index+featured.length)%featured.length;
    const game=featured[currentFeatured];
    $('#hero-title').innerHTML=safe(game.title).replace(/\s(\d+)$/, ' <em>$1</em>');
    $('#hero-description').textContent=descriptions[game.id] || game.summary;
    $('#hero-tags').innerHTML=`<span>♜ ${safe(game.categoryLabel)}</span>${game.multiplayer?'<span>♧ Multiplayer</span>':''}${game.brazilian ? '<span class="brazilian-badge"><svg width="18" height="13" viewBox="0 0 28 20" aria-hidden="true" focusable="false" style="vertical-align:-2px;margin-right:4px"><rect width="28" height="20" rx="2" fill="#149548"/><path d="m14 2.6 11 7.4-11 7.4L3 10Z" fill="#ffdf32"/><circle cx="14" cy="10" r="4.3" fill="#244aa2"/><path d="M10.1 9.1c2.8-.3 5.3.7 7.1 2.2" fill="none" stroke="#fff" stroke-width="1"/></svg>Brasileiro</span>' : ''}${isNovelty(game) ? '<span class="novelty-badge">✨ Novidade</span>' : ''}<span>◉ No navegador</span>`;
    $('#hero-play').href=game.url;
    $('#hero-details').dataset.details=game.id;
    const art=game.id==='red-alert-2'?'assets/hero.webp':game.image;
    $('.hero-image').style.backgroundImage=`url("${art}")`;
    $('.hero-image').style.backgroundPosition=game.id==='red-alert-2'?'center 44%':'right center';
    $('#hero-dots').innerHTML=featured.map((g,i)=>`<button type="button" data-featured="${i}" aria-label="Mostrar ${safe(g.title)}" aria-pressed="${i===currentFeatured}" class="${i===currentFeatured?'active':''}"></button>`).join('');
  }
  function stopAutoHero() {
    clearTimeout(heroTimer);
    heroTimer=undefined;
  }
  function startAutoHero(isFirstVisit=false) {
    stopAutoHero();
    if(featured.length<2 || document.hidden || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const duration=featured[currentFeatured].featuredDurationMs ?? (isFirstVisit ? HERO_FIRST_DELAY_MS : HERO_INTERVAL_MS);
    heroTimer=setTimeout(() => {
      hero(currentFeatured+1);
      startAutoHero();
    },duration);
  }
  function selectHero(index) {hero(index);startAutoHero();}
  function renderModal(game) {
    $('#modal-content').innerHTML=`<div class="modal-cover">${game.image ? `<img src="${safe(game.image)}" alt="${safe(game.imageAlt || `Capa de ${game.fullTitle}`)}">` : '<span class="game-cover-placeholder" aria-hidden="true">🎮</span>'}</div>
      <div class="modal-details"><span class="modal-kicker">PLAYPORTADO • ${game.year ? `${game.year} • ` : ""}${safe(game.categoryLabel.toUpperCase())}</span><h2 id="modal-title">${safe(game.fullTitle)}</h2><div class="game-meta"><span>${safe(game.categoryLabel)}</span>${game.multiplayer?'<span class="online">● Multiplayer disponível</span>':'<span>◈ Modo clássico</span>'}<span>◉ Versão para navegador</span>${game.brazilian ? '<span class="brazilian-badge"><svg width="18" height="13" viewBox="0 0 28 20" aria-hidden="true" focusable="false" style="vertical-align:-2px;margin-right:4px"><rect width="28" height="20" rx="2" fill="#149548"/><path d="m14 2.6 11 7.4-11 7.4L3 10Z" fill="#ffdf32"/><circle cx="14" cy="10" r="4.3" fill="#244aa2"/><path d="M10.1 9.1c2.8-.3 5.3.7 7.1 2.2" fill="none" stroke="#fff" stroke-width="1"/></svg>Brasileiro</span>' : ''}${isNovelty(game) ? '<span class="novelty-badge">✨ Novidade</span>' : ''}${game.untested ? '<span class="untested-badge">⚠ Não testado</span>' : ''}</div>
      <p>${safe(game.summary)}</p><div class="modal-analysis"><span class="modal-analysis-label">NOSSA ANÁLISE</span><h3>${safe(REVIEWS[game.id]?.tagline || 'Conheça o jogo')}</h3><p>${safe(REVIEWS[game.id]?.opinion || game.summary)}</p><p><strong>Para quem é:</strong> ${safe(REVIEWS[game.id]?.audience || 'Para fãs de jogos clássicos.')}</p></div>
      <div class="modal-note"><b>Antes de jogar:</b> ${safe(game.note)} O PlayPortado apenas direciona para o serviço externo que mantém o jogo.</div>
      <div class="modal-actions"><a class="btn btn-primary" href="${safe(game.url)}" target="_blank" rel="noopener noreferrer">▶ Abrir jogo ↗</a><a class="btn btn-ghost" href="jogos/${safe(game.id)}.html">Ler análise completa ↗</a></div></div>`;
  }
  function openModal(game) {
    if(!game || game.removed) return;
    dialogOpener=document.activeElement;
    renderModal(game);
    $('#game-modal').hidden=false;
    document.body.style.overflow='hidden';
    $('#modal-close').focus();
  }
  function closeModal() {
    $('#game-modal').hidden=true;
    document.body.style.overflow='';
    if(dialogOpener && document.contains(dialogOpener)) dialogOpener.focus();
  }
  document.addEventListener('click', e => {
    const detail=e.target.closest('[data-details]');
    if(detail) {openModal(findGame(detail.dataset.details));return;}
    const filter=e.target.closest('[data-filter]');
    if(filter) {filterTo(filter.dataset.filter);return;}
    const filterLink=e.target.closest('[data-filter-link]');
    if(filterLink) {e.preventDefault();filterTo(filterLink.dataset.filterLink);return;}
    const dot=e.target.closest('[data-featured]');
    if(dot) {selectHero(Number(dot.dataset.featured));return;}
    if(e.target === $('#game-modal') || e.target.closest('#modal-close')) closeModal();
  });
  $('#search-top').addEventListener('input', e => {
    query=e.target.value.trim();
    currentFilter='todos';
    renderCatalog();
    if(query.length>1) $('#catalogo').scrollIntoView({behavior:'smooth',block:'start'});
  });
  $('#sort-select').addEventListener('change',renderCatalog);
  $('#clear-filters').addEventListener('click',()=>filterTo('todos',false));
  $('#reset-empty').addEventListener('click',()=>filterTo('todos',false));
  $('#random-game').addEventListener('click',()=>openModal(playableGames[Math.floor(Math.random()*playableGames.length)]));
  $('#hero-prev').addEventListener('click',()=>selectHero(currentFeatured-1));
  $('#hero-next').addEventListener('click',()=>selectHero(currentFeatured+1));
  $('#mobile-menu-toggle').addEventListener('click',()=>{
    const open=$('#sidebar').classList.toggle('open');
    $('#mobile-menu-toggle').setAttribute('aria-expanded',open);
  });
  $('.hero').addEventListener('mouseenter',stopAutoHero);
  $('.hero').addEventListener('mouseleave',()=>startAutoHero());
  $('.hero').addEventListener('focusin',stopAutoHero);
  $('.hero').addEventListener('focusout',()=>{ if(!$('.hero').contains(document.activeElement)) startAutoHero(); });
  document.addEventListener('visibilitychange',()=>document.hidden?stopAutoHero():startAutoHero());
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape') {
      if(!$('#game-modal').hidden) closeModal();
      $('#sidebar').classList.remove('open');
      $('#mobile-menu-toggle').setAttribute('aria-expanded','false');
    }
    if(e.key==='/' && !['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName) && $('#game-modal').hidden) {
      e.preventDefault();$('#search-top').focus();
    }
    if(e.key==='Tab' && !$('#game-modal').hidden) {
      const focusable=$$('#game-modal a[href],#game-modal button:not([disabled])');
      if(!focusable.length) return;
      if(e.shiftKey && document.activeElement===focusable[0]) {e.preventDefault();focusable.at(-1).focus();}
      else if(!e.shiftKey && document.activeElement===focusable.at(-1)) {e.preventDefault();focusable[0].focus();}
    }
  });
  let touchX=0;
  $('.hero').addEventListener('touchstart', e=>{touchX=e.touches[0].clientX;},{passive:true});
  $('.hero').addEventListener('touchend', e=>{const delta=e.changedTouches[0].clientX-touchX; if(Math.abs(delta)>55) selectHero(currentFeatured+(delta<0?1:-1));},{passive:true});
  $('#year').textContent=new Date().getFullYear();
  renderCatalog();hero(0);startAutoHero(true);
})();

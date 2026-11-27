/* Integração AdSense opcional, ativada por config.js. Os espaços ficam visíveis sem conta. */
(function () {
  const cfg = window.PLAYPORTADO_ADS;
  if (!cfg || !cfg.enabled) return;
  if (!/^ca-pub-\d{16}$/.test(cfg.publisherId)) {
    console.warn('[PlayPortado] Informe o publisherId do AdSense em config.js.');
    return;
  }
  const placements = [...document.querySelectorAll('[data-ad-slot]')].filter(el => /^\d+$/.test(cfg.slots[el.dataset.adSlot] || ''));
  if (!placements.length) return;
  const script = document.createElement('script');
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(cfg.publisherId)}`;
  script.onload = () => {
    placements.forEach(element => {
      const type = element.dataset.adSlot;
      element.innerHTML = '';
      const label = document.createElement('span');
      label.className = 'ad-label';
      label.textContent = 'PUBLICIDADE';
      element.append(label);
      const ins = document.createElement('ins');
      ins.className = 'adsbygoogle';
      ins.style.display = 'block';
      ins.setAttribute('data-ad-client', cfg.publisherId);
      ins.setAttribute('data-ad-slot', cfg.slots[type]);
      ins.setAttribute('data-ad-format', 'auto');
      ins.setAttribute('data-full-width-responsive', 'true');
      element.append(ins);
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); }
      catch (error) { console.warn('[PlayPortado] Erro ao solicitar anúncio:', error); }
    });
  };
  document.head.append(script);
})();

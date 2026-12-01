if (location.pathname.startsWith('/app')) {
  const controls = document.createElement('div');
  controls.className = 'theme-comparison';
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', 'Оформление каталога');
  controls.innerHTML = '<button type="button" data-theme="dark" aria-label="Тёмная тема" title="Тёмная тема"><svg class="" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M25 21A12 12 0 0 1 11 6a12 12 0 1 0 14 15Z"/></svg></button><button type="button" data-theme="light" aria-label="Светлая тема" title="Светлая тема"><svg class="" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="16" cy="16" r="6"/><path d="M16 2v4m0 20v4M2 16h4m20 0h4M6 6l3 3m14 14 3 3M6 26l3-3M23 9l3-3"/></svg></button>';
  document.querySelector('header').append(controls);
  const apply = theme => {
    document.body.dataset.catalogTheme = theme;try{localStorage.setItem('catalog-theme',theme)}catch{}
    controls.querySelectorAll('button').forEach(b => { b.hidden = b.dataset.theme === theme; b.removeAttribute('aria-pressed'); b.setAttribute('aria-label', b.dataset.theme === 'light' ? 'Включить светлую тему' : 'Включить тёмную тему'); });
    const url = new URL(location.href);
    url.searchParams.set('theme', theme);
    history.replaceState(null, '', url);
  };
  controls.addEventListener('click', e => {const b = e.target.closest('[data-theme]'); if (b) apply(b.dataset.theme)});
  let saved='dark';try{saved=localStorage.getItem('catalog-theme')||'dark'}catch{}apply(new URLSearchParams(location.search).get('theme')||saved);
}

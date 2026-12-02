// Website only. Its preference never reads or writes Mini App settings.
(() => {
  const html = document.documentElement;
  const toggle = document.createElement('button');
  toggle.className = 'site-theme-toggle';
  toggle.type = 'button';
  const paint = () => {
    const light = html.dataset.siteTheme === 'light';
    toggle.setAttribute('aria-label', light ? 'Включить тёмную тему' : 'Включить светлую тему');
    toggle.title = toggle.getAttribute('aria-label');
    toggle.innerHTML = `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">${light ? '<path d="M25 21A12 12 0 0 1 11 6a12 12 0 1 0 14 15Z"/>' : '<circle cx="16" cy="16" r="6"/><path d="M16 2v4m0 20v4M2 16h4m20 0h4M6 6l3 3m14 14 3 3M6 26l3-3M23 9l3-3"/>'}</svg>`;
    document.querySelector('meta[name="theme-color"]').content = light ? '#edf3f8' : '#101318';
  };
  toggle.onclick = () => {
    html.dataset.siteTheme = html.dataset.siteTheme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('site-theme', html.dataset.siteTheme); } catch {}
    paint();
  };
  paint();
  document.querySelector('header').append(toggle);
})();

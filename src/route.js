// Telegram launch parameters occupy the URL fragment too. Leave them intact
// for its SDK, but never interpret them as an application screen.
export function resolveRoute(hash, mini) {
  const route = hash.replace(/^#/, '');
  if (['catalog', 'favorites', 'services', 'about'].includes(route)) return route;
  if (/^(car|service)\/[^&#?]+$/.test(route)) return route;
  if (route === 'home' && !mini) return 'home';
  return mini ? 'catalog' : 'home';
}

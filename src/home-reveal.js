// Content is visible by default. Observation only adds finite, paint-only effects.
export function startHomeReveal(root, footer) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!('IntersectionObserver' in window) || !Element.prototype.animate) return () => {};
  const targets = [...root.querySelectorAll('.home-title,.home-lead,.home-description,.section-head,.section > .eyebrow,.section > h2,.card,.service-card')];
  targets.push(...root.lastElementChild.querySelectorAll('p,.button'), ...footer.querySelectorAll('.footer-layout > *'));
  const animations = new Map(), armed = new Set(targets);
  let lastY = scrollY, lastTime = performance.now(), speed = 0;
  const trackScroll = () => {
    const now = performance.now();
    speed = Math.abs(scrollY - lastY) / Math.max(16, now - lastTime);
    lastTime = now; lastY = scrollY;
  };
  // Re-arm beyond a guard band, not at the animated/hovered element's edge.
  // This prevents its own 10px translation from retriggering the observer.
  const departures = new IntersectionObserver(entries => {
    for (const entry of entries) if (!entry.isIntersecting) armed.add(entry.target);
  }, {rootMargin:'32px 0px',threshold:0});
  const arrivals = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const el = entry.target;
      if (!entry.isIntersecting || !armed.has(el)) continue;
      armed.delete(el);
      // A quick return continues the existing animation; never cancel or rewind it.
      if (motion.matches || animations.has(el) || (speed > 1.5 && performance.now() - lastTime < 150)) continue;
      const siblings = [...el.parentElement.children];
      const delay = el.matches('.card,.service-card,.home-lead,.home-description') ? Math.min(siblings.indexOf(el) * 20, 60) : 0;
      // Independent translate preserves hover transforms and does not change layout.
      const animation = el.animate([{opacity:.35,translate:'0 10px'},{opacity:1,translate:'0 0'}], {duration:600,delay,fill:'backwards',easing:'cubic-bezier(.16,1,.3,1)'});
      animations.set(el, animation);
      animation.onfinish = () => { animations.delete(el); animation.cancel(); };
    }
  }, {threshold:0});
  const stopMotion = () => { if (motion.matches) { for(const a of animations.values()) a.cancel(); animations.clear(); } };
  targets.forEach(el => {departures.observe(el);arrivals.observe(el)});
  window.addEventListener('scroll',trackScroll,{passive:true});
  motion.addEventListener('change',stopMotion);
  return () => { arrivals.disconnect();departures.disconnect();window.removeEventListener('scroll',trackScroll);motion.removeEventListener('change',stopMotion);for(const a of animations.values()) a.cancel(); };
}

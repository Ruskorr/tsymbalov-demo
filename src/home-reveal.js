// Fail-open: no CSS class ever leaves content hidden between observations.
export function startHomeReveal(root, footer) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!('IntersectionObserver' in window) || !Element.prototype.animate) return () => {};
  const targets = [...root.querySelectorAll('.home-title,.home-lead,.home-description,.section-head,.section > .eyebrow,.section > h2,.card,.service-card')];
  const about = root.lastElementChild;
  targets.push(...about.querySelectorAll('p,.button'), ...footer.querySelectorAll('.footer-layout > *'));
  const animations = new Map(), visible = new Set();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const el = entry.target;
      if (!entry.isIntersecting) {
        // Partial visibility must never re-arm a reveal.
        if (entry.boundingClientRect.bottom <= 0 || entry.boundingClientRect.top >= innerHeight) {
          visible.delete(el); animations.get(el)?.cancel(); animations.delete(el);
        }
        continue;
      }
      if (visible.has(el)) continue;
      visible.add(el);
      if (motion.matches) continue;
      const siblings = [...el.parentElement.children];
      const delay = el.matches('.card,.service-card,.home-lead,.home-description') ? Math.min(siblings.indexOf(el) * 35, 105) : 0;
      // Individual translate leaves hover's transform/scale untouched.
      const animation = el.animate([{opacity:.15,translate:'0 14px'},{opacity:1,translate:'0 0'}], {duration:400,delay,fill:'backwards',easing:'cubic-bezier(.2,.65,.3,1)'});
      animations.set(el, animation);
      animation.onfinish = () => { animations.delete(el); animation.cancel(); };
    }
  }, {threshold:0});
  const stopMotion = () => { if (motion.matches) { for(const a of animations.values()) a.cancel(); animations.clear(); } };
  targets.forEach(el => observer.observe(el));
  motion.addEventListener('change', stopMotion);
  return () => { observer.disconnect(); motion.removeEventListener('change',stopMotion); for(const a of animations.values()) a.cancel(); };
}


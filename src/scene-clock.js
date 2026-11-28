// One clock per visible scene. Hidden time is never added to the animation.
export function sceneClock(host, {duration, loop = false, draw, signal}) {
  let elapsed = 0, last = 0, raf = 0, visible = false, disposed = false, userPaused = false;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  function frame(now) {
    raf = 0;
    if (disposed || !visible || document.hidden) { last = 0; return; }
    if (last && !motion.matches && !userPaused) elapsed += Math.min((now - last) / 1000, .1);
    last = now;
    const time = motion.matches ? duration : loop ? elapsed % duration : Math.min(elapsed, duration);
    draw(time, {reduced: motion.matches, elapsed, cycle: Math.floor(elapsed / duration)});
    host.dataset.sceneTime = time.toFixed(2);
    host.dataset.sceneCycle = String(Math.floor(elapsed / duration));
    host.dataset.sceneRunning = String(!userPaused && !motion.matches && (loop || elapsed < duration));
    if (!userPaused && !motion.matches && (loop || elapsed < duration)) raf = requestAnimationFrame(frame);
  }
  function wake() { if (!disposed && visible && !document.hidden && !raf) raf = requestAnimationFrame(frame); }
  function pause() { cancelAnimationFrame(raf); raf = 0; last = 0; host.dataset.sceneRunning = 'false'; }
  function toggle(){userPaused=!userPaused;pause();host.dataset.scenePaused=String(userPaused);wake();}
  const observer = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; if (visible) wake(); else pause(); });
  const visibility = () => { pause(); wake(); };
  const replay = () => { elapsed = 0; last = 0; userPaused = false; host.dataset.scenePaused='false'; host.dispatchEvent(new Event('scene-reset')); wake(); };
  observer.observe(host);
  document.addEventListener('visibilitychange', visibility);
  motion.addEventListener('change', visibility);
  host.addEventListener('scene-replay', replay);
  function dispose() { if (disposed) return; disposed = true; pause(); observer.disconnect(); document.removeEventListener('visibilitychange', visibility); motion.removeEventListener('change', visibility); host.removeEventListener('scene-replay', replay); signal?.removeEventListener('abort', dispose); }
  signal?.addEventListener('abort', dispose, {once:true});
  if (signal?.aborted) dispose();
  return {wake, replay, toggle, dispose, get finished(){return !loop && (elapsed>=duration || motion.matches)}};
}

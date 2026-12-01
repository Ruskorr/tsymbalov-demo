let played = false;
export function catalogFeature() {
  return `<article class="catalog-feature" aria-label="Porsche 911 Turbo S Cabrio">
    <div class="feature-heading"><span class="hot-offer"><svg class="offer-flame" viewBox="0 0 24 28" aria-hidden="true"><path d="M13 1c2 7-4 8-2 13 2-1 4-4 4-6 7 6 9 11 5 16-4 5-13 4-16-1C0 16 7 12 7 7c2 1 3 3 3 5C12 8 13 5 13 1Z" fill="currentColor"/><path d="M12 15c1 4-3 5-2 8 1 3 6 3 7 0 1-3-2-4-2-6-1 2-2 3-3 3v-5Z" fill="#ffe3a1"/></svg>Горячее предложение</span></div>
    <div class="feature-film" aria-label="Включить фары Porsche" aria-pressed="false"><canvas class="feature-scene" width="1280" height="720" aria-label="Porsche: интерактивный автомобиль"></canvas><svg class="feature-lights" viewBox="0 0 1280 720" aria-hidden="true"><defs><filter id="headlamp-glow" x="-100%" y="-200%" width="300%" height="500%"><feGaussianBlur stdDeviation="7"/></filter></defs><g fill="none" stroke="#dcefff" stroke-linecap="round"><g filter="url(#headlamp-glow)" stroke-width="15" opacity=".85"><path d="M287 353 L309 351 M280 369 L300 366 M576 371 L608 370 M568 389 L600 389"/></g><g stroke-width="5"><path d="M287 353 L309 351 M280 369 L300 366 M576 371 L608 370 M568 389 L600 389"/></g><g stroke="#fff" stroke-width="2"><path d="M287 353 L309 351 M280 369 L300 366 M576 371 L608 370 M568 389 L600 389"/></g></g></svg><button type="button" class="feature-engine-dot" aria-label="Двигатель" aria-expanded="false" aria-controls="feature-engine-card"><span aria-hidden="true"></span><span class="engine-tip">Двигатель</span></button><section id="feature-engine-card" class="feature-engine-card" hidden aria-label="Характеристики двигателя"><button type="button" class="engine-close" aria-label="Закрыть характеристики">×</button><h3 class="spec-title"><span>Двигатель</span><img class="spec-miniature" src="/assets/brand/specs/engine-line-v2.png" alt="" width="56" height="44"></h3><p class="spec-lead">3,6 л · T-Hybrid</p><p class="spec-detail">6 цилиндров · оппозитный</p><div class="spec-numbers"><div class="engine-metric"><strong>711<span>л.с.</span></strong><small>Мощность</small></div><div class="engine-metric"><strong>800<span>Н·м</span></strong><small>Крутящий момент</small></div></div></section><button type="button" class="feature-engine-dot feature-interior-dot" aria-label="Салон" aria-expanded="false" aria-controls="feature-interior-card"><span aria-hidden="true"></span><span class="engine-tip">Салон</span></button><section id="feature-interior-card" class="feature-engine-card" hidden aria-label="Салон и комплектация"><button type="button" class="engine-close" aria-label="Закрыть салон">×</button><h3 class="spec-title"><span>Салон</span><img class="spec-miniature" src="/assets/brand/specs/interior-line-v2.png" alt="" width="56" height="44"></h3><p class="spec-lead">Exclusive Manufaktur</p><p class="spec-detail">Кожа Cognac · двухцветный салон</p><dl class="interior-grid"><div><dt>Сиденья</dt><dd>18 регулировок</dd></div><div><dt>Комфорт</dt><dd>Подогрев и вентиляция</dd></div><div><dt>Отделка</dt><dd>Карбон · контрастная строчка</dd></div><div><dt>Аудио</dt><dd>Burmester</dd></div></dl></section><button type="button" class="feature-engine-dot feature-wheel-dot" aria-label="Прокрутить колёса с дымом" aria-expanded="false" aria-controls="feature-wheel-card"><span aria-hidden="true"></span><span class="engine-tip">Колёса</span></button><section id="feature-wheel-card" class="feature-engine-card" hidden aria-label="Колёса и тормоза"><button type="button" class="engine-close" aria-label="Закрыть характеристики колёс">×</button><h3 class="spec-title"><span>Колёса</span><img class="spec-miniature" src="/assets/brand/specs/wheel-line-v2.png" alt="" width="56" height="44"></h3><p class="spec-lead">Exclusive Design</p><p class="spec-detail">Neodyme · карбоновые вставки</p><div class="wheel-brakes"><span>Тормоза</span><p>Карбон-керамические</p></div></section><button type="button" class="feature-door-hit" aria-label="Открыть дверь Porsche" aria-expanded="false"></button></div>
    <div class="feature-copy"><h2>Porsche 911 <span>Turbo S Cabrio</span></h2><div class="feature-bottom"><strong>45 850 000 ₽</strong><a href="#car/tsymbalovmarket-3726" aria-label="Смотреть Porsche 911 Turbo S Cabrio"><span>Смотреть</span></a></div></div>
  </article>`;
}
export function startCatalogFeature() {
  const film = document.querySelector('.catalog-feature .feature-film');
  if (!film) return;
  const canvas = film.querySelector('canvas'), ctx = canvas.getContext('2d');
  const door = film.querySelector('.feature-door-hit');
  const wheel = film.querySelector('.feature-wheel-dot');
  let mode = 'loading', position = 0, desiredOpen = false, last = 0, raf = 0;
  const frames = Array.from({length:25}, (_,i) => {
    const img = new Image(); img.src = `/assets/video/kling-door/${String(i+1).padStart(2,'0')}.webp`; return img;
  });
  let videoRevision = 0;
  const draw = source => {if(canvas.isConnected) ctx.drawImage(source,0,0,1280,720);};
  // Keep the chassis on one reference frame. Only the moving region is composited.
  const movingLayer = (source, kind, alpha=1) => {
    draw(frames[0]);
    ctx.save();ctx.beginPath();
    if(kind==='door') {
      [[768,505],[768,364],[790,335],[813,315],[855,290],[895,297],[912,313],[1100,306],[1100,503]].forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
      ctx.closePath();
    } else {
      ctx.ellipse(710,474,61,91,0,0,Math.PI*2);
      ctx.moveTo(1077,441);ctx.ellipse(1027,441,50,80,0,0,Math.PI*2);
      ctx.rect(630,523,550,125);
      ctx.rect(1071,450,120,150);
    }
    ctx.clip();ctx.globalAlpha=alpha;ctx.drawImage(source,0,0,1280,720);ctx.restore();
  };
  const pose = () => {
    if(position===0) draw(frames[0]);
    else movingLayer(frames[Math.round(position * 24)],'door');
  };
  const arrival = document.createElement('video'), smoke = document.createElement('video');
  [arrival,smoke].forEach(v => {v.muted=true;v.playsInline=true;v.preload='auto';});
  arrival.src='/assets/video/kling-arrival.mp4'; smoke.src='/assets/video/kling-wheels.mp4';
  const renderVideo = v => {
    const revision=++videoRevision;
    const tick = () => {
      if (!canvas.isConnected) {v.pause();return;}
      if(revision!==videoRevision)return;
      if(v.readyState>=2) {
        if(v===smoke) {
          // Match the parked frame with one fixed similarity transform.
          // No per-frame stabilization: retain the original smoke and body motion.
          const scale=1/1.03;
          draw(frames[0]);
          ctx.drawImage(v,640-636*scale,360-358*scale,1280*scale,720*scale);
        } else draw(v);
      }
      if(!v.paused && !v.ended) {
        if(v.requestVideoFrameCallback) v.requestVideoFrameCallback(tick); else requestAnimationFrame(tick);
      }
    }; tick();
  };
  const ready = () => {
    videoRevision++;
    mode='idle';position=0;pose();film.classList.add('is-ready');
    wheel.disabled=false;door.setAttribute('aria-expanded','false');
    if(desiredOpen) animateDoor();
  };
  const animateDoor = () => {
    if(mode==='arrival'||mode==='smoke'||mode==='loading') return;
    mode='door'; if(raf) return; last=performance.now();
    const step = now => {
      raf=0;if(!canvas.isConnected)return;
      position=Math.max(0,Math.min(1,position+(desiredOpen?1:-1)*Math.min(50,now-last)/1500));last=now;pose();
      door.setAttribute('aria-expanded',String(position>0));
      if(position !== (desiredOpen?1:0)) raf=requestAnimationFrame(step);
      else {mode='idle';if(pendingSmoke && position===0) playSmoke();}
    }; raf=requestAnimationFrame(step);
  };
  let pendingSmoke=false;
  const playSmoke=async()=>{
    if(mode==='smoke'||mode==='arrival'||mode==='loading')return;
    if(position>0){pendingSmoke=true;desiredOpen=false;animateDoor();return;}
    pendingSmoke=false;mode='smoke';wheel.disabled=true;smoke.currentTime=0;
    try {await smoke.play();renderVideo(smoke);} catch {ready();}
  };
  const doorHoverTargets = [door, film.querySelector('.feature-interior-dot')];
  const withinDoorHover = target => target && doorHoverTargets.some(el => el === target || el.contains(target));
  doorHoverTargets.forEach(target => {
    target.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&mode!=='smoke'&&!pendingSmoke){desiredOpen=true;animateDoor();}});
    target.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!withinDoorHover(e.relatedTarget)){desiredOpen=false;animateDoor();}});
  });
  door.addEventListener('click',e=>{e.stopPropagation();if(e.pointerType==='mouse'&&e.detail)return;if(mode==='smoke')return;desiredOpen=!desiredOpen;animateDoor();});
  wheel.addEventListener('click',e=>{e.stopPropagation();playSmoke();});
  arrival.addEventListener('ended',ready);smoke.addEventListener('ended',ready);
  arrival.addEventListener('error',()=>{if(frames[0].complete&&frames[0].naturalWidth)ready();});
  smoke.addEventListener('error',()=>{if(mode==='smoke')ready();});
    const points = [...film.querySelectorAll('.feature-engine-dot[aria-controls]')];
  const closeCards = () => points.forEach(point => {
    film.querySelector('#' + point.getAttribute('aria-controls')).hidden = true;
    point.setAttribute('aria-expanded', 'false');
  });
  points.forEach(point => {
    const card = film.querySelector('#' + point.getAttribute('aria-controls'));
    point.addEventListener('click', event => {
      event.stopPropagation(); const open = card.hidden; closeCards();
      card.hidden = !open; point.setAttribute('aria-expanded', String(open));
    });
    card.addEventListener('click', event => event.stopPropagation());
    card.querySelector('.engine-close').addEventListener('click', () => {closeCards();point.focus();});
  });
  film.addEventListener('keydown', event => {if(event.key === 'Escape') closeCards();});
  film.closest('.catalog-feature').addEventListener('pointerdown', event => {
    if (!event.target.closest('.feature-engine-card, .feature-engine-dot')) closeCards();
  });

  // Coordinates are in the original 1280 × 720 frame, independent of screen size.
  const nearHeadlight = (event) => {
    const bounds = canvas.getBoundingClientRect();
    const x = (event.clientX - bounds.left) * 1280 / bounds.width;
    const y = (event.clientY - bounds.top) * 720 / bounds.height;
    return [[291, 363, 46, 46], [578, 383, 63, 48]].some(([cx, cy, rx, ry]) =>
      ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1);
  };
  film.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    film.classList.toggle('is-light-hover', film.classList.contains('is-ready') && nearHeadlight(event));
  });
  film.addEventListener('pointerleave', () => film.classList.remove('is-light-hover'));
  film.addEventListener('click', (event) => {
    if (!film.classList.contains('is-ready')) return;
    if (event.detail !== 0 && !nearHeadlight(event)) return;
    // Mouse light follows proximity only; touch and keyboard can toggle it.
    if (event.pointerType === 'mouse' && event.detail !== 0) return;
    const on = film.getAttribute('aria-pressed') !== 'true';
    film.setAttribute('aria-pressed', String(on));
    film.setAttribute('aria-label', on ? 'Выключить фары Porsche' : 'Включить фары Porsche');
  });
  Promise.all(frames.map(img=>img.decode())).then(async()=>{
    pose();
    if(played||matchMedia('(prefers-reduced-motion: reduce)').matches){ready();return;}
    mode='arrival';
    try {await arrival.play();played=true;renderVideo(arrival);}catch{ready();}
  }).catch(()=>{canvas.setAttribute('aria-label','Не удалось загрузить анимацию Porsche');});
}

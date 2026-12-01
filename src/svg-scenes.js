import {sceneClock} from './scene-clock.js';
import {detailingSVG,partsSVG,coveredCarSVG} from './illustrations.js';
const clamp = (x,a=0,b=1) => Math.max(a,Math.min(b,x));
const smooth = x => {x=clamp(x);return x*x*(3-2*x)};
export async function mountSVGScene(host,signal) {
  const kind=host.dataset.scene;
  const layer=document.createElement('div');layer.className='vector-scene vector-'+kind;
  host.append(layer);
  let draw,duration,loop=true,outside=null;
  if(kind==='detailing') {
    layer.innerHTML=detailingSVG();duration=1.6;loop=false;
    const groups=[...layer.querySelectorAll('[data-drawing]')];
    groups.forEach((g,i)=>{let bitmap;const img=g.querySelector('image'),source=new Image();source.onload=()=>{const c=document.createElement('canvas');c.width=source.naturalWidth;c.height=source.naturalHeight;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(source,0,0);bitmap={w:c.width,h:c.height,data:ctx.getImageData(0,0,c.width,c.height).data}};source.src=img.getAttribute('href');const hit=e=>{if(!bitmap)return false;const r=img.getBoundingClientRect(),scale=Math.min(r.width/bitmap.w,r.height/bitmap.h),x=Math.floor((e.clientX-r.x-(r.width-bitmap.w*scale)/2)/scale),y=Math.floor((e.clientY-r.y-(r.height-bitmap.h*scale)/2)/scale);return x>=0&&y>=0&&x<bitmap.w&&y<bitmap.h&&bitmap.data[(y*bitmap.w+x)*4+3]>80};g.addEventListener('pointermove',e=>g.classList.toggle('pointer-lit',e.pointerType==='mouse'&&hit(e)));g.addEventListener('pointerleave',()=>g.classList.remove('pointer-lit'));g.setAttribute('tabindex','0');g.setAttribute('role','button');g.setAttribute('aria-label',['Полировальная машинка','Гладкий круг','Рельефный круг','Волокнистый круг','Распылитель','Микрофибра'][i]);g.setAttribute('aria-pressed','false');const toggle=()=>{const active=g.getAttribute('aria-pressed')!=='true';groups.forEach(x=>{x.classList.remove('lit');x.setAttribute('aria-pressed','false')});g.classList.toggle('lit',active);g.setAttribute('aria-pressed',String(active))};g.addEventListener('click',e=>{if(hit(e)){e.stopPropagation();toggle()}});g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}})});
    outside=e=>{if(!layer.contains(e.target))groups.forEach(g=>{g.classList.remove('lit');g.setAttribute('aria-pressed','false')})};document.addEventListener('pointerdown',outside);
    layer.addEventListener('click',()=>groups.forEach(g=>{g.classList.remove('lit');g.setAttribute('aria-pressed','false')}));
    draw=(t,{reduced})=>groups.forEach((g,i)=>g.style.opacity=String(reduced?1:smooth((t-i*.1)/.85)));
  } else if(kind==='parts') {
    layer.innerHTML=partsSVG();duration=36;
    const items=[...layer.querySelectorAll('[data-part]')];
    draw=(t,{reduced,elapsed})=>{const time=reduced?0:elapsed;items.forEach((g,i)=>{const a=time*Math.PI*2/36+i*Math.PI*2/5+.035*Math.sin(time*.32+i),x=265*Math.cos(a),y=145*Math.sin(a),tilt=-.38;const px=400+x*Math.cos(tilt)-y*Math.sin(tilt),py=270+x*Math.sin(tilt)+y*Math.cos(tilt);const phase=((a/(Math.PI*2))%1+1)%1;const fade=reduced?1:Math.min(smooth(phase/.045),smooth((1-phase)/.045));g.setAttribute('transform',`translate(${px} ${py}) scale(${.85+.04*Math.sin(a)})`);g.style.opacity=String(fade);});};
  } else {
    duration=14;
    const messages=[['Здравствуйте! Можно завтра посмотреть автомобиль?','12:00','client'],['Да, приезжайте к 12:00. Подготовим автомобиль к осмотру.','12:01','salon'],['Отлично, буду!','12:02','client']];
    layer.innerHTML=`<div class="covered-art">${coveredCarSVG()}</div><div class="scene-conversation" aria-label="Пример диалога о просмотре автомобиля">${messages.map(([text,time,side])=>`<div class="chat-message ${side}"><div class="message-reserve" aria-hidden="true">${text}</div><div class="message-typed"></div><div class="message-meta"><time>${time}</time><svg viewBox="0 0 26 14" aria-label="Прочитано"><path d="m1 7 4 4L16 1M11 8l3 3L25 1"/></svg></div></div>`).join('')}</div>`;
    const starts=[.6,4.1,8.1],ends=[3.2,7.5,9.2],boxes=[...layer.querySelectorAll('.chat-message')];
    draw=(t,{reduced})=>{const fade=reduced?1:t<12?1:1-smooth((t-12)/1.2);boxes.forEach((b,i)=>{const progress=reduced?1:clamp((t-starts[i])/(ends[i]-starts[i]));b.style.opacity=String((t<starts[i]&&!reduced?0:1)*fade);b.style.transform=`translateY(${(1-smooth(progress*4))*6}px)`;b.querySelector('.message-typed').textContent=messages[i][0].slice(0,Math.floor(messages[i][0].length*progress));b.querySelector('.message-meta').style.opacity=progress>=1?'1':'0';});};
  }
  const mini=!!host.closest('.mini')||matchMedia('(max-width:760px)').matches;
  if(mini){await Promise.all([...layer.querySelectorAll('image')].map(async e=>{const img=new Image();img.src=e.getAttribute('href');try{await img.decode()}catch{}}));if(signal?.aborted){if(outside)document.removeEventListener('pointerdown',outside);layer.remove();return ()=>{}}}
  const render=mini?(t,state)=>{draw(t,state);host.classList.add('scene-ready')}:draw;
  const clock=sceneClock(host,{duration,loop,draw:render,signal});
  const click=()=>clock.replay();if(kind!=='detailing')layer.addEventListener('click',click);
  if(!mini)host.classList.add('scene-ready');
  return ()=>{if(outside)document.removeEventListener('pointerdown',outside);clock.dispose();layer.remove();host.classList.remove('scene-ready')};
}

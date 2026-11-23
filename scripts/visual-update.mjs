import fs from 'node:fs';
let s=fs.readFileSync('src/main.js','utf8');
const arrow='<svg class="link-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg>';
s=s.replaceAll('↗',arrow).replace('◎ Instagram','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".7"/></svg> Instagram');
s=s.replace(/<a class="scene-credit"[^>]+>Авторы 3D-моделей<\/a>/,'');
s=s.replace(/<div class="map-shell">.*?<\/iframe><\/div>/,'');
s=s.replace('<h2>Что входит в работу</h2>${s.items.map(x=>`<div class="service">${esc(x)}</div>`).join(\'\')}<h2>Обсудим вашу задачу</h2>','');
s=s.replace('<div class="review-grid">','<div class="review-toolbar"><button data-review-step="-1" aria-label="Предыдущие отзывы">←</button><button data-review-step="1" aria-label="Следующие отзывы">→</button></div><div class="review-grid">');
s=s.replace("</article>`).join('')}</div>`}\nfunction youtube", "</article>`).join('')}<a class=\"review review-all\" href=\"https://yandex.com/maps/org/tsymbalov_avto/232331194644/reviews/\" target=\"_blank\" rel=\"noopener\">Посмотреть все отзывы</a></div>`}\nfunction youtube");
s=s.replace("const f=e.target.closest('[data-fav]');", "const rs=e.target.closest('[data-review-step]');if(rs)document.querySelector('.review-grid')?.scrollBy({left:Number(rs.dataset.reviewStep)*340,behavior:'smooth'});const f=e.target.closest('[data-fav]');");
fs.writeFileSync('src/main.js',s);
fs.appendFileSync('src/style.css',`\n/* November composition: shared site and mini app */
.link-icon{width:17px;height:17px;display:inline-block;vertical-align:middle;flex-shrink:0}.catalog-link:before,.catalog-link:after{display:none!important}
.location{display:block;background:none;border:0;padding:28px 0;border-top:1px solid #ffffff16}.location>div{display:grid;grid-template-columns:160px 1fr 1fr;gap:18px 32px;align-items:center}.location .footer-logo{width:130px;grid-row:span 3}.location .contact{grid-column:2/-1}.location .muted{grid-column:2/-1;font-size:12px}.location h3{margin:0}
.review-grid{display:flex;overflow-x:auto;gap:18px;scroll-snap-type:x mandatory;padding:8px 0 20px}.review{flex:0 0 330px;scroll-snap-align:start}.review-all{display:flex;align-items:center;justify-content:center}.review-toolbar{display:flex;justify-content:flex-end;gap:8px}.review-toolbar button{min-width:44px;min-height:44px}.socials{gap:16px;margin:28px 0 40px}.socials a{padding:14px 20px;font-size:18px;border:1px solid #ffffff26;border-radius:12px}.socials svg{width:24px;height:24px}.youtube-header{max-width:850px}
.heart{transition:color .25s,transform .25s,background .25s}.heart[aria-pressed=true]{color:#e5e7e9;animation:silver-heart .4s ease-out}@keyframes silver-heart{50%{transform:scale(1.15);box-shadow:0 0 12px #ffffff30}}
@media(max-width:600px){.location>div{display:flex;flex-direction:column;align-items:flex-start;gap:14px}.location .footer-logo{width:110px}.review{flex-basis:85vw}.review-toolbar{display:none}.socials a{font-size:16px;padding:12px 16px}.bottom{padding-top:10px;padding-bottom:calc(12px + env(safe-area-inset-bottom));}.bottom a{font-size:12px}.mini{padding-bottom:100px}.video-strip>a{flex-basis:82vw}}
`);

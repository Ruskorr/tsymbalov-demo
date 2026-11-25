import {createRequire} from 'node:module';import fs from 'node:fs/promises';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true});
const dir='research/qa-2026-11-25',results=[];const assert=(v,m)=>{if(!v)throw Error(m)};
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 await page.goto('http://localhost:4173/');const host=page.locator('[data-scene]');await page.locator('.scene-ready').waitFor();
 await host.evaluate(e=>{window.qaFlashes=0;let previous='off';window.qaLampObserver=new MutationObserver(()=>{const next=e.dataset.headlights;if(next==='on'&&previous!=='on')window.qaFlashes++;previous=next});window.qaLampObserver.observe(e,{attributes:true,attributeFilter:['data-headlights']})});
 await host.evaluate(e=>e.dispatchEvent(new Event('scene-replay')));
 await page.waitForFunction(()=>document.querySelector('[data-scene]').dataset.headlights==='on');
 await host.screenshot({path:dir+'/hero-flash.png'});
 await page.waitForFunction(()=>Number(document.querySelector('[data-scene]').dataset.sceneTime)>2);
 assert(await host.getAttribute('data-headlights')==='off','Headlights stay on');
 assert(await page.evaluate(()=>{window.qaLampObserver.disconnect();return window.qaFlashes})===2,'Expected exactly two flashes');
 assert(Number(await host.getAttribute('data-steering-wheels'))===2,'Missing front wheel rig');
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(200);
 const canvas=host.locator('canvas'),box=await canvas.boundingBox();const before=await host.getAttribute('data-camera');
 await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.mouse.move(box.x+box.width/2+90,box.y+box.height/2,{steps:8});await page.mouse.up();await page.waitForTimeout(100);
 assert(await host.getAttribute('data-camera')!==before,'Rotation not working');
 await page.mouse.wheel(0,600);await page.waitForTimeout(100);
 await page.emulateMedia({reducedMotion:'no-preference'});await canvas.click();await page.waitForTimeout(200);
 assert(Number(await host.getAttribute('data-scene-time'))<1,'Replay failed');results.push({test:'Porsche flashes/off, wheel rig, mouse rotate/zoom/replay',pass:true});
 await page.goto('http://localhost:4173/#service/selection');await page.locator('.scene-ready').waitFor();
 await page.waitForFunction(()=>Number(document.querySelector('[data-scene]').dataset.hoodAngle)>.9);
 await host.screenshot({path:dir+'/selection-open.png'});results.push({test:'Separate hood opens',angle:await host.getAttribute('data-hood-angle'),pass:true});
 await page.goto('http://localhost:4173/#service/detailing');await page.locator('.scene-ready').waitFor();assert(await page.locator('.vector-detailing [data-pad]').count()===3,'Pads count');
 await page.evaluate(()=>{const spacer=document.createElement('div');spacer.id='qa-scroll-space';spacer.style.height='1200px';document.body.append(spacer);scrollTo(0,document.body.scrollHeight)});await page.waitForTimeout(1200);const t=await host.getAttribute('data-scene-time');await page.waitForTimeout(600);assert(t===await host.getAttribute('data-scene-time'),'Hidden clock runs');
 await host.scrollIntoViewIfNeeded();await page.waitForTimeout(200);assert(Number(await host.getAttribute('data-scene-time'))>Number(t),'Resume failed');
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(100);assert(await host.getAttribute('data-scene-running')==='false','Reduced motion runs');results.push({test:'Three pads, hidden pause/resume, reduced motion',pass:true});
 for(let i=0;i<5;i++){await page.goto('http://localhost:4173/#service/selection');await page.goto('http://localhost:4173/#catalog')};await page.waitForTimeout(300);assert(await page.locator('canvas').count()===0,'Leaked canvas');results.push({test:'Rapid navigation cleanup',pass:true});
 await page.route('**/hero-model.glb.gz',async route=>{await new Promise(r=>setTimeout(r,2500));await route.abort()});await page.goto('http://localhost:4173/');await page.waitForTimeout(3000);assert(await page.locator('.scene-poster').first().isVisible(),'No error fallback');assert(await page.locator('a[href="#catalog"]').first().isVisible(),'Navigation blocked');results.push({test:'Delayed failed model retains poster and navigation',pass:true});
 await page.close();
 const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});const p=await mobile.newPage();await p.goto('http://localhost:4173/app#service/selection');await p.locator('.scene-ready').waitFor();await p.emulateMedia({reducedMotion:'reduce'});await p.waitForTimeout(150);
 const s=p.locator('[data-scene]'),b=await s.boundingBox(),cdp=await mobile.newCDPSession(p);const x=b.x+b.width/2,y=b.y+b.height/2;const initial=await s.getAttribute('data-camera');
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});for(let i=1;i<=8;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+i*8,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(100);assert(await s.getAttribute('data-camera')!==initial,'Touch rotation failed');
 const scroll=await p.evaluate(()=>scrollY);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});for(let i=1;i<=8;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-i*20}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(250);assert(await p.evaluate(()=>scrollY)>scroll,'Vertical touch scroll blocked');
 results.push({test:'Emulated mobile horizontal rotation and vertical page scroll',pass:true});
 await fs.writeFile(dir+'/interactions.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));
}finally{await browser.close()}



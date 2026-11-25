import {createRequire} from 'node:module';
import fs from 'node:fs/promises';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true});
const dir='research/qa-2026-11-25',results=[],errors=[];
await fs.mkdir(dir+'/frames',{recursive:true});
const page=await browser.newPage({viewport:{width:1440,height:1000}});
page.on('pageerror',e=>errors.push(e.message));
page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`)});
try{
 for(const [kind,duration] of Object.entries({hero:9,selection:13,import:10,classic:6,sale:14,detailing:11,parts:36})){
  await page.goto('http://localhost:4173/'+(kind==='hero'?'':'#service/'+kind));
  const host=page.locator('[data-scene]');await host.scrollIntoViewIfNeeded();await page.locator('.scene-ready').waitFor({timeout:40000});
  const phases=new Set(),cameras=new Set(),headlights=new Set();let frames=0;
  for(let replay=0;replay<3;replay++){
   await host.evaluate(e=>e.dispatchEvent(new Event('scene-replay')));
   await page.waitForFunction(()=>{const d=document.querySelector('[data-scene]').dataset;return Number(d.sceneTime)<.3&&Number(d.sceneCycle)===0});
   const start=Date.now();let lastShot=-1;
   while(true){
    const state=await host.evaluate(e=>({...e.dataset}));
    phases.add(state.inspection);cameras.add(state.camera);headlights.add(state.headlights);
    const t=Number(state.sceneTime),cycle=Number(state.sceneCycle);
    if(replay===0 && Math.floor(t*2)>lastShot && cycle===0){lastShot=Math.floor(t*2);await host.screenshot({path:`${dir}/frames/${kind}-${String(frames++).padStart(3,'0')}.png`,timeout:5000});}
    if((['sale','detailing','parts'].includes(kind)?cycle>=1:t>=duration))break;
    if(Date.now()-start>duration*4000+20000)throw Error('Scene clock stalled: '+kind);
    await page.waitForTimeout(70);
   }
   console.log(kind,'cycle',replay+1,'complete');
  }
  if(kind==='classic'&&cameras.size!==1)throw Error('Classic camera moved');
  await page.evaluate(()=>{const spacer=document.createElement('div');spacer.style.height='1200px';document.body.append(spacer);scrollTo({top:document.body.scrollHeight,behavior:'instant'})});await page.waitForTimeout(300);
  const before=await host.getAttribute('data-scene-time');await page.waitForTimeout(400);
  const after=await host.getAttribute('data-scene-time');
  results.push({kind,cycles:3,frames,phases:[...phases],headlights:[...headlights],cameraPositions:cameras.size,hiddenPaused:before===after});
  await page.goto('http://localhost:4173/#catalog');if(await page.locator('canvas').count())throw Error('Canvas leaked');
 }
 await fs.writeFile(dir+'/motion.json',JSON.stringify({results,errors},null,2));console.log(JSON.stringify({results,errors}));
}finally{await browser.close()}

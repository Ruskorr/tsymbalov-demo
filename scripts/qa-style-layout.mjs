import {createRequire} from 'node:module';import fs from 'node:fs/promises';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true});
const dir='research/qa-style-2026-11-25',checks=[],errors=[];
const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
page.on('pageerror',e=>errors.push(e.message));
try{
for(const width of [360,390,430,768,1440])for(const mode of ['site','app']){
 await page.setViewportSize({width,height:900});const base='http://localhost:4173/'+(mode==='app'?'app':'');
 for(const route of ['catalog','services','about','favorites','service/selection','service/import','service/sale','service/classic','service/detailing','service/parts',...(mode==='site'?['home']:[])]){
  await page.goto(base+'#'+route);await page.waitForFunction(r=>document.querySelector('#root')?.dataset.screen===r,route);
  if(await page.locator('[data-scene]').count()){await page.locator('[data-scene]').scrollIntoViewIfNeeded();await page.locator('.scene-ready').waitFor({timeout:40000});}
  const result=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth+1,broken:[...document.images].filter(i=>i.complete&&!i.naturalWidth&&i.getAttribute('src')).map(i=>i.src),canvas:document.querySelectorAll('canvas').length,footer:!!document.querySelector('#site-footer')&&!document.querySelector('#site-footer').hidden,columns:document.querySelector('#results')?getComputedStyle(document.querySelector('#results')).gridTemplateColumns:null}));
  checks.push({width,mode,route,...result});
  if(route==='home'||route.startsWith('service/')||route==='about')await page.screenshot({path:`${dir}/${mode}-${width}-${route.replace('/','-')}.png`,fullPage:true});
  if(route==='about'){
   await page.locator('#site-footer').scrollIntoViewIfNeeded();
   const links=await page.locator('#site-footer a').evaluateAll(es=>es.map(e=>({text:e.textContent,href:e.href})));
   await page.locator('#site-footer [data-request]').click();
   if(await page.locator('#request-context').inputValue()!=='Консультация')throw Error('Footer context');
   if(await page.locator('#request button[disabled]').count()!==1)throw Error('Sending enabled');
   await page.locator('#request .close').click();
   checks.push({width,mode,route:'footer-links',links});
  }
 }
 console.log('layout',width,mode,'complete');
}
await fs.writeFile(dir+'/layout.json',JSON.stringify({checks,errors},null,2));
const ui=eval('('+await fs.readFile('scripts/qa-ui.js','utf8')+')');
const result=await ui(page);await fs.writeFile(dir+'/ui.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}finally{await browser.close()}

async(page)=>{
 page.setDefaultTimeout(4000);const checks=[],errors=[];const onError=e=>errors.push(e.message);page.on('pageerror',onError);
 await page.goto('http://localhost:4173/');await page.evaluate(()=>sessionStorage.removeItem('catalogFilters'));await page.reload();
 for(const width of [360,390,430,768,1280,1440,1920]){
  await page.setViewportSize({width,height:900});
  for(const mode of ['site','mini']){
   const base='http://localhost:4173/'+(mode==='mini'?'app':'');
   for(const route of ['catalog','services','about','favorites','service/selection','service/import','service/sale','service/classic','service/detailing','service/parts','car/tsymbalovmarket-2990',...(mode==='site'?['home']:[])]){
    await page.goto(base+'#'+route);await page.waitForFunction(route=>document.querySelector('#root')?.dataset.screen===route,route);
    checks.push(await page.evaluate(({width,mode,route})=>({width,mode,route,overflow:document.documentElement.scrollWidth>innerWidth+1,columns:document.querySelector('#results')?getComputedStyle(document.querySelector('#results')).gridTemplateColumns.split(' ').length:null,brokenImages:[...document.images].filter(i=>i.getAttribute('src')&&i.complete&&!i.naturalWidth).map(i=>i.getAttribute('src'))}),{width,mode,route}));
    if(route==='catalog'){
     await page.locator('.filter-toggle').evaluate(e=>e.click());
     for(const summary of await page.locator('.filter-param summary').all()){await summary.evaluate(e=>e.click());const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);if(overflow)checks.push({width,mode,route:'filter '+await summary.innerText(),overflow});}
     await page.locator('#apply-filters').evaluate(e=>e.click());
    }
   }
  }
 }
 page.off('pageerror',onError);return {checks,errors};
}

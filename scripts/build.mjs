import {mkdir,copyFile,cp,readFile,writeFile,rm} from 'node:fs/promises';
// dist contains only reproducible output; source assets and research are outside it.
await rm(new URL('../dist/',import.meta.url),{recursive:true,force:true});
await mkdir('dist/app',{recursive:true});
for(const file of ['index.html'])await copyFile(file,'dist/'+file);
await copyFile('index.html','dist/app/index.html');
await cp('src','dist/src',{recursive:true});await mkdir('dist/data',{recursive:true});
await copyFile('data/ui-catalog.json','dist/data/ui-catalog.json');await copyFile('data/services.json','dist/data/services.json');
const cars=JSON.parse(await readFile('data/ui-catalog.json','utf8'));
for(const c of cars)for(const p of c.photos){await mkdir('dist/'+p.path.split('/').slice(0,-1).join('/'),{recursive:true});await copyFile(p.path,'dist/'+p.path);if(p.thumbnail)await copyFile(p.thumbnail,'dist/'+p.thumbnail);}
await cp('assets/brand','dist/assets/brand',{recursive:true});console.log('Static build ready');
await cp('assets/services','dist/assets/services',{recursive:true});

await cp('assets/fonts','dist/assets/fonts',{recursive:true});

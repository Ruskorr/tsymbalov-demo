import {createHash} from 'node:crypto';
import {mkdir,copyFile,cp,readFile,writeFile,rm} from 'node:fs/promises';
// dist contains only reproducible output; source assets and research are outside it.
await rm(new URL('../dist/',import.meta.url),{recursive:true,force:true});
await mkdir('dist/app',{recursive:true});
const version=createHash('sha256').update(await readFile('src/style.css')).update(await readFile('src/main.js')).digest('hex').slice(0,12);
const shell=(await readFile('index.html','utf8')).replace('/src/style.css','/src/style.css?v='+version).replace('/src/main.js','/src/main.js?v='+version);
await writeFile('dist/index.html',shell);
// The mobile shell is styled before module/data downloads, including cold entry.
await writeFile('dist/app/index.html',shell.replace('<body>','<body class="mini">'));
await cp('src','dist/src',{recursive:true});await mkdir('dist/data',{recursive:true});
await copyFile('data/ui-catalog.json','dist/data/ui-catalog.json');await copyFile('data/services.json','dist/data/services.json');
const cars=JSON.parse(await readFile('data/ui-catalog.json','utf8'));
for(const c of cars){if(c.coverSmall){await mkdir('dist/'+c.coverSmall.split('/').slice(0,-1).join('/'),{recursive:true});await copyFile(c.coverSmall,'dist/'+c.coverSmall)}}
for(const c of cars)for(const p of c.photos){await mkdir('dist/'+p.path.split('/').slice(0,-1).join('/'),{recursive:true});await copyFile(p.path,'dist/'+p.path);if(p.thumbnail)await copyFile(p.thumbnail,'dist/'+p.thumbnail);}
await cp('assets/brand','dist/assets/brand',{recursive:true});console.log('Static build ready');
await cp('assets/services','dist/assets/services',{recursive:true});

await cp('assets/fonts','dist/assets/fonts',{recursive:true});

await copyFile('data/company.json','dist/data/company.json');await cp('assets/company','dist/assets/company',{recursive:true});

await mkdir('dist/assets/scenes',{recursive:true});
// Former scene models stay in source storage, but are not shipping resources.
const sceneFiles=['hero','selection','import','classic','trailer','wheel'].map(id=>id+'-model.glb.gz')
  .concat(['hero','selection','import','classic'].map(id=>id+'-preview.webp')).concat(['selection','import','classic'].map(id=>id+'-mini-preview.webp'));
for(const file of sceneFiles)await copyFile('assets/scenes/'+file,'dist/assets/scenes/'+file);

await cp('assets/scene-layers','dist/assets/scene-layers',{recursive:true});

await cp('assets/video','dist/assets/video',{recursive:true});

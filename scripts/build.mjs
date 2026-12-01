import {readFile,mkdir,copyFile,rm} from 'node:fs/promises';
import path from 'node:path';
const files=JSON.parse(await readFile('research/restored-v1/manifest.json','utf8'));
await rm(new URL('../dist/',import.meta.url),{recursive:true,force:true});
for(const {path:p} of files){await mkdir(path.dirname('dist/'+p),{recursive:true});await copyFile(p,'dist/'+p)}
console.log('Restored Sites static build ready');

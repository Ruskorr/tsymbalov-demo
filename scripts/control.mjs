import {spawn,spawnSync} from 'node:child_process';
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
const root=path.resolve(import.meta.dirname,'..');process.chdir(root);
const identity=crypto.createHash('sha256').update(root.toLowerCase()).digest('hex');
const runtime=path.join(root,'.runtime');fs.mkdirSync(runtime,{recursive:true});
async function health(){try{return await (await fetch('http://127.0.0.1:4173/__project_health',{signal:AbortSignal.timeout(1500)})).json()}catch{return null}}
function files(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(path.join(dir,e.name)):[path.join(dir,e.name)])}
try{
 const h=await health();if(h&&h.identity!==identity)throw Error('Port 4173 belongs to another server. It will not be stopped.');
 if(process.argv[2]==='stop'){
  if(!h){console.log('Project server is not running.');process.exit(0)}
  const token=fs.readFileSync(path.join(runtime,'token'),'utf8');
  const r=await fetch('http://127.0.0.1:4173/__project_stop',{method:'POST',headers:{'x-project-token':token}});if(!r.ok)throw Error('Server identity or stop token mismatch; nothing was terminated.');
  for(let i=0;i<30;i++){if(!await health()){console.log('Project server stopped.');process.exit(0)}await new Promise(r=>setTimeout(r,100))}throw Error('Server did not stop');
 }
 const inputs=['src','assets'].flatMap(files).concat(['index.html','data/ui-catalog.json','data/services.json','data/company.json','scripts/build.mjs']);
 const signature=crypto.createHash('sha256').update(inputs.map(p=>p+':'+fs.statSync(p).mtimeMs+':'+fs.statSync(p).size).join('\n')).digest('hex');
 const stamp=path.join(runtime,'build-stamp');
 if(!fs.existsSync('dist/index.html')||!fs.existsSync('dist/app/index.html')||!fs.existsSync(stamp)||fs.readFileSync(stamp,'utf8')!==signature){const r=spawnSync(process.execPath,['scripts/build.mjs'],{stdio:'inherit',windowsHide:true});if(r.status!==0)throw Error('Build failed');fs.writeFileSync(stamp,signature)}
 if(h){console.log('Project server already running. http://localhost:4173/');process.exit(0)}
 const token=crypto.randomBytes(32).toString('hex');fs.writeFileSync(path.join(runtime,'token'),token);
 const log=fs.openSync(path.join(runtime,'server.log'),'w');const child=spawn(process.execPath,['scripts/server.mjs'],{cwd:root,detached:true,windowsHide:true,stdio:['ignore',log,log],env:{...process.env,PROJECT_STOP_TOKEN:token}});child.unref();fs.closeSync(log);
 for(let i=0;i<40;i++){const ready=await health();if(ready?.identity===identity){console.log('Site: http://localhost:4173/\nMini App: http://localhost:4173/app');process.exit(0)}await new Promise(r=>setTimeout(r,200))}throw Error('Server failed to start; port 4173 may be occupied. See .runtime/server.log.');
}catch(e){console.error(e.message);process.exitCode=1}

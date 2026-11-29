import vm from 'node:vm';
import fs from 'node:fs';
import assert from 'node:assert/strict';
let now=0,id=0;const queue=new Map(),draws=[],videos=[];
class Element {
  events={};attrs={};classList={add(){},contains(){return true},toggle(){},remove(){}};
  addEventListener(n,f){(this.events[n]??=[]).push(f)}
  emit(n,e={}){for(const f of this.events[n]??[])f({pointerType:'mouse',stopPropagation(){},...e})}
  setAttribute(k,v){this.attrs[k]=v}getAttribute(k){return this.attrs[k]}
  contains(target){return target===this}
}
const door=new Element(),wheel=new Element(),interior=new Element(),film=new Element();
const context={drawImage(source){draws.push(source.src)},save(){},restore(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},ellipse(){},rect(){},clip(){}};
const canvas={isConnected:true,getContext:()=>context};
film.querySelector=s=>s==='canvas'?canvas:s==='.feature-door-hit'?door:s==='.feature-interior-dot'?interior:wheel;
film.querySelectorAll=()=>[];film.closest=()=>new Element();
class Video extends Element {currentTime=0;duration=4.8;readyState=2;paused=true;ended=false;callbacks=[];async play(){this.paused=false}pause(){this.paused=true}requestVideoFrameCallback(f){this.callbacks.push(f)}}
const sandbox={document:{querySelector:()=>film,createElement(){const v=new Video();videos.push(v);return v}},Image:class{async decode(){}},performance:{now:()=>now},requestAnimationFrame:f=>{queue.set(++id,f);return id},matchMedia:()=>({matches:false}),console};
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync('src/catalog-feature.js','utf8').replaceAll('export function','function')+';startCatalogFeature();',sandbox);
const flush=()=>new Promise(resolve=>setImmediate(resolve));
const advance=ms=>{for(let t=0;t<ms;t+=25){now+=25;const batch=[...queue.values()];queue.clear();batch.forEach(f=>f(now));}};
await flush();videos[0].emit('ended');
assert(draws.at(-1).endsWith('/01.webp'));
const count=draws.length;videos[0].callbacks.forEach(f=>f());assert.equal(draws.length,count,'Late arrival callback must not overwrite still');
interior.emit('pointerenter');advance(500);const fromPoint=draws.at(-1);
assert(!fromPoint.endsWith('/01.webp'));
interior.emit('pointerleave',{relatedTarget:door});door.emit('pointerenter',{relatedTarget:interior});advance(250);
assert(Number(draws.at(-1).match(/(\d+)\.webp/)[1])>Number(fromPoint.match(/(\d+)\.webp/)[1]));
door.emit('pointerleave',{relatedTarget:interior});interior.emit('pointerenter',{relatedTarget:door});advance(900);assert(draws.at(-1).endsWith('/25.webp'));
interior.emit('pointerleave');advance(1700);assert(draws.at(-1).endsWith('/01.webp'));
door.emit('pointerenter');advance(600);const middle=draws.at(-1);assert(!middle.endsWith('/25.webp'));
door.emit('pointerleave');advance(25);assert(Number(draws.at(-1).match(/(\d+)\.webp/)[1])<=Number(middle.match(/(\d+)\.webp/)[1]));
advance(700);assert(draws.at(-1).endsWith('/01.webp'));assert.equal(door.attrs['aria-expanded'],'false');
for(let i=0;i<8;i++){door.emit('pointerenter');advance(150);door.emit('pointerleave');advance(200)}
assert(draws.at(-1).endsWith('/01.webp'));
door.emit('pointerenter');advance(1700);assert(draws.at(-1).endsWith('/25.webp'));
wheel.emit('click');advance(1700);await flush();assert.equal(videos[1].paused,false);assert.equal(wheel.disabled,true);
videos[1].emit('ended');assert(draws.at(-1).endsWith('/01.webp'));assert.equal(wheel.disabled,false);
const endCount=draws.length;videos[1].callbacks.forEach(f=>f());assert.equal(draws.length,endCount);
console.log('PASS: arrival handoff, immediate mid-door reversal, repeated hover, full opening, queued smoke, final still, stale video callbacks');

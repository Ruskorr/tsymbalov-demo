import * as T from './vendor/three.module.js';
const models={hero:'porsche-992',import:'porsche-992',selection:'bmw-f90',classic:'bmw-e34',sale:'bentley'};
async function loadGeometry(url,signal){const r=await fetch(url+'.gz',{signal});if(!r.ok)throw Error('Geometry unavailable');return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
const silver=0xa7c4e3,blue=0x4e84b9;
export async function mountScene(host,signal){
 const kind=host.dataset.scene,abort=new AbortController();let dead=false,raf=0,visible=true;signal?.addEventListener('abort',()=>{dead=true;abort.abort()},{once:true});
 const scene=new T.Scene(),group=new T.Group();scene.add(group);
 const camera=new T.PerspectiveCamera(35,1,.1,100);camera.position.set(5,2.5,6);camera.lookAt(0,.65,0);
 let renderer;try{renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:true})}catch{return ()=>{}};
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setClearColor(0x080e18,0);host.append(renderer.domElement);renderer.domElement.setAttribute('aria-label','Пространственная иллюстрация');
 const objects=[],wheels=[],parts=[];let car,scan,gauge;const diagnostic=[];
 function shape(geo,x=0,y=0,z=0,color=silver){const o=new T.LineSegments(new T.EdgesGeometry(geo,25),new T.LineBasicMaterial({color,transparent:true,opacity:.8}));o.position.set(x,y,z);group.add(o);objects.push(o);geo.dispose();return o}
 function box(w,h,d,x,y,z){return shape(new T.BoxGeometry(w,h,d),x,y,z)}
 function ring(radius,tube,x,y,z){return shape(new T.TorusGeometry(radius,tube,6,32),x,y,z)}
 const floor=shape(new T.CircleGeometry(3.4,80),0,-.08,0,blue);floor.rotation.x=-Math.PI/2;
 if(models[kind])try{
  const values=new Int16Array(await loadGeometry(`/assets/scenes/${models[kind]}.bin`,abort.signal)),positions=Float32Array.from(values,v=>v/5000);const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(positions,3));geo.computeBoundingBox();
  car=new T.LineSegments(geo,new T.LineBasicMaterial({color:silver,transparent:true,opacity:.75}));
  if(kind==='classic'||kind==='selection')car.rotation.y=-Math.PI/2;
  car.material.onBeforeCompile=shader=>{shader.uniforms.contourTime={value:0};shader.vertexShader='varying float contourZ;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncontourZ=position.z;');shader.fragmentShader='uniform float contourTime; varying float contourZ;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat band=pow(max(0.0,sin(contourZ*1.8-contourTime*.6)),12.0);diffuseColor.rgb=mix(diffuseColor.rgb*.65,vec3(.8,.9,1.0),band*.65);');car.userData.shader=shader};
  group.add(car);
  {const raw=await loadGeometry(`/assets/scenes/${models[kind]}-surface.bin`,abort.signal),head=new Uint32Array(raw,0,2),v=new Int16Array(raw,8,head[0]),offset=8+v.byteLength+((4-v.byteLength%4)%4),idx=new Uint32Array(raw,offset,head[1]);const surface=new T.BufferGeometry();surface.setAttribute('position',new T.BufferAttribute(Float32Array.from(v,x=>x/5000),3));surface.setIndex(new T.BufferAttribute(idx,1));const shell=new T.Mesh(surface,new T.MeshBasicMaterial({color:0x0d1724,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}));car.add(shell)}if(dead){renderer.dispose();return ()=>{}};
 }catch(e){if(e.name!=='AbortError')host.classList.add('scene-fallback');renderer.dispose();renderer.domElement.remove();scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});return ()=>abort.abort()}
 if(kind==='import'){
  box(2.8,2.4,5.6,0,1.35,0);box(2.2,1.9,1.5,0,.95,3.65);box(2.6,.15,7,0,.1,.8);
  for(const z of [-1.8,-1,3.5])for(const x of [-1.35,1.35]){const w=ring(.38,.12,x,.1,z);w.rotation.y=Math.PI/2;wheels.push(w)}group.scale.setScalar(.7);
 }
 if(kind==='selection'){
  scan=shape(new T.PlaneGeometry(2.2,1.4),0,.7,-2,blue);gauge=box(.16,.3,.09,1,.9,0);
  for(const key of ['engine','chassis'])try{const a=new Int16Array(await loadGeometry('/assets/scenes/bmw-f90-'+key+'.bin',abort.signal)),geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(Float32Array.from(a,v=>v/5000),3));const o=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xb4ddff,transparent:true,opacity:.95}));o.rotation.copy(car.rotation);group.add(o);diagnostic.push(o)}catch{}
 }
 if(kind==='sale'){
  const ad=box(.8,1.1,.02,2,1.3,0);const msg=box(.7,.35,.02,-2,1.5,0);parts.push(ad,msg);
 }
 if(kind==='parts'){
  function assembly(){const g=new T.Group();group.add(g);parts.push(g);return g}function attach(g,o){group.remove(o);g.add(o);return o}
  let g=assembly();attach(g,ring(.43,.03,0,0,0));attach(g,ring(.15,.03,0,0,0));for(let i=0;i<16;i++){const a=i*Math.PI/8;attach(g,ring(.025,.006,Math.cos(a)*.31,Math.sin(a)*.31,0))}
  g=assembly();attach(g,box(.18,.65,.24,-.2,0,0));attach(g,box(.4,.18,.3,0,.25,0));attach(g,box(.4,.18,.3,0,-.25,0));
  g=assembly();attach(g,shape(new T.CylinderGeometry(.08,.08,1.1,12)));for(let i=0;i<9;i++){const spring=attach(g,ring(.17,.018,0,(i-4)*.095,0));spring.rotation.x=Math.PI/2}
  g=assembly();for(let i=0;i<10;i++)attach(g,box(.55,.035,.4,0,(i-5)*.05,0));
  g=assembly();const lens=attach(g,ring(.32,.025,0,0,0));lens.scale.x=1.5;attach(g,ring(.13,.018,-.18,0,0));attach(g,ring(.1,.018,.2,0,0));
  g=assembly();attach(g,ring(.28,.07,0,0,0));for(let i=0;i<12;i++){const a=i*Math.PI/6,o=attach(g,box(.12,.14,.15,Math.cos(a)*.34,Math.sin(a)*.34,0));o.rotation.z=a}
  const orbit=ring(2.2,.008,0,.6,0);orbit.rotation.x=1.2;
 }
 if(kind==='detailing'){
  function line(points,parent=group){const g=new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(...p))),o=new T.Line(g,new T.LineBasicMaterial({color:silver,transparent:true,opacity:.8}));parent.add(o);return o}
  function stage(){const g=new T.Group();group.add(g);parts.push(g);return g}
  const panel=stage();for(let k=0;k<7;k++){const pts=[];for(let i=0;i<=40;i++){const x=(i/40-.5)*3,z=(k/6-.5)*1.5;pts.push([x,.65+.2*Math.cos(x)+.1*Math.cos(z*2),z])}line(pts,panel)}for(const x of [-1.5,1.5])line(Array.from({length:30},(_,i)=>[x,.65+.2*Math.cos(x)+.1*Math.cos((i/29-.5)*3),(i/29-.5)*1.5]),panel);
  const lamp=stage();for(let j=0;j<4;j++){const pts=[];for(let i=0;i<=64;i++){const a=i*Math.PI/32;pts.push([Math.cos(a)*(1.4-j*.12),.85+Math.sin(a)*(.5-j*.08),j*.08])}line(pts,lamp)}for(const x of [-.6,.6]){const o=ring(.29,.015,x,.85,.25);group.remove(o);lamp.add(o)}
  const seat=stage();for(let k=0;k<9;k++){line(Array.from({length:40},(_,i)=>{const z=(i/39-.5)*1.8;return [(k/8-.5)*2,.7+.2*z*z,z]}),seat)}for(let i=0;i<25;i++){const z=(i/24-.5)*1.8;for(const x of [-.84,.84])line([[x,.72+.2*z*z,z],[x+.06,.72+.2*z*z,z+.03]],seat)}
  gauge=shape(new T.CylinderGeometry(.23,.23,.1,20),0,1.1,0);const handle=box(.11,.35,.11,0,0,0);group.remove(handle);gauge.add(handle);handle.position.y=.2;floor.visible=false;
 }
 const lamps=[];if(kind==='classic'){for(const x of [-.58,-.35,.35,.58]){const l=ring(.095,.008,x,.58,2.27);lamps.push(l)}for(const x of [-.12,.12])box(.18,.22,.02,x,.58,2.27);for(const z of [-1.36,1.35])for(const x of [-.76,.76]){const rim=ring(.21,.012,x,.28,z);rim.rotation.y=Math.PI/2}}
 if(kind==='hero')try{const a=new Int16Array(await loadGeometry('/assets/scenes/porsche-992-lights.bin',abort.signal)),geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(Float32Array.from(a,v=>v/5000),3));const light=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xcce7ff,transparent:true}));car.add(light);lamps.push(light)}catch{}
 const road=[];if(kind==='import'||kind==='hero')for(let i=0;i<8;i++)road.push(box(.035,.01,.6,-2.1,-.1,i-4));
 let yaw=0,zoom=1,lastInput=-10,start=performance.now(),points=new Map(),pinch=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function resize(){const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.set(5,2.5,6).multiplyScalar(Math.max(1,1.2/camera.aspect));camera.lookAt(0,.7,0);camera.updateProjectionMatrix()}
 const ro=new ResizeObserver(resize);ro.observe(host);resize();
 function draw(now){if(dead){renderer.dispose();return ()=>{}};raf=0;if(!visible||document.hidden)return;const t=(now-start)/1000,auto=reduced?0:Math.max(0,Math.min(1,(t-lastInput-2)/2));
  group.rotation.y=yaw+(reduced?0:Math.sin(t*.22)*.09*auto);group.scale.setScalar((kind==='import'?.7:1)*zoom);
  if(car){if(car.userData.shader)car.userData.shader.uniforms.contourTime.value=reduced?0:t;car.material.opacity=reduced?.85:Math.max(0,Math.min(.85,(t-.7)*.5));car.children.forEach(o=>{o.visible=o.isLineSegments||t>.7||reduced});lamps.forEach(l=>l.material.opacity=reduced?.7:Math.min(1,t*2));if(kind==='selection')car.children.forEach(o=>o.visible=Math.floor(t/4)%3===0);diagnostic.forEach((o,i)=>o.visible=Math.floor(t/4)%3===i+1);if(kind==='hero'){car.position.z=reduced?0:-3*Math.pow(Math.max(0,1-t/3),3);car.rotation.y=reduced?0:Math.max(0,1-t/3)*-.65}}
  wheels.forEach(w=>w.rotation.z=reduced?0:-t);road.forEach((r,i)=>r.position.z=reduced?i-4:(i+(kind==='hero'?Math.min(t,3):t)*.8)%8-4);
  if(scan){scan.position.z=reduced?0:Math.sin(t*.8)*1.8;scan.material.opacity=.2+Math.sin(t*1.6)*.15;gauge.visible=Math.floor(t/4)%3===0;gauge.position.z=scan.position.z}
  if(kind==='parts')parts.forEach((p,i)=>{const a=i*Math.PI/3+(reduced?0:t*.13);p.position.set(Math.cos(a)*2,.8+Math.sin(a)*.5,Math.sin(a)*1.4);p.rotation.y=reduced?0:t*.16});
  if(kind==='detailing'){parts.forEach((p,i)=>{p.visible=i===Math.floor(t/5)%3});gauge.visible=Math.floor(t/5)%3===0;gauge.position.x=reduced?0:Math.sin(t)*.65;gauge.position.y=.9+.2*Math.cos(gauge.position.x)}
  if(kind==='sale')parts.forEach((p,i)=>p.material.opacity=reduced?.6:Math.max(.1,Math.sin(t*.7+i*2)*.7));
  renderer.render(scene,camera);host.classList.add('scene-ready');if(!reduced)raf=requestAnimationFrame(draw);
 }
 function wake(){if(!raf&&!dead&&visible&&!document.hidden)raf=requestAnimationFrame(draw)}
 const io=new IntersectionObserver(es=>{visible=es[0].isIntersecting;wake()});io.observe(host);
 const onVisibility=()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0}else wake()};document.addEventListener('visibilitychange',onVisibility);
 const canvas=renderer.domElement;canvas.style.touchAction='pan-y';
 canvas.onpointerdown=e=>{points.set(e.pointerId,{x:e.clientX,y:e.clientY});if(e.pointerType==='mouse')canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{const p=points.get(e.pointerId);if(!p)return;lastInput=(performance.now()-start)/1000;if(points.size===1&&Math.abs(e.clientX-p.x)>Math.abs(e.clientY-p.y)){yaw=T.MathUtils.clamp(yaw+(e.clientX-p.x)*.006,-.55,.55)}points.set(e.pointerId,{x:e.clientX,y:e.clientY});if(points.size===2){const [a,b]=[...points.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch)zoom=T.MathUtils.clamp(zoom*d/pinch,.8,1.3);pinch=d}wake()};
 canvas.onpointerup=canvas.onpointercancel=e=>{points.delete(e.pointerId);pinch=0};
 host.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>{zoom=T.MathUtils.clamp(zoom+Number(b.dataset.zoom),.8,1.3);lastInput=(performance.now()-start)/1000;wake()});wake();
 return ()=>{dead=true;abort.abort();cancelAnimationFrame(raf);io.disconnect();ro.disconnect();document.removeEventListener('visibilitychange',onVisibility);scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});renderer.dispose();canvas.remove()};
}

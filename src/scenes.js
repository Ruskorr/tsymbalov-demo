import * as T from './vendor/three.module.js';
import {GLTFLoader} from './vendor/GLTFLoader.js';
export async function mountScene(host,signal){
 const kind=host.dataset.scene;if(kind==='detailing')return ()=>{};const scene=new T.Scene(),group=new T.Group();scene.add(group);let dead=false,raf=0,visible=false,elapsed=0,previous=0,manual=false,yaw=0,zoom=1;
 const abort=new AbortController();signal?.addEventListener('abort',()=>{dead=true;abort.abort()},{once:true});
 let renderer;try{renderer=new T.WebGLRenderer({alpha:true,antialias:true});}catch{return ()=>{}}
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setClearColor(0,0);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.9;host.append(renderer.domElement);
 const camera=new T.PerspectiveCamera(35,1,.1,100),target=new T.Vector3(0,.7,0);scene.add(new T.HemisphereLight(0xffffff,0x343438,2));for(const [x,y,z,p] of [[3,6,4,5],[-4,3,-2,4],[0,5,-5,3]]){const l=new T.DirectionalLight(0xffffff,p);l.position.set(x,y,z);scene.add(l)}
 const loader=new GLTFLoader();async function model(id){const r=await fetch('/assets/scenes/'+id+'-model.glb.gz',{signal:abort.signal});if(!r.ok)throw Error('model');const buf=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();const gltf=await loader.parseAsync(buf,'');const object=gltf.scene;object.traverse(o=>{if(o.isMesh){const n=o.name+' '+o.material.name;if(/tire|tyre|rubber|black|grille/i.test(n))o.material.color.set(0x202124);else if(/glass|window/i.test(n)){o.material.color.set(0x30343a);o.material.opacity=.8}else o.material.color.set(0x70747a)}});object.traverse(o=>{if(/gauge_emissive/i.test(o.name))o.visible=false});const bounds=new T.Box3().setFromObject(object),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3()),scale=4.5/Math.max(size.x,size.y,size.z);const wrapper=new T.Group();object.scale.multiplyScalar(scale);object.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);wrapper.add(object);if(size.x>size.z)wrapper.rotation.y=-Math.PI/2;return wrapper}
 let car;try{car=await model(kind);if(dead)throw Error('aborted');group.add(car);}catch{renderer.dispose();renderer.domElement.remove();return ()=>abort.abort()}
 const meshes=[];car.traverse(o=>{if(o.isMesh){meshes.push(o);o.userData.baseOpacity=o.material.opacity;o.userData.basePosition=o.position.clone();o.userData.baseRotation=o.rotation.clone()}});
 const lights=meshes.filter(o=>/headlight|lightemissive|lamp/i.test(o.name+' '+o.material.name));
 if(kind==='sale'){const bubble=document.createElement('div');bubble.className='sale-message';bubble.innerHTML='<span class="typing">•••</span><p>Здравствуйте! Интересует данный автомобиль. Когда можно посмотреть?</p>';host.append(bubble)}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function resize(){renderer.setSize(host.clientWidth,host.clientHeight,false);camera.aspect=host.clientWidth/host.clientHeight;camera.updateProjectionMatrix();requestAnimationFrame(wake)}const ro=new ResizeObserver(resize);ro.observe(host);resize();
 function draw(now){raf=0;if(dead||!visible||document.hidden){previous=0;return}if(previous)elapsed+=Math.min((now-previous)/1000,.1);previous=now;const t=reduced?20:elapsed,phase=Math.min(t/11,1),distance=(camera.aspect<1.2?8.2:6.2)/zoom;let angle=.7+yaw,close=1;
 if(!manual&&(kind==='selection'||kind==='detailing'||kind==='parts')){angle+=Math.sin(phase*Math.PI*2)*.23;close=1-Math.sin(phase*Math.PI)**2*.23}
 camera.position.set(Math.sin(angle)*distance*close,2.4*close,Math.cos(angle)*distance*close);camera.lookAt(target);group.rotation.y=0;
 if(kind==='hero'){const p=T.MathUtils.smoothstep(t,0,5);car.position.z=-3*(1-p);car.rotation.y=(1-p)*-.6;lights.forEach(o=>{if(o.material.emissive)o.material.emissive.setScalar((t>1&&t<1.2)||(t>1.5&&t<1.7)?2:0)})}
 if(kind==='classic'){renderer.toneMappingExposure=.35+T.MathUtils.smoothstep(t,0,3);lights.forEach(o=>{if(o.material.emissive)o.material.emissive.setScalar((t>3&&t<3.2)||(t>3.5&&t<3.7)?2:0)})}
 if(kind==='sale'){host.classList.toggle('message-visible',t>2);host.classList.toggle('message-written',t>3.5)}
 renderer.render(scene,camera);host.classList.add('scene-ready');if(t<12)raf=requestAnimationFrame(draw)
 }
 function wake(){if(!raf&&!dead&&visible&&!document.hidden)raf=requestAnimationFrame(draw)}const io=new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(!visible){cancelAnimationFrame(raf);raf=0;previous=0}else wake()});io.observe(host);const visibility=()=>{previous=0;wake()};document.addEventListener('visibilitychange',visibility);
 const canvas=renderer.domElement;canvas.style.touchAction='pan-y pinch-zoom';let pointer=null;
 canvas.onpointerdown=e=>{if(e.pointerType==='mouse'&&e.button!==0)return;pointer={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,moved:false};};
 canvas.onpointermove=e=>{if(!pointer||pointer.id!==e.pointerId)return;const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;if(Math.abs(dx)>7&&Math.abs(dx)>Math.abs(dy)){pointer.moved=true;manual=true;yaw=T.MathUtils.clamp(yaw+(e.clientX-pointer.last)*.006,-.9,.9);wake()}if(Math.abs(dy)>8)pointer.moved=true;pointer.last=e.clientX};
 canvas.onpointerup=e=>{if(pointer?.id===e.pointerId&&!pointer.moved){elapsed=0;manual=false;yaw=0;zoom=1;previous=0;wake()}pointer=null};canvas.onpointercancel=()=>pointer=null;
 canvas.addEventListener('wheel',e=>{if(matchMedia('(pointer:coarse)').matches)return;e.preventDefault();manual=true;zoom=T.MathUtils.clamp(zoom-e.deltaY*.001,.8,1.35);wake()},{passive:false});
 return ()=>{dead=true;abort.abort();cancelAnimationFrame(raf);io.disconnect();ro.disconnect();document.removeEventListener('visibilitychange',visibility);scene.traverse(o=>{o.geometry?.dispose();if(o.material){for(const v of Object.values(o.material))if(v?.isTexture)v.dispose();o.material.dispose()}});renderer.dispose();canvas.remove();host.querySelector('.sale-message')?.remove()};
}

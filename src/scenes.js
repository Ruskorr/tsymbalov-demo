import * as T from './vendor/three.module.js';
import {loadSceneModel,blueprintMaterials,disposeObject} from './scene-models.js';
import {assembleImport} from './import-rig.js';
import {parkingEnvironment} from './parking-scene.js';
import {sceneClock} from './scene-clock.js';

const smooth=(t,a,b)=>T.MathUtils.smoothstep(t,a,b);
const vector=(x,y,z)=>new T.Vector3(x,y,z);
function lightTexture(){const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d'),g=x.createRadialGradient(48,48,1,48,48,46);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.12,'rgba(229,246,255,.9)');g.addColorStop(.35,'rgba(139,199,243,.25)');g.addColorStop(1,'rgba(139,199,243,0)');x.fillStyle=g;x.fillRect(0,0,96,96);return new T.CanvasTexture(c)}

export async function mountScene(host,signal){
  const kind=host.dataset.scene;const mini=!!host.closest('.mini');
  if(['detailing','parts','sale'].includes(kind)){const {mountSVGScene}=await import('./svg-scenes.js');if(signal?.aborted)return ()=>{};return mountSVGScene(host,signal)}
  const controller=new AbortController();let dead=false,renderer,clock,observer;
  const scene=new T.Scene(),group=new T.Group();scene.add(group);
  let cleanup=()=>{dead=true;controller.abort()};
  const abort=()=>cleanup();signal?.addEventListener('abort',abort,{once:true});
  try {
    renderer=new T.WebGLRenderer({alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,matchMedia('(max-width:760px)').matches?2.5:1.5));renderer.setClearColor(0,0);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;host.append(renderer.domElement);
    const camera=kind==='hero'?new T.PerspectiveCamera(20,1,.1,100):new T.OrthographicCamera(-4,4,3,-3,.1,100);
    const ambient=new T.HemisphereLight(0xc7e5fa,0x142638,1.5);scene.add(ambient);
    const key=new T.DirectionalLight(0xe7f0fa,2.3);key.position.set(4,7,5);scene.add(key);
    const rim=new T.DirectionalLight(0x83b8df,1.8);rim.position.set(-4,3,-5);scene.add(rim);
    const car=await loadSceneModel(kind,controller.signal);group.add(car);
    const transport=kind==='import'?await assembleImport(car,group,id=>loadSceneModel(id,controller.signal)):null;
    if(dead||signal?.aborted)throw new DOMException('Cancelled','AbortError');
    const meshes=blueprintMaterials(group);
    if(kind==='hero')group.traverse(o=>{if(o.isLineSegments){o.material.color.set(0xffffff);o.material.opacity=.9}});
    if(transport){transport.trailer.traverse(o=>{if(o.isLineSegments)o.material.opacity=.85;if(o.isMesh&&o.name==='transport-wall'){o.material.transparent=true;o.material.opacity=.08;o.material.depthWrite=false}});transport.deck.material.transparent=false;transport.deck.material.opacity=1;}
    const hood=car.userData.hood;
    // The underside remains visible when the original bonnet panel is raised.
    hood?.traverse(o=>{if(o.isMesh)o.material.side=T.DoubleSide});
    const wheelGroups=[],steering=[];
    car.traverse(o=>{if(/^wheel[._]?\d/.test(o.name))wheelGroups.push({object:o,base:o.quaternion.clone()});if(/^(FL|FR)$/.test(o.name))steering.push({object:o,base:o.quaternion.clone()})});
    car.updateWorldMatrix(true,true);
    wheelGroups.forEach(w=>{const box=new T.Box3().setFromObject(w.object);w.radius=box.getSize(new T.Vector3()).y/2;w.center=box.getCenter(new T.Vector3());});
    host.dataset.wheelRadius=wheelGroups.map(w=>w.radius.toFixed(6)).join(',');
    host.dataset.steeringWheels=String(steering.length);
    host.dataset.rollingWheels=String(wheelGroups.length);
    const lamps=meshes.filter(o=>/headlights|head_light|lightemissive/i.test(o.material.name));
    lamps.forEach(o=>{o.material=o.material.clone();o.material.color.set(0x08121b);o.material.emissive.set(0);o.material.roughness=1});
    const halos=[];
    if(kind==='hero'){const texture=lightTexture();for(const x of [-.73,.64]){const sprite=new T.Sprite(new T.SpriteMaterial({map:texture,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}));sprite.position.set(x,.65,1.59);sprite.scale.set(.42,.42,1);car.add(sprite);halos.push(sprite);}}
    const parkLight=kind==='classic'?parkingEnvironment(scene):null;
    const scan={value:-10},panel={value:0},hoodLight={value:0};
    if(kind==='selection')for(const o of meshes){if(!/paint|body|engine/i.test(o.material.name+' '+o.name))continue;o.material=o.material.clone();o.material.onBeforeCompile=shader=>{
      shader.uniforms.inspectionScan=scan;shader.uniforms.inspectionPanel=panel;shader.uniforms.inspectionHood=hoodLight;
      shader.vertexShader='varying vec3 inspectionWorld;\n'+shader.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\ninspectionWorld=(modelMatrix*vec4(transformed,1.)).xyz;');
      shader.fragmentShader='varying vec3 inspectionWorld;uniform float inspectionScan;uniform float inspectionPanel;uniform float inspectionHood;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      float band=exp(-pow((inspectionWorld.z-inspectionScan)*9.,2.));
      float side=smoothstep(.55,.85,abs(inspectionWorld.x));
      float wing=exp(-pow((inspectionWorld.z-1.45)*2.5,4.))*side;
      float door=exp(-pow((inspectionWorld.z+.6)*2.1,4.))*side;
      float area=mix(wing,door,step(1.5,inspectionPanel))*step(.5,inspectionPanel);
      float engine=smoothstep(.65,1.2,inspectionWorld.z)*smoothstep(.65,.95,inspectionWorld.y);
      totalEmissiveRadiance+=vec3(.4,.4,.4)*(band*.8+area*.6+engine*inspectionHood*.55);`);
    };}
    let aspect=1,manual=false,yaw=0,zoom=1,pointer=null,manualPosition,manualTarget,previousCamera,previousZoom,manualTime=0,lastTime=0;
    const target=vector(0,.8,0);
    const duration={hero:10.6,selection:13,import:10,classic:6}[kind];
    function fit(){const width=host.clientWidth,height=host.clientHeight;aspect=width/height;renderer.setSize(width,height,false);const span=kind==='import'?8.1:kind==='classic'?(mini?5.9:5.6):kind==='hero'?(aspect<1.4?3.87:3.80):(mini?5.9:6.6);const vertical=Math.max(kind==='hero'?2.20:4.2,span/aspect);if(kind==='hero'){camera.aspect=aspect;camera.fov=T.MathUtils.radToDeg(2*Math.atan(Math.max(2.65,4.5/aspect)/(2*10.2)));camera.updateProjectionMatrix();clock?.wake();return}camera.left=-vertical*aspect/2;camera.right=vertical*aspect/2;camera.top=vertical/2;camera.bottom=-vertical/2;camera.updateProjectionMatrix();clock?.wake()}
    const draw=(t,{reduced})=>{
      lastTime=t;const end=reduced?duration:kind==='hero'&&manual?manualTime:t;
      group.position.set(0,0,0);group.rotation.set(0,0,0);camera.zoom=1;target.set(0,.8,0);
      camera.position.set(6,3.6,8);
      if(kind==='hero'){
        // Integral of one continuous velocity profile: cruise, crawl, final braking.
        const t=Math.max(0,end-.35),cruise=.95,crawl=.22;
        let distanceTotal;
        if(t<3)distanceTotal=cruise*t;
        else if(t<4){const u=t-3;distanceTotal=2.85+cruise*u-(cruise-crawl)*(u*u*u-.5*u*u*u*u);}
        else if(t<8.25)distanceTotal=3.435+crawl*(t-4);
        else if(t<10.25){const u=(t-8.25)/2;distanceTotal=4.37+2*crawl*(u-u*u*u+.5*u*u*u*u);}
        else distanceTotal=4.59;
        const arcLength=.99,straight=4.59-arcLength;
        const drive=Math.min(distanceTotal/straight,1),arc=Math.max(0,Math.min(1,(distanceTotal-straight)/arcLength));
        const heading=.2,sweep=.33,radius=3,angle=heading-sweep*arc;
        const arcX=radius*(Math.cos(-.13)-Math.cos(heading)),arcZ=radius*(Math.sin(heading)-Math.sin(-.13));
        const joinX=-.4-arcX,joinZ=-arcZ;
        car.position.set(joinX-Math.sin(heading)*straight*(1-drive)+radius*(Math.cos(angle)-Math.cos(heading)),0,joinZ-Math.cos(heading)*straight*(1-drive)+radius*(Math.sin(heading)-Math.sin(angle)));
        car.rotation.y=angle;
        camera.position.set(4.6,1.65,9);target.set(matchMedia('(max-width:760px)').matches?-.4:-.25,.7,0);
        const steer=-.22*smooth(distanceTotal,straight-.06,straight+.12),distance=straight*drive+radius*sweep*arc;
        wheelGroups.forEach(w=>{const arcRadius=Math.hypot(radius+w.center.x,w.center.z);const travel=straight*drive+arcRadius*sweep*arc;w.object.quaternion.copy(w.base).multiply(new T.Quaternion().setFromAxisAngle(vector(1,0,0),travel/w.radius));});
        steering.forEach(w=>w.object.quaternion.copy(w.base).multiply(new T.Quaternion().setFromAxisAngle(vector(0,1,0),steer)));
        host.dataset.wheelAngles=wheelGroups.map(w=>((straight*drive+Math.hypot(radius+w.center.x,w.center.z)*sweep*arc)/w.radius).toFixed(4)).join(',');
        host.dataset.heading=angle.toFixed(4);host.dataset.steer=steer.toFixed(4);
        const pulse=(a)=>{const t=end-a;return t<0||t>.16?0:t<.04?t/.04:1-(t-.04)/.12};const intensity=reduced?0:Math.max(pulse(4.6),pulse(4.94));const flash=intensity>0;lamps.forEach(o=>o.material.emissive.setScalar(intensity*8));halos.forEach(h=>{h.visible=flash;h.material.opacity=intensity*.95});host.dataset.headlights=flash?'on':'off';
        renderer.domElement.style.opacity=String(reduced||manual?1:smooth(end,0,.35));
        host.dataset.travel=distance.toFixed(3);host.dataset.carPosition=car.position.toArray().join(',');
      }
      if(kind==='selection'){
        scan.value=end<2.6?2.5-end*1.9:-10;panel.value=end>=2.6&&end<4?1:end>=4&&end<5.4?2:0;
        const opening=smooth(end,5.4,6.6)*(1-smooth(end,9.5,11.5)),near=smooth(end,6.3,8)*(1-smooth(end,9.5,11.5));
        if(hood)hood.quaternion.setFromAxisAngle(hood.userData.axis,opening*.95);hoodLight.value=opening;
        host.dataset.hoodAngle=String(opening*.95);
        const side=smooth(end,2.3,3)*(1-smooth(end,5.1,6));camera.position.set(6+side*3,3.6+near*1.6,8-side*3);target.lerp(vector(0,1,1),near*.35);camera.zoom=1+near*.13;
        host.dataset.inspection=end<2.6?'scan':end<4?'fender':end<5.4?'rear-door':end<6.6?'hood-opening':end<9.5?'engine':end<11.5?'closing':'rest';
      }
      if(kind==='import'){
        renderer.domElement.style.opacity=String(reduced?1:smooth(end,0,.4));
        const drive=smooth(end,0,6);group.position.z=-.55*(1-drive);transport.spinners.forEach(w=>w.rotation.x=drive*.55/transport.radii.tractor);transport.trailerWheels.forEach(w=>w.quaternion.setFromAxisAngle(w.userData.axis,drive*.55/transport.radii.trailer));
        camera.position.set(7,4.8,9);target.set(0,.9,.1);camera.zoom=1+smooth(end,2,6)*.05;
      }
      if(kind==='classic'){
        const level=smooth(end,.6,4.8);ambient.intensity=.14+level*1.05;key.intensity=.15+level*1.7;rim.intensity=.1+level*.6;parkLight(level);
        camera.position.set(6,3.2,8);target.set(0,1,0);camera.zoom=1.08+.08*smooth(end,0,6); // Fixed viewing direction; a gentle optical approach keeps the parking context.
      }
      if(manual&&kind!=='classic'){camera.position.copy(manualPosition).sub(manualTarget).applyAxisAngle(vector(0,1,0),yaw).add(manualTarget);target.copy(manualTarget);camera.zoom=zoom}
      if(previousCamera&&t<.45&&!reduced)camera.position.lerp(previousCamera,1-smooth(t,0,.45));
      if(previousZoom!==undefined&&t<.8&&!reduced)camera.zoom=T.MathUtils.lerp(previousZoom,camera.zoom,smooth(t,0,.8));camera.updateProjectionMatrix();camera.lookAt(target);renderer.render(scene,camera);host.classList.add('scene-ready');
      host.dataset.camera=camera.position.toArray().map(n=>n.toFixed(3)).join(',');
    };
    fit();
    clock=sceneClock(host,{duration,loop:false,draw,signal:controller.signal});
    observer=new ResizeObserver(fit);observer.observe(host);fit();
    const canvas=renderer.domElement;canvas.style.touchAction='pan-y pinch-zoom';
    function freeze(){if(!manual){manual=true;manualTime=lastTime;manualPosition=camera.position.clone();manualTarget=target.clone();yaw=0;zoom=camera.zoom}}
    canvas.onpointerdown=e=>{if(e.pointerType==='mouse'&&e.button!==0)return;pointer={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,moved:false}};
    canvas.onpointermove=e=>{if(pointer?.id!==e.pointerId)return;const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;if(Math.abs(dy)>8)pointer.moved=true;if(Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)){pointer.moved=true;if(kind!=='classic'&&kind!=='hero'){freeze();yaw=T.MathUtils.clamp(yaw+(e.clientX-pointer.last)*.004,kind==='hero'?-.12:-.45,kind==='hero'?.12:.45);clock.wake()}}pointer.last=e.clientX};
    canvas.onpointerup=e=>{if(pointer?.id===e.pointerId&&!pointer.moved&&Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)<=8){if(kind==='hero'&&!clock.finished)clock.toggle();else clock.replay();}pointer=null};canvas.onpointercancel=()=>pointer=null;
    canvas.addEventListener('wheel',e=>{if(kind==='hero'||kind==='classic'||matchMedia('(pointer:coarse)').matches)return;e.preventDefault();freeze();zoom=T.MathUtils.clamp(zoom-e.deltaY*.0005,.9,kind==='hero'?1:1.12);clock.wake()},{passive:false});
    const reset=()=>{previousZoom=camera.zoom;previousCamera=kind==='classic'?null:camera.position.clone();manual=false;yaw=0;zoom=1};host.addEventListener('scene-reset',reset);
    cleanup=()=>{if(dead)return;dead=true;controller.abort();clock?.dispose();observer?.disconnect();host.removeEventListener('scene-reset',reset);signal?.removeEventListener('abort',abort);disposeObject(scene);renderer.dispose();renderer.forceContextLoss();canvas.remove();host.classList.remove('scene-ready')};
    return cleanup;
  }catch(error){host.dataset.sceneError=error.message;dead=true;controller.abort();clock?.dispose();observer?.disconnect();disposeObject(scene);renderer?.dispose();renderer?.forceContextLoss();renderer?.domElement.remove();signal?.removeEventListener('abort',abort);return ()=>{}}
}

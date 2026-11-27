import {transportBody} from './transporter.js';
import * as T from './vendor/three.module.js';import {extractWheels} from './panel-rig.js';
export async function assembleImport(car,group,model){
car.scale.setScalar(.6);car.position.set(0,.12,1.6);
// Keep the accepted trailer placement. Lower the tractor's rear wheel guards
// and fit the original under-deck hardware beneath the opaque loading floor.
car.updateWorldMatrix(true,true);
car.traverse(o=>{if(!o.isMesh)return;
 if(o.name==='sunburst-material_10'){o.visible=false;return} // Replaced by the articulated fifth wheel below.
 const guard=/^sunburst-material_(11|12)$/.test(o.name);
 const g=o.geometry.clone(),a=g.attributes.position,inv=o.matrixWorld.clone().invert(),v=new T.Vector3();let changed=false;
 for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);let y=v.y;if(guard)y-=.1;else if(v.z<=1.05&&y>.54&&y<.92)y=.54;
 if(y!==v.y){v.y=y;v.applyMatrix4(inv);a.setXYZ(i,v.x,v.y,v.z);changed=true}}
 if(changed){a.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();o.geometry=g}else g.dispose();
});
const assembly=new T.Group();assembly.position.z=.45;group.add(assembly);
const trailer=transportBody();assembly.add(trailer);
const porsche=await model('hero');porsche.scale.setScalar(.45);porsche.position.set(0,.58,-.9);assembly.add(porsche);
porsche.updateWorldMatrix(true,true);let tireBottom=Infinity;porsche.traverse(o=>{if(/^wheel[._]?\d/.test(o.name))tireBottom=Math.min(tireBottom,new T.Box3().setFromObject(o).min.y)});if(Number.isFinite(tireBottom))porsche.position.y+=.5775-tireBottom;

const wheel=await model('wheel'),spinners=[];const box=new T.Box3().setFromObject(wheel),center=box.getCenter(new T.Vector3());const diameter=box.getSize(new T.Vector3()).y;const radii={tractor:diameter*.095/2,trailer:diameter*.107/2};wheel.children.forEach(o=>o.position.sub(center));
for(const z of [.65,2.35])for(const x of [-.49,.49]){const pivot=new T.Group(),w=wheel.clone(true);w.scale.setScalar(.095);pivot.add(w);pivot.position.set(x,.23,z);group.add(pivot);spinners.push(pivot)}
const road=new T.Group();for(const x of [-.65,.65]){const line=new T.Mesh(new T.PlaneGeometry(.02,7),new T.MeshBasicMaterial({color:0x85888c,transparent:true,opacity:.35}));line.rotation.x=-Math.PI/2;line.position.set(x,-.03,0);road.add(line)}group.add(road);const removedWheels=extractWheels(trailer);removedWheels.forEach(w=>w.visible=false);const trailerWheels=[];for(const z of [-1.8,-2.3])for(const x of [-.5,.5]){const pivot=new T.Group(),w=wheel.clone(true);w.scale.setScalar(.107);pivot.add(w);pivot.position.set(x,.24,z);pivot.userData.axis=new T.Vector3(1,0,0);assembly.add(pivot);trailerWheels.push(pivot)}const deck=new T.Mesh(new T.BoxGeometry(1.32,.025,3.3),new T.MeshStandardMaterial({color:0x263f50,roughness:.9}));deck.position.set(0,.565,-1.05);assembly.add(deck);// Fifth wheel sits on two brackets on the tractor rails. The slotted plate
// touches the trailer's integrated bolster; no independent projecting platform.
const metal=new T.MeshStandardMaterial({color:0x080b10,roughness:1});
function tractorBox(w,h,d,x,y,z){const m=new T.Mesh(new T.BoxGeometry(w,h,d),metal);m.position.set(x,y,z);group.add(m)}
for(const x of [-.23,.23])tractorBox(.09,.10,.42,x,.40,.75);
const saddle=new T.Shape();saddle.moveTo(-.3,-.29);saddle.lineTo(.3,-.29);saddle.quadraticCurveTo(.36,0,.3,.29);saddle.lineTo(.07,.29);saddle.lineTo(.025,.02);saddle.lineTo(-.025,.02);saddle.lineTo(-.07,.29);saddle.lineTo(-.3,.29);saddle.quadraticCurveTo(-.36,0,-.3,-.29);
const hitch=new T.Mesh(new T.ExtrudeGeometry(saddle,{depth:.05,bevelEnabled:false,curveSegments:20}),metal);hitch.rotation.x=-Math.PI/2;hitch.position.set(0,.45,.75);group.add(hitch);
const bearing=new T.Mesh(new T.BoxGeometry(.98,.035,.6),metal);bearing.position.set(0,.5175,.3);assembly.add(bearing);
const kingpin=new T.Mesh(new T.CylinderGeometry(.025,.025,.10,20),metal);kingpin.position.set(0,.48,.3);assembly.add(kingpin);
return {spinners,trailer,porsche,trailerWheels,deck,radii}}

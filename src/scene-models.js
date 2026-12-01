import * as T from './vendor/three.module.js';
import {GLTFLoader} from './vendor/GLTFLoader.js';
import {toCreasedNormals} from './utils/BufferGeometryUtils.js';
import {findHood} from './panel-rig.js';

export function disposeObject(object) {
  const geometries=new Set(),materials=new Set();
  object.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m)materials.add(m)});
  geometries.forEach(g=>g.dispose());materials.forEach(m=>{Object.values(m).forEach(v=>{if(v?.isTexture)v.dispose()});m.dispose()});
}
const modelBuffers=new Map();
export async function loadSceneModel(id,signal) {
  const mini=true; // Bounded compressed-resource cache also benefits repeat website visits.
  let buffer=mini?modelBuffers.get(id):null;
  if(buffer){modelBuffers.delete(id);modelBuffers.set(id,buffer)}
  else {const response=await fetch(`/assets/scenes/${id}-model.glb.gz`,{signal});if(!response.ok)throw Error('Model unavailable');buffer=await response.arrayBuffer();
    if(mini&&buffer.byteLength<=64*1024*1024){modelBuffers.set(id,buffer);let bytes=[...modelBuffers.values()].reduce((n,b)=>n+b.byteLength,0);while(bytes>64*1024*1024){const key=modelBuffers.keys().next().value;bytes-=modelBuffers.get(key).byteLength;modelBuffers.delete(key)}}}
  const decoded=await new Response(new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const {scene:object}=await new GLTFLoader().parseAsync(decoded,'');
  if(signal.aborted){disposeObject(object);throw new DOMException('Cancelled','AbortError')}
  object.updateMatrixWorld(true);
  const remove=[];
  object.traverse(o=>{
    if(!o.isMesh)return;
    if(id==='hero')o.geometry=toCreasedNormals(o.geometry,Math.PI/3);
    if(/gauge_emissive|^Shadow$/i.test(o.name))remove.push(o);
    if(id==='import') {const c=new T.Box3().setFromObject(o).getCenter(new T.Vector3());if(c.y>5||c.x<-3||/actros_hub_f_matt|semi_frame_002/.test(o.name))remove.push(o)}
  });remove.forEach(o=>o.removeFromParent());
  const hood=id==='selection'?findHood(object):null;
  const box=new T.Box3().setFromObject(object),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3()),scale=4.5/Math.max(size.x,size.y,size.z);
  const wrapper=new T.Group(),normalized=new T.Group();normalized.add(object);normalized.scale.setScalar(scale);normalized.position.set(-center.x*scale,-box.min.y*scale,-center.z*scale);wrapper.add(normalized);
  if(size.x>size.z)wrapper.rotation.y=-Math.PI/2;
  wrapper.userData.hood=hood;
  return wrapper;
}

export function blueprintMaterials(root) {
  const meshes=[];root.traverse(o=>{if(o.isMesh)meshes.push(o)});
  let outlines=0;
  for(const o of meshes){
    if(!o.visible||!o.geometry.attributes.position)continue;
    const previous=o.material,name=previous.name||'',glass=/glass|window/i.test(name),rubber=/tyre|tire|rubber|black/i.test(name);
    const material=new T.MeshStandardMaterial({name,side:previous.side??T.FrontSide,color:0x030609,roughness:1,metalness:0,transparent:false,depthWrite:true,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
    material.emissive.set(0x050a10);material.emissiveIntensity=.35;
    o.material=material;
    if(o.geometry.attributes.position.count<800000) {
      const lines=new T.LineSegments(new T.EdgesGeometry(o.geometry,42),new T.LineBasicMaterial({color:0xffffff,toneMapped:false,transparent:true,opacity:.9,depthTest:true}));
      lines.name='blueprint-contours';o.add(lines);outlines++;
    }
  }
  return meshes;
}



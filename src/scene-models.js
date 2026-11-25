import * as T from './vendor/three.module.js';
import {GLTFLoader} from './vendor/GLTFLoader.js';
import {toCreasedNormals} from './utils/BufferGeometryUtils.js';
import {findHood} from './panel-rig.js';

export function disposeObject(object) {
  const geometries=new Set(),materials=new Set();
  object.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m)materials.add(m)});
  geometries.forEach(g=>g.dispose());materials.forEach(m=>{Object.values(m).forEach(v=>{if(v?.isTexture)v.dispose()});m.dispose()});
}
export async function loadSceneModel(id,signal) {
  const response=await fetch(`/assets/scenes/${id}-model.glb.gz`,{signal});
  if(!response.ok)throw Error('Model unavailable');
  const buffer=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const {scene:object}=await new GLTFLoader().parseAsync(buffer,'');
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
    if(!o.visible)continue;
    const previous=o.material,name=previous.name||'',glass=/glass|window/i.test(name),rubber=/tyre|tire|rubber|black/i.test(name);
    const material=new T.MeshStandardMaterial({name,color:rubber?0x111e27:glass?0x112b3e:0x253d4c,roughness:.72,metalness:.18,transparent:glass,opacity:glass?.25:1,depthWrite:!glass});
    material.emissive.set(0x102432);material.emissiveIntensity=.12;
    o.material=material;
    if(outlines<85&&o.geometry.attributes.position.count<140000&&/paint|body|glass|window|chrome|Scene|Wheel/i.test(name)) {
      const lines=new T.LineSegments(new T.EdgesGeometry(o.geometry,35),new T.LineBasicMaterial({color:0xb7cede,transparent:true,opacity:glass?.28:.48}));
      lines.name='blueprint-contours';o.add(lines);outlines++;
    }
  }
  return meshes;
}

import * as T from './vendor/three.module.js';
// Layout follows references 07–09: low ceiling, pipe runs, repeated columns and bays.
export function parkingEnvironment(scene) {
  const environment=new T.Group();scene.add(environment);
  const surface=new T.MeshStandardMaterial({color:0x17242e,roughness:1});
  const ink=new T.LineBasicMaterial({color:0x829eb0,transparent:true,opacity:.28});
  function box(w,h,d,x,y,z){const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),surface);mesh.position.set(x,y,z);mesh.add(new T.LineSegments(new T.EdgesGeometry(mesh.geometry),ink));environment.add(mesh);return mesh}
  const fixtures=[];
  for(const z of [-1.8,-6.5,-11]) {
    for(const x of [-3.3,3.3]) {box(.42,2.8,.45,x,1.4,z);box(.48,.32,.5,x,.45,z)}
    box(13,.12,.2,0,2.75,z);
    for(const x of [-2,1.8]) {
      const lamp=new T.Mesh(new T.BoxGeometry(.09,.035,1.6),new T.MeshBasicMaterial({color:0xb5d8ed}));lamp.position.set(x,2.58,z+.4);environment.add(lamp);fixtures.push(lamp);
      const light=new T.PointLight(0xbcdcf2,0,8,1.5);light.position.copy(lamp.position).y-=.12;scene.add(light);fixtures.push(light);
    }
  }
  for(const x of [-4.2,-.8,4]){
    const pipe=new T.Mesh(new T.CylinderGeometry(.045,.045,16,10),surface);pipe.rotation.x=Math.PI/2;pipe.position.set(x,2.66,-4.5);environment.add(pipe);
    for(const z of [-1,-5,-9])box(.13,.025,.12,x,2.62,z);
  }
  const stripes=new T.LineBasicMaterial({color:0x9dbaca,transparent:true,opacity:.5});
  function line(points){const g=new T.BufferGeometry().setFromPoints(points.map(v=>new T.Vector3(...v)));environment.add(new T.Line(g,stripes))}
  for(const x of [-7,-4.5,-1.65,1.65,4.5,7])line([[x,.01,2.6],[x,.01,-3.4]]);
  line([[-7,.01,-3.4],[7,.01,-3.4]]);
  for(const z of [-5.5,-9,-12])line([[-7,.01,z],[7,.01,z]]);
  const floor=new T.Mesh(new T.PlaneGeometry(16,19),new T.MeshBasicMaterial({color:0x234257,transparent:true,opacity:.09,depthWrite:false}));floor.rotation.x=-Math.PI/2;floor.position.set(0,-.03,-4);environment.add(floor);
  return level=>{fixtures.forEach((f,i)=>{if(f.isLight)f.intensity=level*3.5;else f.material.color.setRGB(.08+level*.65,.12+level*.7,.15+level*.72)});environment.traverse(o=>{if(o.isLineSegments)o.material.opacity=.08+level*.25})};
}

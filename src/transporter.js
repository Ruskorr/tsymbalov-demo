import * as T from './vendor/three.module.js';
// Purpose-built enclosed European single-car transport body: tapered nose,
// structural sill, roof rails, rear loading doors and underfloor chassis.
export function transportBody(){
 const g=new T.Group();const material=new T.MeshStandardMaterial({name:'transport',color:0x080e17});
 const profile=[[-2.7,.53],[.6,.53],[.6,1.36],[.32,1.52],[-2.7,1.52]];
 const shape=new T.Shape();profile.forEach(([z,y],i)=>i?shape.lineTo(z,y):shape.moveTo(z,y));shape.closePath();
 for(const x of [-.66,.66]){const side=new T.Mesh(new T.ShapeGeometry(shape),material.clone());side.material.side=T.DoubleSide;side.rotation.y=-Math.PI/2;side.position.x=x;side.name=x>0?'transport-wall':'transport-far-wall';g.add(side)}
 function beam(w,h,d,x,y,z,name='structure'){const m=new T.Mesh(new T.BoxGeometry(w,h,d),material.clone());m.position.set(x,y,z);m.name=name;g.add(m);return m}
 beam(1.32,.025,3.02,0,1.52,-1.19,'transport-wall');
 for(const x of [-.68,.68]){
  beam(.045,.07,3.35,x,.54,-1.05);beam(.035,.04,3.04,x,1.54,-1.19);
  for(const z of [-2.68,-1.6,-.5,.32])beam(.025,0.96,.025,x,1.04,z);
  beam(.07,.15,2.15,x*.7,.39,-1.525);
  const neck=new T.Shape();neck.moveTo(-.45,.315);neck.lineTo(-.45,.465);neck.lineTo(.6,.555);neck.lineTo(.6,.535);neck.lineTo(.05,.50);neck.closePath();
  const rail=new T.Mesh(new T.ExtrudeGeometry(neck,{depth:.07,bevelEnabled:false}),material.clone());rail.rotation.y=-Math.PI/2;rail.position.x=x*.7+.035;g.add(rail);
 }
 for(const z of [-2.6,-1.8,-1])beam(1.2,.07,.06,0,.43,z);
 for(const x of [-.33,.33]){beam(.65,0.95,.018,x,1.02,-2.71,'transport-wall');beam(.02,0.8,.04,x,1.02,-2.74);for(const y of [.8,1.3])beam(.1,.06,.05,x*.04+(x<0?-.6:.6),y,-2.75)}
 beam(1.42,.1,.13,0,.36,-2.78);for(const x of [-.52,.52])beam(.18,.07,.035,x,.47,-2.78);
 for(const x of [-.57,.57])for(const z of [-1.8,-2.3]){const arch=new T.Shape();arch.absarc(0,0,.31,0,Math.PI,false);arch.absarc(0,0,.275,Math.PI,0,true);arch.closePath();const fender=new T.Mesh(new T.ExtrudeGeometry(arch,{depth:.14,bevelEnabled:false,curveSegments:24}),material.clone());fender.rotation.y=Math.PI/2;fender.position.set(x-.07,.24,z);g.add(fender)}
 for(const x of [-.4,.4]){beam(.065,.13,.065,x,.4,-.15);beam(.2,.035,.2,x,.335,-.15)}
 return g;
}

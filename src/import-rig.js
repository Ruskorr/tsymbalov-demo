import {transportBody} from './transporter.js';
import * as T from './vendor/three.module.js';import {extractWheels} from './panel-rig.js';
export async function assembleImport(car,group,model){
car.scale.setScalar(.6);car.position.set(0,.12,1.6);
const trailer=transportBody();group.add(trailer);
const porsche=await model('hero');porsche.scale.setScalar(.37);porsche.position.set(0,.58,-.9);group.add(porsche);
const wheel=await model('wheel'),spinners=[];const box=new T.Box3().setFromObject(wheel),center=box.getCenter(new T.Vector3());wheel.children.forEach(o=>o.position.sub(center));
for(const z of [.65,2.35])for(const x of [-.49,.49]){const pivot=new T.Group(),w=wheel.clone(true);w.scale.setScalar(.095);pivot.add(w);pivot.position.set(x,.23,z);group.add(pivot);spinners.push(pivot)}
const road=new T.Group();for(const x of [-.65,.65]){const line=new T.Mesh(new T.PlaneGeometry(.02,7),new T.MeshBasicMaterial({color:0x85888c,transparent:true,opacity:.35}));line.rotation.x=-Math.PI/2;line.position.set(x,-.03,0);road.add(line)}group.add(road);const removedWheels=extractWheels(trailer);removedWheels.forEach(w=>w.visible=false);const trailerWheels=[];for(const x of [-.5,.5]){const pivot=new T.Group(),w=wheel.clone(true);w.scale.setScalar(.107);pivot.add(w);pivot.position.set(x,.24,-2.05);pivot.userData.axis=new T.Vector3(1,0,0);group.add(pivot);trailerWheels.push(pivot)}const deck=new T.Mesh(new T.BoxGeometry(1.12,.025,2.9),new T.MeshStandardMaterial({color:0x263f50,roughness:.9}));deck.position.set(0,.565,-.9);group.add(deck);return {spinners,trailer,porsche,trailerWheels,deck}}

// Shared building bits: colours, pictures drawn in code, neon, and joining lots of small pieces into a few big ones so it runs fast.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export {THREE};
export const NEON={pink:'#ff3fa4',cyan:'#19e3ff',yellow:'#ffe14a',green:'#3dff9a',purple:'#a35bff',orange:'#ff8a2a'};
let seed=11;export const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
export const rr=(a,b)=>a+(b-a)*rnd();
export function canvas(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c}
export function texture(c,rx=1,ry=1){const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);return t}
// one material per colour, shared, so pieces of the same colour can be joined together
const mats=new Map(),glows=new Map();
export function mat(color,rough=.7,metal=0){const k=[color,rough,metal].join();if(!mats.has(k))mats.set(k,new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal}));return mats.get(k)}
export function glow(color,power=1.5){const k=color+power;if(!glows.has(k))glows.set(k,new THREE.MeshBasicMaterial({color:new THREE.Color(color).multiplyScalar(Math.min(1.12,.55+power*.3)),toneMapped:false}));return glows.get(k)}
export function put(parent,geo,m,x=0,y=0,z=0,ry=0){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.y=ry;parent.add(o);return o}
export const box=(p,w,h,d,m,x,y,z,ry)=>put(p,new THREE.BoxGeometry(w,h,d),m,x,y,z,ry);
export const cyl=(p,r0,r1,h,m,x,y,z,s=16)=>put(p,new THREE.CylinderGeometry(r0,r1,h,s),m,x,y,z);
export function tube(p,pts,r,m,closed=false,seg=0){return put(p,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q=>new THREE.Vector3(...q)),closed,'catmullrom',.5),seg||pts.length*8,r,6,closed),m)}
// neon writing: glowing letters on a see-through sheet. size = height of the sheet in metres
export function neonText(text,{color=NEON.pink,size=1,font='Pacifico',weight=400,both=false}={}){
 const px=128,f=`${weight} ${px}px ${font}`,c=document.createElement('canvas'),x=c.getContext('2d');x.font=f;const w=Math.min(2048,x.measureText(text).width+px*1.1),h=px*2;c.width=w;c.height=h;
 x.font=f;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
 for(const[b,a]of[[46,.75],[22,.9]]){x.shadowColor=color;x.shadowBlur=b;x.globalAlpha=a;x.fillStyle=color;x.fillText(text,w/2,h/2)}
 x.globalAlpha=1;x.shadowBlur=8;x.strokeStyle=color;x.lineWidth=8;x.strokeText(text,w/2,h/2);x.shadowBlur=0;x.fillStyle='#fff';x.fillText(text,w/2,h/2);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}),g=new THREE.Group(),geo=new THREE.PlaneGeometry(size*w/h,size);
 const a=new THREE.Mesh(geo,m);g.add(a);if(both){const b=new THREE.Mesh(geo,m);b.rotation.y=Math.PI;b.position.z=-.06;g.add(b)}g.userData.w=size*w/h;return g}
// a flat picture you can put anywhere
export function picture(parent,w,h,draw,{px=200,lit=true,x=0,y=0,z=0,ry=0}={}){const t=texture(canvas(Math.round(w*px),Math.round(h*px),draw));return put(parent,new THREE.PlaneGeometry(w,h),lit?new THREE.MeshBasicMaterial({map:t}):new THREE.MeshStandardMaterial({map:t,roughness:.8}),x,y,z,ry)}
// a soft pool of coloured light on the floor
const pools=new Map();
export function pool(parent,color,x,z,w,d,a=.5){const k=color+a;if(!pools.has(k)){const c=canvas(128,128,(q)=>{const g=q.createRadialGradient(64,64,0,64,64,64),h=new THREE.Color(color),s=o=>`rgba(${h.r**.45*255|0},${h.g**.45*255|0},${h.b**.45*255|0},${o})`;g.addColorStop(0,s(a));g.addColorStop(.5,s(a*.35));g.addColorStop(1,s(0));q.fillStyle=g;q.fillRect(0,0,128,128)});pools.set(k,new THREE.MeshBasicMaterial({map:texture(c),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}))}
 const m=put(parent,new THREE.PlaneGeometry(w,d),pools.get(k),x,.012,z);m.rotation.x=-Math.PI/2;m.renderOrder=1;return m}
// Join everything in a group that never moves into one piece per material. Anything with userData.keep is left alone.
export function join(group){
 group.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(group.matrixWorld).invert(),B=new Map(),gone=[];
 const kept=o=>{for(let p=o;p&&p!==group;p=p.parent)if(p.userData.keep)return true;return false};
 group.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||kept(o)||Array.isArray(o.material))return;const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld));for(const n of Object.keys(g.attributes))if(!['position','normal','uv'].includes(n)&&!(n==='color'&&o.material.vertexColors))g.deleteAttribute(n);if(!g.attributes.uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
  const k=o.material.uuid+(o.renderOrder||0);if(!B.has(k))B.set(k,{m:o.material,r:o.renderOrder,l:[]});B.get(k).l.push(g);gone.push(o)});
 for(const o of gone)o.removeFromParent();for(const{m,r,l}of B.values()){const o=new THREE.Mesh(mergeGeometries(l),m);o.renderOrder=r;o.receiveShadow=true;group.add(o)}return group}

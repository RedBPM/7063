// The people (and machines) you shoot at in Cover Charge. Each one is six joined-up pieces so a crowd is cheap to draw. All made up here.
import {THREE} from '../../world/kit.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const skin=new THREE.MeshLambertMaterial({vertexColors:true}),bright=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
// one coloured shape, put in its place, ready to be joined to others
export function bit(g,color,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){g=g.index?g.toNonIndexed():g.clone();const c=new THREE.Color(color),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));g.deleteAttribute('uv');g.applyMatrix4(M4.compose(V(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),V(sx,sy,sz)));return g}
export const meld=(L,m=skin)=>new THREE.Mesh(mergeGeometries(L),m);
export const S=new THREE.SphereGeometry(1,14,10),B=new THREE.BoxGeometry(1,1,1),C=new THREE.CylinderGeometry(1,1,1,12),K=new THREE.CapsuleGeometry(1,1,3,10),H=new THREE.SphereGeometry(1,14,8,0,6.2832,0,1.5708);
export const s=(c,r,x,y,z,sx=1,sy=1,sz=1)=>bit(S,c,x,y,z,0,0,0,r*sx,r*sy,r*sz),b=(c,w,h,d,x,y,z,rx=0,ry=0,rz=0)=>bit(B,c,x,y,z,rx,ry,rz,w,h,d),cy=(c,r,h,x,y,z,rx=0,rz=0,r2=r)=>bit(C,c,x,y,z,rx,0,rz,r,h,r2);
// k: what they are. top, leg, hat: colours. hp, how often they really hit, how long they aim, points
export const KIND={
 g:{hp:1,acc:.22,aim:1.15,rest:1.3,pts:100,top:['#5a6472','#23262e'],leg:['#2c3442','#15161c'],hat:['beanie','shades']},
 r:{hp:1,acc:.8,aim:.95,rest:1.7,pts:200,top:['#c2262e','#a01a28'],leg:['#22242c','#22242c'],hat:['cap','shades']},
 h:{hp:5,acc:.45,aim:.85,rest:1.2,pts:500,burst:4,big:1.28,top:['#3a5a2a','#5a2a6a'],leg:['#20301a','#2a1432'],hat:['helmet','bow']},
 t:{hp:1,acc:1,aim:1.3,rest:1.9,pts:200,lob:1,top:['#d07a1a','#7a5a1a'],leg:['#4a3420','#1a1a20'],hat:['cap','bow']},
 y:{hp:1,acc:0,aim:9,rest:9,pts:300,time:6,top:['#ffd21f','#ffd21f'],leg:['#c79a00','#c79a00'],hat:['top','top']},
 m:{hp:2,acc:.3,aim:1.1,rest:1.4,pts:300,gun:1,top:['#19b8c9','#e8e8f0'],leg:['#0c5a66','#8a8aa0'],hat:['beanie','fedora']}};
const SK=['#f0c09a','#c98a5e','#8a5a3a','#e6a884'];
export function crook(k,lv,n){const T=KIND[k],top=T.top[lv],leg=T.leg[lv],hat=T.hat[lv],sk=SK[n%4],g=new THREE.Group(),dk=new THREE.Color(top).multiplyScalar(.7);
 const body=[bit(K,top,0,1.08,0,0,0,0,.21,.27,.15),b(dk,.40,.05,.27,0,.86,0)];if(lv){body.push(b('#fff',.13,.26,.02,0,1.18,.145,-.12),b(k==='r'?'#111':'#c2262e',.045,.24,.02,0,1.16,.16,-.12))}else body.push(b('#d9dee8',.02,.3,.02,0,1.12,.15,-.1));if(k==='y')body.push(s('#b98a4a',.24,-.1,1.02,-.28,1,1.15,.9),b('#5a3a14',.16,.14,.02,-.1,1.04,-.49));if(k==='h')body.push(b(lv?'#2a1432':'#26361c',.46,.32,.33,0,1.16,0));
 const hd=[s(sk,.17,0,0,0,.95,1.08,1),s(sk,.045,0,-.02,.17),s(sk,.04,-.165,0,0),s(sk,.04,.165,0,0)];
 if(hat==='shades'||k==='h')hd.push(b('#0a0a10',.30,.075,.05,0,.035,.145),b('#7fd0ff',.10,.02,.01,-.07,.05,.173));else for(const q of[-.065,.065])hd.push(s('#fff',.043,q,.04,.135),s('#111',.02,q*.95,.035,.172));for(const q of[-1,1])hd.push(b('#2a1a10',.10,.025,.03,q*.07,.095,.155,0,0,-q*.35));hd.push(b('#7a2030',.10,.022,.02,0,-.085,.15));
 if(hat==='beanie')hd.push(bit(H,dk,0,.045,-.01,-.1,0,0,.182,.2,.182),cy(top,.187,.05,0,.06,-.01),s('#fff',.045,0,.25,-.03));if(hat==='cap')hd.push(bit(H,top,0,.05,0,0,0,0,.18,.17,.185),b(top,.24,.02,.17,0,.07,.21,.12));if(hat==='helmet')hd.push(bit(H,'#2a3a1e',0,.03,0,0,0,0,.215,.22,.225),cy('#1c2814',.222,.03,0,.035,0));if(hat==='top')hd.push(cy('#17120a',.25,.02,0,.13,0),cy('#17120a',.155,.26,0,.26,0),cy('#c2262e',.158,.045,0,.165,0));if(hat==='fedora')hd.push(cy('#e8e8f0',.26,.02,0,.12,0),bit(H,'#e8e8f0',0,.12,0,0,0,0,.17,.17,.17),cy('#222',.172,.04,0,.14,0));if(hat==='bow')hd.push(bit(H,'#1a120c',0,.06,-.02,-.25,0,0,.18,.13,.185),b('#c2262e',.17,.07,.05,0,-.19,.1));
 const arm=(x,held)=>{const L=[bit(K,top,0,-.12,0,0,0,0,.062,.18,.062),bit(K,top,0,-.32,.05,-.5,0,0,.052,.15,.052),s(sk,.062,0,-.45,.13)];if(held&&!T.lob&&k!=='y'){const w=T.burst||T.gun;L.push(b('#1a1c22',.05,w?.10:.08,w?.52:.24,0,-.42,w?.30:.24),b('#1a1c22',.045,.13,.06,0,-.49,.16),b('#8a90a0',.025,.03,.06,0,-.40,w?.58:.38))}const m=meld(L);m.position.set(x,1.30,0);return m},lg=x=>{const m=meld([bit(K,leg,0,-.36,0,0,0,0,.082,.5,.082),b('#111',.13,.09,.27,0,-.78,.05)]);m.position.set(x,.84,0);return m};
 const o={g,body:meld(body),head:meld(hd),ar:arm(-.27,true),al:arm(.27),ll:lg(-.11),lr:lg(.11)};o.head.position.set(0,1.56,.01);const in_=o.inn=new THREE.Group();in_.add(o.body,o.head,o.ar,o.al,o.ll,o.lr);g.add(in_);g.scale.setScalar(T.big||1);
 if(T.lob){o.held=meld([cy(lv?'#2a8a4a':'#8a3a1a',.07,.2,0,0,0),cy(lv?'#2a8a4a':'#ffd21f',.03,.12,0,.14,0)]);o.held.position.set(0,-.46,.18);o.ar.add(o.held)}return o}

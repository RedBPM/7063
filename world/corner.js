// The pool corner's shelving unit: things to click that start the other games on the table, and the chalkboard with the scores.
import {THREE,NEON,canvas,texture,mat,glow,box,cyl,put,join} from './kit.js';
import {gameBox} from '../engine/sunk.js';
import {cup} from '../engine/pong.js';
import {brain as jar} from '../engine/brain.js';
import {shelfCar} from '../engine/raceplay.js';
import {tabCart} from '../engine/tabshelf.js';
export const SHELF={x:9.75,z:15.6,w:3.6,d:.46}; // it faces the table (+x). The nearest edge of the table is about 2.9 m away
export function buildShelf(scene,solid){
 const g=new THREE.Group();g.position.set(SHELF.x,0,SHELF.z);g.rotation.y=Math.PI/2;scene.add(g);solid(SHELF.x,SHELF.z,SHELF.d+.06,SHELF.w+.06);const wd=mat('#c98a4e',.5),dk=mat('#7a4a7e',.6),st=mat('#4a4468',.4),W=SHELF.w,D=SHELF.d; // from here x runs along the unit, +z is towards the table
 for(const x of[-W/2,.28,W/2])box(g,.05,2.1,D,st,x,1.05,0);for(const y of[.1,.62,1.14,1.66,2.1])box(g,W+.05,.045,D,wd,0,y,0);box(g,W,2.05,.02,dk,0,1.05,-D/2+.01);
 for(const y of[.62,1.14,1.66,2.1])box(g,W-.1,.014,.014,glow(y>1.5?NEON.pink:NEON.cyan,1.5),0,y-.03,D/2-.01);
 // odds and ends, so it looks lived in
 const col=[NEON.pink,NEON.cyan,NEON.yellow,NEON.green,NEON.purple,NEON.orange];
 for(let i=0;i<9;i++)box(g,.16,.13,.26,mat(col[i%6],.5),-1.6+i*.19+(i>8?.4:0),.19,0);for(let i=0;i<7;i++){const h=.22+(i*7%4)*.03;box(g,.045,h,.2,mat(col[(i*5)%6],.6),.45+i*.06,.123+h/2,.02)}
 {const x=1.35;cyl(g,.07,.09,.03,mat('#d9a441',.25,.8),x,.14,0);cyl(g,.015,.02,.12,mat('#d9a441',.25,.8),x,.21,0);const c=cyl(g,.085,.04,.15,mat('#d9a441',.25,.8),x,.34,0)}
 for(const[x,k]of[[-1.55,'#e8262a'],[-1.43,'#ffd23f'],[-1.49,'#111']])put(g,new THREE.SphereGeometry(.0508/2*1.6,16,12),mat(k,.12),x,1.70+.04,.05);
 {const p=mat('#ff8a2a',.6);cyl(g,.08,.06,.14,p,1.55,2.19,0);for(let i=0;i<9;i++){const l=put(g,new THREE.ConeGeometry(.03,.34,5),mat('#2fae5a',.7),1.55+Math.cos(i*.7)*.05,2.4,Math.sin(i*.7)*.05);l.rotation.set(Math.sin(i*.7)*.6,0,-Math.cos(i*.7)*.6)}}
 box(g,.5,.3,.3,mat('#2a2a34',.5),.6,2.27,0);cyl(g,.09,.09,.02,mat('#c9cad6',.3,.7),.47,2.27,.16).rotation.x=Math.PI/2;cyl(g,.09,.09,.02,mat('#c9cad6',.3,.7),.73,2.27,.16).rotation.x=Math.PI/2;
 const loose=o=>{o.userData.keep=true;g.add(o);return o},label=(t,x,y)=>{const m=put(g,new THREE.PlaneGeometry(.5,.075),new THREE.MeshBasicMaterial({map:texture(canvas(400,60,(c,w,h)=>{c.fillStyle='#ffe14a';c.fillRect(0,0,w,h);c.fillStyle='#170a3d';c.font='600 40px Oswald';c.textAlign='center';c.textBaseline='middle';c.fillText(t,w/2,h/2+2)}))}),x,y,D/2+.012);return m};
 // Sunk! in its box, and a stack of cups
 const sunk=loose(gameBox());sunk.scale.setScalar(1.35);sunk.position.set(-.95,1.32,.04);sunk.rotation.x=-.12;label('SUNK!',-.95,1.14);
 const pong=loose(new THREE.Group());pong.position.set(-.1,1.165,.03);[[-.1,0],[0,0],[.1,0],[-.05,.103],[.05,.103],[0,.206]].forEach(([x,y])=>{const c=cup(false);c.position.set(x,y+.118,0);c.rotation.x=Math.PI;pong.add(c)});label('BEER PONG',-.1,1.14);
 // the brain that leads to Last Orders, and the car that starts Tiny Racers
 const brain=loose(jar(true));brain.scale.setScalar(2.1);brain.rotation.y=Math.PI/2;brain.position.set(-.62,1.683,.02);label('LAST ORDERS',-.62,1.66);
 // the loot cart that leads to The Tab, side on, with what's been taken facing out
 const tab=loose(tabCart());tab.scale.setScalar(2.5);tab.rotation.y=Math.PI/2;tab.position.set(-.02,1.683,.04);label('THE TAB',0,1.66);
 const car=loose(shelfCar());car.scale.setScalar(3.3);car.rotation.y=.5;car.position.set(-.8,.645,.03);label('TINY RACERS',-.8,.62);
 // the chalkboard, nailed to the front of the right-hand side
 const c=document.createElement('canvas');c.width=1200;c.height=900;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const B=new THREE.Group();B.position.set(1.06,1.22,D/2+.03);loose(B);for(const[a,b,x,y]of[[1.56,.05,0,.6],[1.56,.05,0,-.6],[.05,1.2,-.76,0],[.05,1.2,.76,0]])box(B,a,b,.04,wd,x,y,0);const face=put(B,new THREE.PlaneGeometry(1.5,1.17),new THREE.MeshBasicMaterial({map:t}),0,0,.005);for(const x of[-.7,.7])for(const y of[-.55,.55])cyl(B,.012,.012,.02,mat('#c9cad6',.2,.9),x,y,.025,8).rotation.x=Math.PI/2;box(B,.12,.025,.03,mat('#f4f1ff',.9),.3,-.56,.04);
 join(g);let was='';
 // s: {now: line about the game on the table, sub, list: [[name, won, played]]}
 const draw=s=>{const k=JSON.stringify(s);if(k===was)return;was=k;const x=c.getContext('2d');x.fillStyle='#1c2b26';x.fillRect(0,0,1200,900);x.fillStyle='rgba(255,255,255,.025)';for(let i=0;i<60;i++){x.save();x.translate(i*97%1200,i*61%900);x.rotate(i);x.fillRect(-90,-14,180,28);x.restore()}
  const T=(a,X,Y,z,col='#f1efe4',al='left',w=1100)=>{x.font=`400 ${z}px "Patrick Hand"`;x.fillStyle=col;x.textAlign=al;x.fillText(a,X,Y,w)};T('POOL',600,96,92,'#ffe14a','center');T(s.now,600,170,52,'#9be8ff','center');if(s.sub)T(s.sub,600,226,42,'#f1efe4cc','center');x.strokeStyle='#f1efe455';x.lineWidth=4;x.beginPath();x.moveTo(60,256);x.lineTo(1140,260);x.stroke();
  T('Name',80,318,44,'#ffb0d4');T('Won',800,318,44,'#ffb0d4','right');T('Played',1110,318,44,'#ffb0d4','right');if(!s.list.length)T('Nobody yet. Be the first!',600,480,56,'#f1efe499','center');s.list.slice(0,6).forEach(([n,w,p],i)=>{const y=386+i*66;T(n,80,y,54,'#f1efe4','left',600);T(w,800,y,54,'#9dffb8','right');T(p,1110,y,54,'#f1efe4','right')});T('Press here to start a game',600,850,56,'#ffe14a','center');t.needsUpdate=true};
 const w=(o)=>o.getWorldPosition(new THREE.Vector3());const up=(o,h)=>w(o).setY(w(o).y+h);return{draw,board:B,sunk,pong,brain,car,tab,group:g,at:{board:w(B),sunk:w(sunk),pong:w(pong),brain:up(brain,.17),car:up(car,.06),tab:up(tab,.17)}}}

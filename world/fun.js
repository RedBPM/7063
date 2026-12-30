// The things round the edges that are just for show so far: bowling lanes, arcade cabinets, the snack counter and the booths.
import {THREE,NEON,rnd,rr,canvas,texture,mat,glow,put,box,cyl,neonText,picture,pool,join} from './kit.js';
import {TV} from '../engine/room.js';
// ---------- ten-pin bowling: four full-length lanes down the west wall
// ---------- arcade cabinets. All made-up games, drawn here
const GAMES=[['STAR HOPPER','#2a62ff','#ffe14a',0],['TURBO TOAST','#ff5a2a','#fff3b0',1],['MEGA MOLE','#2fae5a','#ffd23f',2],['NEON KNUCKLES','#d31f7a','#19e3ff',3],['LASER LLAMA','#7a35e0','#3dff9a',4],['BUBBLE BANDIT','#0fa3b8','#ff9ad5',5],['ROBO RODEO','#c22a2a','#ffd23f',2],['CAPTAIN CUSTARD','#e0a000','#7a1fa0',1],['MOON MINER','#28406e','#b9d4ff',0],['DISCO DINO','#1aa06a','#ff3fa4',5]];
function atlas(f){return canvas(2048,2048,(c,W)=>{const S=W/4;GAMES.forEach(([name,a,b,k],i)=>{c.save();c.translate((i%4)*S,(i/4|0)*S);
 // top strip: the name in lights
 let g=c.createLinearGradient(0,0,S,0);g.addColorStop(0,a);g.addColorStop(1,'#0b0620');c.fillStyle=g;c.fillRect(0,0,S,S*.25);c.font='600 74px Oswald';c.textAlign='center';c.textBaseline='middle';c.lineWidth=12;c.strokeStyle='#0b0620';c.strokeText(name,S/2,S*.13,S*.92);c.fillStyle=b;c.fillText(name,S/2,S*.13,S*.92);
 // the screen
 c.save();c.translate(0,S*.25);const s=S*.5;c.beginPath();c.rect(0,0,s,s);c.clip();c.fillStyle='#060314';c.fillRect(0,0,s,s);let r=i*77+5;const R=()=>(r=(r*16807)%2147483647)/2147483647;
 if(k===0){for(let j=0;j<60;j++){c.fillStyle='#fff';c.fillRect(R()*s,(R()*s+f*30)%s,3,3)}for(let y=0;y<3;y++)for(let x=0;x<6;x++){c.fillStyle=y%2?a:b;const X=x*36+22+(f?10:0),Y=y*30+30;c.fillRect(X,Y,20,8);c.fillRect(X-4,Y+8,28,7);c.fillRect(X-4,Y+15,6,6);c.fillRect(X+18,Y+15,6,6)}c.fillStyle='#3dff9a';c.beginPath();c.moveTo(s*(.45+f*.1),s*.82);c.lineTo(s*(.51+f*.1),s*.93);c.lineTo(s*(.39+f*.1),s*.93);c.fill();c.fillStyle='#ff3fa4';c.fillRect(s*.45,s*(.66-f*.16),4,20)}
 if(k===1){c.fillStyle='#5ab4ff';c.fillRect(0,0,s,s*.5);c.fillStyle='#2e9e46';c.fillRect(0,s*.5,s,s*.5);c.fillStyle='#444';c.beginPath();c.moveTo(s*.46,s*.5);c.lineTo(s*.54,s*.5);c.lineTo(s*1.05,s);c.lineTo(-s*.05,s);c.fill();for(let j=0;j<4;j++){const u=((j+f*.5)/4)**2;c.fillStyle='#fff';c.fillRect(s/2-2-u*7,s*(.5+u*.5),4+u*14,8+u*30)}c.fillStyle=a;c.fillRect(s*.36,s*.76,s*.28,s*.12);c.fillStyle='#111';c.fillRect(s*.36,s*.87,s*.07,s*.07);c.fillRect(s*.57,s*.87,s*.07,s*.07);c.fillStyle=b;c.fillRect(s*.42,s*.7,s*.16,s*.07)}
 if(k===2){c.fillStyle='#2a1a40';c.fillRect(0,0,s,s);for(let j=0;j<5;j++){c.fillStyle='#a85a2a';c.fillRect((j%2)*s*.18,s*(.22+j*.17),s*.82,10)}c.fillStyle=b;for(let j=0;j<7;j++){c.beginPath();c.arc(s*(.2+j*.1),s*(.3+(j%4)*.17)+(f?3:0),6,0,7);c.fill()}c.fillStyle=a;c.fillRect(s*(.3+f*.08),s*.62,22,24);c.fillStyle='#fff';c.fillRect(s*(.3+f*.08)+12,s*.62+5,6,6)}
 if(k===3){c.fillStyle='#3b1058';c.fillRect(0,0,s,s);c.fillStyle='#19e3ff33';for(let j=0;j<8;j++)c.fillRect(j*36,s*(.2+R()*.2),26,s);c.fillStyle='#140628';c.fillRect(0,s*.8,s,s*.2);for(const[x,q,d]of[[.3,a,1],[.66,b,-1]]){c.fillStyle=q;c.fillRect(s*x,s*.45,26,48);c.fillRect(s*x+4,s*.36,18,20);c.fillRect(s*x+(d>0?20:-24-f*10),s*.5,30+f*10,9);c.fillRect(s*x,s*.63,9,42);c.fillRect(s*x+17,s*.63,9,42)}c.fillStyle='#e33';c.fillRect(12,12,s*.4,12);c.fillRect(s*.55,12,s*(.3-f*.06),12)}
 if(k===4){c.strokeStyle=b;c.lineWidth=2;for(let j=0;j<9;j++){c.beginPath();c.moveTo(s/2,s*.45);c.lineTo(j*s/8*1.6-s*.3,s);c.stroke()}for(let j=0;j<6;j++){const y=s*(.45+.55*((j+f*.5)/6)**2);c.beginPath();c.moveTo(0,y);c.lineTo(s,y);c.stroke()}c.fillStyle='#ff3fa4';c.beginPath();c.arc(s/2,s*.3,s*.18,0,7);c.fill();c.fillStyle='#fff';c.fillRect(s*.4,s*.7,44,18);c.fillRect(s*.4+38,s*.58,9,34);c.fillRect(s*.4+38,s*.56,20,10);for(const x of[2,12,28,38])c.fillRect(s*.4+x,s*.76,6,24-f*4)}
 if(k===5){for(let j=0;j<34;j++){c.fillStyle=[a,b,'#ffe14a','#3dff9a'][R()*4|0];c.beginPath();c.arc((j%8)*32+18+((j/8|0)%2)*16,(j/8|0)*28+18,14,0,7);c.fill();c.fillStyle='#fff9';c.beginPath();c.arc((j%8)*32+13+((j/8|0)%2)*16,(j/8|0)*28+13,4,0,7);c.fill()}c.fillStyle='#fff';c.beginPath();c.arc(s*(.5+f*.08),s*(.74-f*.1),13,0,7);c.fill();c.fillStyle=b;c.fillRect(s*.46,s*.84,20,30)}
 if(f){c.fillStyle='#fff';c.font='600 24px Oswald';c.textAlign='center';c.fillText('INSERT COIN',s/2,s*.965)}c.fillStyle='rgba(0,0,0,.16)';for(let y=0;y<s;y+=4)c.fillRect(0,y,s,1.6);c.restore();
 // the side panel
 c.save();c.translate(S*.5,S*.25);g=c.createLinearGradient(0,0,0,S*.75);g.addColorStop(0,a);g.addColorStop(1,'#0b0620');c.fillStyle=g;c.fillRect(0,0,s,S*.75);c.fillStyle=b;c.beginPath();c.moveTo(0,s*.9);c.lineTo(s,s*.35);c.lineTo(s,s*.55);c.lineTo(0,s*1.15);c.fill();c.globalAlpha=.6;c.beginPath();c.moveTo(0,s*1.25);c.lineTo(s,s*.65);c.lineTo(s,s*.73);c.lineTo(0,s*1.36);c.fill();c.globalAlpha=1;c.beginPath();c.arc(s*.5,s*.36,s*.2,0,7);c.fill();c.fillStyle=a;c.beginPath();c.arc(s*.5,s*.36,s*.13,0,7);c.fill();c.restore();c.restore()})})}
let CAB=null;const ticks=[];
// makes cabinets: cab(group, x, z, which way it faces, which game). Everybody shares one sheet of pictures
export const cabinetNames=GAMES.map(q=>q[0]);
export function cabinetMaker(){if(CAB)return CAB;const frames=[0,1].map(f=>{const t=texture(atlas(f));t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return t}),lit=new THREE.MeshBasicMaterial({map:frames[0]}),art=new THREE.MeshStandardMaterial({map:frames[0],roughness:.5,emissive:'#fff',emissiveMap:frames[0],emissiveIntensity:.18});
 const blk=mat('#0d0b18',.45),metal=mat('#c9cad6',.25,.8);
 // a flat piece from four corners, showing part of the picture sheet
 const quad=(p,P,m,[u0,v0,u1,v1])=>{const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute([...P[0],...P[1],...P[2],...P[0],...P[2],...P[3]],3));q.setAttribute('uv',new THREE.Float32BufferAttribute([u0,v0,u1,v0,u1,v1,u0,v0,u1,v1,u0,v1],2));q.computeVertexNormals();return put(p,q,m)};
 const prof=[[0,0],[.74,0],[.74,.82],[.86,.9],[.86,1.0],[.56,1.12],[.40,1.62],[.62,1.72],[.62,1.98],[0,1.98]],sh=new THREE.Shape(prof.map(q=>new THREE.Vector2(...q))),W=.74;
 const body=new THREE.ExtrudeGeometry(sh,{depth:W-.05,bevelEnabled:false});body.rotateY(-Math.PI/2);body.translate((W-.05)/2,0,0); // front faces +z
 const side=new THREE.ShapeGeometry(sh);
 const cab=(g,x,z,ry,i)=>{const c=new THREE.Group();c.position.set(x,0,z);c.rotation.y=ry;g.add(c);const U=(i%4)/4,V=1-(i/4|0)/4,q=.25,R=(a,b,d,e)=>[U+a*q,V-e*q,U+d*q,V-b*q],w=W/2-.03;put(c,body,blk);
  for(const s of[-1,1]){const gs=side.clone(),p=gs.attributes.position,uv=gs.attributes.uv;for(let k=0;k<p.count;k++){const a=p.getX(k),b=p.getY(k);uv.setXY(k,U+(.5+a/.86*.5)*q,V-(1-b/1.98*.75)*q);p.setXYZ(k,s*W/2,b,a)}if(s>0){const ix=gs.index.array;for(let k=0;k<ix.length;k+=3){const t=ix[k];ix[k]=ix[k+1];ix[k+1]=t}}gs.computeVertexNormals();const m=put(c,gs,art);m.scale.x=1;box(c,.012,1.98,.012,metal,s*W/2,.99,.004)}
  quad(c,[[-w,1.735,.623],[w,1.735,.623],[w,1.965,.623],[-w,1.965,.623]],lit,R(0,0,1,.25));quad(c,[[-w+.05,1.155,.555],[w-.05,1.155,.555],[w-.05,1.6,.412],[-w+.05,1.6,.412]],lit,R(0,.25,.5,.75));
  // the controls
  const cp=new THREE.Group();cp.position.set(0,1.06,.71);cp.rotation.x=.38;c.add(cp);box(cp,W-.04,.02,.3,mat(GAMES[i][1],.4),0,.0,0);cyl(cp,.006,.006,.09,metal,-.2,.05,.02,6);put(cp,new THREE.SphereGeometry(.024,10,8),mat('#e8262a',.2),-.2,.1,.02);[NEON.yellow,NEON.cyan,NEON.green,NEON.pink].forEach((k,j)=>cyl(cp,.021,.021,.02,mat(k,.3),.03+(j%2)*.075+(j>1?.03:0),.018,-.03+(j>1?.075:0),10));
  box(c,.3,.34,.015,mat('#1e1b30',.4,.3),0,.5,.745);for(const s of[-1,1])box(c,.03,.05,.012,glow(NEON.orange,1.4),s*.06,.56,.755);return c};
  let was=0;ticks.push(t=>{const f=(t/.7|0)%2;if(f!==was){was=f;lit.map=frames[f]}});return CAB=cab}
export function buildArcade(scene,solid){
 const g=new THREE.Group();scene.add(g);const cab=cabinetMaker();
 let i=0;const row=(x,z0,n,ry)=>{for(let k=0;k<n;k++)cab(g,x,z0+k*1.0,ry,(i++*3)%10);const f=Math.sin(ry);solid(x+f*.43,z0+(n-1)/2,.95,n);pool(g,[NEON.pink,NEON.cyan,NEON.purple][i%3],x+f*1.3,z0+(n-1)/2,3.2,n+2,.34)};
 row(-27.4,9.6,13,Math.PI/2);row(-22.55,10.6,9,-Math.PI/2);row(-22.45,10.6,9,Math.PI/2);
 {const s=neonText('Arcade',{color:NEON.cyan,size:1.9,both:true});s.position.set(-22.5,3.5,14.6);s.rotation.y=Math.PI/2;g.add(s);for(const k of[-1,1])cyl(g,.01,.01,3.6,mat('#222'),-22.5,5.9,14.6+k*1.2,5)}
 join(g);return t=>{for(const f of ticks)f(t)}}
// ---------- the wall with the big screen, two rows of sofas to watch from, the booths and the cue stand
export function buildScreenCorner(scene,solid,seat){
 const g=new THREE.Group();scene.add(g);const chr=mat('#d8d8e4',.2,.9),top=mat('#f4f1ff',.2),blk=mat('#08070f',.5),x=TV.x+.07,w=TV.w,h=TV.h;
 // the frame, and the dark glass behind the picture
 box(g,.1,h+.1,w+.1,mat('#050409',.25),x,TV.y,TV.z);for(const s of[-1,1]){box(g,.26,.22,w+.44,blk,x-.02,TV.y+s*(h/2+.11),TV.z);box(g,.26,h+.44,.22,blk,x-.02,TV.y,TV.z+s*(w/2+.11));box(g,.05,.05,w+.7,glow(NEON.cyan,1.6),x-.12,TV.y+s*(h/2+.27),TV.z);box(g,.05,h+.59,.05,glow(NEON.pink,1.6),x-.12,TV.y,TV.z+s*(w/2+.32));
  // a tall speaker on each side
  const z=TV.z+s*(w/2+.95);box(g,.7,2.5,.8,blk,27.05,1.25,z);for(const[y,r]of[[.55,.3],[1.3,.3],[1.95,.18]]){const c=cyl(g,r,r*.8,.06,mat('#2a2740',.6),26.68,y,z,24);c.rotation.z=Math.PI/2;const d=cyl(g,r*.35,r*.35,.07,mat('#6b5bd6',.4),26.66,y,z,16);d.rotation.z=Math.PI/2}solid(27.05,z,.8,.9)}
 // what the glass shows while the screen is off
 picture(g,w,h,(c,W,H)=>{c.fillStyle='#070512';c.fillRect(0,0,W,H);c.textAlign='center';c.textBaseline='middle';c.font=`400 ${H*.24}px Pacifico`;c.shadowColor='#ff3fa4';c.shadowBlur=40;c.fillStyle='#7a2a5c';c.fillText('7063',W/2,H*.42);c.shadowBlur=0;c.font=`600 ${H*.06}px Oswald`;c.fillStyle='#3f7f94';c.fillText('Walk up and press E for YouTube and games',W/2,H*.68)},{px:110,x:TV.x+.012,y:TV.y,z:TV.z,ry:-Math.PI/2});
 // sofas: two rows of two, three seats on each
 [[21.3,0],[18.6,1]].forEach(([X,r])=>[-2.35,2.35].forEach((dz,k)=>{const Z=TV.z+dz,c=[[NEON.pink,NEON.purple],[NEON.cyan,NEON.orange]][r][k],pad=mat(c,.6),dk=mat('#1d1040',.6);box(g,.95,.26,3.3,dk,X,.17,Z);for(const q of[-1,0,1])box(g,.72,.2,.98,pad,X+.08,.38,Z+q*1.01);box(g,.24,.62,3.3,pad,X-.42,.62,Z);for(const q of[-1,1])box(g,.95,.42,.2,pad,X,.45,Z+q*1.68);solid(X-.05,Z,1.0,3.6);for(const q of[-1,0,1])seat({id:`s${r}${k}${q}`,n:'Sofa',x:X+.05,z:Z+q*1.01,y:1.22,h:.48,f:0,yaw:-Math.PI/2,out:[X+.95,Z+q*1.01]})}));
 box(g,.6,.04,1.2,top,19.95,.42,TV.z);cyl(g,.05,.05,.4,chr,19.95,.2,TV.z);solid(19.95,TV.z,.6,1.2);for(let i=0;i<3;i++)cyl(g,.045,.034,.13,mat([NEON.pink,NEON.cyan,NEON.yellow][i],.4),19.85+i*.1,.505,TV.z-.4+i*.3,12);
 pool(g,NEON.purple,22.6,TV.z,9,13,.34);
 // booths along the front wall
 for(let b=0;b<3;b++){const X=9.8+b*4.2,Z=22.4,c=[NEON.pink,NEON.cyan,NEON.green][b],pad=mat(c,.45),bk=mat('#241052',.5);for(const s of[-1,1]){box(g,.55,.44,1.9,pad,X+s*1.0,.24,Z);box(g,.2,1.15,1.95,bk,X+s*1.34,.575,Z);box(g,.1,.62,1.85,pad,X+s*1.22,.8,Z);box(g,.22,.03,1.97,glow(c,1.4),X+s*1.34,1.165,Z);solid(X+s*1.15,Z,.75,2);for(const k of[-.45,.45])seat({id:`b${b}${s}${k}`,n:'Booth',x:X+s*.92,z:Z+k,y:1.22,h:.46,f:0,yaw:s*Math.PI/2,out:[X+s*.6,20.9]})}box(g,1.05,.05,1.7,top,X,.74,Z);cyl(g,.05,.05,.72,chr,X,.36,Z);cyl(g,.3,.32,.03,chr,X,.02,Z);solid(X,Z,1.0,1.7);
  cyl(g,.035,.03,.13,mat('#e8262a',.4),X-.15,.83,Z+.5);cyl(g,.03,.03,.14,mat('#ffd23f',.4),X+.05,.835,Z+.62);cyl(g,.09,.07,.06,mat('#fff',.4),X+.2,.795,Z-.2);pool(g,c,X,20.6,3.8,3.2,.28)}
 // cue stand and sign for the pool corner
 {const X=14,Z=12.6;box(g,1.5,.06,.34,mat('#4a2618',.35),X+3.1,.03,Z);for(const s of[-1,1])box(g,.05,1.5,.05,mat('#4a2618',.35),X+3.1+s*.7,.75,Z);box(g,1.45,.06,.08,mat('#4a2618',.35),X+3.1,1.2,Z);solid(X+3.1,Z,1.5,.36);['#d9b27a','#ff3fa4','#19e3ff','#c99a5a','#3dff9a','#ffe14a','#b9854a'].forEach((k,i)=>{const q=X+2.53+i*.19;cyl(g,.0145,.0145,.42,mat('#1b1026',.3),q,.27,Z+.05,8);cyl(g,.0058,.0135,1.0,mat(k,.3),q,.98,Z+.05,8);cyl(g,.0056,.0056,.02,mat('#3b79b8',.9),q,1.49,Z+.05,6)});
  const s=neonText('Pool',{color:NEON.green,size:1.8,both:true});s.position.set(X,3.7,12.9);g.add(s);for(const k of[-1,1])cyl(g,.01,.01,3.6,mat('#222'),X+k*.7,6.2,12.9,5);pool(g,NEON.green,X,15.6,8,6,.22)}
 join(g)}

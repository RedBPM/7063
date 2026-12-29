// The empty building: carpet, walls, roof, the neon entrance and its map, and the mirror ball.
import {THREE,NEON,rnd,rr,canvas,texture,mat,glow,put,box,cyl,tube,neonText,picture,pool,join} from './kit.js';
import {HALL,NAME,PLOTS,PLOT,AREAS} from '../config.js';
const {X,Z,H}=HALL;
const COL=Object.values(NEON);
// the carpet: every shape a 1994 bowling alley had
function carpet(c,W){
 c.fillStyle='#1d0b3f';c.fillRect(0,0,W,W);
 for(let i=0;i<9000;i++){c.fillStyle=rnd()<.5?'rgba(120,60,200,.16)':'rgba(5,0,25,.22)';c.fillRect(rnd()*W,rnd()*W,2,2)}
 // everything is drawn nine times so the edges meet up
 const all=f=>{for(const a of[-W,0,W])for(const b of[-W,0,W]){c.save();c.translate(a,b);f();c.restore()}};
 const shape=(x,y,k,s,col,rot)=>all(()=>{c.translate(x,y);c.rotate(rot);c.strokeStyle=c.fillStyle=col;c.lineWidth=s*.16;c.lineCap=c.lineJoin='round';c.beginPath();
  if(k===0){for(let i=0;i<=40;i++){const u=i/40;c.lineTo((u-.5)*s*3,Math.sin(u*Math.PI*4)*s*.45)}c.stroke()}
  if(k===1){for(let i=0;i<6;i++)c.lineTo((i-2.5)*s*.5,(i%2?-1:1)*s*.35);c.stroke()}
  if(k===2){c.moveTo(0,-s*.8);c.lineTo(s*.75,s*.55);c.lineTo(-s*.75,s*.55);c.closePath();rot>3?c.stroke():c.fill()}
  if(k===3){c.arc(0,0,s*.55,0,7);c.fill();c.lineWidth=s*.13;c.strokeStyle='#ffe14a';c.beginPath();c.ellipse(0,0,s*1.05,s*.28,-.35,0,7);c.stroke()}
  if(k===4){for(let i=0;i<10;i++){const r=i%2?s*.35:s*.85,a=i*Math.PI/5;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fill()}
  if(k===5){for(let i=0;i<60;i++){const a=i*.28,r=s*.016*i;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.stroke()}
  if(k===6){for(let i=0;i<5;i++)for(let j=0;j<3;j++){c.beginPath();c.arc((i-2)*s*.34,(j-1)*s*.34,s*.08,0,7);c.fill()}}
  if(k===7){c.arc(0,0,s*.6,.3,5.2);c.lineWidth=s*.2;c.stroke()}});
 const n=7,q=W/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++)shape((i+.5)*q+rr(-.24,.24)*q,(j+.5)*q+rr(-.24,.24)*q,(i*3+j*5+(rnd()*3|0))%8,rr(.2,.31)*q,COL[(i*2+j+(rnd()*2|0))%6],rnd()*6.28);
 for(let i=0;i<150;i++){const x=rnd()*W,y=rnd()*W,r=rr(2,5),k=COL[rnd()*6|0];all(()=>{c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,7);c.fill()})}}
function mural(c,W,h){ // one stretch of wall, 11 m long
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#07051a');g.addColorStop(.5,'#170a3d');g.addColorStop(1,'#2a0f52');c.fillStyle=g;c.fillRect(0,0,W,h);
 const m=h/8; // pixels in a metre
 for(let i=0;i<34;i++){c.fillStyle='rgba(255,255,255,.028)';c.fillRect(i*W/34,0,W/68,h)}
 const ln=(k,w,f)=>{c.strokeStyle=k;c.lineWidth=w*m;c.lineJoin='round';c.beginPath();f();c.stroke()};
 ln('#ff3fa4',.34,()=>{for(let i=0;i<=8;i++)c.lineTo(i*W/8,h-(i%2?4.6:3.6)*m)});ln('#19e3ff',.16,()=>{for(let i=0;i<=8;i++)c.lineTo(i*W/8,h-(i%2?4.1:3.1)*m)});
 for(const[x,y,r,k]of[[.13,5.7,.55,'#ffe14a'],[.62,2.1,.42,'#ff8a2a'],[.87,5.9,.36,'#3dff9a']]){c.fillStyle=k;c.beginPath();c.arc(x*W,h-y*m,r*m,0,7);c.fill()}
 c.fillStyle='#a35bff';c.beginPath();c.moveTo(.35*W,h-6.6*m);c.lineTo(.42*W,h-5.2*m);c.lineTo(.28*W,h-5.2*m);c.fill();ln('#3dff9a',.13,()=>{for(let i=0;i<=40;i++)c.lineTo((.04+i*.0045)*W,h-(2+.28*Math.sin(i*.63))*m)});
 c.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<3;i++)for(let j=0;j<5;j++){c.beginPath();c.arc((.72+j*.018)*W,h-(5.3+i*.24)*m,.05*m,0,7);c.fill()}
 c.fillStyle='#0b0620';c.fillRect(0,h-.5*m,W,.5*m)}
export function drawMap(c,W,H,me=null,others=[],names={}){
 const s=Math.min(W/(X*2+2),H/(Z*2+2)),px=x=>W/2+x*s,pz=z=>H/2+z*s;c.fillStyle='#0c0722';c.fillRect(0,0,W,H);c.fillStyle='#1d0f45';c.strokeStyle='#19e3ff';c.lineWidth=Math.max(2,s*.12);c.fillRect(px(-X),pz(-Z),X*2*s,Z*2*s);c.strokeRect(px(-X),pz(-Z),X*2*s,Z*2*s);c.textAlign='center';c.textBaseline='middle';
 for(const a of AREAS){c.globalAlpha=.32;c.fillStyle=a.c;c.fillRect(px(a.x-a.w/2),pz(a.z-a.d/2),a.w*s,a.d*s);c.globalAlpha=1;c.fillStyle='#fff';c.font=`600 ${Math.max(12,s*1.5)}px Oswald`;c.fillText(a.name,px(a.x),pz(a.z),a.w*s*.94)}
 for(const p of PLOTS){const nm=names[p.n];c.setLineDash(nm?[]:[s*.6,s*.4]);c.strokeStyle=nm?'#3dff9a':'#ffe14a';c.lineWidth=Math.max(1.5,s*.12);c.fillStyle='#0c0722aa';c.fillRect(px(p.x-PLOT.w/2),pz(p.z-PLOT.d/2),PLOT.w*s,PLOT.d*s);c.strokeRect(px(p.x-PLOT.w/2),pz(p.z-PLOT.d/2),PLOT.w*s,PLOT.d*s);c.setLineDash([]);c.fillStyle=nm?'#3dff9a':'#ffe14a';c.font=`600 ${s*3}px Oswald`;c.fillText(p.n,px(p.x),pz(p.z-.7));c.font=`400 ${Math.max(11,s*1.3)}px Oswald`;c.fillText(nm||'Coming soon',px(p.x),pz(p.z+2.1),PLOT.w*s*.92)}
 const dot=(x,z,k,r)=>{c.fillStyle=k;c.beginPath();c.arc(px(x),pz(z),r,0,7);c.fill()};for(const o of others){dot(o.x,o.z,'#ff3fa4',Math.max(5,s*.5));c.fillStyle='#fff';c.font='600 13px Oswald';c.fillText(o.name,px(o.x),pz(o.z)-13)}
 if(me){c.save();c.translate(px(me.x),pz(me.z));c.rotate(-me.yaw);c.fillStyle='#fff';c.beginPath();c.moveTo(0,-13);c.lineTo(9,10);c.lineTo(0,5);c.lineTo(-9,10);c.closePath();c.fill();c.restore()}}
export function buildHall(scene,solid){
 const g=new THREE.Group();scene.add(g);const up={};
 // floor
 {const t=texture(canvas(1024,1024,carpet),X*2/4.4,Z*2/4.4),m=new THREE.MeshStandardMaterial({map:t,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.2,roughness:.96}),f=put(g,new THREE.PlaneGeometry(X*2,Z*2),m);f.rotation.x=-Math.PI/2}
 // walls
 {const c=canvas(1408,1024,mural),W=(len,x,z,ry)=>{const t=texture(c,Math.round(len/11),1),m=new THREE.MeshStandardMaterial({map:t,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.17,roughness:.9});put(g,new THREE.PlaneGeometry(len,H),m,x,H/2,z,ry)};W(X*2,0,-Z,0);W(X*2,0,Z,Math.PI);W(Z*2,-X,0,Math.PI/2);W(Z*2,X,0,-Math.PI/2);
  for(const[y,k]of[[.62,NEON.cyan],[6.95,NEON.pink]]){for(const s of[-1,1]){box(g,X*2,.05,.05,glow(k,1.6),0,y,s*(Z-.05));box(g,.05,.05,Z*2,glow(k,1.6),s*(X-.05),y,0)}}}
 // roof: dark sheet, steel trusses, a pair of ducts
 {const r=put(g,new THREE.PlaneGeometry(X*2,Z*2),new THREE.MeshBasicMaterial({color:'#120c2e'}),0,H,0);r.rotation.x=Math.PI/2;const st=mat('#4a4478',.7),dk=mat('#5a5290',.6);
  for(let x=-22;x<=22.1;x+=8.8){box(g,.14,.14,Z*2,st,x,H-.15,0);box(g,.14,.14,Z*2,st,x,H-1.05,0);for(let z=-Z,i=0;z<Z-.1;z+=2,i++){const d=box(g,.07,.07,Math.hypot(2,.9),st,x,H-.6,z+1);d.rotation.x=(i%2?1:-1)*Math.atan2(.9,2)}for(const s of[-1,1])box(g,.3,H,.3,st,x,H/2,s*(Z-.16))}
  for(const z of[-14,4]){const d=cyl(g,.42,.42,X*2,dk,0,H-1.6,z,14);d.rotation.z=Math.PI/2;for(let x=-24;x<=24;x+=4){const q=cyl(g,.46,.46,.12,st,x,H-1.6,z,14);q.rotation.z=Math.PI/2}}}
 // neon shapes hung over the walkways
 {const hang=(x,z,f)=>{const q=new THREE.Group();q.position.set(x,5.2,z);q.rotation.y=(x*7+z)%1.2-.6;g.add(q);f(q);for(const s of[-.5,.5])cyl(q,.008,.008,2.4,mat('#222'),s,1.9,0,5)};
  const tri=k=>q=>{const P=[[-1,-.7],[1,-.7],[0,1]];P.forEach((a,i)=>{const b=P[(i+1)%3],m=box(q,Math.hypot(b[0]-a[0],b[1]-a[1])+.05,.07,.07,glow(k,2),(a[0]+b[0])/2,(a[1]+b[1])/2,0);m.rotation.z=Math.atan2(b[1]-a[1],b[0]-a[0])})},ring=(k,k2)=>q=>{put(q,new THREE.TorusGeometry(.75,.045,6,36),glow(k,2));const r=put(q,new THREE.TorusGeometry(1.25,.03,6,40),glow(k2,2));r.rotation.x=1.25},squig=k=>q=>tube(q,Array.from({length:13},(_,i)=>[(i-6)*.27,Math.sin(i*1.57)*.42,0]),.045,glow(k,2)),bolt=k=>q=>[[-.35,.95,.25,.15],[.25,.15,-.25,.05],[-.25,.05,.4,-.95]].forEach(([a,b,c,d])=>{const m=box(q,Math.hypot(c-a,d-b)+.06,.08,.08,glow(k,2),(a+c)/2,(b+d)/2,0);m.rotation.z=Math.atan2(d-b,c-a)});
  const F=[tri(NEON.pink),squig(NEON.green),ring(NEON.orange,NEON.cyan),bolt(NEON.yellow),tri(NEON.cyan),squig(NEON.pink),ring(NEON.purple,NEON.yellow),bolt(NEON.green)];let i=0;
  for(const z of[-13.5,7.4])for(const x of[-17.8,-7,4,15])hang(x,z,F[i++%8]);for(const[x,z]of[[-18.4,-3.5],[-7,-3.5],[15,-3.5],[-10,15],[7,13]])hang(x,z,F[(i++*3)%8])}
 // the way in: doors, an arch you walk through, and the map
 {const st=mat('#17122e',.4,.4);for(const s of[-1,1]){box(g,1.35,2.6,.06,new THREE.MeshStandardMaterial({color:'#203a66',emissive:'#1a4a88',emissiveIntensity:.5,roughness:.15}),s*.72,1.3,Z-.08);box(g,.05,1.1,.07,mat('#d8d8e4',.2,.9),s*.12,1.2,Z-.16)}for(const x of[-1.5,0,1.5])box(g,.1,2.7,.12,st,x,1.35,Z-.09);box(g,3.1,.12,.12,st,0,2.72,Z-.09);{const e=neonText('WAY OUT',{color:NEON.green,size:.55,font:'Oswald',weight:600});e.position.set(0,3.1,Z-.12);e.rotation.y=Math.PI;g.add(e)}
  const az=16.6,R=(r,k)=>tube(g,[[-r,.1,az],[-r,1.3,az],[-r,2.6,az],...Array.from({length:9},(_,i)=>{const a=Math.PI-(i+1)/10*Math.PI;return[Math.cos(a)*r,2.6+Math.sin(a)*r*.62,az]}),[r,2.6,az],[r,1.3,az],[r,.1,az]],.055,glow(k,1.9),false,70);R(3.0,NEON.pink);R(3.25,NEON.cyan);R(3.5,NEON.yellow);for(const s of[-1,1]){box(g,.8,.34,.7,st,s*3.25,.17,az);solid(s*3.25,az,.9,.7)}
  const n=neonText(NAME,{color:NEON.pink,size:1.5,both:true}),k=Math.min(1,5.0/n.userData.w);n.scale.setScalar(k);n.position.set(0,3.5,az);g.add(n);
  pool(g,NEON.pink,0,az+1,11,8,.4);pool(g,NEON.cyan,0,21.6,8,6,.32);
  const mb=new THREE.Group();mb.position.set(5.1,0,17.6);mb.rotation.y=-.8;g.add(mb);solid(5.1,17.6,1.9,1.8);for(const s of[-1,1])cyl(mb,.05,.05,2.45,st,s*1.18,1.22,0);box(mb,2.5,1.95,.08,st,0,1.55,0);for(const s of[-1,1])box(mb,2.5,.04,.05,glow(NEON.yellow,1.6),0,1.55+s*.98,.04);up.map=picture(mb,2.36,1.82,(c,w,h)=>drawMap(c,w,h),{px:300,y:1.55,z:.045});up.map.userData.keep=true;const bk=put(mb,new THREE.PlaneGeometry(2.36,1.82),up.map.material,0,1.55,-.045,Math.PI);bk.userData.keep=true}
 // mirror ball over the middle, throwing spots across the carpet
 const ball=new THREE.Group();ball.position.set(4,5.7,-3.5);ball.userData.keep=true;g.add(ball);
 {const t=texture(canvas(512,256,(c,W,h)=>{for(let y=0;y<16;y++)for(let x=0;x<32;x++){const l=rr(35,96);c.fillStyle=`hsl(${rr(200,320)},${rr(5,45)}%,${l}%)`;c.fillRect(x*16+1,y*16+1,14,14)}}));put(ball,new THREE.SphereGeometry(.75,32,20),new THREE.MeshStandardMaterial({map:t,emissive:'#fff',emissiveMap:t,emissiveIntensity:.55,roughness:.15,metalness:.6}));cyl(g,.015,.015,1.6,mat('#222'),4,7.2,-3.5,5)}
 const N=90,spot=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:texture(canvas(64,64,c=>{const q=c.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.5,'rgba(255,255,255,.55)');q.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=q;c.fillRect(0,0,64,64)})),transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false}),N);spot.frustumCulled=false;spot.renderOrder=2;spot.userData.keep=true;g.add(spot);
 const S=Array.from({length:N},(_,i)=>({a:rnd()*6.28,r:2+Math.sqrt(rnd())*13,s:rr(.22,.5)})),m4=new THREE.Matrix4(),q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-Math.PI/2),v=new THREE.Vector3(),sc=new THREE.Vector3();S.forEach((o,i)=>spot.setColorAt(i,new THREE.Color(COL[i%6]).lerp(new THREE.Color('#fff'),.12)));
 up.tick=t=>{ball.rotation.y=t*.35;S.forEach((o,i)=>{const a=o.a+t*.12;v.set(4+Math.cos(a)*o.r,.02,-3.5+Math.sin(a)*o.r*.95);sc.setScalar(Math.abs(v.x)>X-.5||Math.abs(v.z)>Z-.5||v.x<-19.6?0:o.s*(1+o.r*.05));m4.compose(v,q,sc);spot.setMatrixAt(i,m4)});spot.instanceMatrix.needsUpdate=true};
 // lights
 scene.add(new THREE.HemisphereLight('#b4a8ff','#8a4cc8',1.75));for(const[x,z,k,i]of[[-23,14,NEON.pink,22],[-23,-1,NEON.orange,18],[23.5,16,'#ffd9a0',20],[4,-3.5,'#b9a4ff',34],[0,19,NEON.cyan,16]]){const l=new THREE.PointLight(k,i,17,1.5);l.position.set(x,4.2,z);scene.add(l)}
 join(g);return up}

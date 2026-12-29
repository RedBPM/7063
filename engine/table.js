// The pool table. The rails, cushions and pockets are cut from the same numbers the physics uses, so what you see is what the balls hit.
import * as THREE from 'three';
import {P as PH,pockets} from './physics.js';
import {SG,CG,LG,TG,Q,round as qr} from './quality.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
// where it stands in the hall, and its size
export const T={x:14,z:15.6,L:PH.a*2+.32,W:PH.b*2+.32,H:0.84,pl:PH.a*2,pw:PH.b*2};
export const CLOTH=T.H-.045;
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},rr=(a,b)=>a+(b-a)*rnd();
function cv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c}
function tx(c){const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
const M=(color,rough=.7,metal=0,o={})=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal,...o});
export function buildTable(){
 const g=new THREE.Group();
 const add=(geo,mat,x=0,y=0,z=0,p=g)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m};
 const box=(w,h,d,mat,x,y,z,p)=>add(new THREE.BoxGeometry(w,h,d),mat,x,y,z,p);
 const rbox=(w,h,d,r,mat,x,y,z,p)=>add(new RoundedBoxGeometry(w,h,d,Q.level==='high'?3:1,r),mat,x,y,z,p);
 const cyl=(a,b,h,mat,x,y,z,p,s=28)=>add(CG(a,b,h,s),mat,x,y,z,p);
 const lathe=(pts,mat,x,y,z,p)=>add(LG(pts.map(q=>new THREE.Vector2(...q)),32),mat,x,y,z,p);
 const woodC=(base,dark,W=1024,H=256,kn=3)=>cv(W,H,(c)=>{c.fillStyle=base;c.fillRect(0,0,W,H);for(let i=0;i<150;i++){const y=rnd()*H;c.strokeStyle=dark;c.globalAlpha=rr(.04,.2);c.lineWidth=rr(.6,3);c.beginPath();const a=rr(2,9),f=rr(.002,.007),p=rnd()*7;for(let x=0;x<=W;x+=16)c.lineTo(x,y+Math.sin(x*f+p)*a);c.stroke()}
  for(let i=0;i<kn;i++){const x=rnd()*W,y=rnd()*H;for(let q=12;q>1;q-=2.4){c.globalAlpha=.22;c.strokeStyle=c.fillStyle=dark;c.beginPath();c.ellipse(x,y,q*1.7,q,0,0,7);q<5?c.fill():c.stroke()}}c.globalAlpha=1});
 const wm=(b,d,ro,u=1,v=1,kn=3,rot=0)=>{const t=tx(woodC(b,d,1024,256,kn));t.repeat.set(u,v);t.rotation=rot;return new THREE.MeshStandardMaterial({map:t,roughness:ro})};
 const mahog=wm('#4a2618','#1a0906',.3,1,1,0),mahogV=wm('#42210f','#180805',.32,1,1,0),black=M('#101012',.45),brass=M('#d9a441',.17,1);
 {const G=new THREE.Group();G.position.set(T.x,0,T.z);g.add(G);const L=T.L,W=T.W,H=T.H,pl=T.pl,pw=T.pw;
  const cloth=new THREE.MeshStandardMaterial({color:'#04981c',roughness:1,envMapIntensity:.15,map:tx(cv(512,512,(c,W,H)=>{c.fillStyle='#e8e8e8';c.fillRect(0,0,W,H);for(let i=0;i<40000;i++){const v=rr(205,255)|0;c.fillStyle=`rgba(${v},${v},${v},.35)`;c.fillRect(rnd()*W,rnd()*H,1.5,1.5)}}))});
  const by=H-.045;{const s=new THREE.Shape(),X=pl/2+.12,Y=pw/2+.13;s.moveTo(-X,-Y);s.lineTo(X,-Y);s.lineTo(X,Y);s.lineTo(-X,Y);s.closePath();for(const[x,y,r]of pockets()){const h=new THREE.Path();h.absarc(x,y,r,0,Math.PI*2,true);s.holes.push(h)}const bt=.007,e=new THREE.ExtrudeGeometry(s,{depth:.012,bevelSize:bt,bevelThickness:bt,bevelOffset:-bt,bevelSegments:6,curveSegments:qr(44)});const uv=e.attributes.uv,po=e.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,po.getX(i)*.55,po.getY(i)*1.1);const m=add(e,cloth,0,by-.012-bt,0,G);m.rotation.x=-Math.PI/2}
  const s=new THREE.Shape();const rc=.05,a=L/2,b=W/2;s.moveTo(-a+rc,-b);s.lineTo(a-rc,-b);s.quadraticCurveTo(a,-b,a,-b+rc);s.lineTo(a,b-rc);s.quadraticCurveTo(a,b,a-rc,b);s.lineTo(-a+rc,b);s.quadraticCurveTo(-a,b,-a,b-rc);s.lineTo(-a,-b+rc);s.quadraticCurveTo(-a,-b,-a+rc,-b);
  const cu=PH.cr+.002,hx=pl/2+cu,hz=pw/2+cu,cr=PH.cpr,mr=PH.mpr;const h=new THREE.Path();
  // opening in the rails: straight sides with a bite for each pocket (anticlockwise)
  const bite=(px,py,r,e0,e1)=>{h.absarc(px,py,r,e0,e1,false)};const q=cu-PH.cpo,k=Math.sqrt(cr*cr-q*q),A0=Math.atan2(-k,q),A1=Math.atan2(q,-k),px=pl/2+PH.cpo,py=pw/2+PH.cpo,mq=pw/2+PH.mpo,M0=Math.asin((hz-mq)/mr);
  h.moveTo(px+q,py-k);bite(px,py,cr,A0,A1);bite(0,mq,mr,M0,Math.PI-M0);bite(-px,py,cr,A0+Math.PI/2,A1+Math.PI/2);bite(-px,-py,cr,A0+Math.PI,A1+Math.PI);bite(0,-mq,mr,Math.PI+M0,2*Math.PI-M0);bite(px,-py,cr,A0+Math.PI*1.5,A1+Math.PI*1.5);h.closePath();
  s.holes.push(h);const rg=new THREE.ExtrudeGeometry(s,{depth:.045,bevelSize:.012,bevelThickness:.006,bevelOffset:-.012,bevelSegments:5,curveSegments:qr(30)});{const uv=rg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.9,uv.getY(i)*2.2)}const rl=add(rg,mahog,0,H-.004,0,G);rl.rotation.x=Math.PI/2;
  // cushions: the same outline the physics uses, swept into a rubber profile
  const cl2=cloth.clone();cloth.userData.flat=true;cl2.userData.flat=true;cl2.side=THREE.DoubleSide;cl2.color.set('#048a1a');
  const cush=(pts)=>{{const A=pts[0],B=pts[pts.length-1],m=pts[pts.length>>1];if((B[0]-A[0])*(m[3]-m[1])-(B[1]-A[1])*(m[2]-m[0])<0)pts=[...pts].reverse()}const n=pts.length,v=[],I=[],uu=[],prof=[[1,H+.0015],[.5,H-.0015],[.13,by+PH.nose+.0055],[0,by+PH.nose],[.12,by+.02],[.3,by]];for(const[x,y,cx,cy]of pts)for(const[f,yy]of prof){v.push(x+(cx-x)*f,yy,-(y+(cy-y)*f));uu.push(x*2+f*.1,y*2+f*.1)}const m=prof.length;for(let i=0;i<n-1;i++)for(let j=0;j<m-1;j++){const p=i*m+j;I.push(p,p+m,p+1,p+1,p+m,p+m+1)}const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(v,3));ge.setAttribute('uv',new THREE.Float32BufferAttribute(uu,2));ge.setIndex(I);const g2=ge.toNonIndexed();g2.computeVertexNormals();return add(g2,cl2,0,0,0,G)};
  const arcp=(cx,cy,r,a0,a1)=>{const o=[];for(let i=0;i<=14;i++){const t=a0+(a1-a0)*i/14;o.push([cx+Math.cos(t)*r,cy+Math.sin(t)*r,cx,cy])}return o};const Hp=Math.PI/2;
  // where the pocket leather meets the rail; the cloth is carried on to here past the curved end
  const qE=PH.cpr*PH.cpr-(PH.cr-PH.cpo)*(PH.cr-PH.cpo),E=PH.cpo-Math.sqrt(qE)+.004,cut=.70;
  for(const sy of[-1,1])for(const sx of[-1,1]){const yc=sy*(pw/2+PH.cr),ym=sy*(pw/2+PH.mr),x0=sx*PH.mm,x1=sx*(pl/2-PH.cc),dn=-sy*Hp;const near=arcp(x0,ym,PH.mr,sx>0?(sy>0?-Math.PI:Math.PI):0,dn).map(p=>[p[0],p[1],x0,yc]),far=arcp(x1,yc,PH.cr,dn,sx>0?0:(sy>0?-Math.PI:Math.PI));const yE=yc,xE=sx*(pl/2+E),F=far.slice(0,Math.round(far.length*cut));const L0=F[F.length-1];for(let i=1;i<=4;i++){const t=i/4;F.push([L0[0]+(xE-L0[0])*t,L0[1]+(yE-L0[1])*t,x1+(xE-x1)*t,yc])}near.unshift([sx*(PH.mpr-.0038),sy*(pw/2+.05),x0,yc],[sx*(PH.mpr-.0042),yc,x0,yc]);cush([...near,...F]);box(pl/2+E-PH.mpr,.004,.0165,cl2,sx*(PH.mpr+(pl/2+E-PH.mpr)/2),H-.0005,-sy*(pw/2+PH.cr+.0065),G)}
  for(const sx of[-1,1]){const xc=sx*(pl/2+PH.cr),y1=pw/2-PH.cc,c=sx>0?Math.PI:0;const A=arcp(xc,-y1,PH.cr,sx>0?Math.PI*1.5:-Hp,c),B=arcp(xc,y1,PH.cr,c,Hp);const n=Math.round(A.length*cut),A1=A.slice(A.length-n),B1=B.slice(0,n);const ext=(p,sg)=>{const o=[],xE=xc,yE=sg*(pw/2+E);for(let i=1;i<=4;i++){const t=i/4;o.push([p[0]+(xE-p[0])*t,p[1]+(yE-p[1])*t,xc,sg*y1+(yE-sg*y1)*t])}return o};cush([...ext(A1[0],-1).reverse(),...A1,...B1,...ext(B1[B1.length-1],1)]);box(.0165,.004,pw+2*E,cl2,sx*(pl/2+PH.cr+.0065),H-.0005,0,G)}
  // pockets
  // each pocket: slate edge under the cloth, a leather bowl going down, a shield round the back and a rounded lip
  const lt=tx(cv(1024,512,(c,W,H)=>{const gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#5a3a26');gr.addColorStop(.3,'#432919');gr.addColorStop(.62,'#22130b');gr.addColorStop(1,'#050302');c.fillStyle=gr;c.fillRect(0,0,W,H);for(let i=0;i<9000;i++){c.fillStyle=`rgba(${rnd()<.5?0:190},${rnd()<.5?0:130},80,.06)`;c.beginPath();c.ellipse(rnd()*W,rnd()*H,rr(1,5),rr(1,3),0,0,7);c.fill()}for(let i=0;i<26;i++){const x=(i+.5)*W/26;const q=c.createLinearGradient(x-16,0,x+16,0);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(.45,'rgba(0,0,0,.42)');q.addColorStop(.6,'rgba(190,130,90,.16)');q.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=q;c.fillRect(x-16,H*.28,32,H)}}));
  const bowl=new THREE.MeshStandardMaterial({map:lt,emissiveMap:lt,emissive:'#ffffff',emissiveIntensity:.34,roughness:.62,side:THREE.DoubleSide}),shield=new THREE.MeshStandardMaterial({color:'#1d1411',roughness:.55,side:THREE.DoubleSide}),slate=M('#6d6a63',.9,0,{side:THREE.DoubleSide}),deep=new THREE.MeshBasicMaterial({color:'#020101'}),rim=M('#b9b3a4',.32,.75),lip=M('#2a1b14',.42);
  // each pocket, as on the real table: a smooth black plastic liner with a flat lip, and a sloping trench under the slate
  const PK=['#17181b','#1b1c1f','#1c1c1e',.34,0];
  const pl1=new THREE.MeshStandardMaterial({color:PK[0],roughness:.38,side:THREE.DoubleSide,emissive:PK[0],emissiveIntensity:.35}),tr1=new THREE.MeshStandardMaterial({color:PK[1],roughness:.5,side:THREE.DoubleSide,emissive:PK[1],emissiveIntensity:.03,vertexColors:true}),lp1=M(PK[2],PK[3],PK[4]);
  for(const[x,yy,r]of pockets()){const z=-yy,an=x?Math.atan2(Math.sign(z),Math.sign(x)):Math.atan2(z,x),sp=x?Math.PI*1.2:Math.PI*1.1;
   const sl=add(CG(r+.0005,r+.0005,.02,44,1,true),slate,x,by-.029,z,G);sl.castShadow=false;
   // liner: the tall back panel, then the short sleeve below the slate
   const w=x?1:.955,back=[[r-.001,H+.0005],[r-.0022,H-.004],[r-.0026,by],[r*.985*w,by-.045]].reverse().map(q=>new THREE.Vector2(...q)),sh=add(LG(back,44,Hp-an-sp/2,sp),pl1,x,0,z,G);sh.castShadow=false;
   const dir=x?[-Math.sign(x)*.94,-Math.sign(z)*.34]:[0,-Math.sign(z)],da=Math.atan2(dir[1],dir[0]),gap=.95;
   const lo=[[r*.93*w,by-.15],[r*.96*w,by-.09],[r*.985*w,by-.039]].map(q=>new THREE.Vector2(...q)),sv=add(LG(lo,44,Hp-da+gap,Math.PI*2-gap*2),pl1,x,0,z,G);sv.castShadow=false;
   const hi=add(LG([new THREE.Vector2(r*.965*w,by-.062),new THREE.Vector2(r*.985*w,by-.039)],16,Hp-da-gap,gap*2),pl1,x,0,z,G);hi.castShadow=false;
   // trench: a gutter that slopes away towards the middle of the table
   const v=[],c=[],I=[],ns=90,nt=40,R2=r*.94*w,cw=.036,cd=.026;for(let i=0;i<=ns;i++)for(let k=0;k<=nt;k++){const q=-R2+(R2+.2)*i/ns,half=q<0?Math.sqrt(Math.max(1e-6,R2*R2-q*q)):R2,t=(k/nt*2-1)*half,q0=-R2+cw+.006,e=Math.min(1,(q<q0?Math.hypot(q-q0,t):Math.abs(t))/cw),dp=cd*Math.sqrt(1-e*e);v.push(x+dir[0]*q-dir[1]*t,by-.082-(q+R2)*.2-dp+Math.max(0,(Math.abs(t)-cw)/R2)*.012,z+dir[1]*q+dir[0]*t);const f=(1-.97*Math.min(1,Math.max(0,(q-.15*R2)/(R2*.95))))*(1-.7*dp/cd)*.5;c.push(f,f,f)}for(let i=0;i<ns;i++)for(let k=0;k<nt;k++){const o=i*(nt+1)+k;I.push(o,o+1,o+nt+1,o+1,o+nt+2,o+nt+1)}const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(v,3));ge.setAttribute('color',new THREE.Float32BufferAttribute(c,3));ge.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(v.length/3*2),2));ge.setIndex(I);ge.computeVertexNormals();const tm=new THREE.Mesh(ge,tr1);tm.userData.keep=1;G.add(tm);
   // flat lip on the rail with rounded ends
   const o=new THREE.Shape(),r0=r-.0015,r1=r+.0135,a0=-sp/2,a1=sp/2,rm=(r0+r1)/2,rh=(r1-r0)/2;o.absarc(0,0,r1,a0,a1,false);o.absarc(Math.cos(a1)*rm,Math.sin(a1)*rm,rh,a1,a1+Math.PI,false);o.absarc(0,0,r0,a1,a0,true);o.absarc(Math.cos(a0)*rm,Math.sin(a0)*rm,rh,a0+Math.PI,a0+Math.PI*2,false);
   const l=add(new THREE.ExtrudeGeometry(o,{depth:.0022,bevelSize:.0016,bevelThickness:.0016,bevelOffset:-.0016,bevelSegments:4,curveSegments:40}),lp1,x,H+.0035,z,G);l.rotation.set(-Hp,0,-an)}
  // the table's own shadow. The room's general light casts none, so the floor under the table is darkened directly, at every graphics level
  {const X=L+.7,Z=W+.7,t=tx(cv(512,320,(c,w,h)=>{c.clearRect(0,0,w,h);const im=c.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=Math.abs((i+.5)/w-.5)*X-(L/2-.1),z=Math.abs((j+.5)/h-.5)*Z-(W/2-.1),d=Math.hypot(Math.max(x,0),Math.max(z,0))+Math.min(Math.max(x,z),0);const f=Math.min(1,Math.max(0,(.30-d)/.46)),o=j*w+i<<2;let a=f*f*(3-2*f)*.8;for(const sx of[-1,1])for(const sz of[-1,1]){const e=Math.hypot(((i+.5)/w-.5)*X-sx*(L/2-.11),((j+.5)/h-.5)*Z-sz*(W/2-.11));a=Math.max(a,a+(1-a)*.55*Math.max(0,1-e/.15))}im.data[o]=18;im.data[o+1]=9;im.data[o+2]=4;im.data[o+3]=a*255}c.putImageData(im,0,0)})),m=new THREE.Mesh(new THREE.PlaneGeometry(X,Z),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));m.rotation.x=-Hp;m.position.y=.004;m.renderOrder=1;m.userData.keep=1;G.add(m);
   // cue cases: a black one with metal ends, a tan leather one and a short tube
   const cs=(x,z,a,len,w2,h2,col,trim,k2)=>{const C=new THREE.Group();C.position.set(x,0,z);C.rotation.y=a;G.add(C);const mt=M(col,.55),tm=M(trim,.35,.6);rbox(len,h2,w2,.012,mt,0,h2/2+.004,0,C);for(const s of[-1,1])rbox(.05,h2+.004,w2+.004,.012,tm,s*(len/2-.022),h2/2+.004,0,C);box(len-.1,.003,w2+.002,M('#0a0a0a',.6),0,h2*.56,0,C);for(const s of[-1,1]){rbox(.035,.03,.006,.002,tm,s*len*.27,h2*.56,w2/2+.003,C)}const hd=add(TG(.045,.007,8,20,Math.PI),M(k2,.5),0,h2*.45,w2/2+.004,C);hd.rotation.x=Hp*.9;hd.scale.y=.6};
   cs(-.12,.2,.06,1.5,.115,.075,'#17171a','#b9bcc2','#111');cs(.1,-.02,-.05,1.24,.13,.085,'#7a4a22','#c79a45','#4a2a12');
   const tb=new THREE.Group();tb.position.set(.02,0,-.27);tb.rotation.y=.12;G.add(tb);const c1=add(CG(.045,.045,.84,24),M('#1f3a52',.6),0,.049,0,tb);c1.rotation.z=Hp;for(const s of[-1,1]){const e=add(CG(.047,.047,.06,24),M('#0d0d0f',.4),s*.4,.049,0,tb);e.rotation.z=Hp}}
  // baulk line and spots
  const ln=M('#f1f3ee',.9);box(.0035,.0006,pw-.01,ln,-pl/2+pl/5,by+.0006,0,G).castShadow=false;const sp=cyl(.005,.005,.0008,M('#111'),pl/4,by+.0006,0,G);
  // body
  for(const q of[-1,1]){for(const k of[-1,1])box((L-.07)/2-.075,.34,.018,mahog,k*((L-.07)/4+.0375),H-.225,q*(W/2-.044),G);box(.15,.14,.018,mahog,0,H-.325,q*(W/2-.044),G);box(.17,.2,.003,mahog,0,H-.155,q*(W/2-.0335),G);box(.018,.34,W-.1,mahog,q*(L/2-.044),H-.225,0,G);rbox(L-.05,.035,.012,.005,mahogV,0,H-.07,q*(W/2-.031),G);rbox(.022,.035,W-.05,.008,mahogV,q*(L/2-.036),H-.07,0,G)}rbox(L-.03,.035,W-.03,.01,mahogV,0,H-.39,0,G);
  for(const sx of[-1,1])for(const sz of[-1,1]){rbox(.16,.32,.022,.008,mahogV,sx*(L/2-.1),H-.22,sz*(W/2-.031),G);rbox(.022,.32,.16,.008,mahogV,sx*(L/2-.031),H-.22,sz*(W/2-.1),G);lathe([[0,0],[.068,0],[.076,.02],[.076,.05],[.056,.07],[.068,.11],[.082,.18],[.075,.25],[.056,.29],[.062,.31],[.077,.33],[.077,.37],[.064,.39],[.06,.42],[.06,.46]],M('#24100a',.3),sx*(L/2-.11),0,sz*(W/2-.11),G);rbox(.05,.14,.004,.002,M('#1a0c07',.25),sx*(L/2-.1),H-.2,sz*(W/2-.034),G)}
  // ball return tray on the end
  const ex=L/2-.034;rbox(.012,.15,.56,.005,black,ex,H-.21,0,G);rbox(.004,.118,.52,.002,M('#050505',.9),ex+.006,H-.21,0,G);for(const[yy,hh]of[[H-.137,.014],[H-.283,.014]])rbox(.03,hh,.58,.004,brass,ex+.004,yy,0,G);for(const sz of[-1,1])rbox(.03,.16,.014,.004,brass,ex+.004,H-.21,sz*.283,G);
  const tray=new THREE.Group();tray.position.set(ex+.012,H-.276+.0254,-.232);G.add(tray);g.userData.tray=tray;
  rbox(.06,.045,.004,.002,M('#d9d2bd',.3,.6),-.75,H-.19,W/2-.033,G);
  const balls=new THREE.Group();G.add(balls);
  g.userData.balls=balls;g.userData.table=G}
 // the light bar over it: three bulbs, hung from the roof on long wires
 {const y=1.86,lamp=g.userData.lamp=new THREE.Group(),sp=g.userData.spots=[],col=['#ff3fa4','#19e3ff','#ffe14a'],bar=cyl(.022,.022,1.6,M('#15151c',.3,.7),T.x,y,T.z,lamp);bar.rotation.z=Math.PI/2;g.add(lamp);
  for(const s of[-1,1])cyl(.006,.006,6.2,black,T.x+s*.55,y+3.1,T.z,lamp,6);
  [-1,0,1].forEach((s,i)=>{const x=T.x+s*.5;add(LG([[.05,.17],[.07,.165],[.2,0],[.196,0],[.066,.158]].map(q=>new THREE.Vector2(...q)),28),new THREE.MeshStandardMaterial({color:col[i],emissive:col[i],emissiveIntensity:.55,roughness:.4,side:THREE.DoubleSide}),x,y-.23,T.z,lamp).castShadow=false;
   const b=add(SG(.035,14,10),new THREE.MeshBasicMaterial({color:new THREE.Color(3,2.5,1.7)}),x,y-.2,T.z,lamp);b.castShadow=false;
   const l=new THREE.SpotLight('#ffe9c4',3.4,4.2,1.12,.6,1.7);l.position.set(x,y-.25,T.z);l.target.position.set(x,0,T.z);l.castShadow=true;l.shadow.mapSize.set(512,512);l.shadow.bias=-.0006;l.shadow.normalBias=.012;l.shadow.radius=5;g.add(l,l.target);sp.push(l)})}
 return g}

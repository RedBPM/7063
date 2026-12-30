// Cover Charge, the game itself: a small world of its own, drawn onto the machine's screen. Everybody watching runs the same fight from
// the same starting numbers; what each player hits is told to the others.
import {THREE,canvas,texture} from '../../world/kit.js';
import {crook,KIND,thing,THROWN} from './crooks.js';
import {BOSS} from './bosses.js';
import {LEVELS} from './levels.js';
import * as B from '../../engine/blips.js';
export {LEVELS};
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,ez=v=>{v=cl(v);return v*v*(3-2*v)},V=(x,y,z)=>new THREE.Vector3(x,y,z),hash=n=>{const x=Math.sin(n*12.9898+4.1)*43758.5453;return x-Math.floor(x)};
export const W=1024,HH=620,TRAVEL=2.6;
const glowT=()=>texture(canvas(64,64,q=>{const e=q.createRadialGradient(32,32,1,32,32,31);e.addColorStop(0,'#fff');e.addColorStop(.35,'#ffffffb0');e.addColorStop(1,'#fff0');q.fillStyle=e;q.fillRect(0,0,64,64)}));
export class Cover{
 constructor(){const s=this.sc=new THREE.Scene();this.cam=new THREE.PerspectiveCamera(50,W/HH,.1,200);this.hemi=new THREE.HemisphereLight('#fff','#444',2.7);this.sun=new THREE.DirectionalLight('#fff',2.6);this.sun.position.set(6,14,8);s.add(this.hemi,this.sun,this.sun.target);s.fog=new THREE.Fog('#000',10,80);this.lv=-1;this.st=0;this.T=0;this.L=[];this.es=[];this.shots=[];this.fx=[];this.ev=[];this.ev2=[];this.ray=new THREE.Raycaster();this.dip=0;this.shake=0;this.pan=0;
  const t=glowT();this.fl=[];for(let i=0;i<40;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,fog:false}));m.visible=false;s.add(m);this.fl.push(m)}
  this.rings=[];for(let i=0;i<8;i++){const m=new THREE.Mesh(new THREE.RingGeometry(.82,1,28),new THREE.MeshBasicMaterial({color:'#ff2a2a',transparent:true,depthTest:false,toneMapped:false,fog:false}));m.renderOrder=9;m.visible=false;s.add(m);this.rings.push(m)}
  // the big target drawn round the bit of a boss that can be hurt
  {const k=this.mark=new THREE.Group(),mt=f=>new THREE.MeshBasicMaterial({map:texture(canvas(256,256,f)),transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false}),a=new THREE.Mesh(new THREE.PlaneGeometry(1.3,1.3),mt(c=>{for(const[w,q]of[[30,'#1a0508'],[17,'#ffe14a']]){c.strokeStyle=q;c.lineWidth=w;c.lineCap='round';for(let i=0;i<4;i++){c.save();c.translate(128,128);c.rotate(i*1.5708);c.beginPath();c.moveTo(-108,-52);c.lineTo(-108,-108);c.lineTo(-52,-108);c.stroke();c.restore()}}})),z=new THREE.Mesh(new THREE.PlaneGeometry(.42,.42),mt(c=>{c.beginPath();c.moveTo(128,226);c.lineTo(28,96);c.lineTo(88,96);c.lineTo(88,26);c.lineTo(168,26);c.lineTo(168,96);c.lineTo(228,96);c.closePath();c.lineWidth=26;c.lineJoin='round';c.strokeStyle='#1a0508';c.stroke();c.fillStyle='#ffe14a';c.fill()}));a.renderOrder=z.renderOrder=8;k.add(a,z);k.visible=false;s.add(k)}
  // what you crouch behind
  this.front=new THREE.Group();this.cam.add(this.front);s.add(this.cam);const tx=texture(canvas(512,128,(c,w,h)=>{c.fillStyle='#8a5a2c';c.fillRect(0,0,w,h);for(let i=0;i<3;i++){c.fillStyle=['#a06c38','#94622f','#a8743e'][i];c.fillRect(0,i*43+2,w,39)}c.fillStyle='#5a3818';for(const x of[0,w/2-14,w-28])c.fillRect(x,0,28,h)}));const f=new THREE.Mesh(new THREE.BoxGeometry(3.4,.8,.2),new THREE.MeshLambertMaterial({map:tx,fog:false}));f.position.set(0,-1.35,-1.5);this.front.add(f);this.fm=f}
 world(lv){if(!this.L[lv]){const g=this.L[lv]=LEVELS[lv].build();this.sc.add(g);g.updateMatrixWorld(true)}this.L.forEach((g,i)=>{if(g)g.visible=i===lv});const l=LEVELS[lv];this.sc.background=new THREE.Color(l.sky);this.sc.fog.color.set(l.sky);this.sc.fog.near=l.fog[0];this.sc.fog.far=l.fog[1];this.hemi.color.set(l.hemi[0]);this.hemi.groundColor.set(l.hemi[1]);this.sun.color.set(l.sun);return this.L[lv]}
 // go to a stop. np: how many are playing. seed: makes everybody's fight the same
 stop(lv,st,np,seed,at=-TRAVEL){const same=this.lv===lv&&this.S,cut=LEVELS[lv].stops[st].cut,from=same&&st>0&&!cut?[this.S.p,this.S.to]:null;for(const e of this.es)this.sc.remove(e.o.g);if(this.boss){this.sc.remove(this.boss.o.g);this.boss=null}for(const s of this.shots)if(s.m)this.sc.remove(s.m);this.es=[];this.shots=[];for(const r of this.rings)r.visible=false;this.mark.visible=false;this.lv=lv;this.st=st;this.np=np;this.seed=seed;this.world(lv);const S=this.S=LEVELS[lv].stops[st];this.from=from||[S.at||[S.p[0],S.p[1]+2.2,S.p[2]+6],S.to];this.T=at;this.done=false;this.pn=0;this.t0=S.time;
  this.list=S.w.filter(w=>(w[7]||1)<=np);if(S.boss){const D=BOSS[S.boss],o=D.make(),hp=D.hp*(np>1?1.55:1);o.g.position.set(...D.at);this.sc.add(o.g);this.boss={o,D,name:D.name,hp,max:hp,f:1,cut0:1,stage:0,n:0,t:0,hit:0,dead:0,aim:null,tip:D.go,kind:S.boss};this.bossStage()}}
 rnd(a,b=0){return hash(this.seed%9973+a*37.7+b*131.3+this.lv*511+this.st*77)}
 mk(i){const w=this.list[i],k=w[1],o=crook(k,this.lv,i),T=KIND[k],e={i,k,T,o,w,hp:T.hp,t:0,ph:'in',n:0,dead:0,y:w[5]||0,x:w[2],z:w[3],how:w[4],fx:w[6]||0,hurt:0};this.sc.add(o.g);this.es.push(e);this.put(e,0);return e}
 // where they are and what their arms and legs are doing
 put(e,dt){const o=e.o,g=o.g,T=e.T;let x=e.x,y=e.y,z=e.z,cr=0,run=0,face=null;const inT=e.how==='run'?99:e.how==='side'?.9:.42;
  if(e.how==='run'){const d=e.fx-e.x,v=4.6*(e.k==='h'?.5:1);x=e.x+Math.sign(d)*Math.min(Math.abs(d),e.t*v);run=1;face=Math.sign(d)*1.5708;if(e.t*v>=Math.abs(d))e.gone=true}
  else if(e.how==='side'){const k=ez(e.t/inT);x=e.fx+(e.x-e.fx)*k;run=k<1?1:0;if(run)face=Math.sign(e.x-e.fx)*1.2}
  else cr=1-ez(e.t/inT);
  if(e.ph==='rest'&&e.how!=='run'){const k=ez(Math.min(e.pt/.28,(e.T.rest-e.pt)/.28));if(e.how==='side')cr=k*.35;else cr=k}
  if(e.dead){const k=e.dead;g.position.set(x+e.kx*k*1.4,y+(e.how==='run'?0:0)-(cr?.0:0)+Math.max(-1.6,1.9*k-5.2*k*k)*(e.ky||1),z-k*1.1);o.inn.rotation.set(-k*3.1*e.kz,k*e.kx*6,0);g.visible=k<.75;const s=(T.big||1)*(1-ez((k-.5)/.25));g.scale.setScalar(Math.max(.01,s));return}
  const top=e.how==='top';e.sy=top?Math.max(.02,1-cr):1;g.scale.set(T.big||1,(T.big||1)*e.sy,T.big||1);g.position.set(x,top?y:y-cr*1.25*(T.big||1),z);const c=this.cam.position,a=Math.atan2(c.x-x,c.z-z);g.rotation.y=face??a;o.g.visible=true;
  const w=Math.sin(e.t*13)*run;o.ll.rotation.x=w*.9;o.lr.rotation.x=-w*.9;const aim=e.ph==='aim'?ez(e.pt/.35):0;o.al.rotation.x=run?-w*.8:-aim*1.35;o.al.rotation.z=aim*.35;o.ar.rotation.x=run?w*.8:T.lob?-aim*2.7+(e.fling?e.fling*2.4:0):-.35-aim*1.12-(e.kick||0)*.5;o.inn.position.y=run?Math.abs(w)*.06:Math.sin(e.t*3+e.i)*.012;o.inn.rotation.x=e.hurt>0?-e.hurt*.6:0;o.head.rotation.y=run?0:Math.sin(e.t*2+e.i)*.12;e.kick=Math.max(0,(e.kick||0)-dt*7);e.hurt=Math.max(0,e.hurt-dt*5);e.fling=Math.max(0,(e.fling||0)-dt*4)}
 spark(x,y,z,s,c,life=.12,vx=0,vy=0,vz=0){const m=this.fl.find(q=>!q.visible);if(!m)return;m.visible=true;m.position.set(x,y,z);m.scale.setScalar(s);m.material.color.set(c);m.material.opacity=1;this.fx.push({m,t:0,life,s,v:[vx,vy,vz]})}
 // an enemy lets fly. who: which player it is meant for. real: whether it will hit them if they are out of cover when it lands
 threat(x,y,z,who,real,wait,k='shot'){const s={x,y,z,who,real,t:0,wait,k,ring:null};if(real){s.ring=this.rings.find(r=>!r.visible)||null;if(s.ring)s.ring.visible=true}this.shots.push(s)}
 muzzle(e){const g=e.o.g,p=V(-.27,.95,.85).multiplyScalar(e.T.big||1).applyAxisAngle(V(0,1,0),g.rotation.y);return[g.position.x+p.x,g.position.y+p.y+.25,g.position.z+p.z]}
 // d: seconds. up: [is the blue player out of cover, is the red player]
 step(d,up){this.ev=this.ev2;this.ev2=[];if(!this.S)return this.ev;const T0=this.T;this.T+=d;const T=this.T,S=this.S;
  // the camera
  const k=T<0?ez(1+T/TRAVEL):1,a=this.from,mx=(u,v)=>u+(v-u)*k,any=T<0||up.some(Boolean);this.dip+=((any?0:1)-this.dip)*(1-Math.exp(-d*13));this.shake=Math.max(0,this.shake-d*2.6);const q=this.shake*this.shake*.12,bob=T<0?Math.sin(T*11)*.045:0;this.cam.position.set(mx(a[0][0],S.p[0])+Math.sin(T*71)*q,mx(a[0][1],S.p[1])-this.dip*.62+bob+Math.cos(T*83)*q,mx(a[0][2],S.p[2]));this.cam.lookAt(mx(a[1][0],S.to[0]),mx(a[1][1],S.to[1])-this.dip*.35,mx(a[1][2],S.to[2]));this.front.position.y=-.6+this.dip*1.02;this.front.visible=this.dip>.02;this.L[this.lv]?.userData.tick?.(T);
  if(T0<0&&T>=0)this.ev.push({k:'action'});
  if(T>=0){for(const w of this.list){const i=this.list.indexOf(w);if(T>=w[0]&&!this.es.some(e=>e.i===i)){if(!(this.boss&&this.boss.dead))this.mk(i)}}}
  for(const e of this.es){if(e.dead){e.dead+=d;if(e.dead>.8&&!e.off){e.off=true;this.sc.remove(e.o.g)}if(!e.off)this.put(e,d);continue}e.t+=d;const st=e.how==='side'?.9:.42;
   if(e.how!=='run'&&e.t>st){if(e.ph==='in'){e.ph='aim';e.pt=0}else e.pt+=d;if(e.ph==='aim'&&e.pt>=e.T.aim){const n=e.n++,who=this.np>1?(e.i+n)%2:0,real=this.rnd(e.i,n)<e.T.acc*(this.np>1?1:.9)*(n?1:.55);
      if(e.T.lob){e.fling=1;const p=e.o.g.position;this.lob(p.x,p.y+1.9,p.z,who);this.ev.push({k:'throw',x:p.x,z:p.z})}else{const m=this.muzzle(e);if(e.T.burst){e.b=(e.b||0)+1;this.spark(...m,.75,'#ffd98a',.07);this.threat(...m,who,real&&e.b===e.T.burst,.5);if(e.b<e.T.burst){e.pt=e.T.aim-.13;e.n--}else e.b=0}else{this.spark(...m,.6,'#ffe9a8',.08);this.threat(...m,who,real,.55)}e.kick=1;this.ev.push({k:'bang',x:m[0],z:m[2],big:e.T.burst})}
      if(!e.b){e.ph='rest';e.pt=0}}
    else if(e.ph==='rest'&&e.pt>=e.T.rest){e.ph='aim';e.pt=0}}
   if(e.t>34)e.gone=true;this.put(e,d);if(e.gone){e.dead=.8;e.off=true;this.sc.remove(e.o.g)}}
  if(this.boss)this.bossStep(d);
  for(const s of this.shots){s.t+=d;const u=s.t/s.wait;if(s.k==='lob'){const c=this.cam.position,k=cl(u),x=s.x+(c.x+(s.who?.5:-.5)*(this.np>1?1:0)-s.x)*k,z=s.z+(c.z-.6-s.z)*k,y=s.y+(1.5-s.y)*k+Math.sin(k*3.14)*2.1;s.m.position.set(x,y,z);s.m.rotation.set(s.t*9,s.t*4,0);s.p=[x,y,z]}
   if(s.ring){const r=s.ring,p=s.p||[s.x,s.y,s.z],D=this.cam.position.distanceTo(V(...p));r.position.set(...p);r.quaternion.copy(this.cam.quaternion);r.scale.setScalar(Math.max(.05,(1-u)*.11*D+.012*D));r.material.opacity=.5+.5*Math.sin(s.t*40)}
   if(u>=1&&!s.end){s.end=true;if(s.real){this.ev.push({k:'land',who:s.who,lob:s.k==='lob'})}else this.ev.push({k:'whizz'})}}
  this.shots=this.shots.filter(s=>{if(!s.end)return true;if(s.ring)s.ring.visible=false;if(s.m)this.sc.remove(s.m);return false});
  for(const f of this.fx){f.t+=d;f.m.position.x+=f.v[0]*d;f.m.position.y+=(f.v[1]-=9*d*(f.v[1]?1:0))*d;f.m.position.z+=f.v[2]*d;const u=f.t/f.life;f.m.material.opacity=1-u;f.m.scale.setScalar(f.s*(1+u*.6));if(u>=1)f.m.visible=false}this.fx=this.fx.filter(f=>f.t<f.life);
  if(!this.done&&T>1&&(this.boss?this.boss.dead>1.8:T>this.list.at(-1)[0]+.1&&this.es.length>=this.list.length&&this.es.every(e=>e.dead))){this.done=true;this.ev.push({k:'clear'})}return this.ev}
 lob(x,y,z,who,k=THROWN[this.lv]){const m=thing(k);this.sc.add(m);this.threat(x,y,z,who,true,1.75,'lob');const s=this.shots.at(-1);s.m=m;s.p=[x,y,z];s.id='p'+(this.pn=(this.pn||0)+1)}
 // how much of the boss is left, and which pieces have gone
 bossStage(){const b=this.boss,L=b.D.cuts;b.f=cl(b.hp/b.max);const n=L.filter(q=>b.f<=q).length,more=n>b.stage;b.stage=n;b.cut0=n?L[n-1]:1;return more}
 bossStep(d){const b=this.boss,g=b.o.g;if(b.dead){b.dead+=d;this.mark.visible=false;if(b.D.die)b.D.die(this,b,d);else{g.rotation.z=Math.min(1.1,b.dead*b.dead*.5);g.position.y-=d*.25}if(b.dead<2.4&&Math.random()<.5)this.spark(g.position.x+(Math.random()-.5)*3,g.position.y+Math.random()*3.4,g.position.z+1,1.6+Math.random()*1.6,['#ffb02a','#ff5a1a','#fff3c0'][Math.random()*3|0],.3);return}if(this.T<0)return;b.t+=d;b.hit=Math.max(0,b.hit-d*6);b.D.step(this,b,d);
  // the target round whatever can be hurt
  const a=b.aim,m=this.mark;m.visible=!!a&&!this.boss.dead;if(a){g.updateMatrixWorld(true);m.position.copy(g.localToWorld(V(...a.mark.slice(0,3))));m.quaternion.copy(this.cam.quaternion);m.scale.setScalar(a.mark[3]*(1+.09*Math.sin(b.t*9)));m.children[1].position.y=.86+.10*Math.abs(Math.sin(b.t*5))}}
 // where a player's gun is pointing: x and y from -1 to 1 on the screen. Says what it hit
 fire(x,y){this.ray.setFromCamera({x,y},this.cam);const R=this.ray.ray;let far=90;this.ray.far=90;const w=this.L[this.lv];const h=this.ray.intersectObject(w,true).find(q=>!q.object.isSprite&&q.distance<100);let at=null;if(h){far=h.distance;at=h.point}
  const ball=(p,r)=>{const v=p.clone().sub(R.origin),t=v.dot(R.direction);if(t<0)return 1e9;const d2=v.lengthSq()-t*t;return d2>r*r?1e9:t-Math.sqrt(r*r-d2)};let best=null;const on=(t,o)=>{if(t<far+.05&&(!best||t<best.t))best={t,...o}};
  for(const s of this.shots)if(s.k==='lob'&&!s.end)on(ball(V(...s.p),.42),{shot:s});
  for(const e of this.es){if(e.dead)continue;const g=e.o.g.position,b=e.T.big||1,k=b*(e.sy??1);on(ball(V(g.x,g.y+1.60*k,g.z),.235*b)-.02,{e,head:1});for(const q of[.35,.75,1.1])on(ball(V(g.x,g.y+q*k,g.z),(q<.5?.22:.30)*b),{e})}
  // the boss: anywhere inside the target counts, whatever else is round it. The rest of them just clangs
  const B_=this.boss;if(B_&&!B_.dead&&this.T>=0){const g=B_.o.g,a=B_.aim;g.updateMatrixWorld(true);const P=(x,y,z)=>g.localToWorld(V(x,y,z));let t=1e9;if(a?.box){const[x,y,z,w,h]=a.box,o=P(x,y,z),n=V(0,0,1).transformDirection(g.matrixWorld),k=o.clone().sub(R.origin).dot(n)/R.direction.dot(n);if(k>0){const q=g.worldToLocal(R.origin.clone().addScaledVector(R.direction,k));if(Math.abs(q.x-x)<w/2&&Math.abs(q.y-y)<h/2)t=k}}for(const[x,y,z,r]of a?.balls||[])t=Math.min(t,ball(P(x,y,z),r));
   if(t<far+.3)best={t:Math.min(t,best&&(best.shot||best.e)?1e9:t),boss:1,ok:1,...(best&&(best.shot||best.e)&&best.t<t?best:{})};else this.ray.intersectObject(g,true).some(q=>!q.object.isSprite&&q.object.visible&&(on(q.distance,{boss:1}),true))}
  const p=R.origin.clone().addScaledVector(R.direction,best?best.t:far);if(!best){if(at){this.spark(p.x,p.y,p.z,.28,'#ffe9b0',.1);for(let i=0;i<3;i++)this.spark(p.x,p.y,p.z,.09,'#ffcf7a',.25,(Math.random()-.5)*3,Math.random()*3,(Math.random()-.5)*3+1)}return{k:'miss'}}
  if(best.shot){best.shot.end=true;best.shot.real=false;this.spark(p.x,p.y,p.z,1.8,'#ff9a2a',.22);for(let i=0;i<5;i++)this.spark(p.x,p.y,p.z,.3,'#ffd23f',.4,(Math.random()-.5)*7,Math.random()*5,(Math.random()-.5)*7);return{k:'shot',pts:150,id:best.shot.id}}
  if(best.boss){if(best.ok){B_.hit=1;this.spark(p.x,p.y,p.z,.7,'#fff',.12);for(let i=0;i<4;i++)this.spark(p.x,p.y,p.z,.16,'#ffd23f',.3,(Math.random()-.5)*5,Math.random()*4,2);return{k:'boss',pts:120}}this.spark(p.x,p.y,p.z,.35,'#a8c0ff',.1);return{k:'clang',wait:!B_.aim}}
  const e=best.e;this.spark(p.x,p.y,p.z+.1,.5,'#fff',.1);return{k:'hit',i:e.i,head:best.head||0,pts:Math.round(e.T.pts*(e.hp>1?.2:1)*(best.head?2:1)),dmg:best.head?2:1}}
 // somebody (you, or the other player) has hit number i
 hurt(i,dmg){const e=this.es.find(q=>q.i===i);if(!e){const w=this.list[i];if(w)this.es.push({i,dead:1,off:true,T:KIND[w[1]],o:{g:new THREE.Group()}});return null}if(e.dead)return null;e.hp-=dmg;e.hurt=1;if(e.hp>0)return{e};e.dead=.001;e.kx=(hash(i+3)-.5)*2;e.kz=hash(i+9)<.75?1:-1;e.ky=e.how==='up'?.8:1;for(const s of this.shots)if(s.k==='shot'&&Math.hypot(s.x-e.o.g.position.x,s.z-e.o.g.position.z)<1.3)s.real=false,s.ring&&(s.ring.visible=false);return{e,dead:true}}
 hurtBoss(n){const b=this.boss;if(!b||b.dead)return false;b.hp-=n;const more=this.bossStage();if(more&&b.hp>0){this.shake=.7;const p=b.o.g.position;for(let i=0;i<9;i++)this.spark(p.x+(Math.random()-.5)*2,p.y+2+Math.random(),p.z+1,.5+Math.random(),['#ffd23f','#ff8a2a','#fff'][i%3],.4,(Math.random()-.5)*8,Math.random()*6,3);this.ev2.push({k:'piece',x:p.x,z:p.z})}if(b.hp<=0){b.dead=.001;for(const s of this.shots)s.real=false;for(const e of this.es)if(!e.dead){e.dead=.001;e.kx=1;e.kz=1}return true}return false}
}
// ---------- the tune: a bass line, a beat and a few notes, made up as it goes along from fixed patterns. Goes out through Music
const _=null,BPM=[138,126,150,132,144],ROOT=[[0,0,-4,-4,3,3,-2,-2],[0,0,5,5,3,3,7,7],[0,0,0,0,5,5,7,7],[0,0,7,7,0,0,5,7],[0,0,1,1,-2,-2,3,1]],
 BASS=[[0,0,_,0,12,_,0,0,_,0,0,_,10,_,7,5],[0,_,0,12,_,0,7,_,0,_,10,12,_,7,5,3],[0,_,7,0,12,_,7,0,0,_,7,0,12,_,10,7],[0,_,_,_,7,_,_,_,0,_,_,_,7,_,4,2],[0,_,_,0,_,_,3,_,0,_,_,0,6,_,5,3]],
 CHORD=[[0,3,7,12],[0,3,7,10],[0,4,7,10],[0,4,7,12],[0,3,6,10]],
 TUNE=[[19,_,_,17,_,15,_,_,12,_,15,_,17,_,19,_],[12,_,15,_,19,17,_,15,_,12,_,10,12,_,_,_],[12,_,16,19,_,21,19,_,16,_,12,_,14,_,16,_],[19,18,19,_,16,_,12,_,14,13,14,_,11,_,7,_],[12,_,_,15,_,_,18,_,17,_,15,_,12,_,_,_]],
 TUNE2=[0,0,[24,_,21,19,_,16,_,19,21,_,19,_,16,14,12,_],[12,_,14,_,16,_,17,_,19,_,21,_,19,_,_,_],[19,_,18,_,15,_,12,_,_,_,10,_,12,_,15,_]];
export class Tune{constructor(A){this.A=A;this.n=0;this.at=0}
 step(vol,lv,boss){const c=this.A.ctx();if(!c||c.state!=='running')return;if(!this.g){this.g=c.createGain();this.g.gain.value=0;this.g.connect(this.A.musOut())}this.g.gain.setTargetAtTime(vol,c.currentTime,.15);if(vol<.004){this.at=0;return}const beat=60/((boss?18:0)+BPM[lv])/4;if(this.at<c.currentTime)this.at=c.currentTime+.05;while(this.at<c.currentTime+.22){this.note(c,this.n++,this.at,beat,lv,boss);this.at+=beat}}
 o(c,f,t,l,g,w,cut){const o=c.createOscillator(),v=c.createGain(),k=c.createBiquadFilter();o.type=w;o.frequency.value=f;k.type='lowpass';k.frequency.value=cut;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.006);v.gain.exponentialRampToValueAtTime(.001,t+l);o.connect(k);k.connect(v);v.connect(this.g);o.start(t);o.stop(t+l+.02)}
 h(c,t,l,g,f){if(!this.nb){this.nb=c.createBuffer(1,c.sampleRate*.3,c.sampleRate);const d=this.nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=c.createBufferSource(),v=c.createGain(),k=c.createBiquadFilter();s.buffer=this.nb;k.type='highpass';k.frequency.value=f;v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.001,t+l);s.connect(k);k.connect(v);v.connect(this.g);s.start(t);s.stop(t+l)}
 note(c,n,t,b,lv,boss){const s=n%16,bar=(n/16|0)%8,root=ROOT[lv][bar]+(boss?1:0),F=k=>55*2**((k+root)/12);
  const bass=BASS[lv][s];if(bass!=null)this.o(c,F(bass),t,b*1.5,.34,'sawtooth',520+(boss?400:0));
  if(s%4===0){this.o(c,s%8===0?62:55,t,.13,.75,'sine',900)}if(s%8===4)this.h(c,t,.16,.28,1400);if(s%2===1||boss)this.h(c,t,.035,.09,7000);
  if(lv===2)this.h(c,t,s%4===0?.09:.05,s%4===0?.2:s%4===2?.13:.07,2600);const ch=CHORD[lv];if([0,3,6,10].includes(s)&&bar%2===0)for(const k of ch.slice(0,3))this.o(c,F(k+24),t,b*1.7,.055,'square',1800);
  const mel=(bar%2&&TUNE2[lv]||TUNE[lv])[s];if(mel!=null&&bar>3)this.o(c,F(mel+24),t,b*1.8,.085,'sawtooth',2600)}}

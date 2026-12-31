// Air hockey. Each player's own computer looks after the puck while it is on their half, and hands it over as it crosses the middle, so
// your own hits are always spot on, however slow the link is.
// What happens in the other half is never guessed. Whoever has the puck sends a diary (every hit and bounce, with the time), and everybody
// else plays it back a moment behind. The gap that leaves, between the puck going over the middle and the first news of it, is filled by
// letting it glide on a little slower than it really went, so that it reaches the other mallet just as the news of the hit arrives.
import {THREE,canvas,texture} from '../../world/kit.js';
import * as B from '../../engine/blips.js';
import * as A from '../../engine/audio.js';
const L=2.3,D=1.16,TOP=.80,PR=.048,MR=.066,GOAL=.19,WIN=7,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),COL=['#19e3ff','#ff3fa4'],nm=n=>String(n||'Somebody').slice(0,12);
let sa;const sideArt=()=>sa??=new THREE.MeshStandardMaterial({roughness:.5,emissive:'#fff',emissiveIntensity:.45,...(t=>({map:t,emissiveMap:t}))(texture(canvas(1200,110,(c,w,h)=>{const q=c.createLinearGradient(0,0,w,0);q.addColorStop(0,COL[0]);q.addColorStop(.5,'#6a35d8');q.addColorStop(1,COL[1]);c.fillStyle=q;c.fillRect(0,0,w,h);c.lineWidth=7;c.lineCap='round';for(let i=0;i<22;i++){c.strokeStyle=['#ffe14a','#fff','#3dff9a'][i%3];const x=i*56+20,y=30+(i*37)%50;c.beginPath();if(i%2){c.moveTo(x-14,y);c.lineTo(x-4,y-12);c.lineTo(x+5,y+10);c.lineTo(x+15,y-4)}else c.arc(x,y,9,0,7);c.stroke()}})))});
export function hockey(p,mx,mz){
 const g=new THREE.Group();g.position.set(mx,0,mz);p.group.add(g);const bx=(w,h,d,t,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof t==='string'?p.mat(t,.4):t);o.position.set(x,y,z);g.add(o);return o};
 // ---- the table
 bx(L+.24,.24,D+.24,'#1b1550',0,.64,0);for(const x of[-.85,.85])for(const z of[-.4,.4])bx(.13,.52,.13,'#2a2470',x,.26,z);const top=new THREE.Mesh(new THREE.PlaneGeometry(L,D),new THREE.MeshStandardMaterial({roughness:.15,emissive:'#fff',emissiveIntensity:.5,...(t=>({map:t,emissiveMap:t}))(texture(canvas(1380,696,(c,w,h)=>{c.fillStyle='#f3f6ff';c.fillRect(0,0,w,h);c.fillStyle='#c9d2ea';for(let x=12;x<w;x+=24)for(let y=12;y<h;y+=24){c.beginPath();c.arc(x,y,1.8,0,7);c.fill()}c.lineWidth=9;c.strokeStyle='#e0263f';c.beginPath();c.moveTo(w/2,0);c.lineTo(w/2,h);c.stroke();c.beginPath();c.arc(w/2,h/2,120,0,7);c.stroke();for(const s of[0,1]){c.strokeStyle=COL[s];c.beginPath();c.arc(s*w,h/2,170,0,7);c.stroke()}c.font='400 120px Pacifico';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.beginPath();c.arc(w/2,h/2,112,0,7);c.fill();c.fillStyle='#6a35d8';c.font='400 76px Pacifico';c.fillText('7063',w/2,h/2+4)})))}));top.rotation.x=-Math.PI/2;top.position.y=TOP;g.add(top);
 for(const s of[-1,1])for(const[w,x,z,r]of[[L+.22,0,s*(D/2+.125),s>0?0:Math.PI],[D+.22,s*(L/2+.125),0,s*Math.PI/2]]){const o=new THREE.Mesh(new THREE.PlaneGeometry(w,.22),sideArt());o.position.set(x,.64,z);o.rotation.y=r;g.add(o)}
 for(const s of[-1,1]){bx(L+.24,.07,.09,'#2a2470',0,TOP+.02,s*(D/2+.045));bx(L+.2,.012,.02,p.glow(s<0?COL[0]:COL[1],1.6),0,TOP+.062,s*(D/2+.05));for(const k of[-1,1])bx(.09,.07,D/2-GOAL+.05,'#2a2470',s*(L/2+.045),TOP+.02,k*(GOAL+(D/2-GOAL)/2+.02));bx(.05,.10,GOAL*2,'#050308',s*(L/2+.06),TOP-.05,0);bx(.03,.03,GOAL*2+.06,p.glow(COL[s<0?0:1],1.7),s*(L/2+.10),TOP+.06,0)}
 // the scoreboard, on a bridge over the middle
 for(const s of[-1,1])bx(.06,1.1,.06,'#2a2470',0,TOP+.55,s*(D/2+.09));bx(.12,.30,1.02,'#0c0826',0,TOP+.95,0);const cv=canvas(512,150,()=>{}),ct=new THREE.CanvasTexture(cv);ct.colorSpace=THREE.SRGBColorSpace;for(const s of[-1,1]){const m=p.keepLoose(new THREE.Mesh(new THREE.PlaneGeometry(.98,.28),new THREE.MeshBasicMaterial({map:ct})));m.position.set(s*.065,TOP+.95,0);m.rotation.y=s*Math.PI/2;g.add(m)}
 p.solid(mx,mz,L+.35,D+.35);p.floorGlow('#a35bff',mx,mz,4.4,3.4);
 const mal=i=>{const o=p.keepLoose(new THREE.Group()),m=p.mat(COL[i],.25);const a=(r0,r1,h,y)=>{const q=new THREE.Mesh(new THREE.CylinderGeometry(r0,r1,h,28),m);q.position.y=y;o.add(q)};a(MR,MR,.022,.011);a(.03,MR*.86,.018,.031);a(.024,.028,.045,.06);const k=new THREE.Mesh(new THREE.SphereGeometry(.028,18,12),m);k.position.y=.085;o.add(k);g.add(o);return o},M=[mal(0),mal(1)],puck=p.keepLoose(new THREE.Group());{const a=new THREE.Mesh(new THREE.CylinderGeometry(PR,PR,.014,30),p.mat('#e0263f',.3));a.position.y=.008;const b=new THREE.Mesh(new THREE.TorusGeometry(PR*.62,.004,6,26),p.glow('#fff',1.4));b.rotation.x=Math.PI/2;b.position.y=.016;puck.add(a,b)}g.add(puck);
 // the streak behind a fast puck: where it has been in the last few hundredths of a second, thinning out to nothing
 const TN=9,tg=new THREE.BufferGeometry(),tp=new Float32Array(TN*6),tc=new Float32Array(TN*8),was=[];tg.setAttribute('position',new THREE.BufferAttribute(tp,3).setUsage(THREE.DynamicDrawUsage));tg.setAttribute('color',new THREE.BufferAttribute(tc,4).setUsage(THREE.DynamicDrawUsage));{const ix=[];for(let i=0;i<TN-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}tg.setIndex(ix)}const tail=p.keepLoose(new THREE.Mesh(tg,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false})));tail.frustumCulled=false;tail.renderOrder=2;tail.visible=false;g.add(tail);
 function streak(t,x,z,ok){const l=was[0];if(!ok||l&&Math.hypot(x-l[1],z-l[2])>.32)was.length=0;was.unshift([t,x,z]);while(was.length>1&&(t-was.at(-1)[0]>.085||was.length>40))was.pop();let len=0;const S_=[0];for(let i=1;i<was.length;i++)S_.push(len+=Math.hypot(was[i][1]-was[i-1][1],was[i][2]-was[i-1][2]));const a=cl((len-.09)/.16,0,1);tail.visible=a>.02&&was.length>1;if(!tail.visible)return;
  // evenly spaced along the way it came
  let j=1,px=0,pz=0;for(let i=0;i<TN;i++){const u=i/(TN-1),d=u*len;while(j<S_.length-1&&S_[j]<d)j++;const k=cl((d-S_[j-1])/Math.max(1e-6,S_[j]-S_[j-1]),0,1),A=was[j-1],C=was[j],X=A[1]+(C[1]-A[1])*k,Z=A[2]+(C[2]-A[2])*k,h=Math.hypot(C[1]-A[1],C[2]-A[2]);if(h>1e-5){px=-(C[2]-A[2])/h;pz=(C[1]-A[1])/h}const w=PR*.96*(1-u*.55);tp.set([X+px*w,TOP+.0035,Z+pz*w,X-px*w,TOP+.0035,Z-pz*w],i*6);const o=a*.55*(1-u)**1.3;tc.set([.88,.09,.18,o,.88,.09,.18,o],i*8)}tg.attributes.position.needsUpdate=tg.attributes.color.needsUpdate=true}
 // ---------- the game. S: {at, p: two of {pid, name} or null, bot, ph, sc}. Side 0 is the left end
 const cam=p.world.cam();let S=null,T=0,me=-1,P={x:0,z:0,vx:0,vz:0},own=0,turn=0,mode='live',st=[null,null],F=null,err=[0,0],Rh=.22,evN=0,diary=[],trail=[],shown={x:0,z:0},m=[{x:-.8,z:0,vx:0,vz:0,tx:-.8,tz:0},{x:.8,z:0,vx:0,vz:0,tx:.8,tz:0}],hold=0,still=0,qT=0,sk='',since=0,msg=null;
 const side=i=>i?1:-1,mine=()=>S?.p.findIndex(q=>q?.pid===p.me.pid)??-1,vol=()=>B.from(cam,p.at.x+mx,p.at.z+mz,me>=0?20:4),boss=()=>S&&(S.p[0]?.pid===p.me.pid||S.p[1]?.pid===p.me.pid&&!p.here(S.p[0]?.pid)),tell=()=>p.send({k:'hs',s:S});
 const serve=i=>{P={x:side(i)*.35,z:0,vx:0,vz:0};own=i;still=0;err=[0,0]};
 // ---- the diary. A line: [number, what, when, x, z, speed x, speed z, turn, how hard]. What: 0 the puck is put down or taken over, 1 a
 // bounce, 2 a mallet hit it, 3 it went over the middle, 4 a goal. A turn is one spell in one half
 const lone=()=>S&&(S.bot||S.ph==='wait'),live=()=>me>=0&&(lone()||mode==='live'),r3=v=>+(+v).toFixed(3);
 const note=(w,h=0,P_=P,n=turn)=>{diary.push([++evN,w,r3(T),r3(P_.x),r3(P_.z),r3(P_.vx),r3(P_.vz),n,r3(h)]);const old=diary.findIndex(e=>e[2]>T-1.6);if(old>0)diary.splice(0,Math.min(old,diary.length-3));if(diary.length>16)diary.splice(0,diary.length-16)};
 const far=()=>!!p.world.net()?.far?.().length;
 const pack=()=>{const w=far()?1.3:.13,L=trail.filter(q=>q[0]>T-w);return{k:'hm',at:S.at,i:me,t:r3(T),n:turn,o:own,m:L.filter((q,i)=>w<1||i%2===L.length%2||i===L.length-1).slice(-14),e:diary}};
 // starting a game: everybody begins from the same place
 const begin=i=>{turn=0;diary=[];trail=[];st=[null,null];F=null;serve(i);mode=me>=0&&(lone()||i===me)?'live':'follow';if(live())note(0)};
 // somebody else's diary, and how far through it we have read
 const read=q=>{const i=q.i?1:0,t=+q.t;if(!Number.isFinite(t)||!Array.isArray(q.e)||!Array.isArray(q.m))return;const s=st[i]??={ev:[],m:[],off:T-t,ph:t-.08,late:.02,id:0,n:0};const a=T-t;if(Math.abs(a-s.off)>3){s.off=a;s.ph=t-.1;s.ev=[];s.m=[];s.id=0}s.off=Math.min(s.off,a);s.late=Math.max(s.late,a-s.off);
  const was=mode==='follow'&&(S.bot||own===i)&&spot(s);for(const e of q.e.slice(0,16))if(Array.isArray(e)&&e.length>8&&e.every(Number.isFinite)&&e[0]>s.id){s.id=e[0];s.ev.push(e)}if(s.ev.length>60)s.ev.splice(0,s.ev.length-60);const lt=s.m.at(-1)?.[0]??-9e9;for(const e of q.m.slice(0,16))if(Array.isArray(e)&&e.length>2&&e.every(Number.isFinite)&&e[0]>lt)s.m.push(e);if(s.m.length>50)s.m.splice(0,s.m.length-50);
  s.n=Math.max(s.n,q.n|0);if(was){const b=spot(s);if(b){err[0]+=was.x-b.x;err[1]+=was.z-b.z}}
  // we have lost our place (only just arrived, or something never came): start again from what they say
  if((q.n|0)>turn+1||(q.n|0)>turn&&!s.ev.some(e=>e[7]===turn||e[7]===(q.n|0)&&e[1]===0)||!lone()&&me<0&&mode!=='follow'&&T-(F?.at||0)>5){if(me>=0&&(q.o?1:0)===me)return;turn=q.n|0;own=q.o?1:0;mode='follow';F=null;s.done=s.id-1}};
 const glide=(e,d)=>{const k=(1-Math.exp(-.30*d))/.30;return[e[3]+e[5]*k,e[4]+e[6]*k]};
 // where the diary says the puck was at the moment we have read up to
 const spot=s=>{let a=null,b=null;for(const e of s.ev){if(e[7]<turn)continue;if(e[7]>turn&&e[1]!==3)break;if(e[2]<=s.ph)a=e;else{b=e;break}}if(!a)return null;let[x,z]=glide(a,s.ph-a[2]);if(b&&b[1]!==0&&b[2]>a[2]){const[u,v]=glide(a,b[2]-a[2]),k=(s.ph-a[2])/(b[2]-a[2]);x+=(b[3]-u)*k;z+=(b[4]-v)*k}return{x:cl(x,-L/2-PR*2,L/2+PR*2),z:cl(z,-D/2+PR,D/2-PR),a}};
 function press(){A.unlock();if(me>=0){play();return}if(S&&S.ph==='play'&&S.p.filter(Boolean).length>1&&!S.bot){p.say('Air hockey is on',S.p.map(q=>q.name).join(' v '));return}
  if(S?.ph==='wait'){const i=S.p[0]?1:0;const q=[...S.p];q[i]={pid:p.me.pid,name:nm(p.me.name)};S={...S,rev:S.rev+1,p:q,ph:'play',sc:[0,0],first:Math.random()*2|0};me=i;tell();begin(S.first);play();return}
  if(S?.ph==='play'&&S.bot){p.say(`${S.p[0].name} is playing the computer`,'Have a go when they finish');return}
  const bot=n=>{S={at:Date.now(),rev:1,ph:'play',p:[{pid:p.me.pid,name:nm(p.me.name)},{pid:'bot',name:['Slidey Sid','Rapid Rita','The Wall'][n]}],bot:n+1,sc:[0,0],first:0};me=0;tell();begin(0);play()};p.world.ask('Air hockey','First to 7 wins.',[...(p.people.length>1?[['Play somebody here',()=>{S={at:Date.now(),rev:1,ph:'wait',p:[{pid:p.me.pid,name:nm(p.me.name)},null],bot:0,sc:[0,0]};me=0;tell();begin(0);p.say('Waiting for somebody','They can walk up and press E');play()}]]:[]),['Slidey Sid, easy',()=>bot(0)],['Rapid Rita, medium',()=>bot(1)],['The Wall, hard',()=>bot(2)],['Not now',()=>{}]])}
 const ray=new THREE.Raycaster();function aim(w){if(me<0)return;ray.setFromCamera({x:w.x,y:w.y},cam);const o=ray.ray.origin,d=ray.ray.direction,k=(TOP+.02-o.y)/d.y;if(!(k>0))return;const x=o.x+d.x*k-p.at.x-mx,z=o.z+d.z*k-p.at.z-mz,q=m[me],s=side(me);q.tx=cl(x*s,MR*.4,L/2-MR)*s;q.tz=cl(z,-D/2+MR,D/2-MR)}
 // where the camera goes: as close as it can be with your own goal, and both of your corners, still in the picture. Worked out once for each shape of window
 let vw=null;const seat=asp=>{if(vw?.asp===asp)return vw;const po=asp<1,fov=60,c=new THREE.PerspectiveCamera(fov,asp,.05,30),v=new THREE.Vector3(),P_=[[L/2+.16,TOP,D/2+.08],[L/2+.16,TOP-.05,0],[-L/2-.1,TOP+.06,D/2+.05],[0,TOP+1.08,.5]];
  for(let a=.3;a<4;a+=.03)for(let tx=-1.1;tx<1;tx+=.04){c.position.set(L/2+a,TOP+(po?.95+a*.75:.80+a*.40),0);c.lookAt(tx,TOP,0);c.updateMatrixWorld();if(P_.every(k=>{v.set(...k).project(c);return Math.abs(v.x)<.97&&Math.abs(v.y)<.96&&v.z<1}))return vw={asp,fov,x:c.position.x,y:c.position.y,tx,ty:TOP}}
  return vw={asp,fov,x:3,y:2.6,tx:0,ty:TOP}};
 // ---- keeping it smooth. Nobody looks at the far wall while they play, so tiny far-off things aren't drawn, and the shadows stay as they
 // are. If the computer still can't keep up, the picture is made a little less sharp. It is all put back when you leave
 let ez=null,fpsEl=null;const steady={
  on(){if(ez)return;const R=p.world.renderer,B=new THREE.Sphere(),at=new THREE.Vector3(p.at.x+mx,1.2,p.at.z+mz),hid=[];ez={R,hid,sh:R.shadowMap.autoUpdate,base:R.getPixelRatio(),k:1,n:0,t0:0,wait:1.2,was:0,done:false,fps:0,fn:0,ft:0};R.shadowMap.autoUpdate=false;
   const folk=new Set([p.world.demo()?.g,...p.people.map(q=>p.world.who(q.pid)?.pe.g)]),walk=o=>{if(!o.visible||folk.has(o)||o===p.group)return;if(o.isMesh&&!o.isInstancedMesh&&o.geometry?.attributes.position&&o.layers.isEnabled(0)){o.geometry.boundingSphere??(o.geometry.computeBoundingSphere(),0);B.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);const d=B.center.distanceTo(at)-B.radius;if(d>7&&B.radius/d<.016){o.layers.disable(0);hid.push(o)}}for(const c of o.children)walk(c)};walk(p.world.scene)},
  off(){if(!ez)return;for(const o of ez.hid)o.layers.enable(0);ez.R.shadowMap.autoUpdate=ez.sh;if(ez.k!==1)ez.R.setPixelRatio(ez.base);ez=null;if(fpsEl)fpsEl.hidden=true},
  step(t){const e=ez;if(!e)return;if(!e.ft){e.ft=t;e.t0=t+.8}e.fn++;if(t-e.ft>.5){e.fps=e.fn/(t-e.ft);e.fn=0;e.ft=t;if(fpsEl&&!fpsEl.hidden)fpsEl.textContent=`${Math.round(e.fps)} frames a second${e.k<1?`, picture at ${Math.round(e.k*100)}%`:''}`}
   if(t<e.t0)return;e.n++;if(t-e.t0<e.wait)return;const f=e.n/(t-e.t0);e.n=0;e.t0=t;e.wait=1.5;if(e.done||document.hidden)return;
   // the last step down made no difference, so it isn't the drawing that's slow (or the screen only does 30): give the sharpness back
   if(e.was&&f<e.was*1.06){e.k=Math.min(1,e.k/.82);e.k=e.k>.99?1:e.k;e.R.setPixelRatio(e.base*e.k);e.done=true;return}
   if(f<50&&e.k>.6){e.was=f;e.k*=.82;e.R.setPixelRatio(e.base*e.k);e.t0=t+.5}else e.was=0}};
 const showFps=()=>{if(!fpsEl){fpsEl=document.createElement('div');fpsEl.hidden=true;fpsEl.style.cssText='position:absolute;right:14px;bottom:14px;padding:6px 12px;border-radius:9px;background:#0b0620d0;color:#ffe14a;font:600 18px Oswald,sans-serif;pointer-events:none';document.querySelector('#hud').append(fpsEl)}fpsEl.hidden=!fpsEl.hidden;if(ez)fpsEl.textContent=`${Math.round(ez.fps)} frames a second`};
 function play(){me=mine();if(me<0)return;steady.on();p.game({k:10,view(f,t,asp){const s=side(me<0?0:me),q=seat(asp);f.set(mx+s*q.x,q.y,mz);t.set(mx+s*q.tx,q.ty,mz);return q.fov},move:aim,down:aim,up(){},key(k,d){if(k==='f'&&d)showFps()},pose:()=>({x:mx+side(me)*(L/2+.48),z:mz+cl(m[me<0?0:me].z,-.35,.35),y:me?Math.PI/2:-Math.PI/2,p:-.4}),esc(){p.stop()},left(){steady.off();const i=me;me=-1;if(S&&S.ph!=='over'){p.send({k:'hx',at:S.at});S=null;since=T}p.world.place(p.at.x+mx+side(i<0?0:i)*(L/2+.75),p.at.z+mz+.9,i?Math.PI/2:-Math.PI/2)}})}
 function goal(i){if(!S||S.ph!=='play')return;S.sc[i]++;S.rev++;const v=vol();B.tune(S.sc[i]>=WIN?[[0,0,.1],[4,.1,.1],[7,.2,.1],[12,.3,.4]]:[[12,0,.08],[19,.08,.22]],.09*v[0],'square',v[1]);B.noise(.3,.2*v[0],{type:'lowpass',f:600,f1:100});msg={a:`${S.p[i]?.name} scores!`,t:1.3};if(S.sc[i]>=WIN){S.ph='over';S.w=i;since=T;if(me>=0){p.say(i===me?'You win!':`${S.p[i]?.name} wins`,S.sc.join(' - '))}}else{hold=.75;serve(1-i)}}
 let hitN=0,hitAt=0;const hit=(v,quiet)=>{hitN++;if(T-hitAt<.03&&v<1.5)return;hitAt=T;const[a,b]=vol();B.click(a*cl(v*.09,.03,.3),b);B.tone(820+v*60,500,.05,a*cl(v*.05,.02,.16),{type:'triangle',pan:b})};
 // the puck, on the side of whoever is looking after it
 function sim(d,act,say){let w=0,hd=0;P.x+=P.vx*d;P.z+=P.vz*d;const f=Math.exp(-.30*d);P.vx*=f;P.vz*=f;if(Math.abs(P.z)>D/2-PR){P.z=Math.sign(P.z)*(D/2-PR);if(P.vz*P.z>0){const v=Math.abs(P.vz);if(v>.15&&say)hit(v);P.vz*=-.92;w=1;hd=v}}
  if(Math.abs(P.x)>L/2-PR){const s=Math.sign(P.x);if(Math.abs(P.z)<GOAL-PR*.3){if(Math.abs(P.x)>L/2+PR)return s>0?1:-1}else{P.x=s*(L/2-PR);if(P.vx*s>0){const v=Math.abs(P.vx);if(v>.15&&say)hit(v);P.vx*=-.92;w=1;hd=v}}}
  for(const i of act){const q=m[i];let dx=P.x-q.x,dz=P.z-q.z,r=Math.hypot(dx,dz);if(r<PR+MR&&r>1e-5){const nx=dx/r,nz=dz/r,vn=(P.vx-q.vx)*nx+(P.vz-q.vz)*nz;P.x=q.x+nx*(PR+MR);P.z=q.z+nz*(PR+MR);if(vn<0){P.vx-=1.85*vn*nx;P.vz-=1.85*vn*nz;if(vn<-.08)hit(-vn);w=2;hd=-vn}P.z=cl(P.z,-D/2+PR,D/2-PR);if(Math.abs(P.z)>GOAL)P.x=cl(P.x,-L/2+PR,L/2-PR);
   // squashed against the side: it is the mallet that has to give way
   dx=q.x-P.x;dz=q.z-P.z;r=Math.hypot(dx,dz);if(r<PR+MR-1e-4&&r>1e-5){q.x=P.x+dx/r*(PR+MR);q.z=P.z+dz/r*(PR+MR)}}}
  const v=Math.hypot(P.vx,P.vz);if(v>5.3){P.vx*=5.3/v;P.vz*=5.3/v}if(w&&say===true){const l=diary.at(-1);if(!l||T-l[2]>(w===2&&hd<.6?.045:.012)||hd>1)note(w,hd)}return 0}
 const go=(q,x,z,sp,d)=>{const dx=x-q.x,dz=z-q.z,r=Math.hypot(dx,dz),k=Math.min(r,sp*d),ox=q.x,oz=q.z;if(r>1e-5){q.x+=dx/r*k;q.z+=dz/r*k}q.vx=q.vx*.4+(q.x-ox)/d*.6;q.vz=q.vz*.4+(q.z-oz)/d*.6};
 function think(d){const q=m[1],n=S.bot,sp=[1.05,1.7,2.4][n-1],er=[.10,.05,.03][n-1];q.wob=(q.wob||0)+d;const jig=Math.sin(q.wob*2.3)*er;let x=.88,z=cl(P.z*.55,-.26,.26)+jig;if(P.x>-.05){if(P.vx>.2){const t=(.80-P.x)/P.vx;let y=P.z+P.vz*t;const h=D/2-PR;y=((y+h)%(4*h)+4*h)%(4*h);y=y>2*h?4*h-y:y;z=cl(y-h,-.42,.42)+jig;x=.86}else if(P.x>.0){x=P.x+.03;z=P.z+jig;if(Math.hypot(q.x-P.x,q.z-P.z)<.26&&q.x>P.x)x=P.x-.10}if(q.x<P.x-.02){x=1.02;z=P.z>0?P.z-.25:P.z+.25}}go(q,cl(x,MR,L/2-MR),cl(z,-D/2+MR,D/2-MR),sp,d)}
 let sentAt=0,toldE=0;
 // it has gone into the other half. How long it would take to reach the mallet there, and so how much slower it has to look
 function cross(to){own=to;mode='glide';const q={...P};let f=0;const X=Math.max(.3,Math.min(L/2-PR,Math.abs(m[to].x)-MR));while(f<1.3&&Math.abs(P.x)<X){f+=.008;const w=P.vx;sim(.008,[],false);if(P.vx*w<0)break}P=q;F={at:T,f:0,go:f,q:cl(f/(f+Rh*1.35),.12,1),seen:0}}
 // the puck when it is somebody else's: gliding over to them, then as their diary says
 function others(d){if(live()){F=null;return}const s=st[S.bot?0:own];
  if(mode==='glide'){const el=T-F.at,tk=s?.ev.find(e=>e[7]===turn);let k=F.q+(1-F.q)*Math.exp(-el/.09);
   if(tk&&s.ph>=tk[2]){if(!F.seen){F.seen=1;Rh+=(cl(el,.05,2)-Rh)*.35}const y=s.ph-tk[2],h=s.ev.find(e=>e[7]===turn&&e[1]===2||e[7]===turn+1&&e[1]===3||e[7]===turn&&e[1]===4);if(h){const left=h[2]-s.ph;k=left>0?cl((h[2]-tk[2]-F.f)/left,0,1.4):9}if(F.f<=y||k===9){const g=spot(s);if(g){err=[shown.x-g.x,shown.z-g.z];mode='follow';F=null}}}
   else if(F.f>F.go*.8)k=Math.min(k,Math.max(0,F.go*1.02-F.f)/.12);
   if(k<9&&Math.hypot(m[own].x-P.x,m[own].z-P.z)<PR+MR+.012)k=0; // it can't be seen to go through the mallet
   if(F){const e=d*k,n=Math.max(1,Math.ceil(e/.004));F.f+=e;for(let i=0;i<n&&e>0;i++)if(sim(e/n,[],2)){P.x=Math.sign(P.x)*L/2;P.vx=0}}}
  if(mode==='follow'&&s){const g=spot(s);if(g){P.x=g.x;P.z=g.z;P.vx=g.a[5];P.vz=g.a[6]}
   s.done??=0;for(const e of s.ev){if(e[0]<=s.done)continue;if(e[2]>s.ph)break;s.done=e[0];if(e[1]===1||e[1]===2){if(e[8]>.15&&s.ph-e[2]<.06)hit(e[8])}
    if(e[1]===4&&e[8]===S.sc[0]+S.sc[1]){goal(e[3]>0?0:1);if(!S||S.ph!=='play')return}
    if(e[1]===3&&e[7]===turn+1){turn=e[7];P={x:e[3],z:e[4],vx:e[5],vz:e[6]};const to=1-own;if(to===me){own=me;mode='live';still=0;err=[shown.x-P.x,shown.z-P.z];P.x=Math.max(.001,P.x*side(me))*side(me);note(0);const b=cl(s.ph-e[2],0,.1);for(let i=0;i<b/.004;i++)sim(.004,[me],true)}else{shown={x:P.x,z:P.z};cross(to)}return}}}}
 // ---------- every frame
 p.use({x:mx,z:mz+1.35,r:1.3,label:()=>S?.ph==='wait'&&me<0?`Air hockey: play ${S.p.find(Boolean)?.name}`:'Air hockey',go:press});p.click(top,()=>{if(me<0&&Math.hypot(cam.position.x-p.at.x-mx,cam.position.z-p.at.z-mz)<3.4)press()});
 p.tick((t,dt)=>{T=t;let d=Math.min(dt,.09);if(msg&&(msg.t-=dt)<=0)msg=null;const on=S&&S.ph!=='over';
  hold=Math.max(0,hold-d);if(on){
   // the other mallets, a moment behind
   for(const i of[0,1])if(i!==me&&st[i]){const s=st[i];s.late=Math.max(.015,s.late*(1-dt*.05));s.off+=dt*.004;const want=T-s.off-Math.min(.7,s.late+.065),e=want-s.ph;s.ph=Math.abs(e)>.6?want:s.ph+dt*(1+cl(e*3,-.2,.2))}
   for(const i of[0,1]){const k=S.bot?0:i,s=st[k];if(k===me||!s||S.bot&&me===0)continue;const j=S.bot&&i?3:1;while(s.m.length>2&&s.m[1][0]<=s.ph&&(i||!S.bot))s.m.shift();let A=null,C=null;for(const q of s.m){if(q.length<j+2)continue;if(q[0]<=s.ph)A=q;else{C=q;break}}A??=C;if(!A)continue;const u=C&&C!==A?cl((s.ph-A[0])/(C[0]-A[0]),0,1):1,X=C?A[j]+(C[j]-A[j])*u:A[j],Z=C?A[j+1]+(C[j+1]-A[j+1])*u:A[j+1],q=m[i],K=1-Math.exp(-dt*40);q.x+=(cl(X,-L/2,L/2)-q.x)*K;q.z+=(cl(Z,-D/2,D/2)-q.z)*K;q.tx=q.x;q.tz=q.z}
   const mine_=me>=0?m[me]:null;let sp=0;if(mine_)sp=Math.min(5.2,Math.hypot(mine_.tx-mine_.x,mine_.tz-mine_.z)/d);
   const n=Math.max(1,Math.ceil(d/.004)),h=d/n,solo=lone();let rest=d;
   for(let k=0;k<n;k++){if(mine_)go(mine_,mine_.tx,mine_.tz,sp,h);if(S.bot&&me===0&&S.ph==='play'&&hold<=0)think(h);if(!live()||hold>0)continue;
    const act=S.ph==='wait'?[me]:S.bot?[0,1]:[me];still=Math.hypot(P.vx,P.vz)<.02?still+h:0;if(still>5&&S.ph==='play'){still=0;P.vx=(P.x>0?-1:1)*.35;P.vz=.2;note(1)}
    const o=sim(h,act,true);if(S.ph==='wait'){if(o)serve(me);if(P.x*side(me)<0&&Math.abs(P.x)>L/2-.08)P.vx*=-1;continue}
    if(o){const by=o>0?0:1;note(4,S.sc[0]+S.sc[1]);goal(by);if(S&&S.ph==='play')note(0);if(S)p.send(pack());break}
    // over the middle: the other player looks after it now
    if(!solo&&P.x*side(me)<-.004){turn++;note(3,0);p.send(pack());sentAt=t;cross(1-me);rest=(n-k-1)*h;break}}
   if(S&&S.ph!=='over')others(rest);
   if(S&&me>=0){const q=m[me];if(!trail.length||t-trail.at(-1)[0]>.045){trail.push([r3(t),r3(q.x),r3(q.z),...(S.bot?[r3(m[1].x),r3(m[1].z)]:[])]);if(trail.length>40)trail.shift()}
    if(live()&&t-(diary.at(-1)?.[2]??0)>.25&&hold<=0)note(1);
    if(t-qT>.047){qT=t;p.quick(pack(),'h')}
    // those on the slow link hear about a hit straight away
    const l=diary.at(-1);if(l&&l[1]===2&&l[8]>.5&&l[0]!==toldE&&t-sentAt>.7&&far()&&S.ph!=='wait'){toldE=l[0];sentAt=t;p.send(pack())}}
   if(!S)return;
   if(S.ph==='play'&&me>=0&&S.p.some((q,i)=>i!==me&&q&&q.pid!=='bot'&&!p.here(q.pid))){p.say('They left','Well played');S.ph='over';p.stop();S=null}}
  if(S?.ph==='over'&&t-since>(me>=0?3.2:9)){const w=S;S=null;if(me>=0){const again=me===0;p.stop();if(again)p.world.ask(`${w.p[w.w]?.name} won`,w.sc.join(' - '),[['Play again',press],['Leave it there',()=>{}]])}}
  if(S?.p.every(q=>!q||q.pid==='bot'||!p.here(q.pid))&&t-since>6&&me<0)S=null;
  M[0].position.set(m[0].x,TOP+.002,m[0].z);M[1].position.set(m[1].x,TOP+.002,m[1].z);{const k=Math.exp(-dt/.11);err[0]*=k;err[1]*=k;shown={x:P.x+err[0],z:P.z+err[1]}}puck.visible=hold<=0||!S;puck.position.set(shown.x,TOP+.002-(Math.abs(shown.x)>L/2+.01?.06:0),shown.z);puck.rotation.y+=P.vz*dt*3;streak(t,shown.x,shown.z,puck.visible&&Math.abs(shown.x)<L/2+.02);if(me>=0)steady.step(t);
  const k=S?S.sc.join()+S.ph+S.p.map(q=>q?.name).join()+(msg?.a||''):'-'+(t/4|0)%2;if(k!==sk){sk=k;const c=cv.getContext('2d'),tx=(a,x,y,z,f='#fff',mw=490)=>{c.font=`600 ${z}px Oswald`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=f;c.fillText(a,x,y,mw)};c.fillStyle='#0c0826';c.fillRect(0,0,512,150);if(!S)tx((t/4|0)%2?'AIR HOCKEY':'FIRST TO 7',256,78,86,'#ffe14a');else if(msg)tx(msg.a,256,78,66,'#3dff9a');else if(S.ph==='wait')tx('WHO WANTS A GAME?',256,78,62,'#ffe14a');else{const n=S.ph==='over'?`${S.p[S.w]?.name} WINS`:'';if(n)tx(n,256,78,70,'#ffe14a');else{tx(S.p[0]?.name||'',95,34,34,COL[0],180);tx(S.p[1]?.name||'',417,34,34,COL[1],180);tx(S.sc[0],95,98,92,COL[0]);tx(S.sc[1],417,98,92,COL[1]);tx('-',256,92,80)}}ct.needsUpdate=true}});
 const on=(q,from)=>{if(q.k==='hs'){const s=q.s;if(!s||!Array.isArray(s.p)||!Array.isArray(s.sc)||S&&me>=0&&S.at!==s.at||S&&S.at===s.at&&S.rev>=s.rev)return;for(const v of s.p)if(v)v.name=nm(v.name);const was=S?.ph;S=s;since=T;if(s.ph==='play'&&was!=='play'||!was)begin(s.first||0);return}if(!S||q.at!==S.at)return;
  if(q.k==='hm'&&(q.i?1:0)!==me&&S.p[q.i?1:0]?.pid===from.pid)read(q);if(q.k==='hx'){const i=me;S=null;if(i>=0){p.say(`${nm(from.name)} left the game`,'');p.stop()}}};
 p.onJoin(()=>{if(S&&boss())setTimeout(tell,300)});
 return{msg:on,press,get S(){return S},get P(){return P},get m(){return m},get own(){return own},get me(){return me},go:n=>{S={at:Date.now(),rev:1,ph:'play',p:[{pid:p.me.pid,name:nm(p.me.name)},{pid:'bot',name:'Bot'}],bot:n,sc:[0,0],first:0};me=0;tell();begin(0);play()},get shown(){return shown},get mode(){return mode},get st(){return st},get hits(){return hitN}}}

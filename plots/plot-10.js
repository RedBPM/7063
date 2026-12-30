// Plot 10: darts. One board, six games (plots/plot-10/games.js), one to eight players taking turns. Whoever throws works out where the
// dart lands and what it scores, and tells the others.
import {THREE} from '../world/kit.js';
import * as A from '../engine/audio.js';
import * as B from '../engine/blips.js';
import {D,oche,GOOD,board,dart as dartMesh,throwOf,land,at,score,slice} from './plot-10/board.js';
import {GAMES,start,dart,pass} from './plot-10/games.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),COL=['#ff3fa4','#19e3ff','#3dff9a','#ff8a2a','#a35bff','#ffe14a','#ff5a5a','#7fb2ff'],nm=n=>String(n||'Somebody').slice(0,12);
export default {name:'Darts',by:'7063',build(p){
 const {NEON}=p,Z=D.z;
 // ---- the wall it hangs on, with a scoreboard on each side
 p.box(7.6,3.0,.16,'#1b0f45',0,1.5,Z-.16);p.solid(0,Z-.16,7.6,.3);for(const s of[-1,1]){p.box(.1,3.0,.2,p.glow(s<0?NEON.pink:NEON.cyan,1.5),s*3.82,1.5,Z-.15);p.box(.9,.05,.8,'#2a1a5c',s*3.35,.03,Z+.2)}p.box(7.7,.07,.22,p.glow(NEON.yellow,1.4),0,3.03,Z-.15);
 {const r=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.07,48),p.mat('#111018',.9));r.rotation.x=Math.PI/2;r.position.set(0,D.y,Z-.045);p.add(r);const t=new THREE.Mesh(new THREE.TorusGeometry(.42,.014,10,60),p.glow(NEON.pink,1.6));t.position.set(0,D.y,Z-.01);p.add(t)}
 const bd=board();bd.rotation.set(Math.PI/2,Math.PI/2,0,'XYZ');bd.position.set(0,D.y,Z-.018);p.add(p.keepLoose(bd));
 p.neon('Darts',{y:3.55,z:Z-.05,size:1.1,color:NEON.green});p.floorGlow(NEON.green,0,-.9,4,6);
 // the mat and the line
 p.box(1.1,.012,2.6,'#0f0d18',0,.012,Z+1.45);p.box(.9,.02,.04,'#ffffff',0,.022,oche+.02);p.picture(.5,.12,(c,w,h)=>{c.fillStyle='#0f0d18';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font=`600 ${h*.8}px Oswald`;c.textAlign='center';c.textBaseline='middle';c.fillText('OCHE',w/2,h/2+2)},{px:400,x:0,y:.021,z:oche-.09,flat:true});
 // two tall tables and stools to wait at
 for(const s of[-1,1]){const x=s*2.9,z=1.4;p.cylinder(.38,.05,p.mat('#f4f1ff',.2),x,1.02,z);p.cylinder(.04,1.0,p.mat('#d8d8e4',.2,.9),x,.5,z);p.cylinder(.26,.03,p.mat('#d8d8e4',.2,.9),x,.02,z);p.solid(x,z,.7,.7);p.cylinder(.05,.14,p.mat('#c98a2a',.3),x+.12,1.115,z+.06);p.cylinder(.05,.02,p.mat('#fff6e0',.5),x+.12,1.19,z+.06);for(const k of[-1,1]){const zz=z+k*.85;p.cylinder(.19,.08,p.mat(COL[s<0?0:1],.5),x,.74,zz);p.cylinder(.03,.7,p.mat('#d8d8e4',.2,.9),x,.36,zz);p.cylinder(.2,.03,p.mat('#d8d8e4',.2,.9),x,.02,zz);p.seat({x,z:zz,turn:0,height:.78,name:'Stool',out:[x-s*.7,zz]})}}
 // ---- screens
 const scr=(w,h,x,W)=>{const c=document.createElement('canvas');c.width=W;c.height=Math.round(W*h/w);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}));m.position.set(x,1.72,Z-.075);p.add(p.keepLoose(m));p.box(w+.1,h+.1,.03,'#05030d',x,1.72,Z-.1);return{c,t,m}},R=scr(2.75,2.3,2.12,1000),Q=scr(2.75,2.3,-2.12,1000);
 const lit=p.keepLoose(new THREE.Group()),lm=new THREE.MeshBasicMaterial({color:'#7dff5a',transparent:true,opacity:.4,depthWrite:false,toneMapped:false,blending:THREE.AdditiveBlending});lit.position.set(0,D.y,Z+.002);p.add(lit);const cuts=new Map();
 const darts=[0,1,2].map(()=>{const g=dartMesh('#e8262a');g.visible=false;p.add(p.keepLoose(g));return g}),hand=dartMesh('#e8262a');hand.visible=false;p.add(p.keepLoose(hand));const ring=p.keepLoose(new THREE.Mesh(new THREE.RingGeometry(.0075,.0098,28),new THREE.MeshBasicMaterial({color:'#fff',transparent:true,toneMapped:false,depthTest:false})));ring.renderOrder=5;ring.visible=false;p.add(ring);
 // ---------- the game
 const cam=p.world.cam();let S=null,T=0,since=0,fly=null,wait=0,note=null,G=null,dirty=true,wins={},lob=0,ln=-1,litK='';
 p.onSaved(d=>{if(d?.w&&typeof d.w==='object'){wins=d.w;dirty=true}});
 const cur=()=>S?.ph==='play'?S.p[S.turn]:null,mine=()=>S?.p?.some(q=>q.pid===p.me.pid),myGo=()=>cur()?.pid===p.me.pid&&!fly&&!S.pass,boss=()=>S?.p?.find(q=>p.here(q.pid))?.pid===p.me.pid,near=()=>{const q=p.world.people().find(v=>v.you);return q&&Math.hypot(q.x-p.at.x,q.z-p.at.z-oche-.5)<3.6};
 const take=s=>{const was=S?.at;S=s;since=T;dirty=true;if(s?.at!==was)lob=T},tell=()=>p.send({k:'s',s:S}),set=s=>{s.rev=(S?.at===s.at?S.rev:0)+1;take(s);tell()};
 const lobby=(g,o)=>set({at:Date.now(),ph:'lobby',g,o,p:[{pid:p.me.pid,name:nm(p.me.name)}],turn:0,n:0,got:[]});
 const go=()=>{const s={...start(S.g,S.o,S.p),at:S.at,rev:S.rev};wipe();set(s);news()};
 const news=()=>{const q=cur();if(!q||q.pid!==p.me.pid)return;B.tune([[12,0,.1],[19,.1,.18]],.05,'triangle');if(near()&&p.world.free())play();else p.say('It\'s your go at darts','Walk up to the line')};
 const wipe=()=>{for(const d of darts)d.visible=false;note=null};
 function menu(){const more=p.people.length>1,ids=Object.keys(GAMES).filter(g=>more||GAMES[g].min<2);p.world.ask('Darts','One to eight players. Pick a game.',[...ids.map(g=>[GAMES[g].name,()=>{const o=GAMES[g].opts;const on=v=>{if(S&&S.ph!=='over')return press();lobby(g,v);if(!more)go();else p.say(GAMES[g].name,'It starts in 30 seconds. Press E here to start sooner')};o?setTimeout(()=>p.world.ask(GAMES[g].name,GAMES[g].say,o.map(([t,v])=>[t,()=>on(v)])),30):on('')},GAMES[g].say]),['Not now',()=>{}]])}
 function label(){if(!S)return'Play darts';const n=GAMES[S.g].name;if(S.ph==='lobby')return mine()?(S.p.length>=GAMES[S.g].min?`${n}: start now`:`${n}: waiting for somebody to join`):S.p.length<8?`Join ${n}`:`${n} is full`;if(S.ph==='over')return'Play darts again';if(myGo())return'Your go: throw';return mine()?`${cur().name}'s go`:`${n}: ${cur().name}'s go`}
 function press(){A.unlock();if(!S){menu();return}if(S.ph==='over'){if(T-since>2){wipe();S=null;dirty=true;menu()}return}
  if(S.ph==='lobby'){if(mine()){if(S.p.length>=GAMES[S.g].min)go();else p.world.ask(GAMES[S.g].name,'This one needs somebody else.',[['Wait for them',()=>{}],['Call it off',()=>off()]]);return}if(S.p.length<8){const s=structuredClone(S);s.p.push({pid:p.me.pid,name:nm(p.me.name)});set(s);p.say('You\'re in',GAMES[S.g].say)}return}
  if(myGo()){play();return}if(mine()){const o=[['Keep playing',()=>{}],['Leave the game',()=>quit(p.me.pid)]];if(T-since>30)o.splice(1,0,[`Skip ${cur()?.name}'s go`,()=>{const s=structuredClone(S);s.pass=1;pass(s,p.here.bind(p));wipe();set(s);news()}]);p.world.ask(`${cur()?.name}'s go`,'You\'ll be told when it\'s your go.',o)}}
 const off=()=>{const s={at:Date.now(),ph:'none',p:[]};p.send({k:'s',s:{...s,rev:1}});S=null;wipe();dirty=true};
 function quit(pid){const s=structuredClone(S),i=s.p.findIndex(q=>q.pid===pid);if(i<0)return;const go=s.turn===i;s.p.splice(i,1);if(!s.p.length||s.p.length<GAMES[s.g].min&&s.ph==='play'){off();return}if(s.turn>i)s.turn--;if(go&&s.ph==='play'){s.turn=(s.turn-1+s.p.length)%s.p.length;s.pass=1;pass(s,p.here.bind(p));wipe()}set(s);news()}
 // ---------- a throw
 const LV=(k=5)=>B.from(cam,p.at.x,p.at.z+Z,k);
 function fling(m){const h=land(m),on=Math.hypot(h.x,h.y)<D.R-.004,sc=on?score(h.x,h.y):{n:0,m:0,s:0,t:'Miss'},s=structuredClone(S),r=dart(s,sc);s.rev++;const msg={k:'d',m,s,sc,r:{note:r.note,good:r.good?1:0},i:S.n%3};p.send(msg);launch(msg)}
 function launch(d){if(fly)hit(fly);const h=land(d.m);fly={...d,h,on:Math.hypot(h.x,h.y)<D.R-.004,t:0,who:cur()?.name};darts[d.i].visible=true;dirty=true}
 function hit(f){fly=null;const d=darts[f.i];at(f.m,f.h.T,d);d.position.z=Z-.010;f.d=d;const[v,pn]=LV();if(f.on)A.via?A.dart(A.now(),pn):0;else A.dartMiss(A.now(),pn);
  if(!(S?.at>f.s.at||S?.at===f.s.at&&S.rev>=f.s.rev)){S=f.s;since=T}note={t:T,a:f.sc.t,b:f.r.note,good:f.r.good};if(!f.on){fall={d,t:0,y:d.position.y,z:d.position.z}}else wob={d,t:0,x:d.rotation.x};
  if(f.r.good)B.tune([[12,0,.07],[16,.07,.12]],.05*v,'triangle',pn);if(f.sc.n===25&&f.sc.m===2)B.tune([[12,0,.08],[16,.08,.08],[19,.16,.08],[24,.24,.3]],.08*v,'square',pn);if(f.sc.t==='Treble 20')B.tune([[19,0,.06],[24,.06,.2]],.06*v,'square',pn);wait=T+(S.ph==='over'?0:S.pass?1.9:0);dirty=true;
  if(S.ph==='over'){const w=S.p.find(q=>q.pid===S.win);B.tune([[0,0,.12],[4,.12,.12],[7,.24,.12],[12,.36,.45]],.09*v,'square',pn);if(mine())p.say(S.p.length>1?w?`${w.name} wins`:'It\'s a draw':'Finished!',GAMES[S.g].name);if(boss()&&S.p.length>1&&w){const W=structuredClone(wins),k=nm(w.name);W[k]??={};W[k][S.g]=(W[k][S.g]||0)+1;p.save({w:Object.fromEntries(Object.entries(W).slice(-40))})}}}
 let fall=null,wob=null;
 // ---------- your own go: move to aim, hold the button and pull back, let go in the green
 let U=null;const ui=()=>{if(U)return U;const d=document.createElement('div');d.id='dart';d.hidden=true;d.innerHTML='<p></p><div class="pl"><i></i><b></b></div>';document.querySelector('#hud').append(d);const pl=d.querySelector('.pl');let y0=0,on=false;pl.onpointerdown=e=>{pl.setPointerCapture(e.pointerId);on=true;y0=e.clientY;e.preventDefault()};pl.onpointermove=e=>{if(on&&G)G.pow=clamp((e.clientY-y0)/(pl.clientHeight*.8),0,1)};pl.onpointerup=pl.onpointercancel=e=>{if(!on)return;on=false;if(e.type==='pointerup')loose();else if(G)G.pow=0};return U={d,p:d.querySelector('p'),pl}};
 function loose(){if(!G||!myGo()){if(G)G.pow=0;return}const w=G.pow;G.pow=0;G.hold=false;if(w<.08)return;const j=()=>(Math.random()+Math.random()+Math.random()-1.5)*.009;fling(throwOf(G.ax+G.sx+j(),G.ay+G.sy+j(),w));G.h=0}
 function play(){if(p.playing||!myGo())return;const u=ui();u.d.hidden=false;G={ax:0,ay:0,sx:0,sy:0,pow:0,h:0,hold:false};p.game({
  view(f,t,asp){const po=asp<1,z=S?.pass||S?.ph==='over'?1:0;if(z){f.set(0,1.72,oche+1.7);t.set(0,D.y,Z);return po?78:52}f.set(.02,1.735,oche+.16);t.set(G.ax*.15,D.y-.01+G.ay*.15,Z);return po?Math.min(44,17/asp*.92):18},
  down(w){if(!w.touch){G.hold=true;G.y0=w.e.clientY;G.pow=0}else G.tx=[w.x,w.y,G.ax,G.ay]},
  move(w){if(w.touch){if(G.tx){G.ax=clamp(G.tx[2]+(w.x-G.tx[0])*.42*cam.aspect*.9,-.26,.26);G.ay=clamp(G.tx[3]+(w.y-G.tx[1])*.42,-.26,.26)}return}if(G.hold)G.pow=clamp((w.e.clientY-G.y0)/(innerHeight*.32),0,1);else{G.ax=clamp(w.x*.375*cam.aspect,-.3,.3);G.ay=clamp(w.y*.375+.0,-.28,.28)}},
  up(w){if(w.touch){G.tx=null;return}if(G.hold){G.hold=false;loose()}},key(){},
  pose:()=>({x:0,z:oche+.22,y:0,p:0,...(myGo()?{d:+G.pow.toFixed(2)}:{})}),esc(){p.stop()},left(){G=null;hand.visible=ring.visible=false;ui().d.hidden=true;p.world.place(p.at.x+(Math.random()-.5)*1.6,p.at.z+oche+1.3,0)}})}
 // ---------- every frame
 p.use({x:0,z:oche+.6,r:1.5,label,go:press});p.click(bd,()=>{if(near())press()});
 p.tick((t,dt)=>{T=t;if(fly){fly.t+=dt;if(fly.t>=fly.h.T)hit(fly);else at(fly.m,fly.t,darts[fly.i])}
  if(wob){wob.t+=dt;wob.d.rotation.x=wob.x+Math.exp(-wob.t*16)*.10*Math.sin(wob.t*95);if(wob.t>.5){wob.d.rotation.x=wob.x;wob=null}}
  if(fall){fall.t+=dt;fall.d.position.y=Math.max(.03,fall.y-4.905*fall.t*fall.t);fall.d.position.z=fall.z+.5*Math.min(1,fall.t*1.6);if(fall.d.position.y<=.03)fall=null}
  if(S?.pass&&!fly&&t>wait){if(boss()||cur()?.pid===p.me.pid){if(cur()?.pid===p.me.pid||t>wait+3){const s=structuredClone(S);pass(s,p.here.bind(p));wipe();set(s);if(s.ph==='over'){const w=s.p.find(q=>q.pid===s.win);if(s.p.length>1&&w){const W=structuredClone(wins),k=nm(w.name);W[k]??={};W[k][s.g]=(W[k][s.g]||0)+1;p.save({w:W})}if(mine())p.say(s.p.length>1?w?`${w.name} wins`:'It\'s a draw':'Finished!',GAMES[s.g].name)}else news()}}}
  if(S?.ph==='lobby'){const n=Math.max(0,Math.ceil(30-(t-lob)));if(n!==ln){ln=n;dirty=true}if(n<=0&&boss()){if(S.p.length>=GAMES[S.g].min)go();else{off();p.say('Nobody joined','That game needs at least two')}}}
  if(S?.ph==='over'&&t-since>25&&!G){S=null;wipe();dirty=true}if(S?.p?.length&&!S.p.some(q=>p.here(q.pid))&&t-since>20){S=null;wipe();dirty=true}
  if(note&&t-note.t>2.4&&!note.old){note.old=1;dirty=true}
  // what to aim at glows
  const q=cur(),k=q&&!S.pass?JSON.stringify(GAMES[S.g].aim(S,q)):'';if(k!==litK){litK=k;for(const c of lit.children)c.visible=false;for(const[n,r]of k?JSON.parse(k):[]){const id=n+'/'+r;let m=cuts.get(id);if(!m){m=new THREE.Mesh(slice(n,r),lm);cuts.set(id,m);lit.add(m)}m.visible=true}}lm.opacity=.26+.16*Math.sin(t*4);
  if(dirty){dirty=false;draw()}
  if(G){const u=ui(),me=myGo();if(!me&&!fly&&cur()?.pid!==p.me.pid&&S?.ph!=='over'||!S){p.stop();return}if(S.ph==='over'&&t-since>3.5){p.stop();return}G.h+=dt;const w=.0042*(1+Math.max(0,G.h-5)*.16);G.sx=w*(Math.sin(t*1.23)*.7+Math.sin(t*2.17+1)*.45);G.sy=w*(Math.sin(t*1.49+2)*.7+Math.sin(t*2.63)*.45);
   ring.visible=me;ring.position.set(G.ax+G.sx,D.y+G.ay+G.sy,Z+.004);hand.visible=me;hand.position.set(.062+G.ax*.12,1.672+G.ay*.12,oche-.36+G.pow*.12);hand.rotation.set(.12-G.pow*.2,.05,0);u.d.hidden=!me;u.pl.style.setProperty('--p',G.pow);u.pl.classList.toggle('ok',Math.abs(G.pow-GOOD)<.07);u.p.textContent=me?`${GAMES[S.g].goal(S,cur())}. ${3-S.n} dart${S.n===2?'':'s'} left`:''}});
 // ---------- the others
 p.onMessage(m=>{const s=m?.s;if(!s||!Number.isFinite(s.at)||!Array.isArray(s.p)||s.p.length>8)return;if(S&&(s.at<S.at||s.at===S.at&&s.rev<=S.rev))return;if(s.ph==='none'){S=null;wipe();dirty=true;return}if(!GAMES[s.g])return;for(const q of s.p)q.name=nm(q.name);
  if(m.k==='d'&&m.m&&S&&S.at===s.at){if(S.pass){pass(S,p.here.bind(p));wipe()}launch(m);return}const was=cur()?.pid,n=S?.n;fly=null;if(!S||S.at!==s.at||s.n<(n??0)||cur()?.pid!==s.p[s.turn]?.pid)wipe();take(s);if(cur()?.pid!==was)news()});
 p.onJoin(()=>{if(S&&boss())tell()});p.onLeave(q=>setTimeout(()=>{if(S?.p.some(v=>v.pid===q.pid)&&!p.here(q.pid)&&boss())quit(q.pid)},4000));
 // ---------- the scoreboards
 function draw(){const X=(s,f)=>{const c=s.c.getContext('2d'),w=s.c.width,h=s.c.height,g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1b2a26');g.addColorStop(1,'#0c1512');c.fillStyle=g;c.fillRect(0,0,w,h);f((a,x,y,z,col='#f3f1e6',al='center',mw=w-50,fo='"Patrick Hand"')=>{c.font=`${fo==='Oswald'?600:400} ${z}px ${fo}`;c.textAlign=al;c.textBaseline='middle';c.fillStyle=col;c.fillText(a,x,y,mw)},c,w,h);s.t.needsUpdate=true};
  const g=S&&GAMES[S.g];
  X(R,(tx,c,w,h)=>{if(!g){tx('MOST WINS',w/2,80,84,NEON.yellow,'center',900,'Oswald');const L=Object.entries(wins).map(([n,o])=>[n,Object.values(o).reduce((a,b)=>a+b,0)]).sort((a,b)=>b[1]-a[1]).slice(0,7);if(!L.length)tx('Nobody yet. Be the first!',w/2,h/2,64,'#f3f1e699');L.forEach(([n,v],i)=>{tx(n,90,190+i*90,72,'#f3f1e6','left',640);tx(v,w-90,190+i*90,72,NEON.green,'right')});return}
   tx(g.name.toUpperCase()+(S.g==='x01'?` (${S.o.replace('d','')})`:''),w/2,62,70,NEON.yellow,'center',900,'Oswald');if(S.ph==='lobby'){tx(`Starts in ${ln<0?30:ln}`,w/2,150,66,NEON.cyan);S.p.forEach((q,i)=>tx(q.name,i%2?w*.73:w*.27,250+(i/2|0)*92,70,COL[i],'center',430));tx(S.p.length<8?'Walk up to join in':'Full',w/2,h-60,56,'#f3f1e6a0');return}
   const H=g.head,n=S.p.length,cr=S.g==='cricket',x0=cr?300:470,cw=(w-x0-30)/H.length,rh=Math.min(110,(h-190)/n);H.forEach((a,i)=>tx(a,x0+cw*(i+.5),134,44,'#ffb0d4'));S.p.forEach((q,i)=>{const y=178+rh*i+rh/2,on=S.ph==='play'&&i===S.turn,out=g.out?.(q);if(on){c.fillStyle='#ffffff1c';c.fillRect(18,y-rh/2+3,w-36,rh-6);c.fillStyle=NEON.yellow;c.fillRect(18,y-rh/2+3,10,rh-6)}tx(q.name,44,y,Math.min(66,rh*.62),out?'#f3f1e650':COL[i],'left',x0-70);g.row(q).forEach((a,k)=>tx(a,x0+cw*(k+.5),y,Math.min(cr?56:70,rh*.66),out?'#f3f1e650':String(a).startsWith('♥')?'#ff5a6a':'#f3f1e6','center',cw-8))})});
  X(Q,(tx,c,w,h)=>{if(!g){tx('DARTS',w/2,110,120,NEON.green,'center',900,'Oswald');tx('Six games, one to eight players',w/2,220,58);Object.values(GAMES).forEach((q,i)=>tx(q.name,i%2?w*.74:w*.26,340+(i/2|0)*100,66,COL[i],'center',460));tx('Walk up to the line to play',w/2,h-80,60,NEON.yellow);return}
   if(S.ph==='lobby'){tx('HOW TO PLAY',w/2,80,76,NEON.green,'center',900,'Oswald');const W=g.say.split(' ');let l='',y=210;c.font='400 68px "Patrick Hand"';for(const q of W){if(c.measureText(l+q).width>w-110){tx(l,w/2,y,68);l='';y+=84}l+=q+' '}tx(l,w/2,y,68);return}
   if(S.ph==='over'){const q=S.p.find(q=>q.pid===S.win);tx(!q?'A DRAW':S.p.length>1?'WINNER':'FINISHED',w/2,150,100,NEON.green,'center',900,'Oswald');tx(q?.name||'Well played',w/2,340,190,NEON.yellow);tx(note?.b||'',w/2,520,80);return}
   const q=cur();tx(`${q.name} to throw`,w/2,74,76,COL[S.turn],'center',900,'Oswald');tx(g.goal(S,q),w/2,176,62,NEON.cyan);for(let i=0;i<3;i++){const x=w/2+(i-1)*300,a=S.got[i];c.strokeStyle='#f3f1e650';c.lineWidth=5;c.strokeRect(x-135,250,270,190);tx(a?a.replace('Treble ','T').replace('Double ','D'):'',x,348,a?.length>6?62:100,a==='Miss'?'#f3f1e670':'#fff')}if(note&&!note.old&&note.b)tx(note.b,w/2,570,110,note.good?NEON.green:'#ff8a8a')})}
 p.test={get S(){return S},fling,lobby,go,play,get G(){return G},throwOf,land,score,GAMES}}};

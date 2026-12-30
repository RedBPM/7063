// The game itself: getting in, walking round, seeing the others, and handing over to the pool table or a plot.
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {NAME,VERSION,HALL,SPAWN,PLOTS,whereAmI} from './config.js';
import {buildHall,drawMap} from './world/hall.js';
import {buildBowling,buildArcade,buildScreenCorner} from './world/fun.js';
import {buildShelf,SHELF} from './world/corner.js';
import {Plot} from './world/plot.js';
import {Net,rid} from './engine/net.js';
import {Person,EMOTES,cleanLook,hear} from './engine/people.js';
import {Maker} from './engine/maker.js';
import {setQ,dress,Q} from './engine/quality.js';
import {CUES,cuePic} from './engine/cues.js';
import {fingerprint,allowed} from './engine/passcode.js';
import * as A from './engine/audio.js';
import {T} from './engine/table.js';
import {Pool,MODES} from './engine/pool.js';
import {bigScreen,TV} from './engine/screen.js';
import {tableGames} from './engine/tablegames.js';
const $=q=>document.querySelector(q),el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.textContent=h;return e},show=(q,v)=>{$(q).hidden=!v},clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const store={get(k,d){try{return JSON.parse(localStorage.getItem('warehouse.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('warehouse.'+k,JSON.stringify(v))}catch{}}};
const opt=Object.assign({vol:.9,sens:1,gfx:'low'},store.get('opt',{})),saveOpt=()=>store.set('opt',opt),TOUCH=matchMedia('(pointer:coarse)').matches;if(TOUCH)document.body.classList.add('touch');
let pid=store.get('pid');if(!pid){pid=rid();store.set('pid',pid)}
const okName=s=>String(s??'').replace(/[\u0000-\u001f]/g,'').trim().slice(0,14)||'Someone';
let ui='menu',char=null,net=null,word='',pool,maker,demo,scr,tbl,shelf,eyes=null; // eyes: a plot has borrowed the camera
const people=new Map(),me=()=>({pid,name:char?.name||'You'}),keys={},pos=new THREE.Vector3(SPAWN.x,1.52,SPAWN.z),look={yaw:SPAWN.yaw,pitch:0};let seat=null,run=false;
// ---------- the scene
setQ(opt.gfx==='high'?'high':'low');
const r=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.08;r.shadowMap.type=THREE.PCFSoftShadowMap;$('#view').append(r.domElement);
const sc=new THREE.Scene();sc.background=new THREE.Color('#080516');sc.fog=new THREE.Fog('#0d0726',26,74);sc.environment=new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture;sc.environmentIntensity=.3;
const cam=new THREE.PerspectiveCamera(66,1,.05,90);
function size(){const w=$('#view').clientWidth||1,h=$('#view').clientHeight||1;r.setPixelRatio(Math.min(devicePixelRatio,Q.level==='low'?1:1.75));r.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()}
// ---------- what the building is made of, for walking into and sitting on
const solids=[],seats=[],uses=[],clicks=[],solid=(x,z,w,d)=>solids.push({x0:x-w/2-.27,x1:x+w/2+.27,z0:z-d/2-.27,z1:z+d/2+.27}),addSeat=s=>seats.push(s);
const blocked=(x,z)=>{if(Math.abs(x)>HALL.X-.45||Math.abs(z)>HALL.Z-.45)return true;for(const s of solids)if(x>s.x0&&x<s.x1&&z>s.z0&&z<s.z1)return true;return false};
const world={scene:sc,solid,seat:addSeat,uses,clicks,me,net:()=>net,people:()=>[{...me(),x:pos.x,z:pos.z,you:true},...[...people.values()].map(q=>({pid:q.p.me.pid,name:q.p.me.name,x:q.pe.pos.x,z:q.pe.pos.z}))],toast:(a,b)=>toast(a,b,'info'),look(v){const old=eyes;eyes=v;if(!v)old?.leave?.();hudDraw()},
 keep(k,d){if(net)net.keep(k,d);else store.set('solo.'+k,d)}};
const plots=[],plotNames={};let hall,arcadeTick;
async function build(){
 await Promise.all(['400 40px Pacifico','600 40px Oswald','400 40px Oswald','400 40px Rye','400 40px "Patrick Hand"'].map(f=>document.fonts.load(f))).catch(()=>{});
 hall=buildHall(sc,solid);buildBowling(sc,solid);arcadeTick=buildArcade(sc,solid);buildScreenCorner(sc,solid,addSeat);shelf=buildShelf(sc,solid);
 // each plot is its own file. If one is broken the rest still open
 const files=await Promise.all(PLOTS.map(p=>import(`./plots/plot-${String(p.n).padStart(2,'0')}.js`).then(m=>m.default).catch(e=>{console.error(`Plot ${p.n} would not load`,e);return null})));
 files.forEach((def,i)=>{const p=new Plot(i+1,world);p.open(def);plots.push(p);if(def?.build)plotNames[i+1]=def.name||'Plot '+(i+1)});
 if(Object.keys(plotNames).length){const m=hall.map.material.map;drawMap(m.image.getContext('2d'),m.image.width,m.image.height,null,[],plotNames);m.needsUpdate=true}
 solid(T.x,T.z,T.L+.1,T.W+.1)}
// ---------- messages
let tt=0;function toast(m,sub,kind='info'){if(!m&&!sub)return;const t=$('#toast');t.className=kind;t.replaceChildren();if(m)t.append(el('b','',m));if(sub)t.append(el('span','',sub));t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,3200)}
function ask(title,sub,btns){const d=$('#ask');d.replaceChildren(el('h2','',title));if(sub)d.append(el('p','',sub));btns.forEach(([t,f,s],i)=>{const b=el('button',i?'':'go',t);if(s)b.append(el('small','',s));b.onclick=()=>{show('#askw',false);f()};d.append(b)});show('#askw',true);d.querySelector('button')?.focus()}
const open=()=>['#askw','#panel','#mapw','#emw','#gmw'].find(q=>!$(q).hidden);
// something else has the view and the controls: the pool table, a game on it, or the big screen
const held=()=>pool.busy()||tbl.in()||scr.on;
// ---------- walking
const away=(x,z)=>Math.hypot(x-pos.x,z-pos.z),EYE=1.52;
function sit(s){seat=s;look.yaw=s.yaw;look.pitch=-.05;hudDraw()}
function stand(){if(!seat)return;pos.set(seat.out[0],EYE,seat.out[1]);seat=null;hudDraw()}
const taken=s=>[...people.values()].some(q=>q.s===s.id);
function walk(dt){let f=(keys.f||0)-(keys.b||0)+(stick.y||0),s=(keys.r||0)-(keys.l||0)+(stick.x||0);const n=Math.hypot(f,s);if(n<.08)return;if(seat)stand();if(n>1){f/=n;s/=n}const v=(run||keys.run?6.2:2.5)*dt,c=Math.cos(look.yaw),q=Math.sin(look.yaw),dx=(-q*f+c*s)*v,dz=(-c*f-q*s)*v,out=blocked(pos.x,pos.z);if(out||!blocked(pos.x+dx,pos.z))pos.x+=dx;if(out||!blocked(pos.x,pos.z+dz))pos.z+=dz;pos.x=clamp(pos.x,-HALL.X+.5,HALL.X-.5);pos.z=clamp(pos.z,-HALL.Z+.5,HALL.Z-.5)}
// what the E button would do here
function nearest(){if(seat)return{label:'Stand up',go:stand};if(eyes)return{label:'Step back',go:()=>world.look(null)};if(pos.x>TV.x-4.6&&Math.abs(pos.z-TV.z)<TV.w/2+.8)return{label:'Use the big screen',go:()=>scr.open()};let b=null,bd=9;for(const u of uses){const d=away(u.x,u.z);if(d<u.r&&d<bd){bd=d;b={label:typeof u.label==='function'?u.label():u.label,go:u.go}}}if(b)return b;
 {const dx=Math.max(0,Math.abs(pos.x-T.x)-T.L/2),dz=Math.max(0,Math.abs(pos.z-T.z)-T.W/2);if(Math.hypot(dx,dz)<1.1&&pool.mine()&&!pool.play)return{label:'Play my shot',go:()=>pool.sit()}}
 {const d=pos.z-SHELF.z;if(pos.x>SHELF.x&&pos.x<SHELF.x+2.3&&Math.abs(d)<SHELF.w/2+.3)return d<-.2?{label:pool.L?'Chalkboard: join the game':'Chalkboard: start a game',go:()=>pool.menu()}:d<.55?{label:'Beer pong',go:()=>tbl.pongAsk()}:{label:'Sunk!',go:()=>tbl.seaAsk()}}
 for(const s of seats){const d=away(s.x,s.z);if(d<1.35&&d<bd&&!taken(s)){bd=d;b={label:'Sit: '+s.n,go:()=>sit(s)}}}return b}
let act=null,actK='';function useTick(){act=ui==='play'&&!held()&&!open()?nearest():null;const k=act?.label||'';if(k!==actK){actK=k;const b=$('#use');b.hidden=!act;if(act)b.textContent=(TOUCH?'':'E   ')+k}}
// ---------- controls
const stick={x:0,y:0},pads=new Map();
function controls(){const c=r.domElement;let moved=0;
 c.onpointerdown=e=>{A.unlock();if(ui!=='play')return;c.setPointerCapture(e.pointerId);pads.set(e.pointerId,[e.clientX,e.clientY]);moved=0;if(tbl.in()){tbl.down(e);return}if(pool.busy())pool.down(e)};
 c.onpointermove=e=>{const p=pads.get(e.pointerId);if(!p)return;if(tbl.in()){tbl.move(e);return}if(pool.busy()){pool.move(e);return}const dx=e.clientX-p[0],dy=e.clientY-p[1];moved+=Math.abs(dx)+Math.abs(dy);if(!eyes&&!scr.on){look.yaw+=dx*.0044*opt.sens;look.pitch=clamp(look.pitch+dy*.0044*opt.sens,-1.3,1.25)}pads.set(e.pointerId,[e.clientX,e.clientY])};
 c.onpointerup=c.onpointercancel=e=>{pads.delete(e.pointerId);if(tbl.in()){tbl.up(e);return}if(pool.busy()){pool.up(e);return}pool.drag=pool.grab=null;if(e.type==='pointerup'&&moved<7&&ui==='play')tap(e)};
 c.addEventListener('wheel',e=>{e.preventDefault();if(pool.busy())pool.wheel(e.deltaY)},{passive:false});
 const wm={w:'f',arrowup:'f',s:'b',arrowdown:'b',a:'l',arrowleft:'l',d:'r',arrowright:'r'},typing=e=>/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)&&e.target.type!=='range';
 addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k==='escape'){if(maker.open){maker.close();return}if(ui==='play'&&!['#askw','#panel','#mapw','#emw'].some(q=>!$(q).hidden)&&scr.key(e)){e.preventDefault();return}const o=open();if(o==='#askw'){const b=[...$('#ask').children].filter(q=>q.tagName==='BUTTON');b[b.length-1]?.click()}else if(o)show(o,false);else if(eyes)world.look(null);else if(ui==='play')panel();return}if(ui!=='play'||maker.open||typing(e))return;if(scr.key(e))return;if(scr.on||tbl.in()){if(k===' '&&tbl.aiming()){pool.keys.throw=1;e.preventDefault()}if(k!=='m'&&k!=='q'||tbl.in())return}if(open()){if(k==='m'&&!e.repeat)show('#mapw',false);if(k==='q'&&!e.repeat)show('#emw',false);return}if(pool.busy()){if(pool.key(k,true,e))e.preventDefault();return}if(k==='shift')keys.run=1;if(wm[k]){keys[wm[k]]=1;e.preventDefault()}if(e.repeat)return;if(k==='e'||k==='enter'){act?.go();e.preventDefault()}if(k==='m')map();if(k==='q')emotes()});
 addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k==='shift')keys.run=0;if(wm[k])keys[wm[k]]=0;scr.keyUp(e);if(k===' '&&pool.keys.throw){pool.keys.throw=0;if(pool.pow>.06)tbl.throw();else pool.setPow(0)}if(pool.busy())pool.key(k,false,e)});addEventListener('blur',()=>{for(const k in keys)keys[k]=0;stick.x=stick.y=0});
 const s=$('#stick'),mv=e=>{const b=s.getBoundingClientRect();let x=(e.clientX-b.left)/b.width*2-1,y=1-(e.clientY-b.top)/b.height*2;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}stick.x=x;stick.y=y;s.firstElementChild.style.transform=`translate(${x*44}px,${-y*44}px)`},off=()=>{stick.x=stick.y=0;s.firstElementChild.style.transform=''};s.onpointerdown=e=>{A.unlock();s.setPointerCapture(e.pointerId);mv(e)};s.onpointermove=e=>{if(s.hasPointerCapture(e.pointerId))mv(e)};s.onpointerup=s.onpointercancel=off;
 $('#use').onclick=()=>{A.unlock();act?.go()};$('#bmenu').onclick=panel;$('#bmap').onclick=map;$('#mapx').onclick=()=>show('#mapw',false);$('#bemo').onclick=emotes;$('#emx').onclick=()=>show('#emw',false);$('#brun').onclick=()=>{run=!run;$('#brun').setAttribute('aria-pressed',run)};
 for(const b of['#bmenu','#bmap','#bemo','#brun','#use'])$(b).addEventListener('click',()=>document.activeElement?.blur())}
const ray=new THREE.Raycaster();function tap(e){if(scr.on||eyes==null&&away(TV.x,TV.z)<17){if(scr.tap(e))return;if(scr.on)return}const b=r.domElement.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);const h=ray.intersectObjects(clicks,true)[0];if(!h||h.distance>5)return;for(let o=h.object;o;o=o.parent)if(o.userData.click){o.userData.click(h);return}}
function map(){if(scr.on)scr.back();show('#mapw',true);mapDraw()}
function mapDraw(){if($('#mapw').hidden)return;const c=$('#map');drawMap(c.getContext('2d'),c.width,c.height,{x:pos.x,z:pos.z,yaw:look.yaw},world.people().filter(q=>!q.you),plotNames)}
let emAt=0;function emotes(){if(held())return;const w=$('#eml');if(!w.children.length)for(const e of EMOTES){const b=el('button','',`${e.i} ${e.n}`);b.onclick=()=>{show('#emw',false);const t=performance.now();if(t<emAt)return;if(!net||!people.size){toast('Nobody here to see it','','info');return}emAt=t+1200;net.send('emote',{k:e.k});toast(`${e.i} ${e.n}`,'The others can see you','info')};w.append(b)}show('#emw',true)}
// ---------- the menu while playing
function panel(){if(ui!=='play')return;$('#ver').textContent=`${NAME}, ${VERSION}`;$('#vol').value=opt.vol;$('#sens').value=opt.sens;$('#gfx').value=Q.level==='low'?'low':'high';$('#guide').checked=pool.guideOn;$('#ytno').checked=!scr.off;const w=$('#cues');if(!w.children.length)for(const[id,n]of CUES){const b=el('button','');b.dataset.id=id;b.append(el('span','',n));b.onclick=()=>{pool.setCue(id);net?.send('cue',{id});cueMark()};w.append(b);b.lazy=()=>{b.lazy=null;b.append(cuePic(id,300,16))}}const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.lazy?.()}),{root:w});[...w.children].forEach(b=>b.lazy&&io.observe(b));cueMark();show('#panel',true)}
const cueMark=()=>{for(const b of $('#cues').children)b.setAttribute('aria-pressed',b.dataset.id===pool.cueId)};
function setGfx(l){if(l===Q.level)return;setQ(l);opt.gfx=l;saveOpt();gfx();for(const q of people.values())q.pe.setLook(q.pe.look);demo.setLook(demo.look)}
function gfx(){const low=Q.level==='low';r.shadowMap.enabled=!low;dress(sc,low);pool.cue.userData.id=null;sc.traverse(o=>{if(o.material&&!Array.isArray(o.material))o.material.needsUpdate=true});size()}
// ---------- getting in
const chars=()=>store.get('chars',[]);
function page(p){for(const[q,k]of[['#mhome','home'],['#mpw','pw'],['#mwho','who'],['#mset','setup']])show(q,k===p);if(p==='who')whoDraw();if(p==='pw'){$('#mword').value=store.get('word','');if(!TOUCH)$('#mword').focus()}}
function whoDraw(){const w=$('#whol');w.replaceChildren();for(const c of chars()){const d=el('div','who'),p=el('button','go',`Go in as ${c.name}`),x=el('button','','Change'),z=el('button','','Delete');p.onclick=()=>{A.unlock();enter(c)};x.onclick=()=>maker.start(c);z.onclick=()=>ask(`Delete ${c.name}?`,'',[['Keep them',()=>{}],['Delete',()=>{store.set('chars',chars().filter(q=>q.id!==c.id));whoDraw()}]]);d.append(p,x,z);w.append(d)}const n=el('button',chars().length?'':'go','Make a new character');n.onclick=()=>maker.start(null);w.append(n)}
function menus(){$('#title').textContent=NAME.split(' ').map(s=>s[0]+s.slice(1).toLowerCase()).join(' ');document.title=$('#title').textContent;$('#mplay').onclick=()=>page('pw');$('#malone').onclick=()=>{word='';page('who')};document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>page('home'));
 $('#mpw').onsubmit=async e=>{e.preventDefault();const v=$('#mword').value.trim(),b=$('#mpw .go');if(b.disabled)return;if(v.length<3){$('#perr').textContent='Type the passcode first.';return}b.disabled=true;$('#perr').textContent='';const ok=await allowed(v).catch(()=>false);b.disabled=false;if($('#mpw').hidden)return;if(!ok){$('#perr').textContent='That passcode isn’t right.';return}word=v;store.set('word',$('#mrem').checked?v:'');page('who')};
 $('#mset').onsubmit=async e=>{e.preventDefault();const v=$('#sword').value.trim(),b=$('#sgo');if(b.disabled)return;show('#sout',false);if(v.length<10){$('#serr').textContent='Make it longer: at least 10 letters.';return}$('#serr').textContent='';b.disabled=true;$('#sfp').value=await fingerprint(v);b.disabled=false;show('#sout',true)};$('#scopy').onclick=async()=>{$('#sfp').select();try{await navigator.clipboard.writeText($('#sfp').value);$('#scopy').textContent='Copied';setTimeout(()=>$('#scopy').textContent='Copy it',1500)}catch{}};
 $('#vol').oninput=e=>{opt.vol=+e.target.value;A.setVol(opt.vol);saveOpt()};$('#sens').oninput=e=>{opt.sens=+e.target.value;saveOpt()};$('#guide').onchange=e=>{pool.guideOn=e.target.checked;store.set('guide',pool.guideOn)};$('#ytno').onchange=e=>scr.notForMe(!e.target.checked);$('#gfx').onchange=e=>setGfx(e.target.value);$('#pback').onclick=()=>show('#panel',false);$('#pout').onclick=()=>{show('#panel',false);leave()};$('#plook').onclick=()=>{show('#panel',false);const c=char,w=word;leave();word=w;page('who');maker.start(c)}}
async function enter(c){char=c;show('#menu',false);show('#hud',true);ui='play';demo.g.visible=false;pos.set(SPAWN.x+(Math.random()-.5)*3,EYE,SPAWN.z-Math.random());look.yaw=SPAWN.yaw;look.pitch=.04;seat=null;snap=true;if(word)await join(word);else{scr.join(null);tbl.join(null)}if(!word)for(const p of plots){const d=store.get('solo.plot-'+p.n);if(d!==null&&d!==undefined){p.last=d;p.saved.forEach(f=>f(d))}}roomDraw();hudDraw()}
function leave(){scr.leave();tbl.left();if(net){net.leave();net=null}for(const q of people.values())q.pe.free();people.clear();if(pool.play)A.stopAll();pool.play=null;pool.L=null;pool.S=null;pool.rev=0;pool.ui='walk';pool.idle();pool.hud();eyes=null;ui='menu';show('#hud',false);show('#menu',true);demo.g.visible=true;snap=true;page('home')}
// ---------- the others
async function join(w){const n=net=new Net({pid,name:okName(char.name),look:char.look,cue:pool.cueId});const tidyMe=p=>p.me={pid:String(p.me?.pid||p.sid),name:okName(p.me?.name),look:cleanLook(p.me?.look),cue:p.me?.cue};
 const greet=p=>{if(pool.rev)n.send('state',pool.pack(),{to:p.sid});n.send('cue',{id:pool.cueId},{to:p.sid});scr.late(p);tbl.late(p)};
 const room={net:n,pid,name:okName(char.name),here:id=>id===pid||[...n.peers.values()].some(p=>p.me?.pid===id)};scr.join(room);tbl.join(room);
 n.on('join',p=>{tidyMe(p);const pe=new Person(p.me.look,p.me.name);pe.tall=true;pe.tpos.set(SPAWN.x,0,SPAWN.z);sc.add(pe.g);people.set(p.sid,{pe,p,s:null,late:0});pool.cueOf.set(p.me.pid,p.me.cue);toast(`${p.me.name} is here`,'','info');greet(p);roomDraw()})
 .on('me',p=>{const q=people.get(p.sid);if(!q)return;tidyMe(p);q.pe.setLook(p.me.look);q.pe.setName(p.me.name);roomDraw()}).on('link',greet).on('status',roomDraw)
 .on('leave',p=>{const q=people.get(p.sid);if(q){q.pe.free();people.delete(p.sid)}if(pool.ra?.sid===p.sid)pool.ra=null;scr.gone(p);toast(`${p.me.name} left`,'','info');roomDraw()})
 .on('p',(m,p)=>{const q=people.get(p.sid);if(!q||!m)return;const e=q.pe,x=+m.x||0,z=+m.z||0;if(Math.hypot(x-e.tpos.x,z-e.tpos.z)>9)e.pos.set(x,0,z);e.tpos.set(x,0,z);e.tyaw=+m.y||0;e.pitch=+m.p||0;const s=m.s&&seats.find(k=>k.id===m.s);q.s=s?s.id:null;pool.onAim(p.sid,m.a);q.d=Number.isFinite(m.d)?Math.max(0,Math.min(1,m.d)):null;e.pose=s?'sit':m.a&&!m.a.pl?'shot':'stand';e.seat=s||null})
 .on('cue',(m,p)=>pool.cueOf.set(p.me?.pid,m?.id)).on('state',m=>pool.onState(m)).on('shot',m=>pool.onShot(m)).on('plot',(m,p)=>{const q=plots[(m?.n|0)-1];q?.msg.forEach(f=>f(m.d,{pid:p.me?.pid,name:p.me?.name}))})
 .on('tv',(m,p)=>scr.msg(m,p)).on('bp',(m,p)=>tbl.msg('bp',m,p)).on('sk',(m,p)=>tbl.msg('sk',m,p)).on('emote',(m,p)=>{const q=people.get(p.sid);if(q&&EMOTES.some(e=>e.k===m?.k)&&q.pe.emote(m.k))hear(q.pe.pos.clone().setY(1.2),.6,q.pe,2)})
 .on('doc',o=>{scr.doc(o.k);if(/^plot-\d+$/.test(o.k)){const q=plots[+o.k.slice(5)-1];if(q&&JSON.stringify(q.last)!==JSON.stringify(o.d)){q.last=o.d;q.saved.forEach(f=>f(o.d))}}clearTimeout(n.sv);n.sv=setTimeout(()=>store.set('docs.'+n.room,[...n.docs.values()].slice(-250)),800)});
 await n.join(w);for(const o of store.get('docs.'+n.room,[]))n.merge(o)}
function roomDraw(){const e=$('#room');e.replaceChildren();if(!net){e.append(el('b','','On your own'));return}const l=[...net.peers.values()].filter(p=>p.me);e.append(el('b','',l.length?`${l.length+1} here`:net.up?'Just you so far':'Connecting...'));if(!l.length&&net.up)e.append(el('span','','Others need the same passcode'));for(const p of l){const d=el('div','',p.me.name+(p.live?'':' (slow link)'));e.append(d)}}
let sent='',sentAt=0;function tellPos(t){if(!net||t-sentAt<.1)return;const m=pool.pose()||tbl.pose()||{x:+(seat?seat.x:pos.x).toFixed(2),z:+(seat?seat.z:pos.z).toFixed(2),y:+(seat?seat.yaw:look.yaw).toFixed(3),p:+look.pitch.toFixed(2),...(seat?{s:seat.id}:{})},k=JSON.stringify(m);if(k!==sent||t-sentAt>.9){sent=k;sentAt=t;net.send('p',m,{quick:true})}}
function others(dt,t){let i=0;for(const q of people.values()){const e=q.pe,d=away(e.pos.x,e.pos.z);q.late+=dt;if(d>26&&(++i+(t*60|0))%4)continue;if(pool.ra?.sid===q.p.sid&&pool.cue.visible&&!pool.play)e.cue={tip:pool.cue.position.clone(),dir:new THREE.Vector3(-1,0,0).applyQuaternion(pool.cue.quaternion)};else if(e.pose==='shot'&&!e.cue)e.pose='stand';const playing=pool.S&&!pool.S.local&&pool.S.pids.includes(q.p.me.pid);{const u=q.d;e.throwing=u==null?null:u}e.setCue(playing?pool.cueOf.get(q.p.me.pid)||'house':null);e.noCue=!!pool.play&&t-pool.play.t0<.34;e.update(Math.min(.2,q.late));q.late=0;if(e.tag)e.tag.scale.setScalar(1),e.tag.scale.set(.46*Math.max(1,d*.13),.1*Math.max(1,d*.13),1)}}
// ---------- every frame
const gp=new THREE.Vector3(),gt=new THREE.Vector3(),gu=new THREE.Vector3(),dm=new THREE.PerspectiveCamera(),gq=new THREE.Quaternion();let snap=true,last=0,hereT=0,errs=0,boardT=0;
// the chalkboard: what's on the table, and everybody's games won and played
function board(){const S=pool.S,o=tbl.what(),L=pool.L;let now='The table is free',sub='';if(o){now=o;sub=(tbl.sea.on?tbl.sea.st.p:tbl.pong.st?.p||[]).map(p=>p.name).join(' v ')}else if(S){now=S.mode==='practice'?`${S.names[0]} is practising`:S.mode==='killer'?`Killer: ${S.names.map((n,i)=>`${n} ${S.lives[i]}`).join(', ')}`:S.mode==='doubles'?`${S.names[0]} & ${S.names[2]}  ${S.frames[0]} - ${S.frames[1]}  ${S.names[1]} & ${S.names[3]}`:`${S.names[0]}  ${S.frames[0]} - ${S.frames[1]}  ${S.names[1]}`;sub=S.mode==='practice'?'':MODES[S.mode][0]}else if(L){now=`${L.p.map(p=>p.name).join(', ')} waiting for a game`;sub=MODES[L.mode][0]}const list=net?[...net.docs.values()].filter(d=>d.k.startsWith('w-')&&d.d?.n).map(d=>[okName(d.d.n),d.d.w||0,d.d.p||0]).sort((a,b)=>b[1]-a[1]||a[2]-b[2]):[];shelf.draw({now,sub,list})}
function camera(t,dt){let fov=66,k=9;const asp=cam.aspect;gu.set(0,1,0);
 if(ui==='menu'){if(maker.open){fov=maker.goal(gp,gt,asp,innerWidth,innerHeight)}else if(!$('#mwho').hidden){fov=maker.goal(gp,gt,asp,innerWidth,innerHeight,true)}else{const a=t*.045;gp.set(Math.cos(a)*9+1,3.1,Math.sin(a)*7+4);gt.set(Math.cos(a+1.1)*20,1.4,Math.sin(a+1.1)*18-2);fov=72}}
 else if(pool.busy()){const f=pool.view(t,asp,{p:gp,to:gt,up:gu});if(f===null)return;fov=f;k=pool.play?3.2:11}
 else if(tbl.in()){fov=tbl.view(gp,gt,asp);k=6}
 else if(scr.on){fov=scr.view(gp,gt,asp);k=6}
 else if(eyes){gp.set(...eyes.p);gt.set(...eyes.to);if(Math.abs(gp.x-gt.x)+Math.abs(gp.z-gt.z)<.05)gu.set(0,0,-1);fov=50}
 else{if(seat)gp.set(seat.x,seat.y,seat.z);else gp.copy(pos);dm.position.copy(gp);gq.setFromEuler(new THREE.Euler(look.pitch,look.yaw,0,'YXZ'));k=seat?9:60;gt.set(NaN,0,0)}
 if(!Number.isNaN(gt.x)){dm.up.copy(gu);dm.position.copy(gp);dm.lookAt(gt);gq.copy(dm.quaternion)}const q=snap?1:1-Math.exp(-dt*k);if(k===60&&cam.position.distanceTo(gp)<.8){cam.position.copy(gp);cam.quaternion.copy(gq)}else{const w=k===60?1-Math.exp(-dt*11):q;cam.position.lerp(gp,w);cam.quaternion.slerp(gq,w)}if(Math.abs(cam.fov-fov)>.01){cam.fov+=(fov-cam.fov)*q;cam.updateProjectionMatrix()}snap=false}
function hudDraw(){pool.hud()}
function frame(now){requestAnimationFrame(frame);const t=now/1000,dt=Math.min(.05,t-last||.016);last=t;try{
 if(ui==='play'&&!held()&&!eyes&&!open())walk(dt);if(pool.keys.throw&&tbl.aiming())pool.setPow(pool.pow+dt*.55);scr.step(t,dt);tbl.step(t,dt);document.body.classList.toggle('tblg',tbl.in());if(t-boardT>.5){boardT=t;board()}hall.tick(t);arcadeTick(t);for(const p of plots){if(p.near){const d=away(p.at.x,p.at.z);for(const[o,m]of p.near)o.visible=d<m}for(const f of p.ticks)f(t,dt)}pool.update(t,dt);if(demo.g.visible)demo.update(dt);others(dt,t);camera(t,dt);useTick();if(ui==='play'){tellPos(t);if(t-hereT>.2){hereT=t;const h=whereAmI(pos.x,pos.z),n=h.plot&&plotNames[h.plot];$('#here').textContent=(n?n+': ':'')+h.text;mapDraw();const nr=away(T.x,T.z)<9;if(nr!==pool.nearWas){pool.nearWas=nr;pool.hud()}}}scr.fit();scr.veil();r.render(sc,cam);scr.unveil();errs=0}catch(e){if(errs++<3)console.error(e);if(errs>200)throw e}}
async function start(){
 if(!document.createElement('canvas').getContext('webgl2')){$('#msg').textContent='This browser can’t show 3D. Try Chrome, Edge or Firefox.';return}
 await build();pool=new Pool({scene:sc,cam,$,el,toast,ask,me,net:()=>net,here:id=>id===pid||[...people.values()].some(q=>q.p.me?.pid===id),away,walkBack(x,z,yaw){let k=0;while(blocked(x,z)&&k++<60){x+=(x<T.x?-1:1)*.06;z+=(z<T.z?-1:1)*.06}pos.set(x,EYE,z);look.yaw=yaw;look.pitch=-.3;seat=null},store,canvas:r.domElement,other:()=>tbl?.what()||'',throwing:()=>!!tbl?.aiming(),throw:()=>tbl.throw(),extra:()=>[['Sunk!',()=>tbl.seaAsk(),'Battleships with pool balls. 2 players, or the computer'],['Beer pong',()=>tbl.pongAsk(),'2 players']]});
 const shared={scene:sc,cam,renderer:r,canvas:r.domElement,$,el,show,toast,ask,store,touch:TOUCH,people,stand:()=>stand(),hud:()=>pool.hud(),panel,cue:()=>pool.cueId,lookOf:()=>cleanLook(char?.look),lamp:pool.table.userData.lamp,tables:()=>tbl,screen:()=>scr,pool:()=>pool,selfies:()=>[],duck:()=>1,clear:()=>!open(),clearView:()=>!open(),place(x,z,yaw){pos.set(x,EYE,z);look.yaw=yaw;look.pitch=-.25;seat=null}};tbl=tableGames(shared);scr=bigScreen(shared);
 for(const[o,f]of[[shelf.board,()=>pool.menu()],[shelf.sunk,()=>tbl.seaAsk()],[shelf.pong,()=>tbl.pongAsk()]]){o.userData.click=f;clicks.push(o)}board();
 demo=new Person(cleanLook(chars()[0]?.look),'');demo.tag.visible=false;demo.tall=true;const DY=-Math.PI/2-.35;demo.tpos.set(-1.6,0,21.2);demo.tyaw=DY;sc.add(demo.g);{const l=new THREE.PointLight('#fff0de',5,5,1.4);l.position.set(-.3,1.9,21.4);sc.add(l)}
 maker=new Maker({demo,$,el,show,okName,rid,redraw(){},mic(){},done(c){const L=chars(),i=L.findIndex(q=>q.id===c.id);if(i>=0)L[i]=c;else L.push(c);store.set('chars',L.slice(-12))},opened(){show('#menu',false)},closed(){demo.setLook(chars()[0]?.look||demo.look);demo.tyaw=DY;show('#menu',true);page('who')}});
 A.setVol(opt.vol);controls();menus();new ResizeObserver(size).observe($('#view'));gfx();page(new URLSearchParams(location.search).has('setup')?'setup':'home');show('#msg',false);show('#menu',true);requestAnimationFrame(frame);
 // for testing from the browser's console
 window.game={enterAs(c,w){word=w;return enter(c)},pool,scr,tbl,shelf,plots,people,pos,look,cam,scene:sc,renderer:r,solids,seats,blocked,sit,stand,enter,get net(){return net},get ui(){return ui},world,setGfx,snap(){snap=true}}}
start().catch(e=>{console.error(e);$('#msg').textContent='Something went wrong opening the doors. Refresh the page to try again.'});

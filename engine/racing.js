// Tiny Racers on the pool table, started by the car on the shelving unit. The race itself is raceplay.js, the cars and tracks are race.js.
import * as THREE from 'three';
import * as A from './audio.js';
import {T} from './table.js';
import {RacePlay} from './raceplay.js';
export function racing(g){
const {scene:sc,cam,$,el,show,toast,ask,store}=g,PH=g.touch,v1=new THREE.Vector3(),okName=s=>String(s??'').replace(/[\u0000-\u001f]/g,'').trim().slice(0,14)||'Someone';let on=null;
const me=()=>on?{pid:on.pid,name:on.name}:{pid:'me',name:'You'},near=()=>cam.position.distanceTo(v1.set(T.x,1,T.z))<14,snd=(k,v,p)=>{if(race.in()||near())A.sfx(k,race.in()?v:v*.5,p||0)};
const race=new RacePlay(sc,{$,el,cam,ph:PH,online:()=>!!on,pid:()=>me().pid,name:()=>me().name,here:p=>on?on.here(p):p==='me',clean:okName,clear:()=>g.clear(),rtt:p=>{if(!on)return 0;for(const q of on.net.peers.values())if(q.me?.pid===p)return q.live?q.rtt||60:180;return 60},links:()=>on?on.net.links():[0,0],
 send(m,quick,pid,lane){if(!on)return;if(lane){on.net.lane('rc',m,lane==='far');return}if(!pid){on.net.send('rc',m,{quick:!!quick});return}for(const p of on.net.peers.values())if(p.me?.pid===pid)on.net.send('rc',m,{to:p.sid})},toast,
 busy:his=>{const t=g.tables(),S=g.pool().S;return his?!!t.sea.on||!!t.pong.st||!!S&&S.phase!=='over'&&S.mode!=='practice':t.busy()},
 snd,fart:v=>snd('rfart',v),engine:p=>race.in()||near()?A.engine(p):null,arc:()=>g.screen().arcMe(),arcSet:o=>g.screen().arcSet(o),earn(){},prefs(o){const p={car:0,col:-1,...store.get('race',{}),...(o||{})};if(o)store.set('race',p);return p},
 bests:i=>{const k='rn'+i;if(!on){const v=g.screen().arcMe()[k];return v?[['You',-v/1000]]:[]}return[...on.net.docs.values()].filter(o=>o.k.startsWith('a-')&&o.d?.s?.[k]).map(o=>[okName(o.d.n),-o.d.s[k]/1000]).sort((a,b)=>a[1]-b[1])},
 take(){g.stand();show('#toast',false)},left(){g.place(T.x-T.L/2-.9,T.z+.4,-Math.PI/2)},
 changed(k){if(k==='begin'){g.pool().yield();g.pool().hide(true);if(race.in()){g.screen().on&&g.screen().back();show('#askw',false)}}if(k==='end')g.pool().hide(false);if(k==='view'){g.place(T.x-T.L/2-.9,T.z+(Math.random()-.5)*2.2,-Math.PI/2);g.cut()}g.hud()}});race.lightIn();
const quit=()=>{if(!race.in())return;ask('Leave the race?',race.S.g.filter(p=>!p.bot).length>1?'The computer will drive your car. The others carry on.':'',[['Leave',()=>race.quit()],['Keep racing',()=>{}]])};
const hold=(id,k)=>{const b=$(id);b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);race.keys[k]=true;b.classList.add('on')};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{race.keys[k]=false;b.classList.remove('on')};b.oncontextmenu=e=>e.preventDefault()};hold('#rcL','l');hold('#rcR','r');hold('#rcD','dr');hold('#rcB','b');
{const u=$('#rci');u.onpointerdown=e=>{e.preventDefault();race.use(race.me())};u.oncontextmenu=e=>e.preventDefault()}$('#rcq').onclick=quit;$('#rcw').onclick=e=>{if(e.target.id==='rcw')race.leave()};
return{race,quit,ask(){A.unlock();race.open()},step:(t,d)=>race.frame(t,d),in:()=>race.in(),view:(gp,to,up)=>race.view(gp,to,up),what:()=>race.on?'There\'s a race on the table':'',names:()=>race.on?race.S.g.filter(p=>!p.bot).map(p=>p.name):[],busyPid:pid=>!!race.S?.g.some(p=>p.pid===pid),
 pose:()=>race.in()?{x:T.x+((race.me()%3)-1)*.62,z:T.z+(race.me()>2?1:-1)*(T.W/2+.34),y:race.me()>2?0:Math.PI,p:-.45}:null,
 join(o){on=o},late:p=>race.late(p.me?.pid),msg:(m,p)=>{if(p?.me)race.msg(m,p.me.pid)},left(){if(race.on)race.end();race.L=null;$('#rcw').hidden=true;on=null}}}

// Last Orders, the zombie game through the brain on the shelving unit. It downloads the first time somebody goes in, and draws itself.
// The game is zomgame.js and the other zom files.
import * as A from './audio.js';
import {Q} from './quality.js';
// g: {renderer,$,store,toast,touch,people,busy() what to finish first,enter(),out() after leaving}
export function lastOrders(g){
const {renderer:r,$,store,toast,people}=g,opt=Object.assign({},store.get('zom',{})),save=()=>store.set('zom',opt),okName=s=>String(s??'').replace(/[\u0000-\u001f]/g,'').trim().slice(0,14)||'Somebody',slug=n=>okName(n).toLowerCase().replace(/\s+/g,' ');
let zom=null,mod=null,on=null,bad=0,exp=1;const best=()=>on?on.net.docs.get('z-'+slug(on.name))?.d||{}:opt.zb||{};
function ask(){const w=g.busy();if(w){toast(w,'','info');return}go()}
async function go(){if(zom)return;A.unlock();zom={pre:1};bad=0;const d=document.createElement('div');d.id='zomin';d.textContent='Last Orders';document.body.append(d);requestAnimationFrame(()=>d.classList.add('on'));A.sfx('cswish',.7);g.enter();document.body.classList.add('zomb');exp=r.toneMappingExposure;r.toneMappingExposure=1.02;
 const back=()=>{d.classList.remove('on');setTimeout(()=>d.remove(),500)};
 try{mod??=await import('./zomhud.js');if(!zom)return back();const me=zom,V=$('#view');
  const z=new mod.ZomGame({r,ac:()=>A.ctx(),out:()=>A.main0(),net:()=>on?.net,sid:()=>on?.net.sid||'me',name:p=>okName(p?.me?.name||''),who:()=>on?[...on.net.peers.values()]:null,touch:g.touch||matchMedia('(pointer:coarse)').matches,level:()=>Q.level,w:()=>V.clientWidth,h:()=>V.clientHeight,wake:()=>A.unlock(),leave:out,sens:()=>opt.zs||1,setSens:v=>{opt.zs=v;save()},mus:()=>opt.zmu??.8,setMus:v=>{opt.zmu=v;save()},fxv:()=>opt.zfx??.7,setFx:v=>{opt.zfx=v;save()},wx:()=>opt.zwx??.3,setWx:v=>{opt.zwx=v;save()},record:()=>best().b||0,
   best:(b,k,h)=>{const o=best(),q={b:Math.max(o.b||0,b),k:(o.k||0)+k,h:(o.h||0)+h};if(on)on.net.keep('z-'+slug(on.name),{n:okName(on.name),...q});else{opt.zb=q;save()}}});
  if(zom!==me){z.kill_();return back()}zom=z;A.goAway(true);await z.open();back();if(zom!==z)return;z.root.focus?.()}
 catch(e){console.error(e);back();out();toast('The brain wouldn\'t wake up','Check your internet and try again','info')}}
function out(){if(!zom)return;const z=zom;zom=null;document.getElementById('zomin')?.remove();if(z.kill_){z.shut();z.kill_();z.bin?.()}A.goAway(false);document.body.classList.remove('zomb');r.setRenderTarget(null);r.toneMappingExposure=exp;if(r.shadowMap.enabled)r.shadowMap.needsUpdate=true;g.out()}
const names=()=>[...people.values()].filter(q=>q.zb).map(q=>q.p.me?.name||'Somebody');
return{ask,go,out,names,get in(){return!!zom},get zom(){return zom},size(){if(zom?.sc&&zom.cam)zom.size()},
 // true while it is on the screen instead of the building
 frame(d){if(!zom)return false;if(zom.sc)try{zom.frame(d);bad=0}catch(e){if(bad<3)console.error(e);if(++bad===90){out();toast('Last Orders hit a snag','You\'re back in the warehouse','info')}}return true},
 zm:(m,p)=>zom?.msg?.(m,p),zs:(d,p)=>{if(zom?.fast&&zom.sc)zom.fast(d,p)},gone:p=>zom?.leaveMate?.(p.sid),join(o){on=o},left(){out();on=null}}}

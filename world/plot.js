// What every plot is given to build with. See CLAUDE.md for how to use it.
// Inside a plot, x 0 and z 0 is the middle of its floor. +x is right and +z is towards the front doors. Each plot is 9 m by 8 m.
import {THREE,NEON,canvas,texture,mat,glow,put,box,cyl,tube,neonText,picture,pool,join,rnd} from './kit.js';
import {PLOT,PLOTS} from '../config.js';
const tape=texture(canvas(256,32,(c,W,H)=>{c.fillStyle='#ffd400';c.fillRect(0,0,W,H);c.fillStyle='#111';for(let x=-32;x<W;x+=64){c.beginPath();c.moveTo(x,H);c.lineTo(x+32,H);c.lineTo(x+64,0);c.lineTo(x+32,0);c.fill()}}));
function strip(g,w,h,x,y,z,flat,turn){const t=new THREE.PlaneGeometry(w,h),uv=t.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*w*1.6);const m=put(g,t,strip.m??=new THREE.MeshStandardMaterial({map:tape,emissive:'#fff',emissiveMap:tape,emissiveIntensity:.3,roughness:.6,side:THREE.DoubleSide}),x,y,z);if(flat){m.rotation.x=-Math.PI/2;m.rotation.z=turn?Math.PI/2:0}else m.rotation.y=turn?Math.PI/2:0;return m}
// the number on the floor stays for good, so a screenshot always shows which plot it is
function number(g,n,soon){const t=texture(canvas(512,512,(c,W)=>{c.clearRect(0,0,W,W);c.textAlign='center';c.textBaseline='middle';c.font='600 380px Oswald';c.lineWidth=22;c.strokeStyle='#0b0620';c.strokeText(n,W/2,W/2);c.fillStyle='#ffe14a';c.fillText(n,W/2,W/2)}));const m=put(g,new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}),soon?0:-PLOT.w/2+.75,.02,soon?.2:PLOT.d/2-.75);m.rotation.x=-Math.PI/2;m.scale.setScalar(soon?3.4:1.1);m.renderOrder=1}
export class Plot{
 constructor(n,world,at=PLOTS[n-1]){Object.assign(this,{n,world,w:PLOT.w,d:PLOT.d,THREE,NEON,mat,glow,canvas,texture});this.at=at;this.group=new THREE.Group();this.group.position.set(at.x,0,at.z);world.scene.add(this.group);this.ticks=[];this.msg=[];this.saved=[];this.joins=[];this.lefts=[];this.last=undefined}
 safe(f){return(...a)=>{try{return f(...a)}catch(e){if(!this.broke){this.broke=true;console.error(`Plot ${this.n} went wrong`,e)}}}}
 // ---- shapes. y is the middle of the shape, in metres from the floor
 box(w,h,d,color,x=0,y=h/2,z=0){return box(this.group,w,h,d,typeof color==='string'?mat(color):color,x,y,z)}
 cylinder(r,h,color,x=0,y=h/2,z=0){return cyl(this.group,r,r,h,typeof color==='string'?mat(color):color,x,y,z,24)}
 ball(r,color,x=0,y=r,z=0){return put(this.group,new THREE.SphereGeometry(r,24,16),typeof color==='string'?mat(color,.3):color,x,y,z)}
 add(o){this.group.add(o);return o}
 neon(text,o={}){const m=neonText(text,o);m.position.set(o.x||0,o.y??3,o.z||0);m.rotation.y=o.turn||0;this.group.add(m);return m}
 picture(w,h,draw,o={}){const m=picture(this.group,w,h,draw,o);if(o.flat)m.rotation.x=-Math.PI/2;return m}
 floorGlow(color,x=0,z=0,w=4,d=4){return pool(this.group,color,x,z,w,d,.35)}
 // ---- people
 solid(x,z,w,d){this.world.solid(this.at.x+x,this.at.z+z,w,d)}
 seat({x,z,height=.46,turn=0,name='Seat',out}){this.world.seat({id:`p${this.n}-${x}-${z}`,n:name,x:this.at.x+x,z:this.at.z+z,y:height+.72,h:height,f:0,yaw:turn,out:[this.at.x+(out?.[0]??x+Math.sin(turn)*.7),this.at.z+(out?.[1]??z+Math.cos(turn)*.7)]})}
 use({x,z,r=1.4,label,go}){const u={x:this.at.x+x,z:this.at.z+z,r,label,go:this.safe(go)};this.world.uses.push(u);return u}
 click(mesh,f){mesh.userData.keep=true;mesh.userData.click=this.safe(f);this.world.clicks.push(mesh)}
 // ---- time, and other people. Everybody in the room runs the same plot, so send what changed and draw it on arrival
 tick(f){this.ticks.push(this.safe(f))}
 send(data){this.world.net()?.send('plot',{n:this.n,d:data})}
 onMessage(f){this.msg.push(this.safe(f))}
 // somebody has just come in (or gone). Tell them how things stand with p.send, if you are the one in charge of it
 onJoin(f){this.joins.push(this.safe(f))}
 onLeave(f){this.lefts.push(this.safe(f))}
 here(pid){return this.people.some(q=>q.pid===pid)}
 // slot: for keeping several notes, each on its own (letters or numbers). onSaved gets it as the second thing
 save(data,slot){this.world.keep('plot-'+this.n+(slot==null?'':'.'+slot),data);this.kept(data,slot)}
 // it has arrived, from here or from somebody else. Nothing happens if it is what we already had
 kept(data,slot){const was=slot==null?this.last:this.slots?.[slot];if(JSON.stringify(was)===JSON.stringify(data))return;if(slot==null)this.last=data;else(this.slots??={})[slot]=data;this.saved.forEach(f=>f(data,slot))}
 onSaved(f){this.saved.push(this.safe(f));if(this.last!==undefined)this.safe(f)(this.last);for(const k in this.slots||{})this.safe(f)(this.slots[k],k)}
 get me(){return this.world.me()}
 get people(){return this.world.people()}
 say(title,text=''){this.world.toast(title,text)}
 // the player starts a game here: it has the view, the mouse and the keys until p.stop(). o: {view(from,to,shape) sets the two points
 // and gives back how wide the view is, down/move/up(where), key(name,down), esc() for Escape and the Leave button, pose(), left()}
 game(o){const a=this.at,s={};for(const k in o)s[k]=typeof o[k]==='function'?this.safe(o[k]):o[k];const v=s.view;s.view=(f,t,...r)=>{const w=v(f,t,...r);f.x+=a.x;f.z+=a.z;t.x+=a.x;t.z+=a.z;return w};if(s.pose){const q=s.pose;s.pose=()=>{const m=q();return m&&{...m,x:+(m.x+a.x).toFixed(2),z:+(m.z+a.z).toFixed(2)}}}s.plot=this;this.world.play(s)}
 stop(){if(this.playing)this.world.unplay()}
 get playing(){return this.world.playing()?.plot===this}
 // for things that are out of date a moment later: about 15 a second to people with a direct link, one a second to the others
 quick(data,key='q'){const n=this.world.net();if(!n)return;let far=false;for(const p of n.peers.values())if(!n.hand(p,'pq',{n:this.n,d:data}))far=true;if(far)n.post('pq',{n:this.n,d:data},{key:this.n+key})}
 // move the player's view to look at something (a board on a table, say), and give it back
 look(from,to,onLeave){const a=this.at;this.world.look({p:[a.x+from[0],from[1],a.z+from[2]],to:[a.x+to[0],to[1],a.z+to[2]],leave:onLeave&&this.safe(onLeave)})}
 unlook(){this.world.look(null)}
 // small things that needn't be drawn from the far side of the building
 nearOnly(o,metres=16){o.userData.keep=true;(this.near??=[]).push([o,metres]);return o}
 keepLoose(o){o.userData.keep=true;return o}
 // ---- set up by the game
 open(def){this.def=def;const soon=!def||!def.build;number(this.group,this.n,soon);if(soon)this.soon();else{const e=this.safe(def.build);e(this);for(const s of[-1,1])strip(this.group,this.w,.05,0,.015,s*this.d/2,true),strip(this.group,this.d,.05,s*this.w/2,.015,0,true,true)}join(this.group)}
 soon(){const g=this.group,w=this.w/2-.1,d=this.d/2-.1,post=mat('#ffd400',.4),bl=mat('#15151c',.5);
  for(const s of[-1,1]){strip(g,w*2,.12,0,.016,s*d,true);strip(g,d*2,.12,s*w,.016,0,true,true)}
  // posts and tape on every side, with a way in at the front
  const P=[[-w,d],[-1.5,d],[1.5,d],[w,d],[-w,0],[w,0],[-w,-d],[0,-d],[w,-d]];for(const[x,z]of P){cyl(g,.035,.035,1.0,post,x,.5,z,8);cyl(g,.17,.2,.06,bl,x,.03,z,14);cyl(g,.05,.05,.05,bl,x,1.0,z,8)}
  const T=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),t=Math.abs(z1-z0)>.1;strip(g,L,.09,(x0+x1)/2,.86,(z0+z1)/2,false,t);this.solid((x0+x1)/2,(z0+z1)/2,t?.16:L,t?L:.16)};T(-w,d,-1.5,d);T(1.5,d,w,d);T(-w,d,-w,0);T(-w,0,-w,-d);T(w,d,w,0);T(w,0,w,-d);T(-w,-d,0,-d);T(0,-d,w,-d);
  const b=new THREE.Group();b.position.set(2.9,0,d-.55);g.add(b);for(const s of[-1,1])cyl(b,.03,.03,1.75,bl,s*.85,.87,0,8);picture(b,2.1,1.0,(c,W,H)=>{c.fillStyle='#12082f';c.fillRect(0,0,W,H);c.strokeStyle='#ff3fa4';c.lineWidth=9;c.strokeRect(9,9,W-18,H-18);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffe14a';c.font=`600 ${H*.34}px Oswald`;c.fillText('COMING SOON',W/2,H*.4,W*.88);c.fillStyle='#19e3ff';c.font=`600 ${H*.2}px Oswald`;c.fillText('PLOT '+this.n,W/2,H*.74)},{px:200,y:1.4,z:.03});box(b,2.16,1.06,.04,bl,0,1.4,0);this.solid(2.9,d-.55,2.1,.2)}
}

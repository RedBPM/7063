// Plot 11: ten arcade cabinets beside the pool corner. They're for show so far. Each one has its own number and its own place to
// stand, so they can be made playable one at a time: find it in CABINETS and give it a `play(p, cabinet)`.
import {cabinetMaker,cabinetNames} from '../world/fun.js';
// n: its number. game: which picture it has. x, z: where the back of it stands on the plot. turn: which way it faces (0 is towards the front doors)
export const CABINETS=[
 ...[-3.25,-1.95,-.65,.65,1.95,3.25].map((x,i)=>({n:i+1,game:i,x,z:-3.75,turn:0})),
 {n:7,game:6,x:-4.25,z:.1,turn:Math.PI/2},{n:8,game:7,x:-4.25,z:1.5,turn:Math.PI/2},
 {n:9,game:8,x:4.25,z:.1,turn:-Math.PI/2},{n:10,game:9,x:4.25,z:1.5,turn:-Math.PI/2}];
export default {name:'Arcade games',by:'7063',build(p){
 const cab=cabinetMaker(),col=Object.values(p.NEON);
 for(const c of CABINETS){const fx=Math.sin(c.turn),fz=Math.cos(c.turn);cab(p.group,c.x,c.z,c.turn,c.game);p.solid(c.x+fx*.43,c.z+fz*.43,fx?.9:.8,fx?.8:.9);
  // where the player stands, with the cabinet's number
  const sx=c.x+fx*1.35,sz=c.z+fz*1.35;p.picture(.7,.7,(x,W)=>{x.fillStyle=col[c.n%6];x.beginPath();x.arc(W/2,W/2,W*.48,0,7);x.fill();x.fillStyle='#12082f';x.beginPath();x.arc(W/2,W/2,W*.4,0,7);x.fill();x.fillStyle='#fff';x.font=`600 ${W*.5}px Oswald`;x.textAlign='center';x.textBaseline='middle';x.fillText(c.n,W/2,W*.53)},{x:sx,y:.014,z:sz,flat:true}).material.transparent=true;
  p.use({x:sx,z:sz,r:.75,label:`${c.n}: ${title(cabinetNames[c.game])}`,go(){if(c.play)c.play(p,c);else p.say(title(cabinetNames[c.game]),'This one isn\'t switched on yet. Coming soon')}})}
 p.neon('Arcade',{y:3.3,z:-3.6,size:1.5,color:p.NEON.pink});p.floorGlow(p.NEON.pink,0,-1,8,6)}};
const title=s=>s.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());

// Plot 11: the machines. Cover Charge, the two-player shooter (plots/plot-11/machine.js, and the fight in cover.js), Rack Attack
// (rack.js) and the air hockey table (hockey.js).
import {machine} from './plot-11/machine.js';
import {rack} from './plot-11/rack.js';
import {hockey} from './plot-11/hockey.js';
export default {name:'Machines',by:'7063',build(p){
 // one saved note for the whole plot, with a part for each machine
 let best={};p.onSaved(d=>{if(d&&typeof d==='object')best=d});const part=k=>({best:()=>Array.isArray(best[k])?best[k].filter(q=>Array.isArray(q)&&Number.isFinite(q[1])):[],keep:v=>p.save({...best,[k]:v})});
 const cover=machine(p,-2.6,-2.7,part('cc')),ra=rack(p,.15,-3.2,part('ra')),hk=hockey(p,2.75,-1.9);p.onMessage((m,f)=>{if(!m)return;if(m.k==='r'||m.k==='ro')ra.msg(m,f);else if(m.k?.[0]==='h'&&m.k!=='h')hk.msg(m,f)});
 p.test={cover,rack:ra,hockey:hk};p.neon('Machines',{x:0,y:3.75,z:-3.7,size:1.3,color:p.NEON.pink})}};

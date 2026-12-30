// Plot 11: the machines. Cover Charge, the two-player shooter (plots/plot-11/machine.js, and the fight in cover.js).
import {machine} from './plot-11/machine.js';
export default {name:'Cover Charge',by:'7063',build(p){
 // one saved note for the whole plot, with a part for each machine
 let best={};p.onSaved(d=>{if(d&&typeof d==='object')best=d});const part=k=>({best:()=>Array.isArray(best[k])?best[k].filter(q=>Array.isArray(q)&&Number.isFinite(q[1])):[],keep:v=>p.save({...best,[k]:v})});
 p.test={cover:machine(p,-2.2,-2.7,part('cc'))};
 p.neon('Machines',{x:0,y:3.75,z:-3.7,size:1.3,color:p.NEON.pink})}};

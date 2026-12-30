// Plot 12: the claw machine (plots/plot-12/claw.js), the mirror where you put on what you have won, the photo booth and its wall
// (booth.js). The prizes are in engine/prizes.js.
import {Studio} from './plot-12/studio.js';
import {claw,mirror} from './plot-12/claw.js';
import {booth} from './plot-12/booth.js';
export default {name:'Prizes and photos',by:'7063',build(p){
 const studio=new Studio(p.world),cw=claw(p,-2.55,-2.3,studio),mi=mirror(p,-.35,-3.45,0,studio,cw),bo=booth(p,1.75,-2.75,studio);bo.hang(3.95,1.42,-1.0);
 p.onMessage((m,f)=>{if(m?.k?.[0]==='c')cw.msg(m,f);else if(m?.k?.[0]==='b')bo.msg(m,f)});p.test={claw:cw,mirror:mi,booth:bo,studio}}};

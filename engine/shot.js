// How hard a pull is, and how far the cue has to tip up to clear the rail.
import {P} from './physics.js';
export const speedOf=p=>.2+2.4*p+.9*p**3+5.54*p**8;
export function lie(x,y,an,off){const c=Math.cos(an),s=Math.sin(an),rx=c?((c>0?1:-1)*P.a+x)/c:9,ry=s?((s>0?1:-1)*P.b+y)/s:9,rd=Math.max(.02,Math.min(Math.abs(rx),Math.abs(ry))),hz=P.Rc*(1+off);return Math.min(.6,Math.max(.05,Math.atan2(.066+.012-hz,rd)))}

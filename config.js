// The few things the whole game shares. Change the name here and it changes everywhere.
export const NAME='7063 WAREHOUSE';
export const VERSION='v0.11 - The Tab and Two More Maps';
// Fingerprints of the only passcodes that work. Get one by opening the game with ?setup on the end of its address. Never put a passcode itself here.
// If this were empty, any passcode would work.
export const PASSCODES=['870c0881bc41810760c63827c7583f6b','1f8e015877da49c2c1513faf0cbac014'];
// The building, in metres. x runs left to right (west to east), z runs from the back wall (-24) to the front doors (+24).
export const HALL={X:27.5,Z:24,H:8};
export const SPAWN={x:0,z:21.6,yaw:0}; // yaw 0 looks at the back wall
// The twelve numbered plots: 9 m wide, 8 m deep, in three rows of four. Plot 1 is the back left one, plot 12 the front right one.
export const PLOT={w:9,d:8};
export const PLOTS=Array.from({length:12},(_,i)=>({n:i+1,x:[-12.5,-1.5,9.5,20.5][i%4],z:[-18.5,-8.5,1.5][i/4|0]}));
// The places that already exist, for the map and the "you are here" line
export const AREAS=[
 {name:'Bowling',x:-23.5,z:-7.7,w:7.6,d:31.4,c:'#ff9d2e'},
 {name:'Arcade',x:-23,z:14.6,w:9.4,d:14.6,c:'#ff3fa4'},
 {name:'Pool',x:12.9,z:15.6,w:8.2,d:6,c:'#19e3a0'},
 {name:'Big screen',x:22.3,z:15.4,w:10.2,d:12.4,c:'#ffe14a'},
 {name:'Booths',x:14,z:22,w:12,d:3.6,c:'#b58cff'},
 {name:'Entrance',x:0,z:20.5,w:9,d:7,c:'#19e3ff'}];
export function whereAmI(x,z){
 for(const p of PLOTS)if(Math.abs(x-p.x)<=PLOT.w/2&&Math.abs(z-p.z)<=PLOT.d/2)return{plot:p.n,text:`Plot ${p.n}  (x ${(x-p.x).toFixed(1)}, z ${(z-p.z).toFixed(1)})`};
 for(const a of AREAS)if(Math.abs(x-a.x)<=a.w/2&&Math.abs(z-a.z)<=a.d/2)return{plot:0,text:`${a.name}  (x ${x.toFixed(1)}, z ${z.toFixed(1)})`};
 return{plot:0,text:`Walkway  (x ${x.toFixed(1)}, z ${z.toFixed(1)})`}}

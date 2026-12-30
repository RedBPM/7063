// The dartboard and the darts, the real size: bull 1.73 m up, throwing line 2.37 m from the face, 8 mm doubles and trebles.
import * as THREE from 'three';
export const D={x:0,y:1.73,z:-2.9,line:2.37,r:[.00635,.0159,.099,.107,.162,.170],R:.2255},ORDER=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
export const oche=D.z+D.line,GOOD=.65,V0=5.64;
// what a dart at (x right, y up) from the bull is worth
export function score(x,y){const r=Math.hypot(x,y),k=D.r;if(r>k[5])return{n:0,m:0,s:0,t:'Miss'};if(r<k[0])return{n:25,m:2,s:50,t:'Bullseye'};if(r<k[1])return{n:25,m:1,s:25,t:'25'};const a=Math.atan2(x,y)/(Math.PI*2)*20,n=ORDER[((Math.round(a)%20)+20)%20],m=r>k[4]?2:r>k[2]&&r<k[3]?3:1;return{n,m,s:n*m,t:(m===3?'Treble ':m===2?'Double ':'')+n}}
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const face=()=>cv(1024,1024,(c,W)=>{const S=W/2/D.R,o=W/2;c.fillStyle='#0b0b0c';c.fillRect(0,0,W,W);const wedge=(i,a,b,col)=>{const p=Math.PI/20,m=i*2*p-Math.PI/2;c.beginPath();c.arc(o,o,b*S,m-p,m+p);c.arc(o,o,a*S,m+p,m-p,true);c.closePath();c.fillStyle=col;c.fill()};
 for(let i=0;i<20;i++){const dk=i%2===0,s=dk?'#17171a':'#e6d8b0',q=dk?'#b81d22':'#12703a';wedge(i,D.r[1],D.r[5],s);wedge(i,D.r[2],D.r[3],q);wedge(i,D.r[4],D.r[5],q)}
 // sisal: thousands of tiny fibre ends
 for(let i=0;i<42000;i++){const x=Math.random()*W,y=Math.random()*W;if(Math.hypot(x-o,y-o)>D.r[5]*S)continue;c.fillStyle=Math.random()<.5?'rgba(255,255,255,.055)':'rgba(0,0,0,.075)';c.fillRect(x,y,1.7,1.7)}
 for(const[r,col]of[[D.r[1],'#12703a'],[D.r[0],'#b81d22']]){c.beginPath();c.arc(o,o,r*S,0,7);c.fillStyle=col;c.fill()}
 c.strokeStyle='#c9ccd2';c.lineWidth=2.6;for(const r of D.r){c.beginPath();c.arc(o,o,r*S,0,7);c.stroke()}for(let i=0;i<20;i++){const a=(i+.5)*Math.PI/10-Math.PI/2;c.beginPath();c.moveTo(o+Math.cos(a)*D.r[1]*S,o+Math.sin(a)*D.r[1]*S);c.lineTo(o+Math.cos(a)*D.r[5]*S,o+Math.sin(a)*D.r[5]*S);c.stroke()}
 c.fillStyle='#f1f1ee';c.font='600 62px Oswald, sans-serif';c.textAlign='center';c.textBaseline='middle';ORDER.forEach((n,i)=>{const a=i*Math.PI/10-Math.PI/2;c.fillText(n,o+Math.cos(a)*.197*S,o+Math.sin(a)*.197*S+4)})});
const mat=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.5,...o});
// a dart points along -z; its tip is at the origin
export function dart(col='#c0272d'){const g=new THREE.Group(),st=mat('#e4e6ec',{metalness:.3,roughness:.28,emissive:'#8a90a0',emissiveIntensity:.4}),bk=mat('#17171a'),cy=(a,b,h,z,m,s=10)=>{const q=new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,s),m);q.rotation.x=-Math.PI/2;q.position.z=z+h/2;q.castShadow=true;g.add(q)};cy(.0011,.0002,.026,0,st,6);cy(.0032,.0022,.008,.026,st);cy(.0034,.0034,.040,.034,st);for(let i=0;i<7;i++)cy(.0037,.0037,.0022,.037+i*.005,mat('#8d9097',{metalness:.9,roughness:.35}));cy(.0024,.0032,.006,.074,st);cy(.0021,.0024,.040,.080,bk);
 const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(.0185,.012);s.lineTo(.0185,.030);s.lineTo(0,.038);s.closePath();const f=new THREE.ShapeGeometry(s),fm=mat(col,{side:THREE.DoubleSide,roughness:.4,emissive:col,emissiveIntensity:.6});for(let i=0;i<4;i++){const h=new THREE.Group(),q=new THREE.Mesh(f,fm);q.rotation.x=Math.PI/2;h.rotation.z=i*Math.PI/2+Math.PI/4;h.position.z=.112;q.castShadow=true;h.add(q);g.add(h)}return g}
export const board=()=>{const f=face();return new THREE.Mesh(new THREE.CylinderGeometry(D.R,D.R,.036,64),[mat('#111113',{roughness:.9}),mat('#d8ccb8',{map:f,roughness:1,emissive:'#fff0d8',emissiveMap:f,emissiveIntensity:.55}),mat('#111113')])};
// what the aim and the pull turn into. V0 is the throw that lands where you aim; the pull bar marks it at GOOD
export function throwOf(ax,ay,pow){const p=[D.x+.09,1.80,oche-.33],dx=D.x+ax-p[0],dz=D.z-p[2],d=Math.hypot(dx,dz),h=D.y+ay-p[1],G=9.81,V2=V0*V0,th=Math.atan((V2-Math.sqrt(V2*V2-G*(G*d*d+2*h*V2)))/(G*d)),V=V0+1.6*(pow-GOOD),c=Math.cos(th)*V;return{p,v:[dx/d*c,Math.sin(th)*V,dz/d*c],a:.09+Math.random()*.10,f:Math.random()*6.28,r:Math.random()*1.57}}
// where it hits: x right and y up from the bull, and how long it takes
export function land(m){const T=(D.z-m.p[2])/m.v[2],y=m.p[1]+m.v[1]*T-4.905*T*T;return{T,x:m.p[0]+m.v[0]*T-D.x,y:y-D.y}}
export function at(m,t,o){const vy=m.v[1]-9.81*t,vh=Math.hypot(m.v[0],m.v[2]),s=vh*t;o.position.set(m.p[0]+m.v[0]*t,m.p[1]+m.v[1]*t-4.905*t*t,m.p[2]+m.v[2]*t);o.rotation.set(Math.atan2(vy,vh)+m.a*Math.exp(-.55*s)*Math.cos(s/2.16*6.283+m.f),Math.atan2(-m.v[0],-m.v[2]),m.r+t*6,'YXZ')}
// a slice of the board, for lighting up what to aim at. ring: 0 the whole number, 2 the double, 3 the treble
export function slice(n,ring){const s=new THREE.Shape(),k=D.r,p=Math.PI/20;if(n===25){s.absarc(0,0,k[1]+.004,0,Math.PI*2);return new THREE.ShapeGeometry(s,24)}const m=Math.PI/2-ORDER.indexOf(n)*Math.PI/10,[a,b]=ring===2?[k[4]-.003,k[5]+.003]:ring===3?[k[2]-.003,k[3]+.003]:[k[1],k[5]];s.absarc(0,0,b,m-p,m+p,false);s.absarc(0,0,a,m+p,m-p,true);return new THREE.ShapeGeometry(s,8)}

// Ten-pin bowling, the hard sums. Everything is worked out in steps with nothing but plus, minus, times, divide and square root, so the
// same throw knocks down the same pins on every computer. x: across the lane. y: up. z: 0 at the foul line, going negative to the pins.
export const LANE={W:1.054,L:18.29,GUT:.24,R:.108,GAP:.3048,ROW:.264,DECK:.03};
const G=9.81,MP=1.53,MB=6.6,IT=.0150,IA=.0021,COM=.147,HALF=LANE.W/2,WALL=HALF+LANE.GUT;
// a pin is a stack of balls, plus a flat foot to stand on
const S=[[-.097,.043],[-.032,.0605],[.030,.046],[.075,.031],[.110,.024],[.160,.030],[.203,.0315]],FOOT=.027,OCT=[[1,0],[.7071,.7071],[0,1],[-.7071,.7071],[-1,0],[-.7071,-.7071],[0,-1],[.7071,-.7071]];
export const SPOTS=[];for(let r=0;r<4;r++)for(let k=0;k<=r;k++)SPOTS.push([(k-r/2)*LANE.GAP,-LANE.L-r*LANE.ROW]);
const axis=p=>{const[x,y,z,w]=p.q;return[2*(x*y-w*z),1-2*(x*x+z*z),2*(y*z+w*x)]},turn=(p,a,b,c)=>{const[x,y,z,w]=p.q,tx=2*(y*c-z*b),ty=2*(z*a-x*c),tz=2*(x*b-y*a);return[a+w*tx+y*tz-z*ty,b+w*ty+z*tx-x*tz,c+w*tz+x*ty-y*tx]};
export class Roll{
 // up: which pins are standing (ten 1s and 0s). t: {x: where it's let go, a: sideways lean, v: speed, s: spin -1 to 1}
 constructor(up,t){this.T=0;this.t=t;this.ev=[];this.pins=SPOTS.map(([x,z],i)=>({i,on:!!up[i],awake:false,gone:!up[i],p:[x,COM,z],q:[0,0,0,1],v:[0,0,0],w:[0,0,0],s:0}));this.b={p:[t.x,LANE.R,-.1],v:[t.a*t.v,0,-t.v],spin:t.s,gut:0,on:true,roll:0};this.done=false;this.still=0;this.hit=0}
 imp(p,r,j,k=1){p.v[0]+=k*j[0]/MP;p.v[1]+=k*j[1]/MP;p.v[2]+=k*j[2]/MP;const t0=k*(r[1]*j[2]-r[2]*j[1]),t1=k*(r[2]*j[0]-r[0]*j[2]),t2=k*(r[0]*j[1]-r[1]*j[0]),a=p.ax,d=(a[0]*t0+a[1]*t1+a[2]*t2)*(1/IA-1/IT);p.w[0]+=t0/IT+a[0]*d;p.w[1]+=t1/IT+a[1]*d;p.w[2]+=t2/IT+a[2]*d}
 // how hard a point on a pin is to push along n
 soft(p,r,n){const c0=r[1]*n[2]-r[2]*n[1],c1=r[2]*n[0]-r[0]*n[2],c2=r[0]*n[1]-r[1]*n[0],a=p.ax,d=a[0]*c0+a[1]*c1+a[2]*c2;return 1/MP+(c0*c0+c1*c1+c2*c2-d*d)/IT+d*d/IA}
 vel(p,r){return[p.v[0]+p.w[1]*r[2]-p.w[2]*r[1],p.v[1]+p.w[2]*r[0]-p.w[0]*r[2],p.v[2]+p.w[0]*r[1]-p.w[1]*r[0]]}
 // against something that doesn't move: the lane, the gutter, the side walls
 fixed(p,r,n,deep,e,mu){const v=this.vel(p,r),vn=v[0]*n[0]+v[1]*n[1]+v[2]*n[2];let j=0;if(vn<0){j=-(1+(vn<-.35?e:0))*vn/this.soft(p,r,n);this.imp(p,r,[n[0]*j,n[1]*j,n[2]*j]);if(vn<-1.2)this.noise('floor',-vn)}
  const u=this.vel(p,r),un=u[0]*n[0]+u[1]*n[1]+u[2]*n[2],t=[u[0]-un*n[0],u[1]-un*n[1],u[2]-un*n[2]],l=Math.sqrt(t[0]*t[0]+t[1]*t[1]+t[2]*t[2]);if(l>1e-4){const d=[t[0]/l,t[1]/l,t[2]/l],f=Math.min(mu*(j+deep*60),l/this.soft(p,r,d));this.imp(p,r,[-d[0]*f,-d[1]*f,-d[2]*f])}
  const k=deep*.25;p.p[0]+=n[0]*k;p.p[1]+=n[1]*k;p.p[2]+=n[2]*k}
 noise(k,v){if(this.ev.length<60)this.ev.push([this.T,k,v])}
 step(h){this.T+=h;const b=this.b;
  if(b.on){const far=-b.p[2];if(!b.gut){if(far<LANE.L+.9){const dry=far<6?.10:far<11.5?.10+(far-6)*.045:1;b.v[0]+=b.spin*1.25*dry*h}b.v[2]+=.22*h;if(Math.abs(b.p[0])>HALF&&far<LANE.L+1.0){b.gut=b.p[0]>0?1:-1;b.v[0]=0;this.noise('gutter',-b.v[2])}}
   if(b.gut){b.p[0]+=(b.gut*(HALF+LANE.GUT/2)-b.p[0])*Math.min(1,h*9);b.p[1]+=(LANE.R-.085-b.p[1])*Math.min(1,h*9);b.v[2]*=1-.05*h}
   b.p[0]+=b.v[0]*h;b.p[2]+=b.v[2]*h;b.roll+=Math.sqrt(b.v[0]*b.v[0]+b.v[2]*b.v[2])*h/LANE.R;if(!b.gut&&far>LANE.L-.4&&Math.abs(b.p[0])>WALL-LANE.R){b.p[0]=(b.p[0]>0?1:-1)*(WALL-LANE.R);b.v[0]*=-.4}if(far>LANE.L+1.15){b.v[1]-=G*h;b.p[1]+=b.v[1]*h}if(far>LANE.L+1.9||b.v[2]>-.15&&far>1){b.on=false;this.noise('pit',4)}}
  const P=this.pins;for(const p of P)if(p.awake){p.v[1]-=G*h;p.ax=axis(p)}else p.ax=[0,1,0];
  if(b.on&&!b.gut&&-b.p[2]>LANE.L-.5)for(const p of P){if(p.gone)continue;const dx=p.p[0]-b.p[0],dy=p.p[1]-b.p[1],dz=p.p[2]-b.p[2];if(dx*dx+dy*dy+dz*dz>.16)continue;let best=null,bd=0;for(const[o,q]of S){const x=dx+p.ax[0]*o,y=dy+p.ax[1]*o,z=dz+p.ax[2]*o,d=Math.sqrt(x*x+y*y+z*z),k=q+LANE.R-d;if(k>bd){bd=k;best=[x/d,y/d,z/d,o,q]}}if(!best)continue;
   const n=best,r=[p.ax[0]*n[3]-n[0]*n[4],p.ax[1]*n[3]-n[1]*n[4],p.ax[2]*n[3]-n[2]*n[4]],v=this.vel(p,r),vn=(v[0]-b.v[0])*n[0]+(v[1]-b.v[1])*n[1]+(v[2]-b.v[2])*n[2];if(!p.awake){p.awake=true;this.hit||=this.T}
   if(vn<0){const j=-(1+.62)*vn/(this.soft(p,r,n)+1/MB);this.imp(p,r,[n[0]*j,n[1]*j,n[2]*j]);b.v[0]-=n[0]*j/MB;b.v[2]-=n[2]*j/MB;this.noise('pin',-vn)}const k=bd*.5;p.p[0]+=n[0]*k;p.p[1]+=Math.max(0,n[1]*k);p.p[2]+=n[2]*k}
  for(let i=0;i<10;i++){const a=P[i];if(a.gone)continue;for(let k=i+1;k<10;k++){const c=P[k];if(c.gone||!a.awake&&!c.awake)continue;const dx=c.p[0]-a.p[0],dy=c.p[1]-a.p[1],dz=c.p[2]-a.p[2];if(dx*dx+dy*dy+dz*dz>.2)continue;let bd=0,B=null;for(const[o,q]of S)for(const[u,w]of S){const x=dx+c.ax[0]*u-a.ax[0]*o,y=dy+c.ax[1]*u-a.ax[1]*o,z=dz+c.ax[2]*u-a.ax[2]*o,s=q+w,d2=x*x+y*y+z*z;if(d2>=s*s||d2<1e-9)continue;const d=Math.sqrt(d2);if(s-d>bd){bd=s-d;B=[x/d,y/d,z/d,o,q,u,w]}}if(!B)continue;
    const n=B,ra=[a.ax[0]*n[3]+n[0]*n[4],a.ax[1]*n[3]+n[1]*n[4],a.ax[2]*n[3]+n[2]*n[4]],rc=[c.ax[0]*n[5]-n[0]*n[6],c.ax[1]*n[5]-n[1]*n[6],c.ax[2]*n[5]-n[2]*n[6]],va=this.vel(a,ra),vc=this.vel(c,rc),vn=(vc[0]-va[0])*n[0]+(vc[1]-va[1])*n[1]+(vc[2]-va[2])*n[2];a.awake=c.awake=true;
    if(vn<0){const j=-(1+(vn<-.3?.66:0))*vn/(this.soft(a,ra,n)+this.soft(c,rc,n)),J=[n[0]*j,n[1]*j,n[2]*j];this.imp(c,rc,J);this.imp(a,ra,J,-1);
     // a little rub between them
     const u=[vc[0]-va[0]-vn*n[0],vc[1]-va[1]-vn*n[1],vc[2]-va[2]-vn*n[2]],l=Math.sqrt(u[0]*u[0]+u[1]*u[1]+u[2]*u[2]);if(l>.01){const f=Math.min(.12*j,l/(this.soft(a,ra,n)+this.soft(c,rc,n))*.5)/l,F=[-u[0]*f,-u[1]*f,-u[2]*f];this.imp(c,rc,F);this.imp(a,ra,F,-1)}if(vn<-.8)this.noise('pin',-vn)}
    const m=bd*.2;a.p[0]-=n[0]*m;a.p[1]-=n[1]*m;a.p[2]-=n[2]*m;c.p[0]+=n[0]*m;c.p[1]+=n[1]*m;c.p[2]+=n[2]*m}}
  let mv=b.on;for(const p of P){if(p.gone||!p.awake)continue;p.ax=axis(p);
   const pit=p.p[2]<-(LANE.L+3*LANE.ROW+.17),side=Math.abs(p.p[0])>HALF,fl=pit?-9:side?-.09:0;
   if(!pit){for(const[a,c]of OCT){const r=turn(p,a*FOOT,-COM,c*FOOT),d=fl-(p.p[1]+r[1]);if(d>0)this.fixed(p,r,[0,1,0],d,.25,.30)}
    for(const[o,q]of S){const r=[p.ax[0]*o,p.ax[1]*o-q,p.ax[2]*o],d=fl-(p.p[1]+r[1]);if(d>0)this.fixed(p,r,[0,1,0],d,.38,.26)}}
   for(const s of[-1,1])for(const[o,q]of[S[1],S[6]]){const r=[p.ax[0]*o+s*q,p.ax[1]*o,p.ax[2]*o],d=(p.p[0]+r[0])*s-WALL;if(d>0)this.fixed(p,r,[-s,0,0],d,.62,.2)}
   for(let i=0;i<3;i++){p.p[i]+=p.v[i]*h;p.w[i]*=1-.35*h;p.v[i]*=1-.08*h}
   const[x,y,z,w]=p.q,a=p.w[0]*h*.5,c=p.w[1]*h*.5,d=p.w[2]*h*.5;const n0=x+a*w+c*z-d*y,n1=y+c*w+d*x-a*z,n2=z+d*w+a*y-c*x,n3=w-a*x-c*y-d*z,l=Math.sqrt(n0*n0+n1*n1+n2*n2+n3*n3);p.q=[n0/l,n1/l,n2/l,n3/l];
   if(p.p[1]<-.7)p.gone=true;const e=p.v[0]*p.v[0]+p.v[1]*p.v[1]+p.v[2]*p.v[2]+.02*(p.w[0]*p.w[0]+p.w[1]*p.w[1]+p.w[2]*p.w[2]);if(e>.006&&p.ax[1]>.35&&p.p[1]>.02)mv=true}
  this.still=mv?0:this.still+h;if(this.still>.5||this.T>12||this.hit&&this.T-this.hit>4.2)this.done=true}
 // which pins are still standing
 left(){return this.pins.map(p=>p.on&&!p.gone&&axis(p)[1]>.9&&Math.abs(p.p[0])<HALF+.03?1:0)}
 finish(){while(!this.done)this.step(H);return this.left()}
}
export const H=1/400;
// ---- keeping score. rolls: how many pins each ball knocked down. Gives back ten frames: {b: what to write in the boxes, t: the running total or null, n: how many balls so far}
export function frames(rolls){const F=[];let i=0,sum=0,ok=true;for(let f=0;f<10;f++){const a=rolls[i],b=rolls[i+1],c=rolls[i+2],q={b:[],t:null,n:0,at:i};if(f<9){if(a===10){q.b=['','X'];q.n=1;if(ok&&c!=null&&b!=null)sum+=10+b+c,q.t=sum;else ok=false;i+=1}else{q.b=a==null?[]:b==null?[m(a)]:[m(a),a+b===10?'/':m(b)];q.n=a==null?0:b==null?1:2;if(ok&&a!=null&&b!=null&&(a+b<10||c!=null))sum+=a+b+(a+b===10?c:0),q.t=sum;else ok=false;i+=2}}
  else{const l=rolls.slice(i,i+3);q.n=l.length;q.b=l.map((v,k)=>v===10&&(k===0||l[k-1]===10&&(k===1||l[0]===10)||k===2&&l[0]!==10&&l[0]+l[1]===10)?'X':k===1&&l[0]!==10&&l[0]+v===10||k===2&&l[0]===10&&l[1]!==10&&l[1]+v===10?'/':m(v));const need=l[0]===10||l[0]+l[1]===10?3:2;if(ok&&l.length>=need)sum+=l.reduce((x,y)=>x+y,0),q.t=sum}F.push(q)}return F}
const m=v=>v===0?'-':String(v);
// where somebody is in their game: the frame (0 to 9), which ball of it, whether all ten pins go back up first, and whether they have finished
export function where(rolls){let i=0;for(let f=0;f<9;f++){if(i>=rolls.length)return{f,b:0,fresh:true,done:false};if(rolls[i]===10){i++;continue}if(i+1>=rolls.length)return{f,b:1,fresh:false,done:false};i+=2}
 const l=rolls.slice(i);if(!l.length)return{f:9,b:0,fresh:true,done:false};if(l.length===1)return{f:9,b:1,fresh:l[0]===10,done:false};if(l.length===2&&(l[0]===10||l[0]+l[1]===10))return{f:9,b:2,fresh:l[1]===10||l[0]!==10,done:false};return{f:9,b:l.length,fresh:true,done:true}}
export const total=rolls=>{const F=frames(rolls);let t=0;for(const f of F)if(f.t!=null)t=f.t;return t};

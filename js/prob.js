// Mathematics of the labs and of the tables. Parameters follow the formula sheet of the course: Geo starts at 1, Exp has a rate.
import {PHI} from './calc.js';
export {PHI};
const {exp,log,sqrt,abs,PI}=Math;
const LF=[0];export const lfact=n=>{for(let i=LF.length;i<=n;i++)LF[i]=LF[i-1]+log(i);return LF[n]};
export const choose=(n,k)=>k<0||k>n?0:exp(lfact(n)-lfact(k)-lfact(n-k));
export const bin=(n,p)=>k=>k<0||k>n?0:p<=0?+(k===0):p>=1?+(k===n):exp(lfact(n)-lfact(k)-lfact(n-k)+k*log(p)+(n-k)*log(1-p));
export const poi=l=>k=>k<0?0:exp(-l+k*log(l)-lfact(k));
export const geo=p=>k=>k<1?0:(1-p)**(k-1)*p;
export const hyp=(N,D,n)=>k=>choose(D,k)*choose(N-D,n-k)/choose(N,n);
export const gauss=(m,s)=>x=>exp(-((x-m)**2)/(2*s*s))/(s*sqrt(2*PI));
export const sum=(f,a,b)=>{let s=0;for(let k=a;k<=b;k++)s+=f(k);return s};
/** z with PHI(z)=p. */
export const zOf=p=>{let a=-9,b=9;for(let i=0;i<70;i++){const m=(a+b)/2;PHI(m)<p?a=m:b=m}return (a+b)/2};
/** t quantile: integrates the density by Simpson and solves by bisection. */
export const tcdf=(t,n)=>{const lg=x=>{const c=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,.001208650973866179,-.000005395239384953];let y=x,s=1.000000000190015;for(const k of c)s+=k/++y;return -(x+5.5)+(x+.5)*log(x+5.5)+log(2.5066282746310005*s/x)};const K=exp(lg((n+1)/2)-lg(n/2))/sqrt(PI),m=400,h=Math.atan(abs(t)/sqrt(n))/m,f=a=>Math.cos(a)**(n-1);let s=f(0)+f(m*h);for(let i=1;i<m;i++)s+=f(i*h)*(i%2?4:2);s=K*s*h/3;return t<0?.5-s:.5+s};
export const tOf=(p,n)=>{let a=0,b=700;for(let i=0;i<60;i++){const m=(a+b)/2;tcdf(m,n)<p?a=m:b=m}return (a+b)/2};
/* Polygons, for joint densities that are uniform on a region. */
export const area=p=>{let s=0;for(let i=0;i<p.length;i++){const [a,b]=p[i],[c,d]=p[(i+1)%p.length];s+=a*d-c*b}return abs(s)/2};
/** The part of the polygon where g(x,y)<=0, for a linear g. */
export const clip=(p,g)=>{const o=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],u=g(...a),v=g(...b);if(u<=0)o.push(a);if(u<0&&v>0||u>0&&v<0){const t=u/(u-v);o.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])])}}return o};
const curve=(f,a,b,n=60)=>Array.from({length:n+1},(_,i)=>{const x=a+(b-a)*i/n;return [x,f(x)]});
export const REGIONS=[
 {name:'ריבוע',tex:'0<x<1,\\ 0<y<1',p:[[0,0],[1,0],[1,1],[0,1]],cut:()=>[0,1],lim:['0','1']},
 {name:'מעל האלכסון',tex:'0<x<y<1',p:[[0,0],[1,1],[0,1]],cut:x=>[x,1],lim:['x','1']},
 {name:'מתחת לישר היורד',tex:'x>0,\\ y>0,\\ x+y<1',p:[[0,0],[1,0],[0,1]],cut:x=>[0,1-x],lim:['0','1-x']},
 {name:'מתחת לפרבולה',tex:'0<x<1,\\ 0<y<x^2',p:[...curve(x=>x*x,0,1),[1,0]],cut:x=>[0,x*x],lim:['0','x^2']}
];
/** Events of the region lab as lists of half planes that must all hold. */
export const EVENTS=[
 {id:'sum',name:'סכום',tex:'X+Y\\le t',g:t=>[(x,y)=>x+y-t],r:[0,2]},
 {id:'diff',name:'הפרש',tex:'X-Y\\le t',g:t=>[(x,y)=>x-y-t],r:[-1,1]},
 {id:'max',name:'מקסימום',tex:'\\max\\{X,Y\\}\\le t',g:t=>[x=>x-t,(x,y)=>y-t],r:[0,1]},
 {id:'min',name:'מינימום',tex:'\\min\\{X,Y\\}>t',g:t=>[x=>t-x,(x,y)=>t-y],r:[0,1]}
];
export const part=(R,E,t)=>E.g(t).reduce(clip,R.p);
export const prob=(R,E,t)=>area(part(R,E,t))/area(R.p);
/** Arrival times of a Poisson process on [0,T]. */
export const arrivals=(rate,T,r=Math.random)=>{const o=[];let t=0;for(;;){t+=-log(1-r())/rate;if(t>T)return o;o.push(t)}};
export const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;

// Static figures of the question pack, drawn as SVG from sampled points.
import {rich,esc} from './math.js';
const W0=640,H0=262,B=36;
export function fig(f){
  if(!f)return '';
  // sq: a region in the plane, drawn with equal units on both axes.
  const W=f.sq?380:W0,H=f.sq?Math.round(W*(f.y[1]-f.y[0])/(f.x[1]-f.x[0]))+B+8:H0;
  const X=v=>((v-f.x[0])/(f.x[1]-f.x[0])*W).toFixed(1),Y=v=>(H-B-(v-f.y[0])/(f.y[1]-f.y[0])*(H-B-8)).toFixed(1);
  const path=p=>{let d='';for(let i=0;i<p.length;i+=2)d+=(i?'L':'M')+X(p[i])+' '+Y(p[i+1]);return d};
  return `<figure class="fig${f.sq?' sq':''}"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${f.sq?'ציור התחום':'גרף מלווה לפתרון'}" direction="ltr">${(f.r||[]).map(r=>`<path class="r-${esc(r.s)}" d="${path(r.p)}Z"/>`).join('')}${f.xt.map(([v,l])=>`<path class="gr" d="M${X(v)} 4V${H-B}"/><text x="${Math.min(Math.max(+X(v),20),W-24)}" y="${H-8}">${esc(l)}</text>`).join('')}${(f.yt||[]).map(([v,l])=>`<path class="gr" d="M0 ${Y(v)}H${W}"/><text x="${Math.min(+X(0)-16,W-20)<12?12:+X(0)-16}" y="${+Y(v)+5}">${esc(l)}</text>`).join('')}<path class="ax" d="M0 ${Y(0)}H${W}"/>${f.sq?`<path class="ax" d="M${X(0)} 4V${H-B}"/>`:''}${f.c.map(l=>`<path class="c-${esc(l.s)}" d="${path(l.p)}"/>`).join('')}${f.d.map(([x,y,t])=>`<circle class="d-${esc(t)}" cx="${X(x)}" cy="${Y(y)}" r="${t==='m'?6.5:5}"/>`).join('')}</svg><figcaption class="box">${rich(f.cap)}</figcaption></figure>`;
}

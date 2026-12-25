// Reads a typed answer, shows how it was understood, and compares it with the known answer. No eval.
const C=(re,im=0)=>({re,im}),add=(a,b)=>C(a.re+b.re,a.im+b.im),neg=a=>C(-a.re,-a.im),mul=(a,b)=>C(a.re*b.re-a.im*b.im,a.re*b.im+a.im*b.re),
 abs=a=>Math.hypot(a.re,a.im),div=(a,b)=>{const d=b.re*b.re+b.im*b.im;return C((a.re*b.re+a.im*b.im)/d,(a.im*b.re-a.re*b.im)/d)},
 exp=a=>C(Math.exp(a.re)*Math.cos(a.im),Math.exp(a.re)*Math.sin(a.im)),ln=a=>C(Math.log(abs(a)),Math.atan2(a.im,a.re)),half=a=>C(a.re/2,a.im/2),I=C(0,1);
function pow(a,b){
  if(Math.abs(b.im)<1e-12&&Math.abs(b.re-Math.round(b.re))<1e-9&&Math.abs(b.re)<=64){let n=Math.abs(Math.round(b.re)),r=C(1);while(n--)r=mul(r,a);return b.re<0?div(C(1),r):r}
  return abs(a)===0?C(0):exp(mul(b,ln(a)));
}
const cosh=a=>half(add(exp(a),exp(neg(a)))),sinh=a=>half(add(exp(a),neg(exp(neg(a)))));
const cos=a=>cosh(mul(I,a)),sin=a=>neg(mul(I,sinh(mul(I,a))));
// Normal distribution: Taylor series near 0, continued fraction in the tails.
export const PHI=x=>{const a=Math.abs(x),d=Math.exp(-a*a/2)/Math.sqrt(2*Math.PI);let r;if(a<3){let t=a,s=a;for(let k=1;k<80;k++){t*=a*a/(2*k+1);s+=t}r=d*s;return x<0?.5-r:.5+r}let f=0;for(let k=60;k;k--)f=k/(a+f);r=d/(a+f);return x<0?r:1-r};
const whole=(a,m)=>{const n=Math.round(a.re);if(Math.abs(a.im)>1e-9||Math.abs(a.re-n)>1e-9||n<0)throw new Bad(m);return n};
const fact=a=>{let n=whole(a,'עצרת מוגדרת רק למספר שלם אי־שלילי.'),r=1;while(n>1)r*=n--;return C(r)};
const choose=(a,b)=>{const n=whole(a,'בבינום שני המספרים שלמים אי־שליליים.'),k=whole(b,'בבינום שני המספרים שלמים אי־שליליים.');if(k>n)return C(0);let r=1;for(let j=1;j<=Math.min(k,n-k);j++)r=r*(n-j+1)/j;return C(r)};
const FN={phi:a=>C(PHI(a.re)),sinh,cosh,sin,cos,tan:a=>div(sin(a),cos(a)),exp,ln,log:ln,sqrt:a=>a.im===0&&a.re>=0?C(Math.sqrt(a.re)):exp(half(ln(a))),abs:a=>C(abs(a))};
const NAMES=[...Object.keys(FN),'pi'].sort((a,b)=>b.length-a.length);
export class Bad extends Error{}
const SUP={'⁰':0,'¹':1,'²':2,'³':3,'⁴':4,'⁵':5,'⁶':6,'⁷':7,'⁸':8,'⁹':9};
function lex(s,vars){
  s=s.trim().replace(/^[=≈]\s*/,'').replace(/\.$/,'').replace(/(\d+)\s*½/g,'($1+1/2)').replace(/(\d+)\s*¼/g,'($1+1/4)').replace(/(\d+)\s*¾/g,'($1+3/4)').replace(/½/g,'(1/2)').replace(/¼/g,'(1/4)').replace(/¾/g,'(3/4)').replace(/⁻([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g,(m,d)=>'^(-'+[...d].map(c=>SUP[c]).join('')+')');
  const t0=s.trim();
  const bare=t0.replace(/(C|c|binom)\s*\([^()]*(\([^()]*\)[^()]*)*\)/g,'');
  if(/^[1-9]\d{0,2}( \d{3})+$/.test(t0)||/(^|[^\d.,])[1-9]\d{0,2},\d{3}(?!\d)/.test(bare))throw new Bad('כתבו את המספר בלי מפריד אלפים.');
  if(/\d[eE][+-]?\d/.test(t0))throw new Bad('כתבו חזקה של 10 כך: 1.5*10^-3.');
  if(/\d\s+\d+\s*\//.test(t0))throw new Bad('למספר מעורב כתבו 1+1/2.');
  s=s.replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,'').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,m=>'^'+[...m].map(c=>SUP[c]).join('')).replace(/[−–—]/g,'-').replace(/[·×∙]/g,'*').replace(/[÷:]/g,'/').replace(/π/g,'pi').replace(/√/g,'sqrt').replace(/[ΦφϕΦ]/g,'phi').replace(/\*\*/g,'^').replace(/[[{]/g,'(').replace(/[\]}]/g,')');
  const out=[],push=x=>out.push({...x,sp:i>0&&/\s/.test(s[i-1])});let i=0;const inC=[];
  while(i<s.length){
    const r=s.slice(i);let m;
    if(/^\s/.test(r)){i++;continue}
    // C(n,k): only there a comma separates two numbers; elsewhere 0,5 is 0.5.
    if(m=r.match(/^c(?=\s*\()/i)){push({k:'C'});i++;while(/\s/.test(s[i]))i++;push({k:'('});i++;inC.push(1);continue}
    if(inC.length){if(r[0]==='(')inC[inC.length-1]++;else if(r[0]===')'&&!--inC[inC.length-1])inC.pop();else if(/^[,;]/.test(r)&&inC.at(-1)===1){push({k:','});i++;continue}}
    if(m=r.match(inC.length&&inC.at(-1)===1?/^(\d+([.]\d+)?|[.]\d+)/:/^(\d+([.,]\d+)?|[.]\d+)/)){push({k:'n',v:m[0].replace(',','.')});i+=m[0].length;continue}
    if(/^[-+*/^()|!%]/.test(r)){push({k:r[0]});i++;continue}
    const w=NAMES.find(n=>r.toLowerCase().startsWith(n));
    if(w){push(w==='pi'?{k:'c',v:'pi'}:{k:'f',v:w});i+=w.length;continue}
    const c=r[0].toLowerCase();
    if(vars.includes(c))push({k:'v',v:c});else if(c==='e')push({k:'c',v:c});
    else throw new Bad(/[a-z]/.test(c)?`האות ${r[0]} לא מוכרת בשאלה הזו.${vars.length?` המשתנה כאן הוא ${vars.join(', ')}.`:' התשובה היא מספר.'}`:`התו ${r[0]} לא מובן לי.`);
    i++;
  }
  return out;
}
/** tight: 1/2π is 1/(2π), while 1/2 e^x stays a half of e^x. wide: e^-2x is e^(-2x). check() tries every reading, and the preview shows the one that is used. */
export function parse(src,vars=[],tight=true,wide=false){
  const t=lex(src,vars);let p=0,bars=0;const at=k=>t[p]?.k===k,starts=()=>t[p]&&('ncvf(C'.includes(t[p].k)||t[p].k==='|'&&!bars);
  const need=(k,m)=>{if(!at(k))throw new Bad(m);p++};
  const sum=()=>{let a=prod();while(at('+')||at('-')){const o=t[p++].k;a={o,a,b:prod()}}return a};
  const sticks=()=>{const x=t[p];return x&&(x.k==='n'||x.k==='v'||x.k==='c'&&x.v!=='e'||x.k==='f'&&x.v==='sqrt'||x.k==='('&&!x.sp)};
  const below=()=>{let a=unary();if(tight)while(sticks())a={o:'.',a,b:power()};return a};
  const prod=()=>{let a=unary();for(;;){if(at('*')||at('/')){const o=t[p++].k;a={o,a,b:o==='/'?below():unary()}}else if(starts())a={o:'.',a,b:power()};else return a}};
  const unary=()=>{if(at('-')){p++;return{o:'neg',a:unary()}}if(at('+')){p++;return unary()}return power()};
  const expo=()=>{if(at('-')){p++;return{o:'neg',a:expo()}}if(at('+'))p++;let a=power();if(wide)while(starts()&&!at('('))a={o:'.',a,b:power()};return a};
  const post=()=>{let a=atom();while(at('!')||at('%'))a={o:t[p++].k,a};return a};
  const power=()=>{const a=post();if(at('^')){p++;return{o:'^',a,b:expo()}}return a};
  // sin 2x takes the whole product, sqrt 2 takes one factor.
  const arg=f=>{if(at('(')||at('|')&&!bars)return atom();if(at('-')){p++;return{o:'neg',a:arg(f)}}let a=power();if(f!=='sqrt')while(t[p]&&'ncv'.includes(t[p].k))a={o:'.',a,b:power()};return a};
  const atom=()=>{const x=t[p++];if(!x)throw new Bad('הביטוי נקטע באמצע.');
    if(x.k==='n')return{o:'n',v:x.v};if(x.k==='c'||x.k==='v')return{o:x.k,v:x.v};
    if(x.k==='C'){p++;const b=bars;bars=0;const a=sum();need(',','בבינום כותבים שני מספרים עם פסיק: C(5,2).');const k=sum();bars=b;need(')','חסר סוגר סוגר.');return{o:'C',a,b:k}}
    if(x.k==='('){const b=bars;bars=0;const a=sum();bars=b;need(')','חסר סוגר סוגר.');return{o:'()',a}}
    if(x.k==='|'){bars++;const a=sum();need('|','חסר קו שני לערך המוחלט.');bars--;return{o:'f',f:'abs',a}}
    if(x.k==='f'){let e=null;if(at('^')&&x.v!=='sqrt'){p++;e=at('(')?atom():{o:'n',v:t[p]?.k==='n'?t[p++].v:(()=>{throw new Bad('אחרי ^ צריך מספר.')})()}}const a=arg(x.v),f={o:'f',f:x.v,a:a.o==='()'?a.a:a};return e?{o:'^',a:f,b:e}:f}
    throw new Bad(x.k===')'?'יש סוגר מיותר.':`הסימן ${x.k} במקום לא צפוי.`)};
  if(!t.length)throw new Bad('עוד לא נכתבה תשובה.');
  const a=sum();if(p<t.length)throw new Bad(t[p].k===')'?'יש סוגר מיותר.':'הביטוי לא מובן לי עד הסוף.');return a;
}
export function evaluate(n,env={}){
  const g=x=>evaluate(x,env);
  switch(n.o){case 'n':return C(+n.v);case 'c':return n.v==='pi'?C(Math.PI):C(Math.E);case 'v':return C(env[n.v]);
    case '()':return g(n.a);case 'neg':return neg(g(n.a));case '+':return add(g(n.a),g(n.b));case '-':return add(g(n.a),neg(g(n.b)));
    case '*':case '.':return mul(g(n.a),g(n.b));case '/':return div(g(n.a),g(n.b));
    case '!':return fact(g(n.a));case '%':return div(g(n.a),C(100));case 'C':return choose(g(n.a),g(n.b));
    case '^':return n.a.o==='c'&&n.a.v==='e'?exp(g(n.b)):pow(g(n.a),g(n.b));case 'f':return FN[n.f](g(n.a))}
}
const GREEK={λ:'\\lambda'},bare=n=>n.o==='()'?n.a:n;
export function toTex(n){
  switch(n.o){case 'n':return n.v;case 'c':return n.v==='pi'?'\\pi':n.v;case 'v':return GREEK[n.v]||n.v;case '()':return `\\left(${toTex(n.a)}\\right)`;case 'neg':return '-'+toTex(n.a);
    case '+':case '-':return toTex(n.a)+n.o+toTex(n.b);case '*':return toTex(n.a)+'\\cdot '+toTex(n.b);case '.':return toTex(n.a)+(n.b.o==='n'?'\\cdot ':'\\,')+toTex(n.b);
    case '/':return `\\frac{${toTex(bare(n.a))}}{${toTex(bare(n.b))}}`;case '^':return `{${toTex(n.a)}}^{${toTex(bare(n.b))}}`;
    case '!':return toTex(n.a)+'!';case '%':return toTex(n.a)+'\\%';case 'C':return `\\binom{${toTex(n.a)}}{${toTex(n.b)}}`;
    case 'f':return n.f==='phi'?`\\Phi\\left(${toTex(n.a)}\\right)`:n.f==='sqrt'?`\\sqrt{${toTex(n.a)}}`:n.f==='abs'?`\\left|${toTex(n.a)}\\right|`:n.f==='exp'?`e^{${toTex(n.a)}}`:`\\${{log:'ln'}[n.f]||n.f}\\left(${toTex(n.a)}\\right)`}
}
const envs=f=>f.v?f.p.map(r=>Object.fromEntries(f.v.map((k,i)=>[k,r[i]]))):[{}];
const vals=(n,f)=>envs(f).map(e=>evaluate(n,e)),fine=u=>u.every(z=>isFinite(z.re)&&isFinite(z.im));
/** Course answers are rounded from tables, so a number passes within half a percent unless the question sets f.t; a formula must match closely. */
const same=(u,c,t=5e-3)=>u.every((z,i)=>abs(add(z,neg(c[i])))<=(abs(c[i])<1e-17?1e-6:t*abs(c[i])));
const RATIO=[[-1,'הגודל נכון, אבל הסימן הפוך.'],[2,'יצא גדול פי $2$. בדקו זנב אחד מול שני זנבות, או ספירה כפולה.'],[.5,'יצא קטן פי $2$. בדקו זנב אחד מול שני זנבות, או סדר שנשכח.']];
/** Returns {ok,tex,hint}. Throws Bad when the text is not an expression. */
export function check(src,f){
  const V=f.v||[],T=f.t??(f.v?1e-3:5e-3),val=e=>vals(parse(e,V,false),f),c=val(f.e),good=[c,...(f.alt||[]).map(val)],reads=[];
  for(const [tight,wide] of [[true,false],[false,false],[true,true],[false,true]]){
    const n=parse(src,V,tight,wide),u=vals(n,f);
    if(fine(u)&&good.some(g=>same(u,g,T)))return{ok:true,tex:toTex(n)};
    reads.push({n,u});
  }
  const {n,u}=reads[0],say=(h,m=n)=>({ok:false,tex:toTex(m),hint:h});
  if(!fine(u))return say('הביטוי לא מוגדר. בדקו חלוקה באפס, או מספרים גדולים מדי (אפשר לכתוב C(n,k)).');
  for(const [e,h] of f.h||[]){const w=val(e),m=reads.find(x=>fine(x.u)&&same(x.u,w,Math.min(T,5e-3)));if(m)return say(h,m.n)}
  if(!f.v&&same(u,c.map(z=>mul(C(100),z)),T))return say('נראה שזו התשובה באחוזים. הסתברות כותבים בין $0$ ל־$1$, או עם הסימן %.');
  if(!f.v&&same(u,c,4*T))return say('קרוב, אבל לא מספיק מדויק. כתבו ביטוי מדויק או יותר ספרות, ובדקו עיגול בדרך.');
  if(!f.v&&c[0].re>0&&c[0].re<1&&same(u,[C(1-c[0].re)],1e-3))return say('זו ההסתברות של המאורע המשלים. נשאר לחסר מ־$1$.');
  if(!f.v&&c[0].re>0&&c[0].re<1&&(u[0].re<0||u[0].re>1)&&/P\(/.test(f.l))return say('הסתברות נמצאת תמיד בין $0$ ל־$1$, ולכן יש טעות בדרך.');
  if(c.every(z=>abs(z)<1e-12))return say(null);
  for(const [k,h] of RATIO)if(same(u,c.map(z=>mul(C(k),z)),T))return say(h);
  if(same(u,c.map(z=>mul(z,z)),T))return say('נראה שזה הריבוע של התשובה. בדקו אם חסר שורש, למשל בין שונות לסטיית תקן.');
  if(same(u.map(z=>mul(z,z)),c,T))return say('נראה שהוצאתם שורש אחד מיותר, למשל בין שונות לסטיית תקן.');
  if(f.v&&!c.every(z=>abs(add(z,neg(c[0])))<1e-6)){const d=add(u[0],neg(c[0]));if(u.every((z,i)=>abs(add(add(z,neg(c[i])),neg(d)))<1e-6))return say('ההבדל הוא קבוע. בדקו את האיבר הקבוע.');const q=div(u[0],c[0]);if(same(u,c.map(z=>mul(q,z)),T))return say('התלות במשתנה נכונה, אבל הגורם הקבוע שגוי.')}
  return say(null);
}

/** How precise a typed number has to be, as words for under the field: empty for formulas and plain integers. */
export function precision(f){
  if(f.v)return '';
  const [z]=vals(parse(f.e,[],false),f),x=z.re;
  if(!isFinite(x)||x===0||Math.abs(x-Math.round(x))<1e-9)return '';
  for(let n=2;n<=6;n++)if([n,n+1,n+2,n+3].every(m=>check(x.toLocaleString('en-US',{useGrouping:false,maximumSignificantDigits:m}),f).ok))return `אפשר ביטוי מדויק, או מספר עם ${n} ספרות משמעותיות לפחות.`;
  return 'כתבו ביטוי מדויק.';
}

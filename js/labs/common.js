import {Plot} from '../plot.js';
import {rich,tex,esc,fitMath} from '../math.js';
import {check} from '../calc.js';
import * as M from '../prob.js';
let redraw=null;
const {abs,min,max,sqrt,exp,log,ceil,floor,round}=Math;
const fx=(v,d=3)=>(abs(v)<.5*10**-d?0:v).toFixed(d).replace('-','−');
/** A display formula that breaks into lines when the screen is too narrow for it. */
const D=t=>`<span class="md" dir="ltr" tabindex="0" data-t="${esc(t)}">${tex(t,true)}</span>`;
const L=(s,d)=>`<span class="m" dir="ltr">${tex(s,d)}</span>`,N=(v,d)=>`<b dir="ltr">${fx(v,d)}</b>`;
const pick=a=>a[floor(Math.random()*a.length)];
export const SET=[
 {id:'poisson',name:'תהליך פואסון',desc:'מאחדים שני זרמים, מפצלים אחד, ורואים למה בהינתן מספר האירועים מקבלים בינומית.',topics:['pp','expo'],freq:'pp',ico:'<path stroke="var(--mute)" d="M4 20h88M4 44h88"/><g fill="var(--time)" stroke="none"><circle cx="12" cy="20" r="4"/><circle cx="34" cy="20" r="4"/><circle cx="70" cy="20" r="4"/></g><g fill="var(--freq)" stroke="none"><circle cx="22" cy="44" r="4"/><circle cx="48" cy="44" r="4"/><circle cx="58" cy="44" r="4"/><circle cx="84" cy="44" r="4"/></g>'},
 {id:'region',name:'צפיפות על תחום',desc:'גוררים קו על התחום וקוראים את ההסתברות, השולית, וגבולות האינטגרל.',topics:['joint','sums','condd','maxmin'],freq:'joint',ico:'<path stroke="var(--mute)" d="M18 6v50h62"/><path fill="var(--time)" fill-opacity=".25" stroke="var(--time)" d="M18 56 62 12v44z"/><path stroke="var(--freq)" d="M24 18 66 60"/>'},
 {id:'bayes',name:'עץ בייס',desc:'למה תוצאה חיובית לא אומרת שכנראה חולים, ומה קובע את זה.',topics:['cond'],freq:'cond',ico:'<path stroke="var(--mute)" d="M10 32 40 14M10 32l30 18"/><path stroke="var(--time)" d="M40 14 84 6M40 14l44 12"/><path stroke="var(--freq)" d="M40 50l44-12M40 50l44 10"/>'},
 {id:'dist',name:'התפלגויות וקירוב נורמלי',desc:'משנים פרמטרים, מסמנים טווח, ומשווים את ההסתברות המדויקת לקירוב.',topics:['clt','binom','hyper','normal'],freq:'clt',ico:'<g stroke="var(--time)" stroke-width="7"><path d="M16 56v-6M28 56V40M40 56V22M52 56V16M64 56V26M76 56V42"/></g><path stroke="var(--freq)" d="M6 54c22-2 24-42 40-42s20 40 44 42"/>'},
 {id:'bounds',name:'מרקוב וצ׳בישב מול האמת',desc:'כמה החסם גדול מההסתברות, ומתי מותר לחלק אותו בשניים.',topics:['ineq'],freq:'ineq',ico:'<path stroke="var(--freq)" d="M10 8c6 30 26 38 78 40"/><path stroke="var(--time)" d="M10 14c4 36 14 42 78 42"/>'},
 {id:'mle',name:'נראות, טעויות ועוצמה',desc:'גוררים את הפרמטר עד השיא, ואז רואים איך הסף קובע את שתי הטעויות.',topics:['mle','test','est'],freq:'mle',ico:'<path stroke="var(--time)" d="M6 54C22 54 24 14 38 14s16 40 30 40"/><path stroke="var(--freq)" d="M28 54c16 0 18-40 32-40s16 40 30 40"/><path stroke="var(--mute)" d="M49 6v50"/>'}
];
const ctl=(id,label,lo,hi,step,v)=>`<label class="ctl"><span>${label}</span><input type="range" id="${id}" min="${lo}" max="${hi}" step="${step}" value="${v}"><output id="${id}o"></output></label>`;
const seg=(id,items)=>`<div class="seg" id="${id}" role="group">${items.map(([k,n],i)=>`<button data-k="${k}" aria-pressed="${!i}">${n}</button>`).join('')}</div>`;
const onSeg=(root,id,f)=>root.querySelector('#'+id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;for(const x of b.parentNode.children)x.setAttribute('aria-pressed',x===b);f(b.dataset.k)});
const $$=root=>id=>root.querySelector('#'+id);
const modes=(root,items,go)=>{root.innerHTML=`${seg('mode',items)}<div id="b" style="margin-top:14px"></div>`;const b=root.querySelector('#b');onSeg(root,'mode',k=>{redraw=null;go[k](b);fitMath(b)});go[items[0][0]](b)};
/** A question with a typed answer. make() returns {q,e,ok,h,t}; every tap on "another" draws new numbers. */
function ask(box,make){
  const neu=()=>{const Q=make();box.innerHTML=`<div class="card"><h3>חשבו ובדקו</h3><p>${rich(Q.q)}</p><div class="row"><input type="text" id="in" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="התשובה שלך" style="flex:1;width:auto;min-width:0"><button class="btn main" id="ck">בדיקה</button></div><p class="mute">אפשר לכתוב ביטוי, למשל <span dir="ltr">e^(-3)</span> או <span dir="ltr">C(5,2)/32</span>.</p><div id="a" aria-live="polite"></div><div class="row"><button class="btn text" id="sl">הצגת הדרך</button><button class="btn text" id="nx">שאלה אחרת</button></div></div>`;
    const $=$$(box),go=()=>{let r;try{r=check($('in').value,{l:'P(',e:Q.e,h:Q.h,t:Q.t||.01,...(Q.v?{v:Q.v,p:Q.p}:{})})}catch(e){r={ok:false,hint:e.message}}$('a').innerHTML=`<p class="say ${r.ok?'ok':'bad'}">${r.ok?`<b>נכון.</b> ${rich(Q.ok)}`:rich(r.hint||'לא מתאים. נסו שוב, או פתחו את הדרך.')}</p>`;fitMath(box)};
    $('ck').onclick=go;$('in').onkeydown=e=>{if(e.key==='Enter')go()};$('sl').onclick=()=>{$('a').innerHTML=`<p class="say">${rich(Q.ok)}</p>`;fitMath(box)};$('nx').onclick=neu;fitMath(box)};
  neu();
}

/* ---------- Poisson process ---------- */
function dots(P,rows){P.begin();const g=P.g;rows.forEach(([y,l])=>{g.strokeStyle=getComputedStyle(document.documentElement).getPropertyValue('--mute');g.lineWidth=1.3;g.beginPath();g.moveTo(0,P.Y(y));g.lineTo(P.w,P.Y(y));g.stroke();for(const [t,c,h] of l)P.dot(t,y,c,6,h)})}
const poisson=root=>modes(root,[['merge','איחוד'],['split','פיצול'],['cond','בהינתן הכמות']],{merge,split,cond});
function merge(root){
  root.innerHTML=`<p>שני זרמים בלתי תלויים, למשל שיחות משתי חברות. הזרם המאוחד הוא שוב תהליך פואסון, והקצבים מתחברים.</p>
  <div class="lab"><div><canvas id="c" role="img" aria-label="מופעי שני התהליכים והתהליך המאוחד"></canvas><p class="row"><span class="lg" style="--c:var(--time)">זרם 1</span><span class="lg" style="--c:var(--freq)">זרם 2</span><span class="mute">בשורה התחתונה: המאוחד</span></p><p class="read" id="r" aria-live="polite"></p></div>
  <div>${ctl('a','קצב '+L('\\lambda_1'),.2,3,.1,1)}${ctl('b','קצב '+L('\\lambda_2'),.2,3,.1,.5)}${ctl('t','זמן '+L('t'),.5,10,.5,4)}<div class="row"><button class="btn" id="go">הגרלה חדשה</button></div></div></div><div id="ask"></div>`;
  const $=$$(root),P=new Plot($('c'),{x:[0,10],y:[-.35,3.4],h:190,xt:[0,2,4,6,8,10]});let A,B;
  const neu=()=>{A=M.arrivals(+$('a').value,10);B=M.arrivals(+$('b').value,10);draw()};
  const draw=()=>{const a=+$('a').value,b=+$('b').value,t=+$('t').value,s=a+b;$('ao').textContent=fx(a,1);$('bo').textContent=fx(b,1);$('to').textContent=fx(t,1);
    dots(P,[[2.8,A.map(x=>[x,'--time'])],[1.8,B.map(x=>[x,'--freq'])],[.7,[...A.map(x=>[x,'--time']),...B.map(x=>[x,'--freq'])]]]);P.vline(t,'--ok');
    const n=[...A,...B].filter(x=>x<=t).length;$('r').innerHTML=`<span>עד ${L('t')} הגיעו בהגרלה: <b>${n}</b></span><span>${L(`E[N(t)]=(\\lambda_1+\\lambda_2)t`)} = ${N(s*t,2)}</span><span>${L('P(N(t)=0)=e^{-(\\lambda_1+\\lambda_2)t}')} = ${N(exp(-s*t),4)}</span><span>${L('P(\\text{זרם 1 ראשון})=\\frac{\\lambda_1}{\\lambda_1+\\lambda_2}')} = ${N(a/s)}</span>`};
  $('a').oninput=$('b').oninput=neu;$('t').oninput=draw;$('go').onclick=neu;P.drag(x=>{$('t').value=x;draw()});neu();redraw=draw;
  ask($('ask'),()=>{const a=pick([2,3,4]),b=pick([1,5,6]),m=pick([10,15,20,30]),l=(a+b)*m/60;return {q:`לשולחן מגיעות שיחות מחברה א׳ בקצב $${a}$ לשעה ומחברה ב׳ בקצב $${b}$ לשעה, ללא תלות. מה ההסתברות שלא תגיע אף שיחה ב־$${m}$ דקות?`,e:`e^(-${l})`,t:.01,h:[[`e^(-${(a+b)*m})`,'הקצב לשעה והזמן בדקות. קודם מתאימים יחידות.'],[`e^(-${a*m/60})`,'זו ההסתברות שלא תגיע שיחה מחברה א׳. צריך את שתיהן.']],ok:`הקצב המאוחד הוא $${a+b}$ לשעה, והזמן הוא $\\frac{${m}}{60}$ שעה. לכן $e^{-${+l.toFixed(4)}}\\approx${fx(exp(-l),4)}$.`}});
}
function split(root){
  root.innerHTML=`<p>כל אירוע מסומן כסוג 1 בסיכוי ${L('p')}, בלי תלות באחרים. מתקבלים שני תהליכי פואסון <b>בלתי תלויים</b>.</p>
  <div class="lab"><div><canvas id="c" role="img" aria-label="פיצול התהליך לשני סוגים"></canvas><p class="row"><span class="lg" style="--c:var(--time)">סוג 1</span><span class="lg" style="--c:var(--freq)">סוג 2</span><span class="mute">בשורה העליונה: הכול יחד</span></p><p class="read" id="r" aria-live="polite"></p></div>
  <div>${ctl('a','קצב '+L('\\lambda'),.5,5,.1,2)}${ctl('p','סיכוי '+L('p'),.05,.95,.05,.3)}<div class="row"><button class="btn" id="go">הגרלה חדשה</button></div><p class="mute">בדף הנוסחאות אין כלל לפיצול. בפתרונות הרשמיים משתמשים בו חופשי.</p></div></div><div id="ask"></div>`;
  const $=$$(root),P=new Plot($('c'),{x:[0,10],y:[-.35,3.4],h:190,xt:[0,2,4,6,8,10]});let A;
  const neu=()=>{A=M.arrivals(+$('a').value,10).map(x=>[x,Math.random()]);draw()};
  const draw=()=>{const a=+$('a').value,p=+$('p').value,k=A.map(([x,u])=>[x,u<p]);$('ao').textContent=fx(a,1);$('po').textContent=fx(p,2);const c=o=>k.filter(x=>x[1]===o).map(x=>[x[0],o?'--time':'--freq']);
    dots(P,[[2.8,k.map(x=>[x[0],x[1]?'--time':'--freq'])],[1.8,c(true)],[.7,c(false)]]);
    $('r').innerHTML=`<span>סוג 1 ב־10 יחידות זמן: <b>${c(true).length}</b>, בממוצע ${N(a*p*10,1)}</span><span>סוג 2: <b>${c(false).length}</b>, בממוצע ${N(a*(1-p)*10,1)}</span><span>הקצבים: ${L('\\lambda p')} = ${N(a*p,2)}, ${L('\\lambda(1-p)')} = ${N(a*(1-p),2)}</span>`};
  $('a').oninput=neu;$('p').oninput=draw;$('go').onclick=neu;neu();redraw=draw;
  ask($('ask'),()=>{const a=pick([6,10,12]),p=pick([.2,.25,.5]),t=pick([.5,1,2]),l=a*p*t;return {q:`לחנות נכנסים לקוחות בקצב $${a}$ לשעה, וכל לקוח קונה בסיכוי $${p}$, ללא תלות. מה ההסתברות שב־$${t}$ שעות יהיה לפחות קונה אחד?`,e:`1-e^(-${l})`,t:.004,h:[[`e^(-${l})`,'זו ההסתברות שלא יהיה אף קונה.'],[`1-e^(-${a*t})`,'זו ההסתברות שייכנס לקוח אחד לפחות. רק חלק מהלקוחות קונים.']],ok:`הקונים הם תהליך פואסון בקצב $${a}\\cdot${p}=${+(a*p).toFixed(2)}$ לשעה. לכן $1-e^{-${+l.toFixed(3)}}\\approx${fx(1-exp(-l))}$.`}});
}
function cond(root){
  root.innerHTML=`<p>ידוע שהגיעו בדיוק ${L('n')} אירועים עד ${L('t=10')}. כל אחד מהם יכול היה ליפול בכל מקום באותו סיכוי, ולכן המספר עד ${L('s')} הוא בינומי, <b>והקצב נעלם</b>.</p>
  <div class="lab"><div><canvas id="c" role="img" aria-label="מופע אחד בהינתן מספר האירועים"></canvas><canvas id="h" role="img" aria-label="שכיחות בהגרלות מול ההתפלגות הבינומית"></canvas><p class="row"><span class="lg" style="--c:var(--time)">שכיחות בהגרלות</span><span class="lg" style="--c:var(--freq)">${L('\\mathrm{Bin}(n,\\frac st)')}</span></p></div>
  <div>${ctl('n','אירועים '+L('n'),1,15,1,6)}${ctl('s','עד '+L('s'),.5,9.5,.5,4)}<div class="row"><button class="btn" id="go">עוד 500 הגרלות</button></div><p class="read" id="r" aria-live="polite"></p></div></div><div id="ask"></div>`;
  const $=$$(root),P=new Plot($('c'),{x:[0,10],y:[-.5,1],h:80,xt:[0,2,4,6,8,10]}),H=new Plot($('h'),{x:[-.7,6.7],y:[0,1],h:200});let c,tot,one;
  const run=()=>{const n=+$('n').value,s=+$('s').value;for(let i=0;i<500;i++){one=Array.from({length:n},()=>Math.random()*10);c[one.filter(x=>x<=s).length]++;tot++}draw()};
  const neu=()=>{c=Array(16).fill(0);tot=0;run()};
  const draw=()=>{const n=+$('n').value,s=+$('s').value,f=M.bin(n,s/10);$('no').textContent=n;$('so').textContent=fx(s,1);dots(P,[[.45,one.map(x=>[x,x<=s?'--time':'--mute'])]]);P.vline(s,'--ok');
    H.x=[-.7,n+.7];H.xt=Array.from({length:n+1},(_,i)=>i).filter(i=>n<11||i%2===0);H.y=[0,max(...Array.from({length:n+1},(_,k)=>max(f(k),c[k]/tot)))*1.12];H.begin();for(let k=0;k<=n;k++){H.stem(k-.12,c[k]/tot,'--time',{w:6,r:0});H.stem(k+.12,f(k),'--freq',{r:3})}
    $('r').innerHTML=`<span>הגרלות: <b>${tot}</b></span><span>ממוצע בהגרלות: ${N(c.reduce((a,v,k)=>a+v*k,0)/tot,2)}</span><span>${L('n\\cdot\\frac st')} = ${N(n*s/10,2)}</span>`};
  $('n').oninput=$('s').oninput=neu;$('go').onclick=run;neu();redraw=draw;
  ask($('ask'),()=>{const n=pick([5,6,8]),k=pick([1,2,3]),s=pick([20,15,30]),f=M.bin(n,s/60)(k);return {q:`הודעות מגיעות לפי תהליך פואסון. ידוע שבשעה מסוימת הגיעו בדיוק $${n}$ הודעות. מה ההסתברות שבדיוק $${k}$ מהן הגיעו ב־$${s}$ הדקות הראשונות?`,e:`C(${n},${k})*(${s}/60)^${k}*(1-${s}/60)^${n-k}`,h:[[`(${s}/60)^${k}*(1-${s}/60)^${n-k}`,'חסרה הבחירה אילו מההודעות הגיעו בהתחלה.']],ok:`$N(s)\\mid N(t)=${n}\\sim\\mathrm{Bin}\\left(${n},\\frac{${s}}{60}\\right)$, ולכן $\\binom{${n}}{${k}}\\left(\\frac{${s}}{60}\\right)^{${k}}\\left(\\frac{${60-s}}{60}\\right)^{${n-k}}\\approx${fx(f)}$.`}});
}

/* ---------- joint density, uniform on a region ---------- */
function poly(P,p,col,al){if(p.length<3)return;const g=P.g;g.fillStyle=getComputedStyle(document.documentElement).getPropertyValue(col);g.globalAlpha=al;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(P.X(x),P.Y(y)):g.moveTo(P.X(x),P.Y(y)));g.closePath();g.fill();g.globalAlpha=1}
function region(root){
  root.innerHTML=`${seg('mode',[['ev','הסתברות של מאורע'],['cut','חתך, שולית ומותנית']])}<div class="f"><h3>התחום</h3><div class="chips" id="rg">${M.REGIONS.map((r,i)=>`<button class="chip" data-i="${i}" aria-pressed="${!i}">${r.name}</button>`).join('')}</div></div><div class="f" id="ef"><h3>המאורע</h3><div class="chips" id="ev">${M.EVENTS.map((r,i)=>`<button class="chip" data-i="${i}" aria-pressed="${!i}">${r.name}</button>`).join('')}</div></div>
  <div class="lab"><div><canvas id="c" role="img" aria-label="התחום והחלק המסומן בו"></canvas></div><div><p class="read" id="r" aria-live="polite"></p>${ctl('t','t',0,2,.01,.7)}<canvas id="d" role="img" aria-label="גרף הצפיפות"></canvas><p class="mute" id="dl"></p></div></div><div id="ask"></div>`;
  const $=$$(root);let R=M.REGIONS[0],E=M.EVENTS[0],mode='ev';
  const P=new Plot($('c'),{x:[-.1,1.1],y:[-.1,1.1],h:300}),Q=new Plot($('d'),{x:[0,2],y:[0,2],h:150});
  const draw=()=>{const t=+$('t').value,A=M.area(R.p);$('to').textContent=fx(t,2);
    // equal units on both axes
    const w=P.c.clientWidth||320;P.h=min(330,w);const k=(P.h-28)/1.2,x=w/k;P.x=[.5-x/2,.5+x/2];P.xt=[0,.5,1];P.yt=[[.5,''],[1,'']];P.begin();poly(P,R.p,'--time',.22);
    const g=P.g;g.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--mute');g.textAlign='right';g.fillText('1',P.X(0)-5,P.Y(1)+5);P.vline(0,'--mute',[]);
    if(mode==='ev'){const S=M.part(R,E,t);poly(P,S,'--freq',.5);const p=M.area(S)/A;
      const G=u=>M.prob(R,E,u),s=E.id==='min'?-1:1,pdf=u=>max(0,s*(G(u+.004)-G(u-.004))/.008);Q.x=E.r;Q.xt=E.r[0]<0?[-1,0,1]:E.r[1]>1?[0,1,2]:[0,.5,1];let m=0;for(let i=1;i<60;i++)m=max(m,pdf(E.r[0]+(E.r[1]-E.r[0])*i/60));Q.y=[0,m*1.12];const pd=u=>u<=E.r[0]+.004||u>=E.r[1]-.004?NaN:pdf(u);
      Q.begin().line(pd,'--freq').vline(t,'--ok');s>0?Q.area(u=>pdf(u),'--freq',E.r[0],t):Q.area(u=>pdf(u),'--freq',t,E.r[1]);
      $('r').innerHTML=`<span>שטח התחום: ${N(A,3)}, ולכן ${L('f_{X,Y}')} = ${N(1/A,2)}</span><span>השטח המסומן: ${N(M.area(S),3)}</span><span>${L(`P(${E.tex})`)} = ${N(p)}</span>`;
      $('dl').innerHTML=`הצפיפות של ${L({sum:'X+Y',diff:'X-Y',max:'\\max\\{X,Y\\}',min:'\\min\\{X,Y\\}'}[E.id])}. השטח מתחת לה ${E.id==='min'?'מהקו ימינה':'עד הקו'} הוא ההסתברות שמסומנת בתחום.`}
    else{const [a,b]=R.cut(t),f=(b-a)/A,g=P.g;g.strokeStyle=getComputedStyle(document.documentElement).getPropertyValue('--freq');g.lineWidth=5;g.beginPath();g.moveTo(P.X(t),P.Y(a));g.lineTo(P.X(t),P.Y(b));g.stroke();
      const fX=u=>{const [a,b]=R.cut(u);return (b-a)/A};Q.x=[0,1];Q.xt=[0,.5,1];let m=0;for(let u=0;u<=1;u+=.02)m=max(m,fX(u));Q.y=[0,m*1.15];Q.begin().line(fX,'--time').vline(t,'--ok');Q.dot(t,fX(t),'--freq');
      $('r').innerHTML=`<span>ב־${L(`x=${fx(t,2)}`)} המשתנה ${L('y')} נע בין ${N(a,2)} ל־${N(b,2)}</span><span>גבולות: ${L(R.lim[0]+'<y<'+R.lim[1])}</span><span>${L('f_X(x)=\\int f_{X,Y}\\,dy')} = ${N(f,2)}</span><span>${L(`Y\\mid X=x\\sim U(${R.lim.join(',')})`)}</span>`;
      $('dl').innerHTML=`הצפיפות השולית ${L('f_X(x)')}: אורך החתך כפול ${N(1/A,2)}.`}
    fitMath(root)};
  const set=()=>{const r=mode==='ev'?E.r:[0.01,.99];$('t').min=r[0];$('t').max=r[1];$('t').value=r[0]+(r[1]-r[0])*.4;$('t').previousElementSibling.innerHTML=L(mode==='ev'?'t':'x');$('ef').hidden=mode!=='ev';draw()};
  onSeg(root,'mode',k=>{mode=k;set()});
  for(const [id,f] of [['rg',i=>R=M.REGIONS[i]],['ev',i=>E=M.EVENTS[i]]])$(id).onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;for(const x of $(id).children)x.setAttribute('aria-pressed',x===b);f(+b.dataset.i);id==='ev'?set():draw()};
  $('t').oninput=draw;P.drag((x,y)=>{$('t').value=mode==='cut'?x:E.id==='sum'?x+y:E.id==='diff'?x-y:E.id==='max'?max(x,y):min(x,y);draw()});Q.drag(x=>{$('t').value=x;draw()});set();redraw=draw;
  ask($('ask'),()=>pick([
    ...[['התחום $0<x<y<1$. בחתך ב־$y$ קבוע, מהו הגבול העליון של $x$?','y',[['1','זה הגבול של המלבן. בתוך התחום $x<y$.'],['1-y','כאן $x$ מתחיל ב־$0$ ומסתיים בישר $x=y$.']]],
      ['התחום $0<x<1,\\ 0<y<\\sqrt x$. בחתך ב־$y$ קבוע, מהו הגבול התחתון של $x$?','y^2',[['sqrt(y)','הופכים את $y<\\sqrt x$: מעלים בריבוע.'],['0','מתחת לעקומה $x$ לא מתחיל באפס.']]],
      ['התחום $x>0,\\ y>0,\\ x+y<1$. בחתך ב־$x$ קבוע, מהו הגבול העליון של $y$?','1-y',[['1','הגבול תלוי ב־$x$.']]],
      ['התחום $0<x<1,\\ x^2<y<1$. בחתך ב־$y$ קבוע, מהו הגבול העליון של $x$?','sqrt(y)',[['y^2','הופכים את $x^2<y$: מוציאים שורש.'],['1','הגבול תלוי ב־$y$.']]]
    ].map(([q,e,h])=>{const v=q.includes('ב־$y$ קבוע')?'y':'x',ex=v==='x'?'1-x':e;return {q:q+' כתבו ביטוי.',e:ex,v:[v],p:[[.2],[.55],[.8]],ok:`הגבול הוא $${ex.replace('sqrt(y)','\\sqrt y')}$. קודם משרטטים את התחום, ורק אז כותבים גבולות.`,h:h.map(([w,m])=>[w==='1-y'&&v==='x'?'1-x':w,m])}}),
    {q:'$(X,Y)$ אחיד על המשולש $0<x<y<1$. מהי $P(X+Y\\le1)$?',e:'1/2',ok:'שטח התחום $\\frac12$. החלק מתחת לישר $x+y=1$ הוא המשולש $(0,0),(0,1),(\\frac12,\\frac12)$ ששטחו $\\frac14$. היחס הוא $\\frac12$.',h:[['1/4','זה השטח המסומן. חלקו בשטח התחום.']]},
    {q:'$(X,Y)$ אחיד על ריבוע היחידה. מהי $P(X+Y\\le\\frac12)$?',e:'1/8',ok:'משולש ישר זווית עם ניצבים $\\frac12$, ששטחו $\\frac18$. שטח הריבוע $1$.',h:[['1/4','שכחתם את החצי בשטח של משולש.']]},
    {q:'$(X,Y)$ אחיד על המשולש $x>0,\\ y>0,\\ x+y<1$. מהי $f_X(\\frac14)$?',e:'3/2',ok:'הצפיפות היא $2$, והחתך ב־$x=\\frac14$ באורך $\\frac34$. לכן $f_X(\\frac14)=2\\cdot\\frac34=\\frac32$.',h:[['3/4','זה אורך החתך. כפלו בצפיפות $2$.']]},
    {q:'$(X,Y)$ אחיד על התחום $0<x<1,\\ 0<y<x^2$. מהי הצפיפות המשותפת בתוך התחום?',e:'3',ok:'השטח הוא $\\int_0^1x^2dx=\\frac13$, ולכן הצפיפות קבועה ושווה ל־$3$.',h:[['1/3','זה השטח. הצפיפות היא אחת חלקי השטח.']]},
    {q:'$(X,Y)$ אחיד על ריבוע היחידה. מהי $P(\\max\\{X,Y\\}\\le0.6)$?',e:'0.36',ok:'שני המשתנים קטנים מ־$0.6$, ולכן זה ריבוע ששטחו $0.6^2=0.36$.',h:[['0.6','המקסימום קטן מ־$0.6$ רק כששניהם קטנים.'],['0.64','זה המשלים.']]},
    {q:'$(X,Y)$ אחיד על המשולש $0<x<y<1$. מהי $P(Y-X\\le\\frac12)$?',e:'3/4',ok:'המשלים $Y-X>\\frac12$ הוא משולש עם ניצבים $\\frac12$ ושטח $\\frac18$. מתוך שטח $\\frac12$ זה רבע, ולכן $1-\\frac14=\\frac34$.',h:[['1/4','זה המשלים.'],['7/8','חלקתם בשטח הריבוע. התחום הוא חצי ממנו.']]}
  ]));
}

/* ---------- Bayes ---------- */
function bayes(root){
  root.innerHTML=`<p>בדיקה לגילוי מחלה. נחשו: אם התוצאה חיובית, מה הסיכוי שהנבדק באמת חולה? אחר כך הזיזו ובדקו.</p>
  <div class="lab"><div><canvas id="c" role="img" aria-label="ריבוע שמחולק לארבע הקבוצות"></canvas><p class="row"><span class="lg" style="--c:var(--time)">חולים שיצאו חיוביים</span><span class="lg" style="--c:var(--freq)">בריאים שיצאו חיוביים</span></p><p class="mute">רוחב העמודה הוא הסיכוי להיות חולה או בריא. הגובה הצבוע הוא הסיכוי לתוצאה חיובית. בהינתן „חיובי” נשארים רק השטחים הצבועים.</p></div>
  <div>${ctl('p','חולים באוכלוסייה '+L('P(D)'),.005,.6,.005,.05)}${ctl('a','חיובי אצל חולה '+L('P(+\\mid D)'),.5,1,.01,.9)}${ctl('b','חיובי אצל בריא '+L('P(+\\mid\\overline D)'),0,.4,.01,.1)}<p class="read" id="r" aria-live="polite"></p><p id="m"></p></div></div><div id="ask"></div>`;
  const $=$$(root),P=new Plot($('c'),{x:[0,1],y:[0,1],h:260});
  const draw=()=>{const p=+$('p').value,a=+$('a').value,b=+$('b').value,t=p*a+(1-p)*b;$('po').textContent=fx(p,3);$('ao').textContent=fx(a,2);$('bo').textContent=fx(b,2);
    P.begin();const q=(x0,x1,y0,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];poly(P,q(0,1,0,1),'--mute',.1);poly(P,q(0,p,0,a),'--time',.75);poly(P,q(p,1,0,b),'--freq',.7);P.vline(p,'--ink',[]);
    const g=P.g;g.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--mute');g.textAlign='center';if(p>.12)g.fillText('חולים',P.X(p/2),P.h-5);g.fillText('בריאים',P.X((1+p)/2),P.h-5);
    $('r').innerHTML=`<span>${L('P(+)')} = ${N(t)}</span><span>${L('P(D\\mid+)')} = ${N(p*a/t)}</span><span>${L('P(D\\mid-)')} = ${N(p*(1-a)/(1-t))}</span>`;
    $('m').innerHTML=p*a<=(1-p)*b?'לפחות חצי מהתוצאות החיוביות מגיעות דווקא מבריאים, כי הם רבים יותר.':'כאן רוב החיוביים באמת חולים.';fitMath(root)};
  for(const i of ['p','a','b'])$(i).oninput=draw;draw();redraw=draw;
  ask($('ask'),()=>{const p=pick([2,5,10,20]),a=pick([80,90,95]),b=pick([5,10,20]),t=p*a+(100-p)*b,e=p*a/t;return {q:`$${p}\\%$ מהרכיבים פגומים. חיישן מתריע על רכיב פגום בסיכוי $${a/100}$ ועל רכיב תקין בסיכוי $${b/100}$. החיישן התריע. מה ההסתברות שהרכיב פגום?`,e:String(e),h:[[String(a/100),'זו ההסתברות ההפוכה: התרעה בהינתן פגום.'],[String(p*a/1e4),'זה המונה, ההסתברות של החיתוך. חלקו בהסתברות להתרעה.']],ok:`$$\\frac{${p/100}\\cdot${a/100}}{${p/100}\\cdot${a/100}+${(100-p)/100}\\cdot${b/100}}=\\frac{${+(p*a/1e4).toFixed(4)}}{${+(t/1e4).toFixed(4)}}\\approx${fx(e)}$$`}});
}

/* ---------- distributions and the normal approximation ---------- */
const KINDS={
 bin:{n:'בינומית',tex:'\\mathrm{Bin}(n,p)',c:[['n','n',1,200,1,40],['p','p',.01,.99,.01,.3]],f:(n,p)=>({f:M.bin(n,p),m:n*p,v:n*p*(1-p),lo:0,hi:n})},
 poi:{n:'פואסון',tex:'\\mathrm{Poi}(\\lambda)',c:[['n','\\lambda',.5,100,.5,12]],f:l=>({f:M.poi(l),m:l,v:l,lo:0,hi:Infinity})},
 geo:{n:'גיאומטרית',tex:'\\mathrm{Geo}(p)',c:[['p','p',.03,.95,.01,.2]],f:p=>({f:M.geo(p),m:1/p,v:(1-p)/p**2,lo:1,hi:Infinity}),no:1},
 hyp:{n:'היפרגיאומטרית',tex:'\\mathrm{HG}(N,D,n)',c:[['N','N',10,200,1,60],['d','D',1,199,1,20],['n','n',1,199,1,15]],f:(N,D,n)=>{D=min(D,N);n=min(n,N);return {f:M.hyp(N,D,n),m:n*D/N,v:N>1?n*D/N*(1-D/N)*(N-n)/(N-1):0,lo:max(0,n-N+D),hi:min(n,D)}}}
};
function dist(root){
  root.innerHTML=`${seg('kd',Object.entries(KINDS).map(([k,x])=>[k,x.n]))}<div class="lab" style="margin-top:14px"><div><p id="t"></p><canvas id="c" role="img" aria-label="ההתפלגות והטווח המסומן"></canvas><p class="row"><span class="lg" style="--c:var(--time)">בתוך הטווח</span><span class="lg" style="--c:var(--mute)">מחוץ לו</span><span class="lg" id="lgn" style="--c:var(--freq)">עקומה נורמלית</span></p></div><div><div id="cs"></div>${ctl('a','מ־',0,60,1,8)}${ctl('b','עד',0,60,1,14)}<p class="read" id="r" aria-live="polite"></p><p id="m"></p></div></div><div id="ask"></div>`;
  const $=$$(root),P=new Plot($('c'),{x:[0,40],y:[0,.2],h:250});let K=KINDS.bin;
  const draw=()=>{if(K===KINDS.hyp)for(const i of ['vd','vn'])$(i).max=$('vN').value;const v=K.c.map(c=>{const e=$('v'+c[0]);$('v'+c[0]+'o').textContent=e.value;return +e.value}),X=K.f(...v),s=sqrt(X.v),lo=max(X.lo,floor(X.m-4*s-1)),hi=min(X.hi,ceil(X.m+(K.no?6:4)*s+1));
    for(const i of ['a','b']){$(i).min=lo;$(i).max=hi}
    let a=+$('a').value,b=+$('b').value;if(a>b)[a,b]=[b,a];$('ao').textContent=a;$('bo').textContent=b;let m=0;for(let k=lo;k<=hi;k++)m=max(m,X.f(k));P.x=[lo-.8,hi+.8];P.y=[0,m*1.15];const st=max(1,round((hi-lo)/6));P.xt=[];for(let k=lo;k<=hi;k+=st)P.xt.push(k);
    P.begin();const w=max(1.5,min(14,P.w/(hi-lo+2)*.6));for(let k=lo;k<=hi;k++)P.stem(k,X.f(k),k>=a&&k<=b?'--time':'--line',{w,r:0});$('lgn').hidden=!!K.no;if(!K.no&&s>0)P.line(M.gauss(X.m,s),'--freq',{w:2});
    const e=M.sum(X.f,a,b),z=x=>s?M.PHI((x-X.m)/s):+(x>=X.m),n0=z(b)-z(a),n1=z(b+.5)-z(a-.5);
    $('t').innerHTML=`${L('X\\sim'+K.tex)}, ${L('E[X]')} = ${N(X.m,2)}, ${L('\\sigma')} = ${N(s,2)}`;
    $('r').innerHTML=`<span>${L(`P(${a}\\le X\\le ${b})`)} = ${N(e,4)}</span>${K.no?'':`<span>קירוב נורמלי: ${N(n0,4)}</span><span>עם תיקון רציפות: ${N(n1,4)}</span>`}`;
    $('m').innerHTML=K.no?`הזנב: ${L(`P(X>${b})=(1-p)^{${b}}`)} = ${N((1-v[0])**b,4)}. הגיאומטרית רחוקה מנורמלית. סכום של הרבה גיאומטריות כבר קרוב.`:s*s<5?'השונות קטנה, ולכן הקירוב הנורמלי גס.':'ככל שהשונות גדלה, שלושת המספרים מתקרבים. רוב פתרונות הבחינות הרשמיים לא משתמשים בתיקון הרציפות, והמצגת כן מלמדת אותו.';fitMath(root)};
  const load=k=>{K=KINDS[k];$('cs').innerHTML=K.c.map(([i,l,...r])=>ctl('v'+i,L(l),...r)).join('');for(const c of K.c)$('v'+c[0]).oninput=draw;const X=K.f(...K.c.map(c=>c[5]));for(const i of ['a','b']){$(i).min=0;$(i).max=400}$('a').value=K.no?1:round(X.m-sqrt(X.v));$('b').value=round(X.m+sqrt(X.v)/2);draw()};
  onSeg(root,'kd',load);$('a').oninput=$('b').oninput=draw;load('bin');redraw=draw;
  ask($('ask'),()=>{const n=pick([64,100,144,400]),p=pick([.5,.2,.1]),m=n*p,s=sqrt(n*p*(1-p)),d=pick([1,-1,2])*max(1,round(s)),x=round(m+d),z=(x-m)/s;return {q:`$X\\sim\\mathrm{Bin}(${n},${p})$. חשבו בקירוב נורמלי, בלי תיקון רציפות, את $P(X\\le${x})$.`,e:`Phi(${z})`,h:[[`1-Phi(${z})`,'זה הזנב השני.'],[`Phi(${(x-m)/(s*s)})`,'חילקתם בשונות במקום בסטיית התקן.'],[`Phi(${(x+.5-m)/s})`,'זה עם תיקון רציפות. כאן ביקשו בלעדיו.']],ok:`$\\mu=${+m.toFixed(2)}$, $\\sigma=\\sqrt{${+(s*s).toFixed(2)}}\\approx${fx(s,2)}$. לכן $\\Phi\\left(\\frac{${x}-${+m.toFixed(2)}}{${fx(s,2)}}\\right)=\\Phi(${z.toFixed(2)})\\approx${fx(M.PHI(z))}$.`}});
}

/* ---------- bounds ---------- */
const TAILS={
 exp:{n:'מעריכית',tex:'X\\sim\\mathrm{Exp}(1)',m:1,v:1,r:[1.1,8],pdf:x=>x<0?0:exp(-x),hi:a=>exp(-a),sym:0,x:[-.2,9],y:1},
 uni:{n:'אחידה',tex:'X\\sim U(0,10)',m:5,v:100/12,r:[5.2,10],pdf:x=>x>0&&x<10?.1:0,hi:a=>max(0,(10-a)/10),sym:1,x:[-.5,11],y:.15},
 nor:{n:'נורמלית',tex:'X\\sim N(5,1)',m:5,v:1,r:[5.2,9],pdf:M.gauss(5,1),hi:a=>1-M.PHI(a-5),sym:1,neg:1,x:[1,9.5],y:.42}
};
function bounds(root){
  root.innerHTML=`${seg('kd',Object.entries(TAILS).map(([k,x])=>[k,x.n]))}<div class="lab" style="margin-top:14px"><div><p id="t"></p><canvas id="c" role="img" aria-label="הצפיפות והזנב"></canvas><div class="bars" id="bars"></div></div><div>${ctl('a','הסף a',1,8,.1,3)}<p id="m"></p><p class="mute">חסם שגדול מ־1 נכון, אבל לא אומר כלום. בבחינה בודקים קודם מה ידוע: רק תוחלת, או גם שונות.</p></div></div><div id="ask"></div>`;
  const $=$$(root),P=new Plot($('c'),{x:[0,9],y:[0,1],h:200});let K=TAILS.exp;
  const draw=()=>{const a=+$('a').value,d=a-K.m;$('ao').textContent=fx(a,1);P.x=K.x;P.y=[0,K.y];P.xt=[0,2,4,6,8,10].filter(v=>v>=K.x[0]&&v<=K.x[1]);P.begin().area(K.pdf,'--freq',a,K.x[1]).line(K.pdf,'--time',{jump:.09}).vline(a,'--ok').vline(K.m,'--mute');
    const ch=K.v/(d*d),rows=[['ההסתברות המדויקת',K.hi(a),'--ok'],...(K.neg?[]:[['מרקוב',K.m/a,'--freq']]),['צ׳בישב',ch,'--time'],...(K.sym?[['חצי מצ׳בישב',ch/2,'--act']]:[])];
    $('t').innerHTML=`${L(K.tex)}, ${L('E[X]')} = ${N(K.m,2)}, ${L('\\mathrm{Var}(X)')} = ${N(K.v,2)}. מסתכלים על ${L(`P(X\\ge${fx(a,1)})`)}.`;
    $('bars').innerHTML=rows.map(([l,v,c])=>`<div class="bnd"><span>${l}</span><span class="track"><i style="width:${min(1,v)*100}%;background:var(${c})"></i></span>${N(v,3)}</div>`).join('');
    $('m').innerHTML=(K.neg?`הנורמלית מקבלת גם ערכים שליליים, ולכן אסור להשתמש במרקוב. `:'')+(K.sym?`ההתפלגות סימטרית סביב התוחלת, ולכן שני הזנבות שווים ומותר לחלק את החסם של צ׳בישב ב־2.`:`ההתפלגות לא סימטרית. צ׳בישב חוסם את שני הזנבות יחד, ואסור לחלק ב־2.`)+` המרחק מהתוחלת הוא ${L(`a-E[X]=${fx(d,1)}`)}, והוא נכנס לצ׳בישב, לא ${L('a')} עצמו.`;fitMath(root)};
  const load=k=>{K=TAILS[k];$('a').min=K.r[0];$('a').max=K.r[1];$('a').value=(K.r[0]+K.r[1])/2;draw()};
  onSeg(root,'kd',load);$('a').oninput=draw;P.drag(x=>{$('a').value=x;draw()});load('exp');redraw=draw;
  ask($('ask'),()=>pick([()=>{const m=pick([10,20,50]),s=pick([4,9,16]),d=pick([5,8,10]);return {q:`ל־$X$ תוחלת $${m}$ ושונות $${s}$. מצאו חסם עליון ל־$P(|X-${m}|\\ge${d})$.`,e:`${s}/${d*d}`,h:[[`${s*s}/${d*d}`,'במונה עומדת השונות עצמה.'],[`${s}/${d}`,'במכנה עומד המרחק בריבוע.']],ok:`צ׳בישב: $\\frac{${s}}{${d}^2}=${fx(s/d/d)}$.`}},()=>{const m=pick([2,3,5]),a=pick([10,12,20]);return {q:`$X\\ge0$ ותוחלתו $${m}$. מצאו חסם עליון ל־$P(X\\ge${a})$.`,e:`${m}/${a}`,h:[[`1-${m}/${a}`,'זה חסם תחתון למשלים.']],ok:`מרקוב: $\\frac{${m}}{${a}}=${fx(m/a)}$.`}},()=>{const m=pick([20,30]),s=pick([8,10]),d=pick([5,10]);return {q:`$X$ סימטרי סביב התוחלת $${m}$, ושונותו $${s}$. מצאו את החסם הטוב ביותר ל־$P(X\\ge${m+d})$.`,e:`${s}/(2*${d*d})`,h:[[`${s}/${d*d}`,'זה חסם לשני הזנבות יחד. ההתפלגות סימטרית, ולכן אפשר לחצות.']],ok:`המרחק מהתוחלת הוא $${d}$. צ׳בישב נותן $\\frac{${s}}{${d*d}}$ לשני הזנבות, ומסימטריה חצי מזה: $${fx(s/2/d/d)}$.`}}])());
}

/* ---------- likelihood and testing ---------- */
const mle=root=>modes(root,[['like','נראות מקסימלית'],['err','טעויות ועוצמה']],{like,err});
const MODELS={
 exp:{n:'מעריכית',p:'\\lambda',r:[.05,3],tex:'f_\\lambda(x)=\\lambda e^{-\\lambda x}',gen:t=>-log(1-Math.random())/t,ll:(x,t)=>log(t)-t*x,est:'\\hat\\lambda=\\frac1{\\bar x}',hat:m=>1/m,d:2},
 geo:{n:'גיאומטרית',p:'p',r:[.02,.98],tex:'P(X=k)=(1-p)^{k-1}p',gen:p=>ceil(log(1-Math.random())/log(1-p))||1,ll:(x,p)=>log(p)+(x-1)*log(1-p),est:'\\hat p=\\frac1{\\bar x}',hat:m=>1/m,d:0},
 poi:{n:'פואסון',p:'\\lambda',r:[.1,8],tex:'P(X=k)=e^{-\\lambda}\\frac{\\lambda^k}{k!}',gen:l=>M.arrivals(l,1).length,ll:(x,l)=>-l+x*log(l)-M.lfact(x),est:'\\hat\\lambda=\\bar x',hat:m=>m,d:0}
};
function like(root){
  root.innerHTML=`${seg('kd',Object.entries(MODELS).map(([k,x])=>[k,x.n]))}<div class="lab" style="margin-top:14px"><div><p id="t"></p><p id="xs"></p><canvas id="c" role="img" aria-label="פונקציית הלוג נראות"></canvas><p class="mute">הגובה הוא ${L('\\ln L')} עבור המדגם שלמעלה. גררו את הפרמטר אל השיא.</p></div><div>${ctl('q','הפרמטר',.05,3,.01,.4)}<p class="read" id="r" aria-live="polite"></p><div class="row"><button class="btn main" id="ck">מצאתי את השיא</button><button class="btn" id="nx">מדגם חדש</button></div><div id="a" aria-live="polite"></div></div></div>`;
  const $=$$(root),P=new Plot($('c'),{x:[0,3],y:[-10,0],h:220});let K=MODELS.exp,x;
  const l=t=>x.reduce((s,v)=>s+K.ll(v,t),0),hat=()=>min(K.r[1],K.hat(M.mean(x)));
  const draw=()=>{const q=+$('q').value;$('qo').textContent=fx(q,2);const top=l(hat()),low=Number.isFinite(top)?top:0;P.x=K.r;P.y=[low-14,low+2];P.xt=K.r[1]>5?[2,4,6,8]:K.r[1]>1?[.5,1,1.5,2,2.5]:[.2,.4,.6,.8];P.begin().line(t=>max(l(t),low-20),'--time').vline(q,'--freq');P.dot(q,max(l(q),low-14),'--freq',7);
    $('r').innerHTML=`<span>${L('\\ln L('+K.p+')')} = ${N(l(q),2)}</span><span>${L('\\bar x')} = ${N(M.mean(x),2)}</span>`};
  const neu=()=>{const t={exp:pick([.5,1,1.5]),geo:pick([.3,.5,.7]),poi:pick([1.5,3,4.5])}[Object.keys(MODELS).find(k=>MODELS[k]===K)];do{x=Array.from({length:8},()=>K.gen(t));if(K.d)x=x.map(v=>+v.toFixed(2)||.01)}while(hat()>=K.r[1]||hat()<=K.r[0]);$('xs').innerHTML=`המדגם: <span dir="ltr">${x.map(v=>v.toFixed(K.d)).join(', ')}</span>`;$('a').innerHTML='';draw()};
  const load=k=>{K=MODELS[k];$('t').innerHTML=D(K.tex);const e=$('q');e.min=K.r[0];e.max=K.r[1];e.value=K.r[0]+(K.r[1]-K.r[0])*.75;e.previousElementSibling.innerHTML='הפרמטר '+L(K.p);neu();fitMath(root)};
  $('ck').onclick=()=>{const h=hat(),q=+$('q').value,ok=abs(q-h)<=.03*(K.r[1]-K.r[0]);$('a').innerHTML=`<p class="say ${ok?'ok':'bad'}">${ok?`<b>נכון.</b> גוזרים את ${L('\\ln L')}, משווים לאפס ומקבלים ${L(K.est)} = ${N(h,2)}.`:q<h?'העקומה עוד עולה. לכו ימינה.':'העקומה כבר יורדת. לכו שמאלה.'}</p>`;fitMath(root)};
  onSeg(root,'kd',load);$('q').oninput=draw;P.drag(v=>{$('q').value=v;draw()});$('nx').onclick=neu;load('exp');redraw=draw;
}
function err(root){
  root.innerHTML=`<p>${L('H_0:\\mu=100')} מול ${L('H_1:\\mu=\\mu_1>100')}. ממוצע המדגם מתפלג בקירוב ${L('N(\\mu,\\frac{\\sigma^2}n)')}, כאן עם ${L('\\sigma=15')}. דוחים את ${L('H_0')} כשהממוצע גדול מהסף ${L('k')}.</p>
  <div class="lab"><div><canvas id="c" role="img" aria-label="שתי ההתפלגויות של הממוצע והסף ביניהן"></canvas><p class="row"><span class="lg" style="--c:var(--time)">תחת ${L('H_0')}, הצבוע הוא ${L('\\alpha')}</span><span class="lg" style="--c:var(--freq)">תחת ${L('H_1')}, הצבוע הוא ${L('\\beta')}</span></p></div>
  <div>${ctl('k','הסף '+L('k'),96,120,.001,105)}${ctl('m',L('\\mu_1'),101,115,.5,108)}${ctl('n','גודל המדגם '+L('n'),4,100,1,25)}<p class="read" id="r" aria-live="polite"></p><div class="row"><button class="chip" data-al=".05">${L('\\alpha=0.05')}</button><button class="chip" data-al=".01">${L('\\alpha=0.01')}</button></div><p class="mute">הזיזו רק את הסף: טעות אחת קטנה והשנייה גדלה. הגדילו את ${L('n')}: שתיהן קטנות.</p></div></div><div id="ask"></div>`;
  const $=$$(root),P=new Plot($('c'),{x:[92,122],y:[0,.2],h:230,xt:[95,100,105,110,115,120]});
  const draw=()=>{const k=+$('k').value,m=+$('m').value,n=+$('n').value,s=15/sqrt(n),f=M.gauss(100,s),g=M.gauss(m,s),al=1-M.PHI((k-100)/s),be=M.PHI((k-m)/s);$('ko').textContent=fx(k,1);$('mo').textContent=fx(m,1);$('no').textContent=n;P.y=[0,f(100)*1.12];
    P.begin().area(f,'--time',k,122).area(g,'--freq',92,k).line(f,'--time').line(g,'--freq').vline(k,'--ok');
    $('r').innerHTML=`<span>${L('\\alpha=P_{H_0}(\\bar X>k)')} = ${N(al)}</span><span>${L('\\beta=P_{H_1}(\\bar X\\le k)')} = ${N(be)}</span><span>עוצמה: ${N(1-be)}</span>`;fitMath(root)};
  root.onclick=e=>{const b=e.target.closest('[data-al]');if(!b||!$('k'))return;$('k').value=100+15/sqrt(+$('n').value)*M.zOf(1-+b.dataset.al);draw()};
  for(const i of ['k','m','n'])$(i).oninput=draw;P.drag(x=>{$('k').value=x;draw()});draw();redraw=draw;
  ask($('ask'),()=>{const s=pick([10,12,20]),n=pick([16,25,36,100]),m=pick([50,80]),k=m+1.645*s/sqrt(n);return {q:`בודקים $H_0:\\mu=${m}$ מול $H_1:\\mu>${m}$, עם $\\sigma=${s}$ ו־$n=${n}$. מהו הסף $k$ לרמת מובהקות $0.05$?`,e:String(k),t:.0012,h:[[String(m+1.645*s),'שכחתם לחלק ב־$\\sqrt n$.'],[String(m+1.96*s/sqrt(n)),'$1.96$ מתאים למבחן דו־צדדי. כאן כל $\\alpha$ בצד אחד, ולכן $1.645$.']],ok:`$k=${m}+\\frac{${s}}{\\sqrt{${n}}}\\cdot1.645\\approx${fx(k,2)}$.`}});
}
for(const l of SET){const F={poisson,region,bayes,dist,bounds,mle}[l.id];l.open=root=>{redraw=null;F(root);return ()=>redraw?.()}}

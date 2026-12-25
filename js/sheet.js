// Formula sheet of the course in our own layout. off: the section is not on the sheet that comes with the exam.
export const SHEET=[
 {h:'התפלגויות בדידות',rows:[
  ['$U[n,m]$','$$P(X=k)=\\frac1{m-n+1}\\qquad E=\\frac{n+m}2\\qquad \\mathrm{Var}=\\frac{(m-n+1)^2-1}{12}$$'],
  ['$\\mathrm{Bin}(n,p)$','$$P(X=k)=\\binom nkp^k(1-p)^{n-k}\\qquad E=np\\qquad \\mathrm{Var}=np(1-p)$$'],
  ['$\\mathrm{Geo}(p)$','$$P(X=k)=(1-p)^{k-1}p\\qquad E=\\frac1p\\qquad \\mathrm{Var}=\\frac{1-p}{p^2}$$'],
  ['$\\mathrm{NB}(r,p)$','$$P(X=k)=\\binom{k-1}{r-1}p^r(1-p)^{k-r}\\qquad E=\\frac rp\\qquad \\mathrm{Var}=r\\frac{1-p}{p^2}$$'],
  ['$\\mathrm{HG}(N,D,n)$','$$P(X=k)=\\frac{\\binom Dk\\binom{N-D}{n-k}}{\\binom Nn}\\qquad E=n\\frac DN\\qquad \\mathrm{Var}=n\\frac DN\\left(1-\\frac DN\\right)\\frac{N-n}{N-1}$$'],
  ['$\\mathrm{Poi}(\\lambda)$','$$P(X=k)=e^{-\\lambda}\\frac{\\lambda^k}{k!}\\qquad E=\\mathrm{Var}=\\lambda$$']],
  note:'הגיאומטרית מתחילה מ־$1$ וסופרת גם את ההצלחה. הזנב שלה: $P(X>m)=(1-p)^m$.'},
 {h:'התפלגויות רציפות',rows:[
  ['$U(a,b)$','$$f(x)=\\frac1{b-a}\\qquad F(x)=\\frac{x-a}{b-a}\\qquad E=\\frac{a+b}2\\qquad \\mathrm{Var}=\\frac{(b-a)^2}{12}$$'],
  ['$\\mathrm{Exp}(\\lambda)$','$$f(x)=\\lambda e^{-\\lambda x}\\qquad F(x)=1-e^{-\\lambda x}\\qquad E=\\frac1\\lambda\\qquad \\mathrm{Var}=\\frac1{\\lambda^2}$$'],
  ['$N(\\mu,\\sigma^2)$','$$f(x)=\\frac1{\\sigma\\sqrt{2\\pi}}e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}\\qquad P(X\\le x)=\\Phi\\left(\\frac{x-\\mu}\\sigma\\right)$$']],
  note:'ב־$\\mathrm{Exp}(\\lambda)$ הפרמטר הוא קצב, ולכן התוחלת היא $\\frac1\\lambda$. ב־$N(\\mu,\\sigma^2)$ כתובה השונות, ובתקנון מחלקים בסטיית התקן.'},
 {h:'פונקציות יוצרות מומנטים',rows:[
  ['הגדרה','$$M_X(t)=E[e^{tX}]\\qquad M_{aX+b}(t)=e^{tb}M_X(at)$$'],
  ['סכום בלתי תלויים','$$M_{X+Y}(t)=M_X(t)M_Y(t)$$'],
  ['$\\mathrm{Bin},\\ \\mathrm{Geo}$','$$(1-p+pe^t)^n\\qquad \\frac{pe^t}{1-(1-p)e^t}$$'],
  ['$\\mathrm{Poi},\\ \\mathrm{Exp}$','$$e^{\\lambda(e^t-1)}\\qquad \\frac\\lambda{\\lambda-t}$$'],
  ['$U(a,b),\\ N$','$$\\frac{e^{tb}-e^{ta}}{t(b-a)}\\qquad e^{\\mu t+\\frac12\\sigma^2t^2}$$']]},
 {h:'הסתברות ותוחלת שלמות',rows:[
  ['הסתברות שלמה','$$P(A)=\\sum_{i=1}^nP(B_i)P(A\\mid B_i)$$'],
  ['תוחלת שלמה','$$E[Y]=E\\big[E[Y\\mid X]\\big]$$'],
  ['צפיפות מותנית','$$f_{Y\\mid X=x}(y)=\\frac{f_{X,Y}(x,y)}{f_X(x)}$$']]},
 {h:'סכום, הפרש, מקסימום ומינימום',rows:[
  ['סכום','$$f_{X+Y}(t)=\\int_{-\\infty}^\\infty f_{X,Y}(x,t-x)\\,dx$$'],
  ['הפרש','$$f_{X-Y}(t)=\\int_{-\\infty}^\\infty f_{X,Y}(x,x-t)\\,dx$$'],
  ['מקסימום','$$f_M(m)=n\\,f(m)F(m)^{n-1}$$'],
  ['מינימום','$$f_Z(s)=n\\,f(s)\\big(1-F(s)\\big)^{n-1}$$']],
  note:'הנוסחאות למקסימום ולמינימום דורשות $n$ משתנים בלתי תלויים ושווי התפלגות.'},
 {h:'שונות של סכום ואינדיקטורים',rows:[
  ['שונות','$$\\mathrm{Var}\\left(\\sum X_i\\right)=\\sum\\mathrm{Var}(X_i)+\\sum_{i\\ne j}\\mathrm{Cov}(X_i,X_j)$$'],
  ['אינדיקטור','$$E[X_i]=P(X_i=1)\\qquad \\mathrm{Var}(X_i)=P(X_i=1)P(X_i=0)$$'],
  ['זוג','$$\\mathrm{Cov}(X_i,X_j)=P(X_i=1,X_j=1)-P(X_i=1)P(X_j=1)$$']],
  note:'הסכום על $i\\ne j$ סופר כל זוג פעמיים. עם זוגות שווים מקבלים $n\\mathrm{Var}(X_1)+n(n-1)\\mathrm{Cov}(X_1,X_2)$.'},
 {h:'אי־שוויונים ומשפט הגבול',rows:[
  ['מרקוב','$$X\\ge0:\\ P(X\\ge a)\\le\\frac{E[X]}a$$'],
  ['צ׳בישב','$$P\\big(|X-E[X]|\\ge a\\big)\\le\\frac{\\mathrm{Var}(X)}{a^2}$$'],
  ['גבול מרכזי','$$\\frac{\\sum X_i-n\\mu}{\\sqrt n\\,\\sigma}\\approx N(0,1)\\qquad \\frac{\\bar X-\\mu}{\\sigma/\\sqrt n}\\approx N(0,1)$$'],
  ['אחוזון $p$','$$x_p=F^{-1}(p)$$']]},
 {h:'אמידה',rows:[
  ['נראות','$$L(\\theta)=P_\\theta(X_1=x_1,\\dots,X_n=x_n)\\ \\text{או}\\ f_\\theta(x_1,\\dots,x_n)$$'],
  ['חסר הטיה','$$E[T]=\\theta$$'],
  ['ריבוע הטעות','$$\\mathrm{MSE}(T)=\\mathrm{Var}(T)+(E[T]-\\theta)^2$$']]},
 {h:'בדיקת השערות',rows:[
  ['טעויות','$$\\alpha=P_{H_0}(C)\\qquad \\beta=P_{H_1}(\\overline C)\\qquad \\pi=1-\\beta$$'],
  ['שונות ידועה','$$C=\\{\\bar X>k\\}\\qquad k=\\mu_0+\\frac\\sigma{\\sqrt n}Z_{1-\\alpha}$$'],
  ['שונות לא ידועה','$$k=\\mu_0+\\frac{s_x}{\\sqrt n}t_{n-1,1-\\alpha}\\qquad s_x^2=\\frac{\\sum x_i^2-n\\bar x^2}{n-1}$$'],
  ['$p$-value','הסיכוי, תחת $H_0$, לתוצאה שהתקבלה או לקיצונית ממנה בכיוון אזור הדחייה.']],
  note:'הנוסחאות כתובות עבור $H_1:\\mu>\\mu_0$. להשערה שמאלית הופכים את הכיוון ואת הסימן של $Z$. בדף יש גם נוסחאות למדגמים מזווגים ולמדגמים בלתי תלויים.'},
 {h:'לא בדף הנוסחאות: הסתברות',off:1,rows:[
  ['מותנית','$$P(A\\mid B)=\\frac{P(A\\cap B)}{P(B)}$$'],
  ['בייס','$$P(B_j\\mid A)=\\frac{P(B_j)P(A\\mid B_j)}{\\sum_iP(B_i)P(A\\mid B_i)}$$'],
  ['הכלה והפרדה','$$P(A\\cup B)=P(A)+P(B)-P(A\\cap B)$$'],
  ['אי־תלות','$$P(A\\cap B)=P(A)P(B)$$'],
  ['כדורים בתאים','$$\\#\\{x_1+\\dots+x_k=n,\\ x_i\\ge0\\}=\\binom{n+k-1}{k-1}$$'],
  ['חוסר זיכרון','$$P(X>s+t\\mid X>s)=P(X>t)$$']],
  note:'חוסר זיכרון נכון רק למעריכית ולגיאומטרית (בגיאומטרית עם $s,t$ שלמים).'},
 {h:'לא בדף הנוסחאות: שני משתנים',off:1,rows:[
  ['שונות','$$\\mathrm{Var}(X)=E[X^2]-E[X]^2\\qquad \\mathrm{Var}(aX+b)=a^2\\mathrm{Var}(X)$$'],
  ['שונות משותפת','$$\\mathrm{Cov}(X,Y)=E[XY]-E[X]E[Y]$$'],
  ['מתאם','$$\\rho=\\frac{\\mathrm{Cov}(X,Y)}{\\sigma_X\\sigma_Y}\\qquad -1\\le\\rho\\le1$$'],
  ['צפיפות שולית','$$f_X(x)=\\int_{-\\infty}^\\infty f_{X,Y}(x,y)\\,dy$$'],
  ['שונות שלמה','$$\\mathrm{Var}(Y)=E\\big[\\mathrm{Var}(Y\\mid X)\\big]+\\mathrm{Var}\\big(E[Y\\mid X]\\big)$$']]},
 {h:'לא בדף הנוסחאות: תהליך פואסון',off:1,rows:[
  ['ספירה','$$N(t)\\sim\\mathrm{Poi}(\\lambda t)$$'],
  ['המתנה','$$T\\sim\\mathrm{Exp}(\\lambda)\\qquad P(T>t)=e^{-\\lambda t}$$'],
  ['איחוד','$$\\lambda_1,\\lambda_2\\ \\text{בלתי תלויים}\\ \\Longrightarrow\\ \\lambda_1+\\lambda_2$$'],
  ['פיצול','$$\\text{כל אירוע מסוג 1 בסיכוי }p\\ \\Longrightarrow\\ \\lambda p,\\ \\lambda(1-p)$$'],
  ['בהינתן $n$ אירועים','$$N(s)\\mid N(t)=n\\ \\sim\\ \\mathrm{Bin}\\left(n,\\frac st\\right)$$']],
  note:'קודם מתאימים יחידות: אם $\\lambda$ לשעה, גם $t$ בשעות.'}
];

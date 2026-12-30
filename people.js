// ЛЮДИ. Тело нарисовал Виталий: 14 на 18 точек, контур и три серых тона. Здесь тот же рисунок, разложенный на части.
// ТОН: # контур, d тёмный, m средний, L светлый. ЧАСТЬ: h голова, e глаза, o рот, a и b руки, t туловище, l и r ноги.
// Цвет не хранится в рисунке: у каждой части свой «материал» (кожа, волосы, кофта, штаны, ботинки), а тон берёт из него нужную ступень.
export const TONE=[
  '....######....',
  '...#LLLLLL#...',
  '..#Lmmmmmmm#..',
  '.#Lmmmmmmmmd#.',
  '.#Lmm#mm#mmd#.',
  '.#Lmm#mm#mmd#.',
  '.#Lmmmmmmmmd#.',
  '.#Lmmm##mmdd#.',
  '..#dddddddd#..',
  '...########...',
  '..#LmmmmmmL#..',
  '.#Lmmmmmmmmm#.',
  '.#L#mmmmmm#m#.',
  '.#m#mmmmmm#m#.',
  '..##mmmmmm##..',
  '...#m####m#...',
  '...#m#..#m#...',
  '...#d#..#d#...'];
export const PART=[
  '....hhhhhh....',
  '...hhhhhhhh...',
  '..hhhhhhhhhh..',
  '.hhhhhhhhhhhh.',
  '.hhhhehhehhhh.',
  '.hhhhehhehhhh.',
  '.hhhhhhhhhhhh.',
  '.hhhhhoohhhhh.',
  '..hhhhhhhhhh..',
  '...hhhhhhhh...',
  '..aattttttbb..',
  '.aaattttttbbb.',
  '.aaattttttbbb.',
  '.aaattttttbbb.',
  '..aattttttbb..',
  '...lllttrrr...',
  '...lll..rrr...',
  '...lll..rrr...'];
// ЧЕРНОВИК Claude, ждёт рисунка Виталия: тело сбоку (строки 10-17). n ближняя рука, f дальняя нога
const SIDE_T=['....#mLmd#....','....#dLmd#....','....#dLmd#....','....#dmmd#....','....#mmmd#....','.....####.....','..............','..............'];
const SIDE_P=['....ttnntt....','....ttnntt....','....ttnntt....','....ttnntt....','....tttttt....','.....tttt.....','..............','..............'];
const LEG_S=['#mm#.','#mm#.','#ddd#'];

export const W=20, H=23, OX=3, OY=5; // клетка с запасом на шляпу, пучок и чемодан
export const DIRS=5, FRAMES=6, WORK=2, TILTS=5; // спереди, вполоборота, сбоку, сзади вполоборота, сзади; стоит, моргнул, шаг, другой шаг, машет, машет. Кадры WORK (6 и 7) есть только у работников: замах и удар. TALK рот открыт, TEL и два следующих: смотрит в телефон стоя и на ходу
// SIT и три следующих: сидит, сидит и моргнул, сидит и говорит, сидит с телефоном. Нужны только пассажирам
export const TALK=8, TEL=9, SIT=12, framesOf=(L,v)=>v>3?(L.phone?[0,TEL]:[0]):[0,1,2,3,4,5,...(L.tool||L.carry||L.tie?[6,7]:[]),TALK,...(L.phone?[TEL,TEL+1,TEL+2]:[]),...(L.job?[]:[SIT,SIT+1,SIT+2,...(L.phone?[SIT+3]:[])])];
// НАКЛОН v: 0 камера на уровне глаз, 1-3 всё выше, 4 строго сверху. Голова надвигается на тело, лицо сползает к подбородку, в конце видна одна макушка
const HEAD_DY=[0,1,3,5,8], FACE_DY=[0,1,2,4,9];

const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)), mix=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k));
// из одного цвета четыре ступени: контур тёмный, но не чёрный, тень холоднее, свет теплее
export function ramp(c){ if(Array.isArray(c)) return c.map(hex); const q=hex(c); return [mix(q,[30,20,36],.80),mix(q,[52,34,74],.36),q,mix(q,[255,240,212],.36)]; }
export const GREY=['#000000','#6d6d6d','#959595','#cecece'];
const STEP={'#':0,d:1,m:2,L:3};

// причёска: какие точки головы красятся в волосы. x,y по рисунку, d направление. more: точки снаружи головы
const back=(d,y,to)=>d>=3&&y<=to;
export const HAIR={
  bald:{ on:()=>false },
  short:{ on:(x,y,d)=>y<=2||back(d,y,6)||(d===2?(x<=5&&y<=6)||(y===3&&x<9):y===3&&(x<=3||x>=10)||y===4&&(x<=2||x>=11)) },
  fringe:{ on:(x,y,d)=>y<=3||back(d,y,7)||(d===2?x<=5&&y<=7:(x<=2||x>=11)&&y<=6) },
  long:{ on:(x,y,d)=>y<=2||d>=3||(d===2?x<=5||y===3&&x<10:y===3&&(x<=5||x>=9)||x<=2||x>=11||y>=5&&x===3&&d===0),
    more:d=>d===2?[[2,9,'m'],[3,9,'m'],[4,9,'d'],[1,9,'#'],[2,10,'d'],[3,10,'d'],[1,10,'#'],[2,11,'#'],[3,11,'#']]:d>=3?[...Array(8)].flatMap((_,i)=>[[3+i,9,'m'],[3+i,10,i%3?'m':'d'],[3+i,11,'d'],[3+i,12,'#']]).concat([[2,9,'#'],[11,9,'#'],[2,10,'#'],[11,10,'#'],[2,11,'#'],[11,11,'#']]):[[2,9,'m'],[1,9,'#'],[2,10,'d'],[1,10,'#'],[11,9,'d'],[12,9,'#'],[11,10,'d'],[12,10,'#']] },
  bun:{ on:(x,y,d)=>HAIR.short.on(x,y,d)||back(d,y,7), more:d=>{ const s=d===2?-4:d===1?-1:0; return [[6,-3,'#'],[7,-3,'#'],[5,-2,'#'],[6,-2,'L'],[7,-2,'m'],[8,-2,'#'],[5,-1,'#'],[6,-1,'m'],[7,-1,'d'],[8,-1,'#']].map(([x,y,t])=>[x+s,y+(d===2?1:0),t]); } },
};
// шапки надеваются на готовую голову. on: точки головы под шапкой, more: поля и козырёк
const brim=(a,b,y)=>{ const o=[]; for(let x=a;x<=b;x++) o.push([x,y,x===a||x===b?'#':'m'],[x,y+1,'#']); return o; };
export const HAT={
  none:null,
  cap:{ on:(x,y)=>y<=2, more:d=>d>=3?brim(2,11,2).filter(q=>q[1]===2):d===2?[...brim(6,14,2)]:d===1?brim(4,13,2):brim(2,11,2) },
  beanie:{ on:(x,y)=>y<=3, tone:(x,y)=>y===3?(x%2?'L':'d'):null, more:()=>[[6,-2,'#'],[7,-2,'#'],[5,-1,'#'],[6,-1,'L'],[7,-1,'m'],[8,-1,'#']] },
  // РАБОЧИЕ: каска, коническая шляпа, форменная фуражка, косынка. Черновики Claude
  helmet:{ on:(x,y)=>y<=2, tone:(x,y)=>x===6||x===7?'L':null, more:()=>[[5,-1,'#'],[6,-1,'#'],[7,-1,'#'],[8,-1,'#'],...brim(0,13,3).filter(q=>q[1]===3)] },
  cone:{ on:(x,y)=>y<=2, more:()=>[1,3,4,6,7,8].flatMap((h,j)=>Array.from({length:h*2},(_,i)=>[7-h+i,j-3,i===0||i===h*2-1||j===0?'#':i<h*.6?'L':i>h*1.5?'d':'m'])) },
  peak:{ on:(x,y)=>y<=2, tone:(x,y)=>y===2?'d':null, more:d=>[...(d<2?[[6+d,1,'L'],[7+d,1,'L']]:[]),...(d>=3?[]:d===2?[8,9,10,11,12,13]:[3,4,5,6,7,8,9,10]).map(x=>[x+(d===1?1:0),3,'#'])] },
  kerchief:{ on:(x,y,d)=>y<=2||d>=3&&y<=8||(d===2?x<=5:x<=2||x>=11)&&y<=7, more:d=>d>=3?[[5,9,'m'],[6,9,'m'],[7,9,'m'],[8,9,'d'],[6,10,'d'],[7,10,'d']]:[] },
  straw:{ on:(x,y)=>y<=2, tone:(x,y)=>y===2?'d':null, more:()=>brim(-1,14,2).filter(q=>q[1]===2||q[0]>-1&&q[0]<14&&(q[0]<2||q[0]>11)) },
};

// кто во что одет: материал точки по части тела и строке рисунка
function matOf(p,y,L){
  if(p==='h') return 'skin'; if(p==='e'||p==='o') return 'ink';
  if(p==='a'||p==='b'||p==='n') return y>=13?'skin':y>=(L.sleeve??13)?'skin':'top';
  if(p==='t'&&y<15&&(L.overall&&y>10||L.vest)) return L.overall?'legs':y===12?'band':'vest';
  if(p==='t') return y===14&&!L.coat?'legs':y>=15&&L.coat?'top':y>=15?'legs':L.stripe&&y%2?'top2':'top';
  if(L.skate&&y>=16) return y>16?'metal':'shoes';
  return y>=17?'shoes':L.coat&&y===15?'top':y>=(L.hem??17)?'skin':'legs'; }

// Собрать человека: d направление, f кадр. Возвращает клетки {p часть, t тон, m материал} или null
export function build(L={},d=0,f=0,v=0){
  const sit=f>=SIT; if(sit){ f=[0,1,TALK,TEL][f-SIT]; if(L.bag||L.pack) L={...L,bag:false,pack:false}; } const talk=f===TALK, tel=f>=TEL; if(v>3) return crown(L,d,tel); f=talk?0:tel?[0,2,3][f-TEL]:f;
  const g=Array(W*H).fill(null), put=(x,y,p,t,m)=>{ x+=OX; y+=OY; if(x>=0&&x<W&&y>=0&&y<H) g[y*W+x]={p,t,m}; };
  const step=f===2?1:f===3?-1:0, side=d===2, back=d>=3, wave=f===4||f===5, work=f>5;
  const T=(y,x)=>side&&y>9?SIDE_T[y-10][x]:TONE[y][x], P=(y,x)=>side&&y>9?SIDE_P[y-10][x]:PART[y][x];
  const part=(q,dx=0,dy=0)=>{ for(let y=0;y<18;y++) for(let x=0;x<14;x++) if(q.includes(P(y,x))) put(x+dx,y+dy,P(y,x),T(y,x),matOf(P(y,x),y,L)); };
  // ноги рисуются первыми и чуть длиннее вверх: поднятая нога уходит под туловище
  if(sit); else if(side){ const k=L.skate&&step?1:0, leg=(dx,far,up)=>LEG_S.forEach((r,i)=>[...r].forEach((t,x)=>t!=='.'&&put(5+x+dx,15+i-up,far?'l':'r',far&&t==='m'?'d':t,matOf('l',15+i,L)))); leg((-2-k)*step,1,k&&step>0?1:0); leg((2+k)*step,0,k&&step<0?1:0); }
  else { const k=L.skate?1:0; part('l',step>0?-k:0,step>0?-1:0); part('r',step<0?k:0,step<0?-1:0); }
  if(!side) for(let y=11;y<15;y++) for(const x of [3,10]) put(x,y,'t','#',matOf('t',y,L)); // бока туловища под руками, видны, когда рука поднята
  if(side) for(let y=10;y<15;y++) for(let x=5;x<9;x++) put(x,y,'t',x===8?'d':'m',matOf('t',y,L));
  part('t');
  // СИДИТ: колени вперёд, голени свисают с дивана. Со спины ног не видно
  if(sit){ const R=(x,y,q)=>[...q].forEach((t,i)=>t!=='.'&&put(x+i,y,'l',t,matOf('l',y===14?15:y,y<16?{...L,hem:17}:L))); if(side){ R(9,13,'###'); R(5,14,'mmmmmLm#'); R(5,15,'dddddmm#'); R(5,16,'#####mm#'); R(9,17,'#mmd#'); } else if(back){ R(3,14,'#mmmmmm#'); R(3,15,'########'); } else { const o=3+(d===1?1:0); R(o,14,'#Lm##Lm#'); R(o,15,'#mm##mm#'); R(o,16,'.#m##m#.'); R(o,17,'.#m##m#.'); } }
  if(L.pack&&back) for(let y=10;y<14;y++) for(let x=4;x<10;x++) put(x,y,'x',x===4||x===9||y===13?'#':y===11?'d':y===10?'L':'m','bag');
  const left=!!L.bag&&d<2, bent=tel&&d<3; let lamp=null; // сумка в одной руке, машет другая
  if(side){ if(f<4&&!L.carry&&!bent) part('n',step); } else { const k=d===1||d===3?1:0; if(!(wave||bent)||!left) part('a',k,step<0?-1:0); if(f<4&&!bent||(wave||bent)&&left) part('b',-k,step>0?-1:0); }
  if(L.overall) for(const x of side?[6]:[4,9]) put(x,10,'t','m','legs');
  if(L.tie&&d<2) for(let y=10;y<13;y++) put(6+d,y,'x',y>11?'d':'m','scarf');
  if(L.carry&&f<4&&!back){ const a=side?7:3, b=side?13:10; for(let y=9;y<14;y++) for(let x=a;x<=b;x++) put(x,y,'y',x===a||x===b||y===9||y===13?'#':y===11?'d':x<a+3?'L':'m','wood'); put(side?8:2,13,'n','L','skin'); if(!side) put(11,13,'b','L','skin'); }
  if(L.pack&&!back){ if(side) ['.###','#LmL','#mmm','#ddd','.###'].forEach((r,i)=>[...r].forEach((t,x)=>t!=='.'&&put(x+1,10+i,'x',t,'bag'))); else for(let y=10;y<13;y++) for(const x of [4,9]) put(x,y,'x','d','bag'); }
  if(L.scarf) for(let x=side?5:4;x<=(side?8:9);x++) put(x,10,'x',x%3?'m':'d','scarf');
  // рост и ширина: крупный шире, ребёнок ниже. Чем выше камера, тем короче кажется тело
  if(L.body==='big') for(let y=10+OY;y<H;y++){ const r=g.slice(y*W,y*W+W), m=6+OX; for(let x=0;x<W;x++) g[y*W+x]=x<m?r[x+1]||null:x===m?r[m]:side?r[x]:x===m+1?r[m+1]:r[x-1]||null; }
  if(L.bag){ const X=side?0:d>=3?-2:11, B=[' ## ','#LL#','#mm#','#dd#']; B.forEach((r,i)=>[...r].forEach((t,x)=>t!==' '&&put(X+x,14+i,'x',t,'bag'))); }
  const kid=L.body==='kid', cut=kid?[12,16]:v>1?[16]:[]; for(const r of cut) for(let y=r+OY;y>=0;y--) for(let x=0;x<W;x++) g[y*W+x]=y?g[(y-1)*W+x]:null;
  const hy=(kid?2+[0,1,2,3][v]:HEAD_DY[v])+(f===7&&v<2?1:0), fy=FACE_DY[v]+(tel&&v<2?1:0), low=y=>Math.max(0,y-fy);
  // МАШЕТ: рука от плеча до ладони, той же длины, что и опущенная. Рисуется до головы, поэтому голова закрывает плечо, когда камера сверху
  // РАБОТАЕТ: руки на древке, древко наклоняется. Конец у каждого инструмента свой
  if(work){ const e=kid?12:v>1?11:10, k=v>2?.6:v>1?.8:1, up=f===6, tool=L.tool||'hoe', oar=tool==='oar', Y=y=>e+Math.round(y*k), a=side?(oar?[8,-6]:up?[8,3]:[7,-1]):(oar?[up?10:12,-6]:up?[9,4]:[10,0]), b=side?(oar?[up?15:12,7]:up?[14,-6]:[14,6]):(oar?[up?15:13,7]:up?[14,-5]:[14,6]), n=26;
    for(let i=0;i<=n;i++){ const x=Math.round(a[0]+(b[0]-a[0])*i/n), y=Y(a[1]+(b[1]-a[1])*i/n); put(x,y,'y',i%5?'m':'d','wood'); }
    const [hx,hy2]=[b[0],Y(b[1])], s=up?-1:1, H=oar?[[0,-1,'L'],[1,-1,'m'],[0,0,'m'],[1,0,'m'],[0,1,'m'],[1,1,'d']]:tool==='shovel'?[[-1,0,'L'],[0,0,'m'],[1,0,'m'],[-1,s,'m'],[0,s,'m'],[1,s,'d']]:tool==='broom'?[[-1,0,'L'],[0,0,'m'],[1,0,'m'],[-2,s,'L'],[-1,s,'m'],[0,s,'m'],[1,s,'m'],[2,s,'d']]:tool==='fork'?[[-1,0,'m'],[0,0,'m'],[1,0,'m'],[-1,s,'m'],[1,s,'m'],[-1,2*s,'L'],[1,2*s,'L']]:tool==='scythe'?[[0,0,'m'],[-1,0,'m'],[-2,s*0+1,'m'],[-3,1,'L'],[-4,2,'L']]:[[0,0,'m'],[1,0,'m'],[2,0,'m'],[2,1,'L'],[1,1,'d']];
    for(const [x,y,t] of H) put(Math.min(16,hx+x),Math.min(17,hy2+y),'y',t,oar||tool==='broom'?'wood':'metal');
    const at=side?.38:.42, px=Math.round(a[0]+(b[0]-a[0])*at), py=Y(a[1]+(b[1]-a[1])*at), bare=(L.sleeve??13)<13?'skin':'top', c=side?[[6,e+1,'L','top'],[7,e+1,'m','top'],[px-1,py,'m',bare],[px,py,'L','skin'],[px,py+1,'m','skin']]:[[10,e,'L','top'],[10,e+1,'m','top'],[11,e+1,'m','top'],[Math.max(11,px-1),py,'m',bare],[px,py,'L','skin']];
    for(const [x,y,,m] of c) for(const [i,j] of [[0,1],[0,-1]]) if(!c.some(q=>q[0]===x+i&&q[1]===y+j)) put(x+i,y+j,'u','#',m); for(const [x,y,t,m] of c) put(x,y,'u',t,m); }
  if(wave){ const o=f===5?1:0, e=kid?12:v>1?11:10, bare=(L.sleeve??13)<13?'skin':'top';
    const R=(x,y,q,m)=>[...q].forEach((t,i)=>t!=='.'&&put(left?13-x-i:x+i,y,'u',t,m)), hand=(x,y)=>{ R(x,y,'.##.','skin'); R(x,y+1,'#LL#','skin'); R(x,y+2,'#Lm#','skin'); };
    if(side&&v<2){ hand(10+o,e-2-o); R(8,e,'Lm','top'); R(10,e,'m',bare); R(7,e+1,'mmmd#','top'); R(7,e+2,'####','top'); }
    else { R(10,e+2,'##','top'); R(10,e+1,'md##','top'); R(10,e,'Lmmd#','top'); R(11,e-1,'#mm#',bare); hand(12+o,e-4); } }
  // голова и лицо. Поворот головы: те же глаза и рот, сдвинутые в сторону; наклон: сдвинутые вниз
  const hr=HAIR[L.hair||'bald'], ht=HAT[L.hat||'none'], fx=side?3:d===1?L.glasses?1:2:0;
  for(let y=0;y<10;y++) for(let x=0;x<14;x++){ const p=PART[y][x]; if(p==='.') continue; const face=p==='e'||p==='o', Y=low(y); let t=face?'m':TONE[y][x], m='skin'; if(t!=='#'){ if(hr.on(x,Y,d)) m='hair'; else if(L.beard&&!back&&(Y>=7||Y===6&&(x<=2||x>=11))&&!(side&&x<5)) m='hair'; if(ht?.on(x,Y,d)){ m='hat'; t=ht.tone?.(x,Y)||t; } } put(x,y+hy,'h',t,m); }
  // УХО: сбоку посередине головы, вполоборота у дальнего края щеки. Под шапкой и длинными волосами его нет
  if(!ht&&L.hair!=='long'&&(side||d===1)&&v<3) (side?['.##.','#LL#','#mL.','.##.']:['#.','L#','m#','#.']).forEach((r,j)=>[...r].forEach((t,i)=>t!=='.'&&put((side?4:2)+i,4+j+fy+hy,'h',t,'skin')));
  // очки: крупные круглые стёкла в тонкой оправе, глаз внутри; сбоку одно стекло и дужка
  if(L.glasses&&!back){ const w=5, top=2+fy, bot=(v<2?6:5)+fy, set=(x,y,t,m)=>{ if(x>=2&&x<=11&&y<=8) put(x,y+hy,'q',t,m); }; for(const a of side?[7]:[2+fx,7+fx]) for(let y=top;y<=bot;y++) for(let x=a;x<a+w;x++){ const ex=x===a||x===a+w-1, ey=y===top||y===bot; if(ex&&ey) continue; set(x,y,ex||ey?'d':y===top+1&&x===a+1?'L':'m',ex||ey?'rim':'glass'); } if(side) for(let x=4;x<8;x++) set(x,4+fy,'d','rim'); }
  // глаза сверху короче на точку, рот прячется под лицом последним наклоном
  if(!back){ const eye=(x,y)=>x+fx<12&&put(x+fx+(side?1:0),y+hy,'e','#','ink'); for(const x of side?[5]:L.glasses?[4,9]:[5,8]) for(const y of v<2?[4+fy,5+fy]:[4+fy]) if(!(f===1&&y===4+fy&&v<2)&&!(f===1&&v>1)) eye(x,y); if(v<3) for(const x of side?[6]:[6,7]) { eye(x,v===2?(talk?7:8):7+fy); if(talk) put(x+fx+(side?1:0),(v===2?8:8+fy)+hy,'e','m','mouth'); } }
  // НАУШНИКИ: дужка поверх волос и чашки на ушах
  if(L.cans){ const c=(x,y,t)=>put(x,y+hy,'w',t,'cans'), b=Math.min(v,2); if(side){ for(let y=-1+b;y<3+fy;y++) c(6,y,y<1+b?'L':'m'); ['.##.','#Lm#','#mm#','#md#','.##.'].forEach((q,j)=>[...q].forEach((t,i)=>t!=='.'&&c(4+i,3+fy+j,t))); }
    else { for(let x=4;x<10;x++) c(x,-1+b,x<7?'L':'m'); for(const [x,y] of [[3,0],[10,0],[2,1],[11,1],[1,2],[12,2]]) c(x,y+(y<2?b:0),'m'); const k=d===1?1:d===3?-1:0; for(const [a,m] of [[0+(k>0?1:0),'Lmmd'],[12-(k<0?1:0),'mmdd']]) for(let j=0;j<4;j++){ c(a,3+fy+j,a<6?'#':m[j]); c(a+1,3+fy+j,a<6?m[j]:'#'); } } }
  for(const [x,y,t] of hr.more&&(!ht||L.hair==='long')?hr.more(d):[]) put(x,y+hy+(y<0?Math.min(v,2):0),'x',t,'hair');
  for(const [x,y,t] of ht?.more?.(d)||[]) put(x,y+hy+(y<0?Math.min(v,2):fy),'x',t,'hat');
  // ТЕЛЕФОН: рисуется поверх лица, когда камера сверху. g светящийся экран. Свет от него ложится на лицо: см. lit
  if(bent){ const y=Math.min(14,[10,10,9,9][v]+hy), R=(x,j,q,m)=>[...q].forEach((t,i)=>t!=='.'&&put(left&&!side?13-x-i:x+i,y+j,'u',t,m)), box=(x,A)=>A.forEach((q,j)=>[...q].forEach((t,i)=>t!=='.'&&put(x+i,y+j,'k',t==='g'?'L':t,t==='g'?'glow':'case')));
    if(side){ R(6,1,'Lm##','top'); R(6,2,'mmm','top'); R(6,3,'####','top'); R(9,2,'LL','skin'); R(9,3,'mm','skin'); box(11,['.g##','.g##','g##.','g##.']); lamp=[11,y+1]; }
    else { R(10,0,'m#','top'); R(10,1,'mm#','top'); R(9,2,'mmm#','top'); R(9,3,'####','top'); const x=d===1?6:5; box(x,d===1&&v<2?['gg##','gmm#','gmm#','g###']:v<2?['gggg','#mm#','#mm#','####']:['####','#gg#','#gg#','####']); R(9,2,'L','skin'); R(9,3,'m','skin'); lamp=[x+1.5,y]; } }
  if(lamp) for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const c=g[y*W+x]; if(c&&c.m!=='glow') c.lit=Math.max(0,1-Math.hypot(x-OX-lamp[0],(y-OY-lamp[1])*(y-OY>lamp[1]?1.6:1))/9); }
  // контур берёт цвет у соседа своей части
  const N=[[0,1],[1,0],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const c=g[y*W+x]; if(!c||c.t!=='#'||c.m==='ink'||c.m==='case') continue; for(const [i,j] of N){ const q=x+i>=0&&x+i<W&&g[(y+j)*W+x+i]; if(q&&q.t!=='#'&&q.p===c.p){ c.m=q.m; break; } } }
  g.cy=4.5+hy+OY; return g; }

// строго сверху: одна голова. Видно волосы или шапку, с той стороны, куда человек смотрит, выглядывает лоб
function crown(L,d,tel){ const g=Array(W*H).fill(null), y0=6, put=(x,y,p,t,m)=>{ x+=OX; y+=OY+y0; if(x>=0&&x<W&&y>=0&&y<H) g[y*W+x]={p,t,m}; }, ht=L.hat&&L.hat!=='none', bald=!L.hair||L.hair==='bald';
  const vx=[0,.7,1,.7,0][d], vy=[1,.7,0,-.7,-1][d], cx=6.5, cy=4.5;
  if(L.bag&&d!==2) ['####','#LL#','#mm#','####'].forEach((r,i)=>[...r].forEach((t,x)=>put((d>2?-2:12)+x,3+i,'y',t,'bag')));
  if(L.pack){ const X=Math.round(cx-vx*5.6), Y=Math.round(cy-vy*4.6); for(let y=-2;y<3;y++) for(let x=-2;x<4;x++) put(X+x,Y+y,'y',Math.abs(y)===2||x===-2||x===3?'#':'m','bag'); }
  if(L.hat==='straw'||L.hat==='cone') for(let y=-2;y<12;y++) for(let x=-2;x<16;x++){ const q=((x-cx)/7.9)**2+((y-cy)/6.4)**2; if(q<=1) put(x,y,'z',q>.76?'#':y<3?'L':'m','hat'); }
  if(L.hat==='cap') for(let y=-3;y<13;y++) for(let x=-2;x<16;x++){ const X=x-cx-vx*4.6, Y=y-cy-vy*3.6, q=(X/4.2)**2+(Y/3.4)**2; if(q<=1) put(x,y,'z',q>.62?'#':'m','hat'); }
  for(let y=0;y<10;y++) for(let x=0;x<14;x++){ if(PART[y][x]==='.') continue; const t=PART[y][x]==='h'?TONE[y][x]:'m', fr=((x-cx)*vx/5+(y-cy)*vy/4)>.86; put(x,y,'h',t,t==='#'?'skin':ht?'hat':bald||fr?'skin':'hair'); }
  if(L.hat==='straw') for(let x=4;x<10;x++) put(x,8,'h','d','hat'); if(L.hat==='cone') for(const [x,y] of [[6,4],[7,4],[6,5],[7,5]]) put(x,y,'h','#','hat');
  if(L.cans){ for(let i=-12;i<=12;i++){ const t=i/12, X=Math.round(cx-vy*t*6), Y=Math.round(cy+vx*t*4.6), e=Math.abs(t)>.8; for(const j of e?[-1,0,1]:[0,1]) put(X+(Math.abs(vx)>.5?j:0),Y+(Math.abs(vx)>.5?0:j),'w',e&&j?'d':'m','cans'); } }
  if(tel) for(let j=0;j<4;j++) for(let i=0;i<4;i++){ const e=i===0||i===3||j===0||j===3; put(Math.round(cx-1.5+vx*7)+i,Math.round(cy-1.5+vy*6.5)+j,'k',e?'#':'L',e?'case':'glow'); }
  if(!ht&&L.hair==='bun'||L.hat==='beanie'){ const m=ht?'hat':'hair', X=Math.round(cx-1.5-vx*(ht?0:2)), Y=Math.round(cy-1.5-vy*(ht?0:2)); ['.##.','#Lm#','#md#','.##.'].forEach((r,i)=>[...r].forEach((t,x)=>t!=='.'&&put(X+x,Y+i,'w',t,m))); }
  // контур берёт цвет у соседа своей части
  const N=[[0,1],[1,0],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const c=g[y*W+x]; if(!c||c.t!=='#'||c.m==='ink'||c.m==='case') continue; for(const [i,j] of N){ const q=x+i>=0&&x+i<W&&g[(y+j)*W+x+i]; if(q&&q.t!=='#'&&q.p===c.p){ c.m=q.m; break; } } }
  g.cy=4.5+y0+OY; return g; }

export const INK=hex('#1d1622');
export function ramps(L){ if(L.grey){ const g=ramp(GREY); return new Proxy({},{get:()=>g}); } const o={}; for(const k of ['skin','hair','top','top2','legs','shoes','hat','bag','scarf']) o[k]=ramp(L[k+'C']||'#959595'); o.ink=[INK,INK,INK,INK]; o.vest=ramp(L.vestC||'#e8792c'); o.band=ramp('#f4efb4'); o.wood=ramp(L.carryC||'#9a6f48'); o.metal=ramp('#a9b2bb'); o.cans=ramp(L.cansC||'#e6ddcb'); o.case=[INK,INK,hex('#3a3a48'),hex('#55566a')]; o.glow=Array(4).fill(hex('#c4ecff')); o.mouth=Array(4).fill(hex('#cf5a50')); o.rim=Array(4).fill(hex(L.rimC||'#5a3326')); o.glass=ramp('#cfe6e4'); return o; }
// раскраска в массив RGBA шириной w со сдвигом
export function paint(L,d,f,data,w,x0,y0,flip=0,v=0,R=ramps(L),nm){ const g=build(L,d,f,v); if(nm) normals(g,nm,w,x0,y0); for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const c=g[y*W+(flip?W-1-x:x)]; if(!c) continue; const q=R[c.m][STEP[c.t]], i=((y+y0)*w+x+x0)*4; data[i]=q[0]; data[i+1]=q[1]; data[i+2]=q[2]; data[i+3]=c.m==='glow'?120:255-Math.round((c.lit||0)*90); } } // прозрачность хранит свет: 120 это сам экран, 165-254 освещено им, 255 обычная точка

// КАРТА НОРМАЛЕЙ: куда смотрит каждая точка. Голова с волосами и шапкой это шар, остальное округлые столбики.
// x вправо, y вверх, z к зрителю; считается сама из частей, рисовать её не нужно
export function normals(g,data,w,x0,y0){ const cx=6.5+OX, cy=g.cy; for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const c=g[y*W+x]; if(!c) continue; let n;
    if(y<=cy+5&&(y<cy+4.6||c.p==='h')&&'heoqxzw'.includes(c.p)){ const a=(x-cx)/6.6, b=-(y-cy)/5.8, q=Math.hypot(a,b), k=q>.95?.95/q:1; n=[a*k,b*k,Math.sqrt(Math.max(.05,1-(a*a+b*b)*k*k))]; }
    else { let l=x, r=x; const same=X=>{ const e=X>=0&&X<W&&g[y*W+X]; return e&&(e.p===c.p||(e.p==='x'||c.p==='x')&&e.p!=='h'); }; while(same(l-1)) l--; while(same(r+1)) r++; const a=r>l?((x-l)/(r-l)*2-1)*.8:0, b=.18; n=[a,b,Math.sqrt(1-a*a-b*b)]; }
    const i=((y+y0)*w+x+x0)*4; for(let k=0;k<3;k++) data[i+k]=128+n[k]*127; data[i+3]=255; } }

// ПАССАЖИРЫ: каждый человек это строка данных
export const SKIN=['#f0c3a0','#e2a67f','#c98a62','#a5694a','#7b4a36','#57362c'], HAIRC=['#2b2230','#4b3026','#7a4a2c','#b0713a','#d9ae62','#a8a4a6','#8d3b2a'];
const TOPS=['#c8503f','#3f6f8f','#d9a441','#5c8a55','#7b5a8c','#e6ddcb','#39424f','#c77f92','#4b9a94','#8a5a3c'], LEGS=['#34405c','#4d4a55','#6b5842','#2c2b36','#7d7466','#3f5a4a'], SHOES=['#5a3a2c','#e2dcd2','#3a3340','#8a4a3a'], BAGS=['#8a4b34','#3f6a72','#b98a3a','#7a3f56','#4c5a3c'], HATS=['#b8432f','#2f4a68','#d8b56a','#4f6a45','#6a4c74'];
export function person(r){ const q=a=>a[r()*a.length|0], k=r(), body=k<.14?'kid':k<.32?'big':'base', skin=r()*SKIN.length|0, hair=q(['short','short','fringe','long','long','bun','bald']), cold=r()<.45;
  return { body, hair, skinC:SKIN[skin], hairC:q(skin>3?HAIRC.slice(0,2):skin>1?HAIRC.slice(0,4):HAIRC), topC:q(TOPS), top2C:q(TOPS), legsC:q(LEGS), shoesC:q(SHOES), hatC:q(HATS), bagC:q(BAGS), scarfC:q(TOPS), hat:r()<.3?q(['cap','beanie','straw']):'none', sleeve:cold?13:q([12,13,11]), hem:!cold&&r()<.3?16:17, coat:cold&&r()<.5, stripe:r()<.22, scarf:cold&&r()<.5, beard:hair!=='long'&&hair!=='bun'&&body!=='kid'&&r()<.3, glasses:r()<.16, rimC:q(['#5a3326','#74302c','#2f3d68','#a87a2c']), pack:r()<.25, bag:body!=='kid'&&r()<.35 }; }

// что при себе: у многих телефон, у некоторых большие наушники (тогда без шапки)
export function gear(L,r){ L.phone=r()<.42; if(r()<.2){ L.cans=true; L.hat='none'; L.cansC=['#f1ece0','#c8503f','#2f3340','#4b9a94','#e0b43a'][r()*5|0]; } return L; }

// РАБОТНИКИ: форма для каждого дела. Поля те же, что у пассажиров, плюс tool (инструмент), carry (ящик в руках), overall (комбинезон), vest (жилет), tie (галстук)
const job=(skins,o)=>skins.map(([skin,hair,x={}])=>({job:true,body:'base',hair:'short',skinC:SKIN[skin],hairC:HAIRC[hair],topC:'#5f7f94',legsC:'#34405c',shoesC:'#3a3340',hat:'none',sleeve:13,...o,...x}));
export const JOBS={
  gondolier:job([[0,1],[1,0],[1,2,{beard:true,hatC:'#efe2b8'}]],{topC:'#f1ece0',top2C:'#33527a',stripe:true,legsC:'#26242c',hat:'straw',hatC:'#ead9a0',scarf:true,scarfC:'#b8342c',tool:'oar'}),
  boatman:job([[3,0],[4,0,{topC:'#d8783a'}],[3,0,{topC:'#4f7aa0',beard:true}]],{topC:'#e8e0d0',legsC:'#d9cfb8',hem:16,sleeve:11,hat:'cone',hatC:'#d8b56a',tool:'oar'}),
  sailor:job([[2,0],[3,0,{topC:'#c9563e',hat:'none'}],[1,1,{topC:'#33527a',beard:true}]],{topC:'#f1ece0',top2C:'#33527a',stripe:true,legsC:'#34405c',hat:'beanie',hatC:'#2f4a68',tool:'shovel'}),
  nile:job([[3,0],[2,0,{topC:'#7fa3b8',legsC:'#7fa3b8',beard:true}]],{topC:'#eee6d4',legsC:'#eee6d4',coat:true,hat:'beanie',hatC:'#f4efe2',tool:'oar'}),
  skipper:job([[0,4,{beard:true}],[1,5]],{topC:'#2f3f5f',legsC:'#3a3340',hat:'peak',hatC:'#26324a',tool:'oar'}),
  fisher:job([[0,2],[1,5,{beard:true}]],{topC:'#e0b43a',legsC:'#c99a2c',coat:true,hat:'straw',hatC:'#e0b43a',shoesC:'#2f4a3a',tool:'oar'}),
  farmer:job([[0,4,{tool:'fork'}],[1,2,{hair:'long',hat:'kerchief',hatC:'#c8503f',topC:'#e6ddcb'}],[1,1,{tool:'scythe',topC:'#5c8a55'}],[0,3,{hair:'long',hat:'kerchief',hatC:'#4f7fa8',tool:'fork',topC:'#c77f92'}],[2,0,{tool:'shovel',beard:true}]],{topC:'#c8503f',legsC:'#4a6284',overall:true,hat:'straw',hatC:'#e0c070',shoesC:'#5a3a2c',tool:'hoe'}),
  farmerS:job([[3,0],[4,0,{hair:'long',hat:'kerchief',hatC:'#d8783a',topC:'#b8432f',legsC:'#d9a441'}],[3,0,{hat:'cone',hatC:'#d8b56a',topC:'#4b9a94',tool:'fork'}]],{topC:'#eee6d4',legsC:'#cdbfa2',hat:'kerchief',hatC:'#eee6d4',sleeve:12,tool:'hoe'}),
  rice:job([[1,0],[2,0,{hair:'long',topC:'#c77f92'}],[1,0,{topC:'#4f6a88',tool:'shovel'}]],{topC:'#5c8a74',legsC:'#4d4a55',hem:16,hat:'cone',hatC:'#dcb864',tool:'hoe'}),
  docker:job([[1,1,{carry:true,carryC:'#b5814e'}],[0,2,{tool:'broom'}],[3,0,{hatC:'#f0ece2',carry:true,carryC:'#5f86a8'}],[2,0,{beard:true}]],{topC:'#33527a',legsC:'#33405a',vest:true,vestC:'#ec7a2a',hat:'helmet',hatC:'#f0b62c',tool:'shovel'}),
  factory:job([[0,1],[1,2,{beard:true,tool:'broom'}],[2,0,{hatC:'#f0ece2',carry:true,carryC:'#8a8f99'}],[0,3,{glasses:true,topC:'#5b6f86'}]],{topC:'#7c8794',legsC:'#4a6a94',overall:true,hat:'helmet',hatC:'#e8792c',shoesC:'#26242c',tool:'shovel'}),
  rail:job([[1,2],[0,1,{beard:true,tool:'hoe'}],[3,0]],{topC:'#4a4f5c',legsC:'#e8792c',vest:true,vestC:'#e8792c',hat:'helmet',hatC:'#f4efe2',tool:'shovel'}),
  staff:job([[0,1],[1,5,{beard:true}],[2,0,{hair:'long'}],[3,0]],{topC:'#27395c',legsC:'#27395c',tie:true,scarfC:'#c8432f',hat:'peak',hatC:'#27395c'}),
  sweeper:job([[1,5,{beard:true}],[3,0]],{topC:'#5c8a55',legsC:'#4d4a55',vest:true,vestC:'#d9c832',hat:'cap',hatC:'#4f6a45',tool:'broom'}),
  // на катке: тёплая одежда, вместо ботинок коньки
  skater:job([[0,1],[0,4,{hair:'long',hat:'beanie',hatC:'#e6ddcb',topC:'#4b9a94',scarfC:'#e6ddcb'}],[1,2,{hat:'beanie',hatC:'#2f4a68',topC:'#d9a441',scarfC:'#2f4a68'}],[0,3,{body:'kid',hat:'beanie',hatC:'#d9a441',topC:'#3f6f8f',scarfC:'#d9a441'}],[1,0,{hair:'bun',topC:'#7b5a8c',coat:false,scarf:false,cans:true,cansC:'#f1ece0'}],[2,0,{hat:'beanie',hatC:'#5c8a55',topC:'#e6ddcb',scarfC:'#5c8a55',beard:true}],[0,6,{body:'kid',hair:'long',hat:'beanie',hatC:'#c77f92',topC:'#c77f92',scarfC:'#e6ddcb'}],[0,5,{glasses:true,topC:'#39424f',scarfC:'#c8503f',hat:'cap',hatC:'#39424f'}],[3,0,{hair:'long',topC:'#c8503f',scarfC:'#d9a441'}],[0,2,{body:'big',beard:true,hat:'beanie',hatC:'#b8432f',topC:'#5c8a55',scarfC:'#b8432f'}]],{topC:'#c8503f',legsC:'#34405c',shoesC:'#f1ece0',coat:true,scarf:true,scarfC:'#f1ece0',skate:true}) };
export const CREW=Object.values(JOBS).flat(); { let i=0; for(const k in JOBS) JOBS[k].at=i, i+=JOBS[k].length; }

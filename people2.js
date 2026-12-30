// ЛЮДИ, ВТОРОЙ ВИД: тело повыше и стройнее. Рисунок Виталия, 10 на 27 точек, контур и три серых тона; причёски и шапка тоже с его листа.
// Устройство то же, что в people.js: рисунок разложен на части, у каждой части свой материал. Те же строки данных person(), поэтому при переключении люди остаются собой
import { person, ramp, ramps, GREY } from './people.js'; export { person, ramps };
// ТОН: # контур, d тёмный, m средний, L светлый
export const TONE=[
  '..######..',
  '.#LLLLLm#.',
  '.#Lmmmmm#.',
  '.#L#mm#m#.',
  '#Lm#mm#mm#',
  '#Lmmmmmmd#',
  '.#dm##md#.',
  '.#Lddddd#.',
  '..######..',
  '.#Lmmmmm#.',
  '#Lmmmmmmm#',
  '#mdmmmmdm#',
  '#m#mmmm#m#',
  '#m#dmmm#L#',
  '#m#dmmd#L#',
  '#d#dddd#d#',
  '#d######d#',
  '###mmmm###',
  '#L#mddm#L#',
  '.##m##m##.',
  '..#L##m#..',
  '..#L##L#..',
  '..#L##m#..',
  '..#m##m#..',
  '..#m##m#..',
  '.#mm##mm#.',
  '.########.'];
// ЧАСТЬ: h голова, a и b руки, t туловище, l и r ноги
export const PART=[...Array(9).fill('hhhhhhhhhh'),'aattttttbb','aattttttbb','aaattttbbb','aaattttbbb','aaattttbbb','aaattttbbb','aaattttbbb','aaattttbbb','aaallrrbbb','aaallrrbbb','aalllrrrbb',...Array(5).fill('..lllrrr..'),'.llllrrrr.','.llllrrrr.'];
export const W=20, H=32, OX=5, OY=5, DIRS=5, FRAMES=6, TILTS=5, PX=.068; // PX: метров в точке, рост как у первого вида
// НАКЛОН v: чем выше камера, тем короче тело (CUT: какие строки пропадают) и тем сильнее голова надвигается на плечи (SLIDE)
const CUT=[[],[21,23],[13,20,21,22,23],[12,13,14,20,21,22,23,24]], KID=[13,15,20,21,22,23], SLIDE=[0,1,1,2], FACE=[0,1,1,3];
export const DROP=[0,0,1,3,14], LIFT=[0,3,6,10]; // LIFT: на сколько точек голова ниже, нужно зонту
const STEP={'#':0,d:1,m:2,L:3}, clamp=(v,a,b)=>v<a?a:v>b?b:v;

// ПРИЧЁСКИ с листа Виталия, вид спереди, первая строка на точку выше головы. o волосы, # контур, пробел: не трогать
const HAIR={
  short:{x:0,y:-1,r:['  #### ## ',' #oooo#oo#','#oo###o#o#','#o#    #o#','##      ##']},
  long:{x:-1,y:-1,r:['   #### ##  ','  #oooo#oo# ',' #oo###o#oo#','#oo#    #oo#','#o#      #o#','#o#      #o#','#o#      #o#','#o#      #o#','#o#      #o#',' #o      o# ']},
  bun:{x:0,y:-3,r:['    ##    ','   #oo#   ','  ######  ',' #oooooo# ',' #oooooo# ','#o######o#','##      ##']} };
HAIR.fringe={x:0,y:-1,r:['  ######  ',' #oooooo# ','#oooooooo#','#o#oo#oo##','##      ##']};
const tone=(x,y,t)=>t==='#'?'#':y<=0||x<=1&&y<3?'L':x>=8||y>6?'d':'m';
// волосы для любого поворота: список [x,y,тон]. fy: насколько съехало лицо, строки волос на лбу растягиваются
function hairs(k,d,fy){ const out=[], add=(x,y,t)=>out.push([x,y,t]); if(k==='bald'||!HAIR[k]) return out; const q=HAIR[k], long=k==='long';
  if(d<2){ q.r.forEach((r,j)=>[...r].forEach((c,i)=>{ if(c===' ') return; const x=i+q.x, y=j+q.y, in1=x>1&&x<8; let X=x, Y=y; if(in1&&y>=0){ if(d===1&&y>0) X=x+1; Y=y+(y>0?fy:0); } if(d===1&&in1&&X>7) return; add(X,Y,tone(x,y,c)); if(in1&&y===0) for(let e=1;e<=fy;e++) add(x,e,'m'); })); if(d===1) for(let y=1;y<=3+fy;y++) add(2,y,'m'); }
  else if(d===2){ // сбоку: затылок и висок в волосах, лицо справа
    const to=long?9:k==='bun'?5:6; for(let y=0;y<=to;y++) for(let x=1;x<9;x++){ const o=TONE[Math.min(y,7)][x]; if(y<1&&(x<2||x>7)) continue; const lim=y<=1+fy?8:y===2+fy?(k==='bun'?6:7):y<=3+fy?4:3; if(x>=lim) continue; add(x,y,x===1?(long&&y>7?'#':'#'):y===0?'#':y===1?'L':x<3?'m':y>5?'d':'m'); }
    for(let x=2;x<8;x++) add(x,-1,k==='bun'?null:'#'); if(k!=='bun') for(let x=2;x<8;x++) add(x,0,'L'), add(1,0,'#'), add(8,0,'#');
    if(long){ for(let y=3;y<10;y++) add(0,y,'#'), add(1,y,'m'), add(2,y,y>6?'d':'m'); add(1,10,'#'); add(2,10,'#'); add(3,9,'#'); }
    if(k==='bun') for(const [x,y,t] of [[1,-2,'#'],[2,-2,'#'],[0,-1,'#'],[1,-1,'L'],[2,-1,'m'],[3,-1,'#'],[0,0,'#'],[1,0,'m'],[2,0,'d'],[1,1,'#']]) add(x,y,t); }
  else { // сзади одни волосы
    const to=long?9:k==='bun'?6:7, a=long?-1:0; for(let y=-1;y<=to;y++) for(let x=a;x<10-a;x++){ const w=y<0?2:y<1?1:y<2||!long&&y>5?1:0, l=long&&y>1&&y<9?a:w, r=9-l; if(x<l||x>r) continue; if(!long&&y>2&&(x<1||x>8)) continue; const edge=x===l||x===r||y<0||!long&&y>2&&(x===1||x===8)||long&&y===to; add(x,y,edge?'#':y===0?'L':x<=l+1?'L':x>=r-1||y>5?'d':'m'); }
    if(k==='bun') for(const [x,y,t] of [[4,-3,'#'],[5,-3,'#'],[3,-2,'#'],[4,-2,'L'],[5,-2,'m'],[6,-2,'#'],[3,-1,'#'],[4,-1,'m'],[5,-1,'d'],[6,-1,'#']]) add(x,y,t); }
  return out.filter(q=>q[2]); }
// ШАПКИ. Вязаная по листу Виталия, кепка и соломенная: черновик Claude
function hats(k,d,fy){ const out=[], add=(x,y,t)=>out.push([x,y,t]), row=(y,s,x0=0)=>[...s].forEach((c,i)=>c!==' '&&add(x0+i,y,c));
  const dome=(to,pom)=>{ row(-1,'  ######  '); for(let y=0;y<=to;y++) row(y,y?' #Lmmmmd# ':' #LLmmmm# '); if(pom){ row(-3,'    ##    '); row(-2,'   #Lm#   '); } };
  if(k==='beanie'){ dome(1+fy,1); row(2+fy,'#LdLdLdLd#'); row(3+fy,'##########'.replace(/./g,(c,i)=>i<2||i>7?c:' ')); }
  if(k==='cap'){ dome(1+fy,0); const b=d>=3?null:d===2?' #######mmm#':d===1?'  #mmmmmmmm#':'#mmmmmmmm#'; if(b){ row(2+fy,b.replace(/#######/,'#dddddd')); if(d===2) row(3+fy,'        ####'); else row(3+fy,d===1?'         ## ':''); } else row(2+fy,' #dddddd# '); }
  if(k==='straw'){ dome(0+fy,0); row(1+fy,' #dddddd# '); row(2+fy,'#LLmmmmmmmmd#',-1); row(3+fy,'##        ##',-1); }
  return out; }

function matOf(p,y,L){
  if(p==='h') return 'skin';
  if(p==='a'||p==='b') return y>=((L.sleeve??13)>12?18:L.sleeve===12?14:12)?'skin':'top';
  if(p==='t') return L.stripe&&y>9&&y%3===2?'top2':'top';
  return y>=25?'shoes':L.coat&&y<20?'top':(L.hem??17)<17&&y>=21?'skin':'legs'; }
const ink=g=>{ const N=[[0,1],[1,0],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]; for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const c=g[y*W+x]; if(!c||c.t!=='#'||c.m==='ink') continue; for(const [i,j] of N){ const q=x+i>=0&&x+i<W&&g[(y+j)*W+x+i]; if(q&&q.t!=='#'&&q.p===c.p){ c.m=q.m; break; } } } return g; };

export function build(L={},d=0,f=0,v=0){ if(v>3) return crown(L,d);
  let g=Array(W*H).fill(null); const put=(x,y,p,t,m)=>{ x+=OX; y+=OY; if(x>=0&&x<W&&y>=0&&y<H) g[y*W+x]={p,t,m}; };
  const step=f===2?1:f===3?-1:0, side=d===2, back=d>=3, turn=d===1||d===3?1:0, wave=f>3, left=!!L.bag&&d<2;
  // клетки с контуром вокруг: сначала контур, потом сама часть
  const shape=(cells,p)=>{ for(const [x,y,,m] of cells) for(const [i,j] of [[0,1],[1,0],[-1,0],[0,-1]]) put(x+i,y+j,p,'#',m); for(const [x,y,t,m] of cells) put(x,y,p,t,m); };
  if(side){ const leg=(k,far)=>{ const c=[], lift=k<0?1:0; for(let y=17;y<=25;y++){ const u=(y-17)/8, dx=Math.round(k*3*u), Y=y-(y>21?lift:0), m=matOf('l',y,L); c.push([4+dx,Y,far?'d':'L',m],[5+dx,Y,far?'d':y>23?'d':'m',m]); if(y===25) c.push([6+dx,Y,far?'d':'m',m]); } shape(c,far?'l':'r'); };
    leg(-step,1); leg(step,0); const t=[]; for(let y=9;y<=(L.coat?19:16);y++) for(let x=y===9?4:3;x<=(y===9?5:6);x++) t.push([x,y,x===3?'L':x===6||y>14?'d':'m',y>16?'top':matOf('t',y,L)]); shape(t,'t'); if(!L.coat) for(let x=3;x<7;x++) put(x,17,'t','#','top');
    if(!wave){ const k=-step, c=[]; for(let y=10;y<=18;y++){ const dx=Math.round(k*3*Math.max(0,y-11)/7), m=matOf('a',y,L); c.push([4+dx,y-(k&&y>16?1:0),y<17?'L':'m',m],[5+dx,y-(k&&y>16?1:0),'m',m]); } for(const [x,y,,m] of c) for(const i of [-1,1]) if(!c.some(q=>q[0]===x+i&&q[1]===y)) put(x+i,y,'a',y<12?'d':'#',m); const e=c[c.length-1]; put(e[0],e[1]+1,'a','#',e[3]); put(e[0]-1,e[1]+1,'a','#',e[3]); for(const [x,y,t,m] of c) put(x,y,'a',t,m); } }
  else { const part=(q,dx=0,dy=0,y0=9,y1=26)=>{ for(let y=y0;y<=y1;y++) for(let x=0;x<10;x++) if(q===PART[y][x]&&TONE[y][x]!=='.') put(x+dx,y+dy,q,TONE[y][x],matOf(q,y,L)); };
    for(const [q,s] of [['l',1],['r',-1]]){ if(step===s){ part(q,0,0,17,20); part(q,0,-2,22,26); } else part(q,0,0,17); }
    for(let y=17;y<20;y++) for(const x of [2,7]) put(x,y,x<5?'l':'r','#',matOf('l',y,L));
    if(L.coat) for(let y=16;y<20;y++) for(let x=2;x<8;x++) put(x,y,'t',x===2||x===7||y===19?'#':x>5?'d':'m','top');
    part('t'); for(let y=11;y<17;y++) for(const x of [2,7]) put(x,y,'t','#',matOf('t',y,L)); if(L.coat) for(let x=3;x<7;x++) put(x,16,'t','d','top');
    if(L.pack&&back) for(let y=10;y<17;y++) for(let x=2;x<8;x++) put(x,y,'x',x===2||x===7||y===10||y===16?'#':y===13?'d':x===3||y===11?'L':'m','bag');
    if(!wave||!left) part('a',turn,step<0?-1:0); if(!wave||left) part('b',-turn,step>0?-1:0); if(wave) put(left?1:8,9,'t','#','top'); }
  if(L.pack&&!back){ if(side) ['.###','#LL#','#mm#','#mm#','#dd#','#dd#','.###'].forEach((r,i)=>[...r].forEach((t,x)=>t!=='.'&&put(x-1,10+i,'x',t,'bag'))); else for(let y=9;y<14;y++) for(const x of [3,6]) put(x,y,'x','d','bag'); }
  if(L.scarf){ for(let x=side?3:2;x<=(side?6:7);x++) put(x,9,'x',x%3?'m':'d','scarf'); if(!back&&!side) for(let y=10;y<13;y++) put(6,y,'x',y===12?'d':'m','scarf'); }
  // крупный шире на две точки, ребёнок ниже
  if(L.body==='big') for(let y=9+OY;y<H;y++){ const r=g.slice(y*W,y*W+W), low=y-OY>=19&&!side, l=OX+(low?3:4), q=OX+(low?6:5); for(let x=0;x<W;x++) g[y*W+x]=x<l?r[x+1]||null:x<=q?r[x]:side&&low?r[x]:r[x-1]||null; }
  const kid=L.body==='kid', cut=[...new Set([...(kid?KID:[]),...CUT[v]])].sort((a,b)=>a-b), below=y=>y+cut.filter(c=>c>y).length;
  if(cut.length){ const keep=[]; for(let y=0;y<H;y++) if(!cut.includes(y-OY)) keep.push(g.slice(y*W,y*W+W)); while(keep.length<H) keep.unshift(Array(W).fill(null)); g=keep.flat(); }
  if(L.bag){ const X=side?0:back?-2:8, Y=below(18), B=v>2?[' ## ','#LL#','####']:[' ## ','#LL#','#mm#','#dd#','####']; B.forEach((r,i)=>[...r].forEach((t,x)=>t!==' '&&put(X+x,Y+1+i,'y',t,'bag'))); }
  const hy=cut.length+SLIDE[v], fy=FACE[v];
  // МАШЕТ: плечо, согнутый локоть, ладонь. Рисуется до головы
  if(wave){ const o=f===5?1:0, y0=below(10), k=v>2?.6:v>1?.8:1, bare=(L.sleeve??13)<13?'skin':'top', c=[], big=L.body==='big'&&!side?1:0, A=(x,y,t,m)=>c.push([left?9-x-big:x+big,y0+Math.round((y-10)*(y<10?k:1)),t,m]);
    if(side){ A(5,10,'L','top'); A(5,11,'m','top'); A(6,11,'m','top'); A(7,11,'m','top'); A(8,10,'m',bare); A(9,9,'m',bare); A(9,10,'d',bare); A(10,9,'m',bare); A(10+o,8,'m',bare); A(10+o,7,'L','skin'); A(11+o,7,'m','skin'); A(10+o,6,'L','skin'); A(11+o,6,'L','skin'); }
    else { A(8,10,'m','top'); A(8,11,'m','top'); A(9,11,'m','top'); A(10,10,'m',bare); A(9,10,'m','top'); A(10,9,'m',bare); A(10+o,8,'L',bare); A(10+o,7,'m','skin'); A(11+o,7,'m','skin'); A(10+o,6,'L','skin'); A(11+o,6,'L','skin'); }
    shape(c,'u'); }
  // ГОЛОВА: круглее сбоку, уши спереди с двух сторон, вполоборота одно, сбоку внутри
  const ht=L.hat&&L.hat!=='none'?L.hat:null, hk=L.hair||'bald', beard=L.beard&&!back;
  for(let y=0;y<9;y++) for(let x=0;x<10;x++){ let t=TONE[y][x]; if(t==='.') continue; if(y===3||y===4||y===6) if(t==='#'&&x>2&&x<7) t='m'; const ear=y===4||y===5; if(ear&&(side||d===1&&x>4||d===3&&x<5)){ if(x===0||x===9) continue; if(x===1||x===8) t='#'; }
    let m='skin'; if(beard&&t!=='#'&&(y>=6||y===5&&(x<3||x>6))&&!(side&&x<5)) m='hair'; put(x,y+hy,'h',t,m); }
  if(side){ put(8,5+hy,'h','m','skin'); put(9,5+hy,'h','#','skin'); } // нос в профиль
  const hs=hairs(hk,d,fy); if(!ht) for(const [x,y,t] of hs) put(x,y+hy,'h',t,'hair'); else { for(const [x,y,t] of hs) if(y>1+fy&&(hk==='long'||back||side||x<1||x>8)) put(x,y+hy,'h',t,'hair'); for(const [x,y,t] of hats(ht,d,fy)) put(x,y+hy,'h',t,'hat'); }
  if(side&&hk!=='long'&&v<3) ['Ld','md'].forEach((r,j)=>[...r].forEach((t,i)=>put(3+i,4+j+Math.min(fy,1)+hy,'h',t,'skin')));
  if(!back){ const e=side?[6]:d===1?[4,7]:[3,6], ye=3+fy, two=v<2;
    if(L.glasses) for(const x of e) for(let y=ye-1;y<=ye+(two?2:1);y++) for(let i=-1;i<2;i++){ const c=y===ye-1||y===ye+(two?2:1); if(c&&i||x+i>8||y>7) continue; put(x+i,y+hy,'q',i||c?'d':'L',i||c?'rim':'glass'); }
    for(const x of e) for(const y of two?[ye,ye+1]:[ye]) if(!(f===1&&(y===ye||!two))&&!(L.glasses&&two&&y===ye)) if(y<8) put(x,y+hy,'e','#','ink');
    if(v<3) for(const x of side?[7]:d===1?[5,6]:[4,5]) put(x,Math.min(7,6+fy)+hy,'e','#','ink'); }
  g.cy=4+hy+OY; return ink(g); }

// строго сверху видна одна голова: уши по бокам, волосы или шапка, лоб с той стороны, куда человек смотрит
function crown(L,d){ const g=Array(W*H).fill(null), y0=9, cx=4.5, cy=4, put=(x,y,p,t,m)=>{ x=Math.round(x)+OX; y=Math.round(y)+OY+y0; if(x>=0&&x<W&&y>=0&&y<H) g[y*W+x]={p,t,m}; }, ht=L.hat&&L.hat!=='none', bald=!L.hair||L.hair==='bald', vx=[0,.7,1,.7,0][d], vy=[1,.7,0,-.7,-1][d];
  const disc=(X,Y,rx,ry,p,m,edge=.62)=>{ for(let y=-4;y<13;y++) for(let x=-5;x<15;x++){ const q=((x-X)/rx)**2+((y-Y)/ry)**2; if(q<=1) put(x,y,p,q>edge?'#':y<Y-1?'L':y>Y+2?'d':'m',m); } };
  if(L.bag) ['###','#L#','#m#','###'].forEach((r,i)=>[...r].forEach((t,x)=>put((d>2?-3:10)+x,3+i,'y',t,'bag')));
  if(L.pack) disc(cx-vx*4.6,cy-vy*4.6,3.4,2.6,'y','bag',.55);
  for(const s of [-1,1]) if(!ht||L.hat==='cap') put(cx+s*vy*4.6,cy-s*vx*4.6,'h','#','skin');
  if(L.hat==='straw') disc(cx,cy,6.6,6.2,'z','hat',.78); if(L.hat==='cap') disc(cx+vx*3.6,cy+vy*3.4,3.5,3.3,'z','hat');
  if(!ht&&L.hair==='long') disc(cx-vx*1.4,cy-vy*1.6,5.6,5,'h','hair',.72);
  for(let y=0;y<9;y++) for(let x=1;x<9;x++){ const q=((x-cx)/4.4)**2+((y-cy)/4.7)**2; if(q>1) continue; const fr=((x-cx)*vx/3.6+(y-cy)*vy/3.8)>.8, t=q>.72?'#':y<2?'L':x>6?'d':'m'; put(x,y,'h',t,ht?'hat':bald||fr?'skin':'hair'); }
  if(!ht&&L.hair==='bun'||L.hat==='beanie'){ const m=ht?'hat':'hair', k=ht?0:1.2; ['.##.','#Lm#','#md#','.##.'].forEach((r,i)=>[...r].forEach((t,x)=>t!=='.'&&put(cx-1.5-vx*k+x,cy-1.5-vy*k+i,'w',t,m))); }
  g.cy=cy+y0+OY; return ink(g); }

export function paint(L,d,f,data,w,x0,y0,flip=0,v=0,R=ramps(L),nm){ const g=build(L,d,f,v); if(nm) normals(g,nm,w,x0,y0); for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const c=g[y*W+(flip?W-1-x:x)]; if(!c) continue; const q=R[c.m][STEP[c.t]], i=((y+y0)*w+x+x0)*4; data[i]=q[0]; data[i+1]=q[1]; data[i+2]=q[2]; data[i+3]=255; } }
// карта нормалей: голова это шар, всё остальное округлые столбики
export function normals(g,data,w,x0,y0){ const cx=4.5+OX, cy=g.cy; for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const c=g[y*W+x]; if(!c) continue; let n;
    if('heqzw'.includes(c.p)){ const a=clamp((x-cx)/5,-1,1), b=clamp(-(y-cy)/5.2,-1,1), q=Math.hypot(a,b), k=q>.95?.95/q:1; n=[a*k,b*k,Math.sqrt(Math.max(.05,1-(a*a+b*b)*k*k))]; }
    else { let l=x, r=x; const same=X=>X>=0&&X<W&&g[y*W+X]?.p===c.p; while(same(l-1)) l--; while(same(r+1)) r++; const a=r>l?((x-l)/(r-l)*2-1)*.8:0, b=.18; n=[a,b,Math.sqrt(1-a*a-b*b)]; }
    const i=((y+y0)*w+x+x0)*4; for(let k=0;k<3;k++) data[i+k]=128+n[k]*127; data[i+3]=255; } }

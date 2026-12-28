// УЛИЦЫ, СВЕТОФОРЫ, ЗНАКИ И ЗАБОРЫ. Все круглые вещи здесь по-настоящему круглые: столбы, линзы, козырьки, диски знаков.
// В своих координатах каждая вещь стоит в нуле и смотрит лицом в сторону +x
import { gareAt, CITIES, STREET, rng, pathZ, pathD, height, trackY } from './world.js';
export function streetShapes(THREE,geo,flat){ const disc=(n)=>{ const g=new THREE.CylinderGeometry(1,1,1,n); g.rotateZ(1.5708); if(n===3) g.rotateX(0); return flat(g); }; geo.disc=disc(20); geo.oct=(()=>{ const g=new THREE.CylinderGeometry(1,1,1,8); g.rotateY(.3927); g.rotateZ(1.5708); return flat(g); })(); geo.tri=(()=>{ const g=new THREE.CylinderGeometry(1,1,1,3); g.rotateZ(1.5708); g.computeBoundingBox(); const p=g.attributes.position; let up=0; for(let i=0;i<p.count;i++) up=Math.max(up,p.getY(i)); if(up<.9){ g.rotateX(up<.6?Math.PI:Math.PI/2); let lo=0; for(let i=0;i<p.count;i++) lo=Math.min(lo,p.getY(i)); if(lo<-.9) g.rotateX(Math.PI); } return flat(g); })();
  // козырёк над линзой: верхняя половина трубки, чуть длиннее сверху
  { const a=[], N=9, q=(i,x)=>{ const t=Math.PI*(-.08+1.16*i/N); return [x,Math.sin(t),Math.cos(t)]; }; for(let i=0;i<N;i++){ const f=(j)=>.45+.55*Math.sin(Math.PI*j/N), A=q(i,0),B=q(i+1,0),C=q(i+1,f(i+1)),D=q(i,f(i)); for(const T of [[A,B,C],[A,C,D],[A,C,B],[A,D,C]]) for(const v of T) a.push(...v); } const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(a,3)); g.computeVertexNormals(); geo.visor=g; } }
const ST='#8b8f98', DK='#26262e', WH='#e6e3da', RD='#c23a32', BL='#33639c', YE='#d9a83c';
export const post=(b,h,r=.07,c=ST)=>b.add('cyl8',0,h/2-.3,0,r,h+.6,r,c).add('dome',0,h,0,r,r*.8,r,c);
// линза: тёмное кольцо, стекло, блик, козырёк. on: светится
export function lens(b,x,y,z,r,c,on=0,s=1){ b.add('disc',x+s*.02,y,z,.05,r*1.22,r*1.22,'#17171d').add('disc',x+s*.05,y,z,.05,r,r,c,on).add('visor',x+s*.05,y,z,s*r*1.9,r*1.2,r*1.2,'#1b1b22'); if(!on) b.add('disc',x+s*.08,y+r*.35,z+r*.3,.01,r*.22,r*.22,'#8f9498'); return b; }
// железнодорожный светофор: круглая мачта, овальный чёрный щит с белой каймой, лесенка и площадка
export function railLight(b,go){ b.add('cyl12',0,-.3,0,.34,.9,.34,'#8d8a92').add('cyl8',0,2,0,.085,5.2,.085,'#a9adb4').add('dome',0,4.6,0,.085,.08,.085,'#a9adb4');
  for(const [k,c] of [[1.12,WH],[1,'#1d1d24']]){ const o=k>1?0:.012; for(const s of [-1,1]) b.add('disc',.13+o,3.55+s*.55,0,.05+o*2,.36*k,.36*k,c); b.add('box',.13+o,3.55,0,.05+o*2,1.1,.72*k,c); }
  for(const q of [-1,1]){ lens(b,q*.14,4.02,0,.17,go?'#4a2724':'#ff4a34',go?0:3,q); lens(b,q*.14,3.52,0,.17,'#5a4a26',0,q); lens(b,q*.14,3.02,0,.17,go?'#58ff9a':'#22402f',go?3:0,q); }
  for(const s of [-1,1]) b.add('cyl6',-.32,1.6,s*.13,.018,3.4,.018,'#5d626c'); for(let i=0;i<10;i++) b.add('box',-.32,.15+i*.34,0,.025,.025,.27,'#5d626c'); b.add('box',-.3,2.45,0,.5,.04,.6,'#5d626c').add('box',.1,1.9,0,.03,.34,.5,WH).add('box',.125,1.9,-.09,.01,.2,.05,DK).add('box',.125,1.9,.08,.01,.2,.12,DK); return b; }
// переезд: полосатая круглая стойка, косой крест, два круглых сигнала, звонок
export function crossLight(b){ b.add('cyl12',0,-.25,0,.3,.7,.3,'#8d8a92'); for(let i=0;i<7;i++) b.add('cyl8',0,.35+i*.6,0,.075,.6,.075,i%2?'#d9d5cb':RD); for(const q of [-1,1]){ b.add('box',.11,3.75,0,.05,.24,1.75,WH,0,q*.6); for(const s of [-1,1]) b.add('box',.115,3.75-Math.sin(q*.6)*s*.66,Math.cos(.6)*s*.66,.05,.25,.36,RD,0,q*.6); }
  b.add('box',.06,2.75,0,.09,.12,1.0,DK); for(const s of [-1,1]){ b.add('disc',.09,2.75,s*.42,.05,.36,.36,'#1d1d24').add('disc',.115,2.75,s*.42,.03,.2,.2,'#4a201d').add('visor',.12,2.75,s*.42,.36,.24,.24,'#1b1b22'); } return b.add('dome',0,4.55,0,.17,.14,.17,'#5d626c').add('cyl8',0,4.53,0,.19,.03,.19,'#4a4e57'); }
export function gateBox(b){ return b.add('cyl12',0,-.25,0,.32,.6,.32,'#8d8a92').add('cyl12',0,.55,0,.21,1.1,.21,WH).add('cyl12',0,.75,0,.215,.22,.215,RD).add('dome',0,1.1,0,.21,.16,.21,WH).add('disc',0,1.28,0,.34,.16,.16,'#5d626c'); }
// городской светофор: столб, круглый корпус, три линзы (не горят, город пуст), внизу секция для пешеходов
export function townLight(b,r){ post(b,3.7,.08,'#6f757f'); b.add('cyl12',0,-.2,0,.17,.7,.17,'#6f757f'); b.rust=.25; for(const s of [-1,1]) b.add('disc',.2,3.25+s*.45,0,.2,.24,.24,DK); b.add('box',.2,3.25,0,.2,.9,.48,DK); b.rust=0; lens(b,.3,3.62,0,.155,'#7a2c26'); lens(b,.3,3.25,0,.155,'#7d6126'); lens(b,.3,2.88,0,.155,'#2a5a40'); b.add('box',0,3.6,0,.42,.05,.05,'#6f757f').add('box',0,2.9,0,.42,.05,.05,'#6f757f');
  b.add('box',0,2.2,.2,.2,.62,.3,DK).add('disc',.0,2.36,.36,.11,.11,.02,DK).add('box',.0,2.36,.36,.17,.2,.02,'#7a2c26').add('box',.0,2.07,.36,.17,.2,.02,'#2a5a40'); return b; }
// фонарь с изогнутой шеей. Не горит
export function townLamp(b){ post(b,6.2,.075,'#6a707b'); b.add('cyl12',0,.2,0,.14,1.1,.14,'#5d636e'); let y=6.2,x=0; for(let i=0;i<4;i++){ const a=.35+i*.38, l=.46; b.add('cyl6',x+Math.sin(a)*l/2,y+Math.cos(a)*l/2,0,.05,l+.05,.05,'#6a707b',0,0,0,-a); x+=Math.sin(a)*l; y+=Math.cos(a)*l; } return b.add('ball',x+.28,y-.06,0,.42,.11,.17,'#5d636e').add('ball',x+.3,y-.12,0,.3,.08,.12,'#b9bdb6'); }
// знаки. Лицо из круглых и треугольных пластин, рисунок накладной
const DIG={3:[1,1,1,0,0,1,1,1,1,0,0,1,1,1,1],4:[1,0,1,1,0,1,1,1,1,0,0,1,0,0,1],5:[1,1,1,1,0,0,1,1,1,0,0,1,1,1,1],6:[1,1,1,1,0,0,1,1,1,1,0,1,1,1,1],0:[1,1,1,1,0,1,1,0,1,1,0,1,1,1,1]};
const FACE=[
  (b,y)=>{ b.add('disc',.09,y,0,.03,.36,.36,RD).add('disc',.1,y,0,.03,.28,.28,WH); }, // движение запрещено
  (b,y)=>{ b.add('disc',.09,y,0,.03,.36,.36,RD).add('box',.115,y,0,.02,.13,.5,WH); }, // въезд запрещён
  (b,y,v)=>{ b.add('disc',.09,y,0,.03,.36,.36,RD).add('disc',.1,y,0,.03,.28,.28,WH); [[3,0],[4,0],[5,0],[6,0]][v].forEach((d,k)=>{ for(let i=0;i<15;i++) if(DIG[d][i]) b.add('box',.12,y+.12-(i/3|0)*.06,(k?-.045:.165)-(i%3)*.055,.01,.055,.05,DK); }); }, // ограничение скорости
  (b,y)=>{ b.add('tri',.09,y-.06,0,.03,.44,.44,RD).add('tri',.1,y-.05,0,.03,.31,.31,WH).add('box',.12,y+.0,0,.01,.2,.05,DK).add('disc',.12,y-.15,0,.01,.03,.03,DK); }, // опасность
  (b,y)=>{ b.add('oct',.09,y,0,.03,.38,.38,WH).add('oct',.1,y,0,.03,.34,.34,RD).add('box',.12,y,0,.01,.12,.44,WH); }, // стоп
  (b,y)=>{ b.add('box',.09,y,0,.03,.52,.52,WH,0,.7854).add('box',.1,y,0,.03,.4,.4,YE,0,.7854); }, // главная дорога
  (b,y)=>{ b.add('box',.09,y,0,.03,.66,.66,WH).add('box',.1,y,0,.03,.6,.6,BL).add('tri',.112,y-.05,0,.02,.27,.27,WH); b.add('disc',.126,y+.03,0,.01,.035,.035,DK).add('box',.126,y-.07,0,.01,.13,.05,DK).add('box',.126,y-.16,.04,.01,.1,.03,DK,0,-.5).add('box',.126,y-.16,-.04,.01,.1,.03,DK,0,.5); }, // пешеходный переход
  (b,y)=>{ b.add('disc',.09,y,0,.03,.36,.36,WH).add('disc',.1,y,0,.03,.33,.33,BL).add('box',.12,y-.05,0,.01,.28,.07,WH).add('box',.12,y+.1,-.055,.01,.2,.06,WH,0,.75).add('box',.12,y+.1,.055,.01,.2,.06,WH,0,-.75); } ]; // только прямо
export function roadSign(b,k,r){ post(b,2.95,.04,'#8d9199'); b.rust=.12+r()*.2; FACE[k%8](b,2.6,r()*4|0); b.add('box',.05,2.6,0,.05,.4,.08,'#6f747d'); if(r()<.35) b.add('box',.09,2.05,0,.02,.2,.62,WH).add('box',.105,2.05,0,.01,.05,.44,DK); b.rust=0; return b; }
// бетонная плита забора с ромбами. Плита 2.5 м
export function slab(b,r,broken){ const C=['#a39f98','#99958f','#aaa69d'][r()*3|0], C2='#b3aea5'; b.add('cyl8',-1.25,.05,0,.26,.3,.3,'#86827d'); if(broken) return b; b.rust=.06; b.box(0,-.15,0,2.44,2.25,.12,C).box(0,1.98,0,2.44,.14,.17,C2).box(0,0,0,2.44,.16,.17,C2); for(const s of [-1,1]){ b.box(s*1.16,.1,0,.12,1.9,.17,C2); for(let i=0;i<4;i++) for(let j=0;j<3;j++) b.add('box',-.81+i*.54,.48+j*.56,s*.05,.30,.30,.09,(i+j)%2?C2:'#8d8983',0,0,0,.7854); }
  if(r()<.12) b.box((r()-.5)*1.2,.7,.115,.9,.5,.02,['#5f7f9a','#a8574a','#6f8a5a'][r()*3|0]).box((r()-.5)*1.2,1.05,.116,.5,.3,.02,'#d8d2c4'); b.rust=0; return b; }

// всё, что стоит вдоль улиц города, для участка [x0,x0+CH)
export function streets(b,ci,x0,CH){ const c=CITIES.find(c=>x0+CH>c.x-c.L&&x0<c.x+c.L); if(!c) return; b.keep=1; /* столбы и знаки никогда не прозрачные */ const S=STREET, inn=x=>x>=x0&&x<x0+CH&&Math.abs(x-c.x)<c.L, put=(x,d,ry)=>{ const z=pathZ(x)+d; if(gareAt(x,2)&&Math.abs(d)<48) return b.at(x,-900,z,ry); /* у вокзала своя площадь */ return b.at(x,height(x,z)+.02,z,ry); };
  for(let n=Math.ceil((x0-12-c.x)/S.X);n*S.X+c.x<x0+CH+12;n++){ const X=c.x+n*S.X, r=rng(n*37+c.x|0), cross=((n%3)+3)%3===0; // перекрёстки
    for(const s of [-1,1]) for(const [i,a] of [S.A0,S.A0+S.Z].entries()){ const e=S.H+1.1; // e: от оси улицы до столба
      if(i===0){ const p=[[X-e,s*(a+e),0],[X+e,s*(a+(cross?-e:e)),Math.PI]]; for(const [k,[x,d,ry]] of p.entries()) if(inn(x)){ put(x,d,ry-Math.atan(pathD(x))); if(r()<.86) townLight(b,r); else r(); } if(cross&&inn(X+s*e)){ put(X+s*e,s*(a-9),s>0?-Math.PI/2:Math.PI/2); roadSign(b,3,r); } }
      else { const x=X+(r()<.5?-1:1)*e; if(inn(x)&&r()<.75){ put(x,s*(a+e),r()<.5?0:Math.PI); roadSign(b,r()*8|0,r); } } } }
  const q=rng(ci*71+9); for(const s of [-1,1]) for(const a of [S.A0,S.A0+S.Z]){ for(let k=Math.ceil((x0-c.x)/28);k*28+c.x<x0+CH;k++){ const x=k*28+14+c.x, u=((x-c.x)%S.X+S.X)%S.X; if(!inn(x)||Math.min(u,S.X-u)<8||a>40&&k%2) continue; put(x,s*(a+S.H+.9),s>0?Math.PI/2:-Math.PI/2); if(q()<.9) townLamp(b); }
    if(q()<.55){ const x=x0+q()*CH, u=((x-c.x)%S.X+S.X)%S.X; if(inn(x)&&Math.min(u,S.X-u)>10){ const d=q()<.5?0:Math.PI; put(x,s*(a+(q()<.5?-1:1)*(S.H+1)),d-Math.atan(pathD(x))); roadSign(b,q()*8|0,q); } } }
  // забор вдоль путей: редко, примерно у одного квартала из восьми и только с одной стороны
  for(let n=Math.floor((x0-c.x)/S.X);n*S.X+c.x<x0+CH;n++) for(const s of [-1,1]){ const f=rng(n*101+(s>0?7:3)+c.x|0); if(gareAt(c.x+(n+.5)*S.X,40)) continue; if(f()>.13) continue; const y0=x=>height(x,pathZ(x)+s*13), N=18+(f()*7|0), X=c.x+(n+.5)*S.X-N*1.25; for(let i=0;i<N;i++){ const x=X+i*2.5, r=rng(n*999+i*7+(s>0?1:0)), k=r(); if(!inn(x)) continue; b.at(x,Math.min(y0(x-1),y0(x+1)),pathZ(x)+s*13,-Math.atan(pathD(x)),k>.94?.07:0); slab(b,r,k<.07); } } b.keep=0; }

// КАНАЛЫ АМСТЕРДАМА: набережные, горбатые мосты, баржи-дома, велосипеды. Сетка каналов задана в world.js (CANAL)
import { canalA, CITIES, CANAL, STREET, canalD, gareAt, rng, pathZ, pathD, ss, lerp } from './world.js';
import { post } from './street.js';
const Q=.56, ST='#a79d92', ST2='#b9afa2', BR=['#8a5648','#7d4c42'], IR='#27302f';
export const quayY=a=>lerp(-.35,.45,ss(3.2,20,Math.abs(a)))+.11;
let glim=null;
export function canals(b,ci,x0,CH,model,lamps=[]){ glim=lamps; const c=CITIES[0], K=CANAL, E=K.E; if(x0+CH<c.x-E-20||x0>c.x+E+20) return; const mine=x=>x>=x0&&x<x0+CH, P=(x,a,y)=>[x,y,pathZ(x)+a], cut=(u)=>K.N.find(n=>Math.abs(u-n*STREET.X)<K.C-.01), up=[0,1,0]; b.keep=1; b.dead=0; b.rust=0;
  // точки разбиения: шаг около 4 м и ровный край у поперечных каналов
  const steps=(lo,hi,cuts)=>{ const p=[lo,...cuts.filter(v=>v>lo&&v<hi),hi].sort((a,b)=>a-b), o=[]; for(let i=0;i<p.length-1;i++){ const n=Math.max(1,Math.round((p[i+1]-p[i])/4)); for(let k=0;k<n;k++) o.push([lerp(p[i],p[i+1],k/n),lerp(p[i],p[i+1],(k+1)/n)]); } return o; };
  const pave=(q,n)=>b.mat(6).face(q,up,n&1?'#8f8580':'#978d86',3).mat(0);
  // продольные каналы
  const U=steps(-E-K.C,E+K.C,K.N.flatMap(n=>[n*STREET.X-K.C,n*STREET.X+K.C]));
  for(const [i,[u0,u1]] of U.entries()){ const xa=c.x+u0, xb=c.x+u1, xm=(xa+xb)/2; if(!mine(xm)) continue; const a=Math.atan(pathD(xm)), L=(xb-xa)/Math.cos(a)+.05, nn=[Math.sin(a),0,-Math.cos(a)], cross=cut((u0+u1)/2)!==undefined;
    for(const s of [-1,1]) for(const A of canalA(s)) for(const e of [-1,1]){ if(cross&&!(A===K.A[2]&&e>0)) continue; const o=s*(A+e*K.W), o2=s*(A+e*(K.W+(A<50&&e<0?7:10))), f=s*e; // f: в какую сторону от канала берег
      b.mat(4).face([P(xa,o,Q),P(xb,o,Q),P(xb,o,-5.4),P(xa,o,-5.4)],nn.map(v=>v*f),BR[i&1],3).mat(0); pave([P(xa,o,Q),P(xb,o,Q),P(xb,o2,Q),P(xa,o2,Q)],i); if(A<50) b.mat(4).face([P(xa,o2,Q),P(xb,o2,Q),P(xb,o2,-1.2),P(xa,o2,-1.2)],nn.map(v=>-v*f),BR[1],3).mat(0);
      b.at(xm,0,pathZ(xm)+o,-a); b.mat(6).box(0,Q-.22,f*.24,L,.34,.62,i&1?ST:ST2).mat(0); if(i%3===0) b.box(0,-1.75,-f*.06,.16,1.9,.16,'#5a463a'); if(i%4===1) b.add('cyl8',0,Q+.35,f*.7,.13,.62,.13,IR).add('ball',0,Q+.7,f*.7,.17,.12,.17,IR); } }
  // поперечные каналы: идут под железной дорогой
  const cutsA=[-1,1].flatMap(s=>canalA(s).flatMap(A=>[s*(A-K.W),s*(A+K.W)])), O=steps(-K.A[2]-K.W,K.A[2]+K.W,cutsA);
  for(const n of K.N) for(const e of [-1,1]){ const x=c.x+n*STREET.X+e*K.C, x2=x+e*4.1; if(!mine(x)) continue; const open=!(n===K.N[0]&&e<0||n===K.N[2]&&e>0);
    for(const [i,[a0,a1]] of O.entries()){ const am=(a0+a1)/2, wet=canalA(am).some(A=>Math.abs(Math.abs(am)-A)<K.W); if(wet&&open) continue; const y0=quayY(a0), y1=quayY(a1); b.mat(4).face([P(x,a0,y0),P(x,a1,y1),P(x,a1,-5.4),P(x,a0,-5.4)],[-e,0,0],BR[i&1],3).mat(0); if(Math.abs(am)<4.2) continue; pave([P(x,a0,y0+.015),P(x,a1,y1+.015),P(x2,a1,y1+.015),P(x2,a0,y0+.015)],i);
      b.at(x,0,pathZ(x)+am); b.mat(6).box(e*.24,(y0+y1)/2-.2,0,.62,.34,a1-a0+.04,i&1?ST:ST2).mat(0); if(i%4===1) b.add('cyl8',e*.7,Q+.3,0,.13,.62,.13,IR).add('ball',e*.7,Q+.65,0,.17,.12,.17,IR); } }
  // мосты для поезда: клёпаные балки прямо над водой
  for(const n of K.N) for(let k=-8;k<=8;k++){ const x=c.x+n*STREET.X+k; if(!mine(x)) continue; b.at(x,0,pathZ(x),-Math.atan(pathD(x))); b.mat(-1).box(0,-.95,0,1.1,.6,4.4,'#4f5c58').mat(0); for(const s of [-1,1]){ b.box(0,-1.02,s*2.35,1.1,1.62,.16,'#4d6a60').box(0,.56,s*2.35,1.1,.1,.46,'#5a786d').box(0,-1.06,s*2.35,1.1,.1,.46,'#5a786d'); if(k%2===0) b.box(0,-.95,s*2.47,.1,1.5,.14,'#42594f'); if(Math.abs(k)===8) b.mat(6).box(0,-2.2,s*2.35,1.2,3.1,1.1,ST2).mat(0); } }
  // горбатый мост: свод, щёки, мостовая, чугунные перила. dir это ось моста, H половина пролёта, w половина ширины
  const hump=(cx,cz,t,H,w,k)=>{ const R=H+3.6, T=Math.cos(t), D=Math.sin(t), L=(u,v,y)=>[cx+T*u-D*v,y,cz+D*u+T*v], top=u=>Q+1.55*(1-(u/R)**2), low=u=>Math.abs(u)<H-.5?-1.9+2.75*Math.sqrt(1-(u/(H-.5))**2):-5.4, side=[-D,0,T], N=12, us=[...Array(N+1)].map((_,i)=>-R+2*R*i/N), r=rng(k*7+3);
    for(let i=0;i<N;i++){ const u=us[i], v=us[i+1], m=(u+v)/2, a=Math.atan2(top(v)-top(u),v-u), l=Math.hypot(v-u,top(v)-top(u))+.03;
      b.mat(4); for(const s of [-1,1]) b.face([L(u,s*w,top(u)),L(v,s*w,top(v)),L(v,s*w,low(v)),L(u,s*w,low(u))],side.map(q=>q*s),BR[i&1],3); if(Math.abs(m)<H) b.face([L(u,-w,low(u)),L(v,-w,low(v)),L(v,w,low(v)),L(u,w,low(u))],[0,-1,0],'#5a3f3a',3); b.mat(0);
      b.at(...L(m,0,(top(u)+top(v))/2),-t); b.mat(6).add('box',0,.02,0,l,.12,w*2-.2,i&1?'#8f8580':'#978d86',0,0,0,a); for(const s of [-1,1]){ b.add('box',0,.02,s*w,l,.34,.42,ST2,0,0,0,a).mat(0).add('box',0,1.12,s*w,l,.09,.09,IR,0,0,0,a).add('box',0,.66,s*w,l,.05,.05,IR,0,0,0,a); b.box(0,.1,s*w,.07,1.02,.07,IR); b.mat(6); } b.mat(0);
      if(Math.abs(m)<H-.4) for(const s of [-1,1]) b.at(...L(m,s*(w+.07),(low(u)+low(v))/2+.18),-t).add('box',0,0,0,Math.hypot(v-u,low(v)-low(u))+.05,.42,.16,ST2,0,0,0,Math.atan2(low(v)-low(u),v-u)); }
    for(const s of [-1,1]) for(const e of [-1,1]) b.at(...L(e*(R-.3),s*w,Q),-t).mat(6).box(0,-.3,0,.75,1.75,.75,ST2).box(0,1.4,0,.95,.2,.95,ST).mat(0);
    for(const s of [-1,1]){ b.at(...L(0,s*w,Q+1.55),-t); lantern(b); } for(let q=0;q<4;q++) if(r()<.8){ const u=(r()-.5)*H*1.5; b.at(...L(u,(r()<.5?-1:1)*(w-.45),top(u)),-t+(r()-.5)*.3); bike(b,r); } };
  for(let n=-3;n<=3;n++){ if(K.N.includes(n)) continue; const x=c.x+n*STREET.X; if(!mine(x)) continue; for(const s of [-1,1]) for(const [i,A] of canalA(s).entries()) hump(x,pathZ(x)+s*A,Math.PI/2,K.W,3.9,n*9+i*3+s); }
  for(const n of K.N){ const x=c.x+n*STREET.X; if(!mine(x)) continue; hump(x,pathZ(x)-STREET.A0,Math.atan(pathD(x)),K.C,3.9,n*11); }
  // баржи, лодки, фонари и велосипеды вдоль набережных
  for(let k=Math.floor((x0-c.x)/12);k*12+c.x<x0+CH;k++) for(const s of [-1,1]) for(const [i,A] of canalA(s).entries()) for(const e of [-1,1]){ const x=c.x+k*12+6, r=rng(k*41+i*7+s*3+e*17+500); if(!mine(x)||Math.abs(x-c.x)>E-14) continue; const n=Math.round((x-c.x)/STREET.X), du=Math.abs(x-c.x-n*STREET.X), a=-Math.atan(pathD(x)), W=(o)=>b.at(x,0,pathZ(x)+s*o,a);
    if(du>14){ const q=r(); if(q<.42&&k%2===0){ W(A+e*(K.W-2.4)); barge(b,r); } else if(q>.72){ b.putFar(model('boat',r()*3|0),x+r()*3,-1.85,pathZ(x)+s*(A+e*(K.W-1.4)),a-.35+(r()-.5)*.2); b.keep=1; } }
    if(du>9){ if(k%2) { W(A+e*(K.W+1.1)); lantern(b); } for(let q=0;q<2;q++) if(r()<.4){ const x2=x+(r()-.5)*9; b.at(x2,Q,pathZ(x2)+s*(A+e*(K.W+.95)),a+(r()-.5)*.35,r()<.15?.2:0); bike(b,r); } if(r()<.16){ W(A+e*(K.W+2.6)); b.at(x,Q,pathZ(x)+s*(A+e*(K.W+2.6)),a); b.mat(1).box(0,.42,0,2,.1,.6,'#6a5240').box(0,.7,-s*e*-.27,2,.42,.08,'#6a5240').mat(0); for(const v of [-.8,.8]) b.box(v,0,0,.1,.45,.5,IR); } } }
  b.keep=0; b.mat(0); }
// чугунный фонарь с гранёным стеклом
function lantern(b){ { const m=b.o.elements; if(Math.abs(m[14]-pathZ(m[12]))<100) glim?.push([m[12],m[13]+3.4,m[14],1.5]); } b.add('cyl8',0,.3,0,.15,.7,.15,IR).add('cyl8',0,1.7,0,.07,2.6,.07,IR).add('cyl6',0,3.0,0,.2,.12,.2,IR).add('cone',0,3.35,0,.27,-.62,.27,'#ffdf9c',1).add('cone',0,3.8,0,.32,.3,.32,IR).add('ball',0,4.02,0,.07,.09,.07,IR); }
function bike(b,r){ const C=['#2b2d33','#7a3a34','#37556b','#3f5b45','#b08a3c'][r()*5|0]; for(const s of [-1,1]) b.add('disc',s*.52,.36,0,.025,.35,.35,'#24242a',0,0,Math.PI/2).add('disc',s*.52,.36,0,.035,.28,.28,'#8d9090',0,0,Math.PI/2); b.add('box',.12,.6,0,.86,.05,.05,C,0,0,0,.18).add('box',-.12,.5,0,.05,.62,.05,C,0,0,0,.35).add('box',.5,.68,0,.05,.72,.05,C,0,0,0,.2).box(-.25,.86,0,.3,.08,.16,'#3a2a26').box(.43,1.0,0,.06,.05,.5,'#8d9196'); }
// баржа-дом: длинный тёмный корпус с круглыми носами и низкая рубка с окнами
function barge(b,r){ const K0=b.o.elements[12], r2=i=>Math.abs(Math.sin(i*12.9+K0)); const y=-1.5, L=8+r()*3, H=['#2f3b38','#3a2f36','#26384a','#4a3028'][r()*4|0], C=['#e2d8c4','#6f8f7c','#a8584a','#5f7f94','#c9a65c'][r()*5|0], G='#26282f'; b.box(0,y-.6,0,L,1.35,3.4,H).box(0,y+.62,0,L+.6,.16,3.6,'#c9beae'); for(const s of [-1,1]) b.add('cyl12',s*L/2,y+.07,0,1.7,1.36,1.7,H).add('cyl12',s*L/2,y+.7,0,1.8,.16,1.8,'#c9beae'); b.box(-.4,y+.7,0,L*.74,1.7,2.6,C).box(-.4,y+2.4,0,L*.78,.16,3,'#4d5358'); for(const s of [-1,1]) for(let i=0;i<4;i++) b.box(-.4-L*.27+i*L*.18,y+1.2,s*1.31,L*.11,.75,.08,G,r2(i+s)>.35?1:0); b.add('cyl8',L*.18,y+2.9,.6,.13,.9,.13,G); for(let i=0;i<3;i++) if(r()<.8) b.box(-L*.25+i*1.3,y+2.55,-.7,.9,.3,.5,'#8a5a44').add('ball',-L*.25+i*1.3,y+2.95,-.7,.5,.32,.32,['#5f8a4c','#6f9a54','#4f7a48'][i]); }

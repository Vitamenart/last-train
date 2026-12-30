// ЛЮДИ НА СТАНЦИЯХ: плоские рисунки из people.js, всегда лицом к камере. Какой из пяти поворотов показать, решает угол
// между тем, куда человек смотрит, и камерой. Все люди это один рисунок-таблица и один вызов отрисовки
import * as THREE from './three.module.js';
import { spans, STEP } from './ghat.js';
import * as G from './shaders.js';
import * as P1 from './people.js'; /* import * as P2 from './people2.js'; */
import * as K from './world.js'; import { homesFor, Builder } from './build.js'; import * as M2 from './umbrella.js'; import { SEATS, PXS, ROOM, DOORSET } from './seats.js';
const { rng, pathZ, pathD, trackY, GARES, LOOSE } = K;

// половина длины платформ, как в stations.js и tour.js: новому вокзалу нужна строка здесь
const PLAT={ams:66,koln:70,berlin:78,warsaw:66,moscow:82,kazan:62,ekb:62,astana:80,almaty:58,beijing:80,lhasa:58,delhi:68,cairo:66,tehran:66,istanbul:58,milan:80,paris:74,antwerp:66};
// ДВА ВИДА ЛЮДЕЙ: 0 большеголовые, 1 стройные. Одни и те же люди, разные рисунки. DROP: на сколько точек опустить рисунок при каждом наклоне, high: верх головы над землёй в десятых метра
const LOOKS=[{P:P1,PX:.1,DROP:[0,0,1,2,7],high:(v,kid)=>18-[0,1,3,5][v]-(kid?2:0)} /* СТРОЙНЫЕ, второй вид, отложен 30 декабря. Чтобы вернуть: снять комментарии здесь, в import выше, в game.js (setPeople) и в index.html (выбор «Люди»)
  ,{P:P2,PX:P2.PX,DROP:P2.DROP,high:(v,kid)=>(27-P2.LIFT[v]-(kid?5:0))*P2.PX*10} */];
const JOB=1e4, hire=(k,r)=>JOB+P1.JOBS[k].at+(r()*P1.JOBS[k].length|0); // номер человека от JOB и выше: работник
const LIM=[24,40,55,70]; // LIM: с какого угла камеры, в градусах, начинается следующий наклон

// Таблица рисунков: клетки идут подряд, строка за строкой. У каждого свой набор кадров (framesOf), сверху он один: видна только голова
const ROW=160; function atlas(P,KINDS,who){ const S=who.map(L=>[0,4].map(v=>P.framesOf(L,v))), base=[]; let N=0; for(const [a,b] of S){ base.push(N); N+=(a.length*4+b.length)*P.DIRS; }
  const w=ROW*P.W, h=Math.ceil(N/ROW)*P.H, d=new Uint8Array(w*h*4), nm=new Uint8Array(w*h*4), cell=(k,v,a,f)=>{ const [m,t]=S[k], l=v>3?t:m, j=v>3?((f>=P.TEL&&f<P.SIT||f===P.SIT+3)&&l[1]?1:0):Math.max(0,l.indexOf(f)); return base[k]+(v*P.DIRS)*m.length+a*l.length+j; };
  who.forEach((L,k)=>{ const R=P.ramps(L); for(let v=0;v<P.TILTS;v++) for(let a=0;a<P.DIRS;a++) for(const f of S[k][v>3?1:0]){ const c=cell(k,v,a,f); P.paint(L,a,f,d,w,c%ROW*P.W,(c/ROW|0)*P.H,0,v,R,nm); } });
  const n2=new Uint8Array(w*h*2); for(let i=0;i<w*h;i++){ n2[i*2]=nm[i*4]; n2[i*2+1]=nm[i*4+1]; } // третье число нормали считается в шейдере
  const tx=(d,f)=>{ const t=new THREE.DataTexture(d,w,h,f); t.minFilter=t.magFilter=THREE.NearestFilter; t.needsUpdate=true; return t; }; return {who,t:tx(d,THREE.RGBAFormat),n:tx(n2,THREE.RGFormat),w,h,at:(k,v,a,f)=>{ const c=cell(k,v,a,f); return [c%ROW*P.W,(c/ROW|0)*P.H]; }}; }

// ХОДЬБА. Человек занимает на платформе овал: вдоль пути BX, поперёк BZ. Идущий заранее отклоняется, а если всё же
// упёрся, овалы раздвигаются. Стоящих не толкают. Кто застрял, разворачивается
export const RINK={A:6.5,R:6.5,ice:.5}; // каток: половина прямой части, радиус закруглений, высота льда над землёй
export const BX=1.12, BZ=.74, Z0=2.95, Z1=6.85;
export function walkers(L,dt){ for(const q of L){ q.x0=q.x; q.w0=q.w; } const near=(q,p)=>p!==q&&p.s===q.s;
  for(const q of L){ if(!q.mv){ q.vx=q.vz=0; continue; } let vx=q.dir*q.v, vz=(q.lane-q.w)*.7;
    if(q.goal){ let [gx,gw]=q.goal; if(q.mode!=='out'&&q.w>4.45&&gw<4.6){ const o=q.solid.find(o=>Math.abs(q.x-o[0])<o[2]+.35); if(o){ const m=((q.x+q.full)%14+14)%14, c=[-4.9+8,8.9,17.1,22.9].reduce((a,b)=>Math.abs(b-m)<Math.abs(a-m)?b:a); gx=q.x+c-m; gw=Math.max(q.w,5.6); } else { gx=q.x; gw=3.9; } } /* скамейку обходят с края */ const dx=gx-q.x, dw=gw-q.w, l=Math.hypot(dx,dw)||1, v=q.v*Math.min(1,l*2+.25); vx=dx/l*v; vz=dw/l*v; q.dir=dx<0?-1:1; if(q.mode!=='queue'){ q.vx=vx; q.vz=vz; q.x+=vx*dt; q.w+=vz*dt; continue; } }
    for(const p of L){ if(!near(q,p)) continue; const dx=(p.x-q.x)*q.dir, dz=p.w-q.w; if(dx<-.2||dx>3.4||Math.abs(dz)>BZ+.35) continue; const k=1-Math.max(0,dx)/3.4, meet=p.mv&&p.dir!==q.dir;
      let side=Math.abs(dz)>.14&&!meet?-Math.sign(dz):meet?q.dir:q.lane>p.w?1:-1; if(q.w+side*(BZ+.1)+dz>Z1&&side>0) side=-1; if(q.w+side*(BZ+.1)+dz<Z0&&side<0) side=1; vz+=side*k*1.9; if(Math.abs(dz)<BZ*.8) vx*=1-.55*k; }
    for(const o of q.solid){ const dx=(o[0]-q.x)*q.dir, dz=o[1]-q.w; if(dx<-o[2]||dx>o[2]+2.4||Math.abs(dz)>.62) continue; vz+=(dz>0?-1:1)*1.5*(1-Math.max(0,dx-o[2])/2.4); }
    const e=Math.min(1,dt*6); q.vx+=(vx-q.vx)*e; q.vz+=(Math.max(-1,Math.min(1,vz))-q.vz)*e; q.x+=q.vx*dt; q.w+=q.vz*dt; }
    for(let it=0;it<4;it++) for(let i=0;i<L.length;i++){ const q=L[i];
    for(let j=i+1;j<L.length;j++){ const p=L[j]; if(p.s!==q.s||!(q.mv||p.mv)||q.w<2.5||p.w<2.5) continue; const dx=(p.x-q.x)/BX, dz=(p.w-q.w)/BZ, d=Math.hypot(dx,dz); if(d>=1) continue; const nx=d>.01?dx/d:1, nz=d>.01?dz/d:0, h=1-d, hq=q.mode==='in'||q.mode==='out', hp=p.mode==='in'||p.mode==='out', a=q.mv?p.mv?hq&&!hp?.1:hp&&!hq?.9:.5:1:0; q.x-=nx*h*BX*a; q.w-=nz*h*BZ*a; p.x+=nx*h*BX*(1-a); p.w+=nz*h*BZ*(1-a); }
    if(q.mv){ for(const o of q.solid) if(Math.abs(q.x-o[0])<o[2]&&Math.abs(q.w-o[1])<.5) q.w=o[1]+(q.w<o[1]?-.5:.5); q.w=Math.max(q.mode==='in'||q.mode==='out'?1.2:Z0,Math.min(Z1,q.w)); } }
  const mx=4*dt; /* предел сдвига за кадр */ for(const q of L) if(q.mv){ q.x=q.x0+Math.max(-mx,Math.min(mx,q.x-q.x0)); q.w=q.w0+Math.max(-mx,Math.min(mx,q.w-q.w0));
    for(const o of q.solid) if(Math.abs(q.x-o[0])<o[2]&&Math.abs(q.w-o[1])<.5){ if(Math.abs(q.w0-o[1])>=.5) q.w=o[1]+(q.w0<o[1]?-.5:.5); else if(Math.abs(q.x0-o[0])>=o[2]) q.x=q.x0; } } } // раздвигаются плавно, без скачков

// ДВЕРИ: места по длине от середины вокзала, когда поезд стоит у платформы. Перед ними не встают
export const DOORS=[2,3].flatMap(r=>DOORSET[r].map(([s,e])=>({s,x:16.1-(r===2?28.95:42.45)+e}))), DOORX=[...new Set(DOORS.map(d=>d.x))];
// ПОСАДКА: двери открылись, сначала выходят приехавшие, потом по очереди заходят те, кто ждал. B живёт, пока стоит поезд
export function arrive(L,ride,at,r,first){ const D=[]; for(const {s,x} of DOORS) D.push({x:x+at,s,out:[],q:[],t:r()*.6});
  if(!first&&ride.length) for(let n=Math.min(ride.length,5+(r()*5|0));n>0;n--) D[r()*D.length|0].out.push(ride.splice(r()*ride.length|0,1)[0]);
  const free=L.filter(q=>!q.mode&&q.kind<JOB); let room=Math.max(0,ROOM-ride.length); for(let k=0;k<2;k++) for(const d of [...D].sort(()=>r()-.5)){ if(room<=0||k&&r()<.45) continue; let b=null, bs=16; for(const q of free){ if(q.mode||q.s!==d.s) continue; const c=Math.abs(q.x-d.x)+(q.w>4.4?7:0)+r()*3; if(c<bs){ bs=c; b=q; } } if(!b) continue; room--; const e=b.x>d.x?1:-1, k2=d.q.filter(q=>q.side===e).length; b.side=e; b.late=0; Object.assign(b,{mode:'queue',mv:true,goal:[d.x+e*(1.35+k2*1.2),3.2],door:d,v:1.15+r()*.35}); d.q.push(b); }
  return {D,k:0,t:0,done:false}; }
export function board(B,L,ride,dt,r,close){ B.t+=dt; const free=q=>Object.assign(q,{mode:null,goal:null,door:null,walk:true,mv:true,lane:q.w>4.9?5.95:3.9,t:4+r()*12,stuck:0});
  B.k=Math.max(0,Math.min(1,B.k+(B.done||close?-1:1)*dt/.7)); if(B.done) return;
  if(B.k>=1) for(const d of B.D){ d.t-=dt; const my=L.filter(q=>q.door===d), busy=my.some(q=>q.mode==='out'||q.mode==='in'&&q.w>1.9);
    if(d.out.length&&!busy&&d.t<0){ d.t=.35; const p=L[0]; L.push({x:d.x,w:1.5,lane:3.9,s:d.s,len:p.len,solid:p.solid,full:p.full,kind:d.out.pop(),walk:true,mv:true,mode:'out',goal:[d.x+(r()-.5)*.6,3.9],door:d,v:1.2+r()*.3,dir:1,home:p.s===d.s?p.home:-p.home,a:-d.s*Math.PI/2,t:9,look:-d.s*Math.PI/2,ph:0,blink:2,vx:0,vz:0,stuck:0,f:0}); }
    else if(!d.out.length&&!busy){ const q=my.filter(q=>q.mode==='wait').sort((a,b)=>Math.abs(a.x-d.x)-Math.abs(b.x-d.x))[0]; if(q) Object.assign(q,{mode:'in',mv:true,goal:[d.x,1.45],step:0}); } }
  for(const d of B.D) for(const q of L) if(!q.mode&&q.s===d.s&&Math.abs(q.x-d.x)<1.3&&q.w<4.6){ q.mv=q.walk=true; q.lane=5.9; q.t=Math.max(q.t,3); } // не стоять в проходе
  for(let i=L.length-1;i>=0;i--){ const q=L[i], d=q.door; if(!q.mode) continue; const gx=q.goal[0]-q.x, gw=q.goal[1]-q.w, l=Math.hypot(gx,gw);
    if(q.mode==='queue'){ q.late=(l<3?q.late+dt:0); } if(q.mode==='queue'&&(l<.45||q.w<4.5&&(l<1.8&&q.late>2.5||q.late>5))){ q.mode='wait'; q.mv=false; q.look=q.home; q.t=9; } else if(q.mode==='out'&&l<.3){ free(q); q.dir=r()<.5?-1:1; }
    else if(q.mode==='in'){ if(q.w>2.6&&Math.abs(gx)>.25) q.goal[1]=Math.max(2.7,q.w-.4); else q.goal[1]=1.45; if(q.w<1.62){ ride.push(q.kind); L.splice(i,1); } } }
  if(B.t>13) for(const q of L) if(q.mode==='queue'&&(q.w>4.5||B.t>17)) free(q); // не успел
  const left=L.some(q=>q.mode)||B.D.some(d=>d.out.length); if(!left||B.t>24){ if(B.t>24) for(const d of B.D) ride.push(...d.out.splice(0)); for(const q of L) if(q.mode==='queue'||q.mode==='wait') free(q); if(!L.some(q=>q.mode)) B.done=true; } }

// расставить людей по вокзалу: одни ждут, другие гуляют
export function place(f,N,r){ const full=PLAT[f.kind]||f.L-6, len=full-6, L=[], solid=[]; for(let x=-full+7;x<full;x+=14) solid.push([x,4.9,.55]); for(let x=-full+12;x<full;x+=14) solid.push([x,4.9,1.75]);
  for(let i=0;i<N;i++){ const walk=r()<.38, s=r()<.5?-1:1; let x,w,k=0; do { x=(r()*2-1)*len; w=walk?(r()<.5?3.7+r()*.5:5.7+r()*.5):[2.98+r()*.25,6.5+r()*.35,3.2+r()*.5][r()*3|0]; } while(++k<60&&(!walk&&w<4.4&&DOORX.some(d=>Math.abs(x-d)<2.6)||L.some(q=>q.s===s&&Math.hypot((q.x-x)/BX,(q.w-w)/BZ)<1.05)||solid.some(o=>Math.abs(x-o[0])<o[2]&&Math.abs(w-o[1])<.6))); if(k>=60) continue;
    const q={x,w,lane:w,s,len,solid,full,kind:r()*997|0,walk,mv:walk,v:.85+r()*.5,dir:r()<.5?-1:1,home:s>0?-Math.PI/2:Math.PI/2,a:0,t:r()*8,look:0,ph:r()*9,blink:r()*4,vx:0,vz:0,stuck:0}; q.a=walk?(q.dir>0?0:Math.PI):q.home+(r()-.5)*1.2; q.look=q.a; L.push(q); }
  // пары и компании: встали рядом и болтают
  for(const q of [...L]){ if(q.walk||q.grp||r()>.42) continue; const e=r()<.5?-1:1, x=q.x+e*1.3; if(Math.abs(x)>len||q.w<4.4&&DOORX.some(d=>Math.abs(x-d)<2.6)||solid.some(o=>Math.abs(x-o[0])<o[2]+.2&&Math.abs(q.w-o[1])<.7)||L.some(p=>p!==q&&p.s===q.s&&Math.hypot((p.x-x)/BX,(p.w-q.w)/BZ)<1.05)) continue; const p={...q,x,kind:r()*997|0,t:r()*8,ph:r()*9,blink:r()*4}; q.look=q.a=e>0?0:Math.PI; p.look=p.a=e>0?Math.PI:0; L.push(p); group(q,p); }
  // дежурные в форме и дворник с метлой на каждой платформе
  for(const s of [-1,1]){ const M=L.filter(q=>q.s===s&&!q.walk&&!q.grp&&Math.abs(q.x)<len*.8); [['staff'],['staff'],['sweeper',1]].forEach(([k,w],i)=>{ const q=M[Math.floor((i+.5)*M.length/3)]; if(q) q.kind=hire(k,r), q.work=!!w; }); } return L; }

// ОБЩЕНИЕ. group: кто стоит вместе, тот разговаривает по очереди, рот открывается и закрывается. say: открыт ли рот сейчас
const hs=a=>{ const v=Math.sin(a*12.9898+4.1)*43758.5453; return v-Math.floor(v); };
export function group(...m){ m=m.filter(Boolean); if(m.length<2) return; const g={m,s:hs(m[0].x+m[1].kind)*99}; for(const q of m) q.grp=g; }
export function say(q,T){ const g=q.grp; if(!g||g.m.some(p=>p.mode||p.mv)) return false; const t=T/2.7+g.s, k=Math.floor(t), w=Math.floor(hs(k+g.s)*(g.m.length+.5)); return g.m[w]===q&&t-k>.08&&t-k<.9&&hs(Math.floor(T*6.5)+g.s*7)>.42; }
// ПРИВЕТ: двое неподалёку поворачиваются друг к другу и машут, второй отвечает чуть позже. pos даёт место [x,z]
export function hail(M,pos,ok,rnd=Math.random,lo=2.6,hi=15){ if(M.length<2) return null; for(let i=0;i<5;i++){ const q=M[rnd()*M.length|0]; if(!ok(q)) continue; const [x,z]=pos(q); let b=null, bd=1e9; for(const p of M){ if(p===q||p.grp&&p.grp===q.grp||!ok(p)) continue; const [X,Z]=pos(p), l=Math.hypot(X-x,Z-z); if(l<lo||l>hi) continue; const c=l+rnd()*6; if(c<bd){ bd=c; b=p; } } if(!b) continue; const [X,Z]=pos(b), a=Math.atan2(-(Z-z),X-x); q.hiA=a; b.hiA=a+Math.PI; q.hi=2.3; b.hi=2.9; q.hiD=2.1; b.hiD=2.1; q.hiC=b.hiC=22+rnd()*25; return [q,b]; } return null; }
const turn=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
// решения каждого: идти, постоять, развернуться, куда смотреть
export function think(L,dt,coming,rnd=Math.random){ for(const q of L){ q.t-=dt; q.blink-=dt; if(q.blink<-.14) q.blink=1.6+rnd()*4; q.hiC=(q.hiC||0)-dt; if(q.hi>0){ q.hi-=dt; if(q.mode) q.hi=0; else { q.look=q.hiA; if(q.walk){ q.mv=false; q.t=.25; } else q.t=Math.max(q.t,.4); q.a=turn(q.a,q.look,Math.min(1,dt*7)); continue; } }
    if(q.mode){ if(q.mv&&Math.hypot(q.vx,q.vz)>.15) q.look=Math.atan2(-q.vz*q.s,q.vx); }
    else if(q.walk){ if(q.mv){ if(Math.abs(q.x)>q.len&&q.x*q.dir>0) q.dir=-q.dir; q.stuck=q.vx*q.dir<q.v*.3?q.stuck+dt:Math.max(0,q.stuck-dt*2); if(q.stuck>1.6){ q.stuck=0; q.dir=-q.dir; } if(Math.abs(q.vx)>.2) q.look=q.vx>0?0:Math.PI; if(q.t<0){ q.mv=false; q.t=2+rnd()*5; q.look=q.home+(rnd()-.5)*2; } } else if(q.t<0){ q.mv=true; q.stuck=0; q.t=6+rnd()*16; if(rnd()<.3) q.dir=-q.dir; } }
    else if(q.grp&&!q.grp.m.some(p=>p.mode||p.mv)){ if(q.t<0){ const p=q.grp.m.find(p=>p!==q); q.t=2+rnd()*5; q.look=Math.atan2(-(p.w-q.w)*q.s,p.x-q.x)+(rnd()-.5)*.8; } }
    else if(q.t<0){ q.t=2.5+rnd()*7; q.look=q.home+(coming?.35:1)*(rnd()-.5)*2.6; }
    q.a=turn(q.a,q.look,Math.min(1,dt*7)); }
  walkers(L,dt); for(const q of L) q.ph+=dt*Math.hypot(q.vx,q.vz); }

export function createCrowd({scene,U,st,wx,foc,cam,small,train,solid,chunks,inside,boats}){
  const N=small?50:96, CAP=small?230:620, KINDS=small?32:48, g=new THREE.InstancedBufferGeometry(), at=(n,k)=>{ const a=new THREE.InstancedBufferAttribute(new Float32Array(CAP*k),k); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n,a); return a; }, iP=at('iP',3), iC=at('iC',4), iS=at('iS',4), iL=at('iL',3), iF=at('iF',1), iK=at('iK',1), iU=at('iU',4), iB=at('iB',4); // место, рисунок для камеры, рисунок для солнца, сторона ближайшего фонаря, видимость
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0]),3)); g.setIndex([0,1,2,0,2,3]); g.instanceCount=0; LOOSE.a.push(iP); 
  let P=P1, A=null, PX=.1, DROP=null, Q=null; const uni={...U,tMen:{value:null},tMenN:{value:null},uCell:{value:new THREE.Vector2()},uAtl:{value:new THREE.Vector2()},uPx:{value:.1}}, made=[], r0=rng(77), r1=rng(78), WHO=Array.from({length:KINDS},()=>P1.person(r0)).map(L=>P1.gear(L,r1)).concat(P1.CREW); /* за пассажирами идут работники; список людей один на оба вида */
  function look(k){ Q=LOOKS[k]||LOOKS[0]; if(A){ A.t.dispose(); A.n.dispose(); } ({P,PX,DROP}=Q); A=made[k]??=atlas(P,KINDS,WHO); uni.tMen.value=A.t; uni.tMenN.value=A.n; uni.uCell.value.set(P.W,P.H); uni.uAtl.value.set(A.w,A.h); uni.uPx.value=PX; } look(st.people|0);
  const M=(v,f)=>new THREE.ShaderMaterial({uniforms:uni,vertexShader:v,fragmentShader:f,side:THREE.DoubleSide});
  // человек повёрнут к камере целиком. Сверху голова встаёт над ногами и чуть ближе к камере, чтобы не тонуть в платформе
  const vert=(c,z='0.',pre='',set='')=>`${pre}uniform vec2 uCell,uAtl; uniform float uPx; attribute vec3 iP,iL; attribute vec4 iC,iS; attribute float iF,iK; varying float vA,vIn; varying vec2 vU,vQ,vC; varying vec3 vF,vG; void main(){ vIn=step(iK,.9); float uPx=uPx*iK; ${set} vA=iF; vF=iP; vG=iL; vC=${c}.zw; vQ=vec2(position.x+.5,1.-position.y)*uCell; vU=(${c}.xy+vec2(${c}.z>0.?uCell.x-vQ.x:vQ.x,vQ.y))/uAtl;
      vec3 q=mat3(viewMatrix)*(iP-cameraPosition)+vec3(position.xy*uCell*uPx,0.); q.y-=${c}.w*uPx; q.z+=${c}.w*1.2*uPx+${z}+step(iK,.9)*.22; gl_Position=projectionMatrix*vec4(q,1.); }`, m=M(vert('iC'),
    G.COMMON+`uniform vec2 uCell; uniform float uPx; uniform sampler2D tMen,tMenN; varying float vA,vIn; varying vec2 vU,vQ,vC; varying vec3 vF,vG;
    // свет считается для каждой точки рисунка: у неё своё место в мире и своя нормаль, поэтому тень ползёт по человеку, а не гасит его целиком
    void main(){ vec4 c=texture2D(tMen,vU); if(c.a<.4||vA<bayer4(gl_FragCoord.xy)) discard; lensFade(vF); if(smoothstep(330.,230.,distance(vF,uCam))<bayer4(gl_FragCoord.xy)) discard;
      vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), Y=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]), Z=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);
      vec3 t=vec3(texture2D(tMenN,vU).xy*2.-1.,0.); t.z=sqrt(max(.02,1.-dot(t.xy,t.xy))); if(vC.x>0.) t.x=-t.x; vec3 n=normalize(R*t.x+Y*t.y+Z*t.z);
      vec2 q=floor(vQ)+.5; float hy=vC.y>6.?1.35:(uCell.y-q.y)*uPx*.92; vec3 w=vF+R*(q.x-uCell.x*.5)*uPx+vec3(0.,hy,0.)+n*.2; w+=uSun*(.3+hy*uSun.y); // точка сдвинута к солнцу, чтобы человек не попадал в собственную тень
      // тень: сама точка и четыре соседних места на теле. Тонкая тень от рамы крыши только притеняет, широкая темнит, но не до черноты
      float s=sunShadow(w,n)*.4+.15*(sunShadow(w+R*.32,n)+sunShadow(w-R*.32,n)+sunShadow(w+vec3(0.,.42,0.),n)+sunShadow(w-vec3(0.,min(.42,hy*.8),0.),n)); s=mix(.32,1.,s);
      float by=bayer4(gl_FragCoord.xy), d=.42+.58*smoothstep(-.45,.75,dot(n,uSun)), lit=d*min(cloudShade(w),s); lit=clamp(floor(lit*6.+.5+(by-.5)*.35)/6.,0.,1.);
      vec3 L=mix(uGnd,uSky,smoothstep(-.9,.7,n.y)*.7+.3)+uSunCol*lit+uFlash*vec3(.7,.75,1.);
      // фонарь платформы светит со своей стороны
      vec3 lv=vF+vG-w; float ld=length(lv), lg=(.2+.8*max(dot(n,lv/ld),0.))*1.7/(1.+ld*ld*.05); gL=vec4(0.,0.,0.,1.2); /* на себя тень от прожектора не ложится, иначе лицо в пятнах */ L+=warm(w,n,lg)*1.25;
      if(vIn>.5){ float up=.80+.2*n.y; L=mix(up*(uSky*.92+uSunCol*.34+.16),up*vec3(1.35,1.08,.76),smoothstep(.12,.55,uNight)); } // в вагоне свет как у обстановки: днём из окон, ночью от ламп
      // экран телефона светит сам, в темноте от него светлеет лицо
      float scr=step(c.a,.55), tl=(1.-scr)*(1.-c.a)*2.8; L+=vec3(.42,.72,1.)*tl*(.12+.75*uDark); gl_FragColor=vec4(fogged(mix(c.rgb*.9*L,c.rgb*(1.05+.35*uDark),scr),w),0.); }`);
  // тень под ногами: круг из точек на платформе
  const s=M(`attribute vec3 iP; attribute float iF; varying float vA; varying vec2 vB; varying vec3 vW; void main(){ vA=iF; vB=vec2(position.x*2.,position.y*2.-1.); vW=iP+vec3(vB.x*.38,.02,vB.y*.38); gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(vW-cameraPosition),1.); }`,
    G.COMMON+`varying float vA; varying vec2 vB; varying vec3 vW; void main(){ if(vA<.6||(1.-dot(vB,vB))*.6<bayer4(gl_FragCoord.xy)||distance(vW,uCam)>200.) discard; gl_FragColor=vec4(fogged((uSky*.5+uGnd*.5)*vec3(.46,.42,.50),vW),0.); }`);
  const add=(mt,o)=>{ const q=new THREE.Mesh(g,mt); q.frustumCulled=false; q.renderOrder=o; q.visible=false; scene.add(q); return q; }, men=add(m,1), sh=add(s,1);
  // ЗОНТ над головой: отдельный рисунок на том же месте. iU: наклон*3+раскрытие, цвет, высота и сдвиг вбок в точках
  const us=M2.sheet(), ut=q=>{ const t=new THREE.DataTexture(q,us.w,us.h); t.minFilter=t.magFilter=THREE.NearestFilter; t.needsUpdate=true; return t; }, um=new THREE.ShaderMaterial({uniforms:{...uni,tU:{value:ut(us.d)},tUN:{value:ut(us.n)},uUc:{value:M2.COLS3.map(q=>new THREE.Vector3(...q))}},side:THREE.DoubleSide,
    vertexShader:`attribute vec3 iP; attribute vec4 iU; attribute float iF; varying vec2 vU,vB; varying vec3 vF; varying float vA,vC,vS; void main(){ vF=iP; vA=iF; vC=iU.y; vS=iU.w; vB=vec2(position.x*${M2.UW}.,position.y*${M2.UH+14}.-14.); float v=floor(iU.x/3.), k=iU.x-v*3.; vU=vec2(k*${M2.UW}.,v*${M2.UH}.);
      vec3 q=mat3(viewMatrix)*(iP-cameraPosition); q.xy+=vec2(vB.x+iU.w,vB.y+iU.z-${M2.UH/2}.)*.1; q.z+=v>3.5?1.5:.75; /* строго сверху голова сама поднята к камере на .84 м, купол должен быть ещё ближе, иначе голова видна сквозь зонт */ gl_Position=iU.x<0.?vec4(2.,2.,2.,1.):projectionMatrix*vec4(q,1.); }`,
    fragmentShader:G.COMMON+`uniform sampler2D tU,tUN; uniform vec3 uUc[${M2.UMB.length}]; varying vec2 vU,vB; varying vec3 vF; varying float vA,vC,vS;
    void main(){ if(vA<bayer4(gl_FragCoord.xy)||smoothstep(330.,230.,distance(vF,uCam))<bayer4(gl_FragCoord.xy)) discard; lensFade(vF); vec2 p=floor(vec2(vB.x+${M2.UW/2}.,${M2.UH}.-vB.y)); vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), Y=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]), Z=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]), n=Z, a;
      vec4 c=vB.y>0.?texture2D(tU,(vU+p+.5)/vec2(${us.w}.,${us.h}.)):vec4(0.); float tilt=vU.y/${M2.UH}.;
      if(c.a>.5){ vec3 b=vec3(0.); for(int i=0;i<${M2.UMB.length};i++) if(abs(float(i)-vC)<.5) b=uUc[i]; float t=c.r*255./80.; a=t<.5?mix(b,vec3(.12,.08,.14),.78):t<.9?mix(b,vec3(.14,.10,.22),.55):t<1.5?mix(b,vec3(.2,.13,.29),.34):t<2.3?b:mix(b,vec3(1.,.94,.83),.24); vec3 m=texture2D(tUN,(vU+p+.5)/vec2(${us.w}.,${us.h}.)).xyz*2.-1.; n=normalize(R*m.x+Y*m.y+Z*m.z); }
      else { /* ручка: от руки до купола */ float x=p.x-${M2.UW/2}.-sign(vS)*1., len=tilt<.5?-10.:tilt<1.5?-8.:tilt<2.5?-5.:0.; if(tilt>2.5||vB.y>${M2.UH/2}.||vB.y<len+${M2.UH/2-6}.||abs(x)>.4) discard; a=vec3(.30,.29,.34); }
      vec3 w=vF+vec3(0.,2.1,0.)+uSun*.5; gL=vec4(0.,0.,0.,1.8); float by=bayer4(gl_FragCoord.xy), lit=(.42+.58*smoothstep(-.45,.75,dot(n,uSun)))*min(cloudShade(w),mix(.32,1.,sunShadow(w,n))); lit=clamp(floor(lit*6.+.5+(by-.5)*.35)/6.,0.,1.);
      vec3 L=mix(uGnd,uSky,smoothstep(-.9,.7,n.y)*.7+.3)+uSunCol*lit+uFlash*vec3(.7,.75,1.)+warm(w,n,0.)*1.25; gl_FragColor=vec4(fogged(a*.9*L,w),0.); }`}), umb=add(um,2);
  // настоящая тень: солнце видит того же человека со своей стороны, и его силуэт ложится в общую карту теней. На .8 м ближе к солнцу, потому что карта не видит тени ближе .84 м: иначе она начиналась бы не от ног
  const cast=add(M(vert('sB','(uBm>.5?0.:.8)','uniform float uBm; attribute vec4 iB; ','vec4 sB=uBm>.5?iB:iS;'),`uniform sampler2D tMen; varying vec2 vU; varying float vA; void main(){ if(vA<.5||texture2D(tMen,vU).a<.4) discard; gl_FragColor=vec4(1.); }`),0); cast.layers.set(1); /* для карты прожектора (uBm) свой рисунок iB: силуэт в полный рост со стороны фонаря, а не со стороны луны */ let F=null, L=[];
  // створка и тёмный проём у каждой двери вагона; пока закрыто, их нет и виден обычный вагон
  const doors=[]; for(const [i,col] of [[2,'#244239'],[3,'#652a26']]) for(const [s,x] of DOORSET[i]){ if(!solid) break; const b=new Builder(), l=new Builder(); b.keep=l.keep=1; b.box(0,1.22,0,.9,1.92,.04,'#1e1614').box(0,1.22,s*.03,.9,.5,.03,'#5a3a26').box(0,1.22,s*.05,.9,.08,.05,'#c99a5a').box(0,2.9,s*.03,.3,.1,.03,'#ffd79a',2.5); l.box(0,1.2,0,.95,1.95,.05,col).box(0,2.3,s*.03,.5,.65,.03,'#23222c',1).box(-Math.sign(x)*.38,1.7,s*.04,.06,.7,.04,'#c99a5a'); const P=solid(b.geometry(),train[i].o), Q=solid(l.geometry(),train[i].o); P.position.set(x,0,s*1.50); Q.position.set(x,0,s*1.56); P.visible=Q.visible=false; doors.push({x,P,Q}); }
  // ЛЮДИ ВНЕ ВОКЗАЛОВ: у домов, в деревнях и на городских улицах. Каждый участок в 60 м помнит своих
  const LIVE=new Set(['nl','fach','chalet','log','izba','yurt','clay','hutong','tibet','bazaar','haveli','kerala','tent','egypt','greek','fairy','ottoman','balkan','villa','hut','barn','chapel','church','camp','bench','halt','mill']), folk=new Map();
  const dry=(x,z)=>{ const y=K.height(x,z); return y>K.waterAt(x,z,K.biomeAt(x,z,{}).water)+.12&&!K.brookAt(x,z,1.5); }, off=(x,z)=>Math.abs(z-pathZ(x));
  // у каждого идущего своя дорожка: ни у кого в том же месте нет второго человека, поэтому навстречу друг сквозь друга не ходят
  // ДИКИЕ МЕСТА: какая доля людей остаётся в биоме. Чего нет в списке, там людей как обычно. Города, вокзалы и катки не меняются
  const WILD={ /* пустыни */ 'Китай, пустыня':.10,'Дюны Дуньхуана':.10,'Солёные озёра Цинхая':.10,'Турфан':.22,'Чарынский каньон':.12,'Пустыня Лут':.25,'Раджастхан':.35, /* степь */ 'Казахстан':.18,'Озеро Балхаш':.18,'Астана':.35,'Каппадокия':.5,
    /* леса и болота */ 'Тайга Предуралья':.12,'Болота Полесья':.10,'Бамбуковый лес':.15,'Польша':.25,'Трансильвания':.18,'Озёрный край':.22,'Русская равнина':.5,'Западная Сибирь':.14,'Снежный край':.18,'Екатеринбург':.4, /* высокие горы */ 'Тянь-Шань':.18,'Гималаи':.15,'Тибет':.35,'Озеро Ван':.4,'Альпийский перевал':.2 };
  const wildAt=x=>K.cityAt(x)||crowd1?1:WILD[K.BIOMES[K.biomeI(x)].name]??1; let crowd1=false;
  function people(ci){ const r=rng(ci*53+19), wd=wildAt(ci*60+30), few=()=>wd<1&&r()>wd, out=[], x0=ci*60, H=[ci-1,ci,ci+1].flatMap(c=>homesFor(c,60)), old=[...(folk.get(ci-1)||[]),...(folk.get(ci+1)||[])], near=(x,z)=>H.some(h=>h.kind!=='farsky'&&Math.hypot(h.x-x,h.z-z)<(h.rad||4)*.8+.4);
    const busy=(d,A,B)=>[old,out].some(l=>l.some(q=>Math.abs(q.d-d)<.95&&A-1.1<q.B&&B+1.1>q.A)), mk=(x,d,o)=>{ const A=o.A??x, B=o.B??x; if(busy(d,A,B)) return null; const z=pathZ(x)+d, q={x,z,d,A,B,kind:r()*997|0,home:d>0?Math.PI/2:-Math.PI/2,a:r()*6.28,look:0,t:r()*6,v:.8+r()*.4,dir:r()<.5?-1:1,mv:false,ph:r()*9,blink:r()*4,sleep:.25+r()*1.05,wet:r(),fr:r()<.6,y:K.height(x,z)+.02,n:r()*8|0,f:0,...o}; q.look=q.face??q.a; out.push(q); return q; };
    const ok=(x,d)=>{ const z=pathZ(x)+d; return !near(x,z)&&dry(x,z)&&!K.busy(x,2)&&Math.abs(K.height(x,z)-K.height(x+1,z))<.35; }, free=(x,d)=>Math.abs(d)>6&&!GARES.some(g=>Math.abs(x-g.x)<g.L+12&&Math.abs(d)<34)&&ok(x,d);
    // двое или трое стоят и разговаривают
    const chat=(x,d,o={})=>{ if(!free(x,d)||!free(x+1.35,d)) return; const a=mk(x,d,{face:0,fr:false,...o}), b=a&&mk(x+1.35,d,{face:Math.PI,fr:false,...o}), c=a&&r()<.35&&free(x+.68,d+1.2)&&mk(x+.68,d+1.2,{face:Math.PI/2,fr:true,...o}); group(a,b,c); };
    const stroll=(x,d,far,o={})=>{ if(!free(x,d)) return; let A=x, B=x; while(x-A<far&&free(A-1.5,d)) A-=1.5; while(B-x<far&&free(B+1.5,d)) B+=1.5; mk(x,d,{A,B,walk:B-A>4,...o}); };
    const c=K.cityAt(x0+30), S=K.STREET; if(c){ // тротуары: три дорожки, на каждой в пределах своего куска квартала один человек
      const good=(x,d)=>{ const z=pathZ(x)+d; return K.canalD(x,z)>2.5&&!near(x,z)&&dry(x,z); };
      for(const s of [-1,1]) for(const a of [S.A0,S.A0+S.Z]) for(const e of [-1,1]) for(let k=0;k<3;k++) for(let h=0;h<(a<50?2:1);h++){ if(r()>(a<50?.72:.6)) continue; const n=a<50?30:60, l=x0+h*n, x=l+r()*n, u=((x-c.x)%S.X+S.X)%S.X, d=s*(a+e*(S.H+1.5+k*1.05)); if(Math.abs(x-c.x)>c.L-14||GARES.some(g=>Math.abs(x-g.x)<g.L+44)&&a<50) continue; const lo=Math.max(l+.6,x-u+8), hi=Math.min(l+n-.6,x-u+S.X-8); if(hi-lo<2) continue; const X=Math.max(lo,Math.min(hi,x)); if(!good(X,d)) continue; let A=X, B=X; while(A-2>lo&&good(A-2,d)) A-=2; while(B+2<hi&&good(B+2,d)) B+=2;
        if(k===2&&r()<.3&&good(X+1.35,d)){ const q=mk(X,d,{face:0}); if(q) group(q,mk(X+1.35,d,{face:Math.PI})); } else mk(X,d,{A,B,walk:B-A>5,mv:B-A>5}); } }
    let lived=0; for(const h of H) if(LIVE.has(h.kind)&&!h.dead&&off(h.x,h.z)<170) lived++;
    for(const h of homesFor(ci,60)){ if(!LIVE.has(h.kind)||h.dead||h.mark||off(h.x,h.z)>140||c) continue; const tiny=h.kind==='bench'||h.kind==='camp'||h.kind==='halt', s=h.z>pathZ(h.x)?-1:1; for(let n=tiny?2:2+(r()*3|0);n>0;n--){ if(few()) continue; const x=h.x+(r()-.5)*(tiny?5:h.rad*2.6), z=h.z+s*((tiny?1.4:h.rad*.95)+1+r()*(tiny?1.5:5)), d=z-pathZ(x), q=r(); if(q<.28) chat(x,d); else if(q<.8&&!tiny) stroll(x,d,13); else if(free(x,d)) mk(x,d,{fr:true}); } }
    // вдоль пути: провожают поезд, гуляют у насыпи. В глуши реже
    { const near1=()=>(r()<.5?-1:1)*(8.5+r()*r()*(c?17:20)), at=()=>x0+r()*57; if(c||lived){ for(let i=c?7:5;i>0;i--) if(r()<.8&&!few()) stroll(at(),near1(),15); for(let i=c?5:3;i>0;i--) if(r()<.6&&!few()) chat(at(),near1()); if(r()<.6&&!few()){ const x=at(), d=(r()<.5?-1:1)*(8+r()*4); for(let i=0;i<3;i++) if((i<1||r()<.6)&&free(x+i*1.4,d)) mk(x+i*1.4,d,{fr:true,face:d>0?Math.PI/2:-Math.PI/2}); } }
      else if(r()<.3&&!few()) stroll(at(),near1(),16,{fr:true}); }
    // РАБОТНИКИ: у фабрик, кранов и складов, на полях, на рисовых террасах, бригады у пути
    const crew=(x,d,k,o={})=>{ const z=pathZ(x)+d; if(near(x,z)||GARES.some(g=>Math.abs(x-g.x)<g.L+12&&Math.abs(d)<34)||K.busy(x,2)&&Math.abs(d)<12) return null; return mk(x,d,{kind:hire(k,r),work:r()<.62,fr:r()<.5,sleep:9,wet:9,...o}); };
    for(const h of homesFor(ci,60)){ const J=PLANT[h.kind]; if(!J||h.dead||off(h.x,h.z)>150) continue; const s=h.z>pathZ(h.x)?-1:1; for(let i=J[1]+(r()*2|0);i>0;i--){ const x=h.x+(r()-.5)*h.rad*2, z=h.z+s*(h.rad*.82+1.2+r()*Math.min(7,h.rad)), d=z-pathZ(x); if(!dry(x,z)) continue; if(r()<.36){ let A=x, B=x; const good=X=>{ const Z=pathZ(X)+d; return !near(X,Z)&&dry(X,Z); }; while(x-A<14&&good(A-1.5)) A-=1.5; while(B-x<14&&good(B+1.5)) B+=1.5; crew(x,d,J[0],{A,B,walk:B-A>4,work:false}); } else crew(x,d,J[0]); } }
    const land=K.BIOMES[K.biomeI(x0+30)].name, south=/Ганг|Раджастхан|Керала|Чайные|Бенгал|Инда|Лут|Иранское/.test(land), east=/Пекин|Китай|Бамбук/.test(land);
    for(const f of K.CROPS) if(Math.abs(x0+30-f.x)<f.L+30) for(let i=0;i<6;i++){ const x=x0+3+i*9+r()*6, inn=f.kind===0&&i%3===2, d=f.s*(inn?16.5+r()*7:11+r()*2.6); if(Math.abs(x-f.x)>f.L-3||r()<.25||r()>Math.sqrt(wd)||!dry(x,pathZ(x)+d)) continue; crew(x,d,south?'farmerS':east?'rice':'farmer',{sleep:.3+r()*.4,face:f.s>0?-Math.PI/2:Math.PI/2,work:r()<.8}); }
    for(const f of K.SITES) if(f.t==='rice'&&Math.abs(x0+30-f.x)<f.L) for(let i=0;i<9;i++){ const x=x0+r()*58, d=(r()<.5?-1:1)*(10+r()*r()*60); if(Math.abs(K.height(x,pathZ(x)+d)-K.height(x+.8,pathZ(x)+d))<.2) crew(x,d,'rice',{sleep:.4,work:r()<.85}); }
    if(!c&&rng(ci*97+5)()<.035){ const x=x0+12+r()*30, s=r()<.5?-1:1; if(free(x,s*7)&&free(x+4,s*7)) for(let i=0;i<3;i++) crew(x+i*2.1,s*(6.6+(i&1)*1.2),'rail',{work:i<2,fr:true,face:s>0?Math.PI/2:-Math.PI/2}); }
    // ночь огней: на ступенях у Ганга стоят и разговаривают люди, y берётся у ступеней, а не у земли
    for(const f of K.SITES) if(f.gh) for(const [mx] of spans(f)) if(mx>=x0&&mx<x0+60){ const q=rng((mx|0)+7), n=5+(q()*4|0); for(let i=0;i<n;i++){ const k=i%2?(q()*4|0)*2+1:9+(q()*3|0), o=STEP.o+(k+.5)*STEP.d, x=mx-11+(i+.5)*22/n+(q()-.5), d=f.s*o, h={y:f.y+(k+1)*STEP.h+.02,sleep:9,fr:q()<.3}; const a=mk(x,d,{...h,face:q()<.7?(f.s>0?Math.PI/2:-Math.PI/2):q()*6.28}); if(a&&q()<.5) group(a,mk(x+1.3,d,{...h,face:Math.PI})); } }
    // у переезда ждут пешеходы
    for(const f of K.SITES) if(f.t==='road'&&f.x>=x0&&f.x<x0+60&&!f.sea) for(const s of [-1,1]) for(let i=0;i<2;i++) if(r()<(lived||c?.75:.35)&&!few()){ const d=s*(6.6+r()*1.8), x=(f.str?f.x:K.roadX(f,pathZ(f.x)+d))+(r()<.5?-1:1)*((f.str?3.7:2.8)+1+r()*2); if(Math.abs(x-f.x)<40&&dry(x,pathZ(x)+d)&&!near(x,pathZ(x)+d)&&!GARES.some(g=>Math.abs(x-g.x)<g.L+12)) mk(x,d,{fr:true,face:d>0?Math.PI/2:-Math.PI/2}); }
    return out; }
  const PLANT={works:['factory',4],refinery:['factory',4],power:['factory',4],silo:['factory',3],teafactory:['factory',4],crane:['docker',3],boxes:['docker',2],barn:['farmer',1]}, world=[]; let wk=0;
  function roam(dt){ const c0=Math.floor((foc.x-230)/60), c1=Math.floor((foc.x+290)/60); for(const k of folk.keys()) if(k<c0-1||k>c1+1) folk.delete(k); let made=0; for(let c=c0;c<=c1;c++) if(!folk.has(c)&&(!chunks||chunks.has(c))&&made<2){ folk.set(c,people(c)); made++; }
    world.length=0; const night=U.uDark.value, rain=wx.r||0; wk++; for(const P of folk.values()) for(const q of P){ const on=night<q.sleep&&(rain<.3||has(q.kind)&&q.wet>.12); q.f+=Math.sign((on?1:0)-q.f)*Math.min(dt*.8,Math.abs((on?1:0)-q.f)); if(q.f<=.02||Math.abs(q.x-foc.x)>300) continue; world.push(q); q.t-=dt; q.ph+=q.mv?dt*q.v:0; q.blink-=dt; if(q.blink<-.14) q.blink=1.6+Math.random()*4;
        const nose=st.x-q.x, close=nose>-46&&nose<66&&st.v>1; q.wave=close&&q.fr&&Math.abs(q.d)<62; q.hiC=(q.hiC||0)-dt; if(q.hi>0) q.hi-=dt; const go=q.walk&&!q.wave;
        if(q.wave){ q.mv=false; q.look=q.home; q.t=Math.min(q.t,1); } else if(q.hi>0){ q.mv=false; q.look=q.hiA; q.t=.25; } else if(go&&q.mv){ q.x+=q.dir*q.v*dt; if(q.x>q.B&&q.dir>0||q.x<q.A&&q.dir<0) q.dir=-q.dir; q.look=q.dir>0?0:Math.PI; if(q.t<0){ q.mv=false; q.t=1.5+Math.random()*4; q.look=Math.random()*6.28; } } else if(q.t<0){ if(go){ q.mv=true; q.t=7+Math.random()*14; } else { q.t=3+Math.random()*6; q.look=q.face!==undefined?q.face+(Math.random()-.5)*.9:Math.random()*6.28; } }
        q.z=pathZ(q.x)+q.d; if(((wk+q.n)&7)===0&&q.mv) q.gy=K.height(q.x,q.z)+.02; q.gy??=q.y; q.y+=(q.gy-q.y)*Math.min(1,dt*6); q.a=turn(q.a,q.look,Math.min(1,dt*7)); } }
  const R=Math.random; let B=null, ride=Array.from({length:14},()=>R()*997|0), went=false, n=0, e=null, ctx=null; 
  // записать одного человека в таблицы. X,Y,Z место, h куда смотрит, stp кадр
  function put(X,Y,Z,h,kind,stp,q,fade,lv,cast1=1,size=1){ if(n>=CAP) return; const {rx,rz,S,sl,sv}=ctx, i=n++, kn=kind>=JOB?KINDS+kind-JOB:kind%KINDS; iP.array.set([X,Y,Z],i*3); iF.array[i]=fade; iK.array[i]=size; iL.array.set(lv,i*3);
    const hx=Math.cos(h), hz=-Math.sin(h), cx=cam.position.x-X, cz=cam.position.z-Z, l=Math.hypot(cx,cz)||1, k=(hx*cx+hz*cz)/l, side=hx*rx+hz*rz, d=Math.min(4,Math.round(Math.atan2(Math.abs(side),k)/(Math.PI/4)));
    const up=Math.atan2(cam.position.y-Y-1,l)*57.3; let v=q.v5||0; while(v<4&&up>LIM[v]+1.5) v++; while(v>0&&up<LIM[v-1]-1.5) v--; q.v5=v; // запас в полтора градуса, чтобы голова не дрожала на границе
    iC.array.set([...A.at(kn,v,d,stp),side<0?1:0,DROP[v]],i*4);
    q.um=(q.um||0)+Math.sign((q.dryT||0)-(q.um||0))*Math.min(Math.abs((q.dryT||0)-(q.um||0)),ctx.dt/.55); if(q.um>.02){ const V=Math.min(v,4), top=V>3?0:Q.high(V,A.who[kn].body==='kid')-4.5-DROP[V]*PX*10, sg=stp===4||stp===5||stp>8?(side<0?1:-1):(side<0?-1:1); iU.array.set([V*3+(q.um<.35?0:q.um<.75?1:2),kind%8,top+[7,6.5,5.5,4,1.5][V],sg*(V>3?1:3)],i*4); } else iU.array.set([-1,0,0,0],i*4);
    const sk=(hx*S.x+hz*S.z)/sl, ss=(hx*S.z-hz*S.x)/sl, sd=Math.min(4,Math.round(Math.atan2(Math.abs(ss),sk)/(Math.PI/4))); iS.array.set([...A.at(kn,sv,sd,stp),ss<0?1:0,cast1?DROP[sv]:9000],i*4);
    const P0=U.uLamp.value, bx=P0.x-X, bz=P0.z-Z, bl=Math.hypot(bx,bz)||1, bk=(hx*bx+hz*bz)/bl, bs=(hx*bz-hz*bx)/bl; iB.array.set([...A.at(kn,0,Math.min(4,Math.round(Math.atan2(Math.abs(bs),bk)/(Math.PI/4))),stp),bs<0?1:0,cast1?DROP[0]:9000],i*4); }
  // ДОЖДЬ: у большинства есть зонт. Под крышей вокзала и у самой двери его складывают
  const has=k=>k<JOB&&((k*7919)%100)<76, roofed=(x,y,z)=>{ const a=U.uRf0.value,b=U.uRf1.value,q=U.uRf2.value,e=U.uRf3.value; if(b.x<1) return false; const X=x-a.x, Z=z-a.y, u=Math.abs(X*a.z-Z*a.w), w=Math.abs(X*a.w+Z*a.z); if(u>b.x) return false; const k=w/b.z; let h=w<b.y||k>=1?-99:q.x+q.y*Math.pow(1-k*k,q.z*.5); if(w<e.x&&k>=1) h=e.y; return y-b.w<h; };
  const brolly=(q,X,Y,Z,no)=>{ if(((wk+(q.kind|0))&7)&&q.dryT!==undefined&&!no) return; const wet=wx.r>(q.dryT?.08:.16); q.dryT=wet&&!no&&has(q.kind)&&!roofed(X,Y+1,Z)?1:0; };
  const v3=new THREE.Vector3(), gait=q=>[0,2,0,3][Math.floor(q.ph*4.6)&3], toil=q=>{ if(!q.work) return 0; const t=U.uTime.value+(q.n||q.x)*1.7; return Math.sin(t*.21)>.72?0:Math.sin(t*3.1)>-.2?6:7; }; // замах чуть дольше удара, иногда передышка
  // КАДР человека: машет, говорит, идёт, работает, смотрит в телефон, моргает. Телефон достают на время: tel
  const tel=q=>{ const L=WHO[q.kind>=JOB?0:q.kind%KINDS]; if(q.kind>=JOB||!L.phone||q.grp||q.mode) return false; q.tp??=R()*50; const t=(U.uTime.value+q.tp)/17; return hs(Math.floor(t)+q.tp)<.62; };
  const pose=(q,mv)=>{ const T=U.uTime.value; if(q.wave||q.hi>0&&q.hi<q.hiD) return 4+(Math.floor(T*3.2+(q.n||q.x|0))&1); if(!mv&&say(q,T)) return P.TALK; if(tel(q)) return P.TEL+(mv?[0,1,0,2][Math.floor(q.ph*4.6)&3]:0); return mv?gait(q):toil(q)||(q.blink<0?1:0); };
  let hiT=1; const greet=dt=>{ hiT-=dt; if(hiT>0) return; hiT=.7+R()*1.1; const T=U.uTime.value; hail(world,q=>[q.x,q.z],q=>q.f>.9&&!q.wave&&!(q.hi>0)&&!(q.hiC>0)&&!tel(q)&&Math.abs(q.x-foc.x)<120); if(L.length) hail(L,q=>[q.x,q.s*q.w],q=>!q.mode&&!(q.hi>0)&&!(q.hiC>0)&&!tel(q)&&q.w>2.8,R,2.6,11); };
  const up1=q=>.3*Math.max(0,Math.min(1,(2.35-q.w)/.4));
  let dryN=0;
  function step(dt){ dt=Math.min(dt,.1); n=0; e=cam.matrixWorld.elements; const S=U.uSun.value, su=Math.asin(S.y)*57.3; ctx={dt,rx:e[0],rz:e[2],S,sl:Math.hypot(S.x,S.z)||1,sv:LIM.filter(a=>su>a).length};
    let f=null; for(const q of GARES) if(Math.abs(q.x-foc.x)<q.L+320&&(!f||Math.abs(q.x-foc.x)<Math.abs(f.x-foc.x))) f=q;
    if(f!==F){ F=f; L=f?place(f,N,rng((f.x|0)+5)):[]; B=null; }
    const at=f?st.x-f.x-16.1:99, halt=f&&st.stop>0&&st.v<.05&&Math.abs(at)<6;
    if(halt&&!B){ const first=f===GARES[0]&&!went; went=true; if(!ride.length&&!first) for(let i=0;i<11;i++) ride.push(R()*997|0); B=arrive(L,ride,at,R,first); } if(B&&!halt){ for(const q of L) if(q.mode) Object.assign(q,{mode:null,goal:null,door:null,walk:true,mv:true,w:Math.max(Z0,q.w),lane:3.9,t:5}); B=null; } if(B) board(B,L,ride,dt,R,st.stop<.9);
    const op=B?B.k*B.k*(3-2*B.k):0; for(const d of doors){ d.P.visible=d.Q.visible=op>.001; d.Q.position.x=d.x-Math.sign(d.x)*.93*op; }
    if(f){ think(L,dt,Math.abs(st.x-f.x)<f.L+120&&st.v>1); const a0=-Math.atan(pathD(f.x)), cs=Math.cos(a0), sn=Math.sin(a0), H0=trackY(f.x)+.925, Zc=pathZ(f.x);
      for(const q of L){ const z=q.s*q.w, X=f.x+q.x*cs+z*sn, Z=Zc-q.x*sn+z*cs, lx=-q.full+7+14*Math.max(0,Math.round((q.x+q.full-7)/14))-q.x, lz=q.s*4.9-z, up=up1(q)/.3; q.f=q.w<1.95?Math.max(.05,(q.w-1.55)/.4):1;
        brolly(q,X,H0,Z,q.mode==='in'&&q.w<2.7||q.w<2.2); put(X,H0+up*.3,Z,q.a+a0,q.kind,pose(q,q.mv&&Math.hypot(q.vx,q.vz)>.22),q,q.f,[lx*cs+lz*sn,3.7,-lx*sn+lz*cs]); } }
    // пассажиры сидят на своих местах (seats.js). Снаружи их видно в окнах, а изнутри тех же людей рисует cabin.js
    sitDown(dt); if(train&&!inside?.()) for(const c of chair){ if(!c) continue; const o=train[c.p.r].o; o.updateMatrixWorld(); v3.set(c.p.x,c.p.y-.13,c.p.z).applyMatrix4(o.matrixWorld); const m=o.matrixWorld.elements; put(v3.x,v3.y,v3.z,c.a+Math.atan2(-m[2],m[0]),c.kind,sitPose(c),c,c.f,[0,1.6,0],0,PXS/PX); }
    skate(dt);
    roam(dt); greet(dt); for(const q of world) brolly(q,q.x,q.y,q.z), put(q.x,q.y,q.z,q.a,q.kind,pose(q,q.mv),q,q.f,[0,30,0]);
    if(boats) for(const q of boats.crew) brolly(q,q.x,q.y,q.z), put(q.x,q.y,q.z,q.a,q.kind,q.stp<2&&say(q,U.uTime.value)?P.TALK:q.stp<2&&tel(q)?P.TEL:q.stp,q,q.f,[0,30,0]);
    g.instanceCount=n; for(const a of [iP,iC,iS,iL,iF,iK,iU,iB]) a.needsUpdate=true; men.visible=sh.visible=cast.visible=n>0; umb.visible=n>0&&(wx.r>.05||(dryN=dryN*.9)>.01); if(wx.r>.05) dryN=1e3; }
  // КТО ГДЕ СИДИТ. ride это список едущих, chair места. Новый пассажир занимает свободное место и больше не пересаживается, вышедший тает
  const chair=SEATS.map(()=>null); let fresh=true;
  function sitDown(dt){ const want=new Map(); for(const k of ride) want.set(k,(want.get(k)||0)+1); let moved=false; for(const c of chair) if(c){ const w=c.on?want.get(c.kind)||0:0; if(w) want.set(c.kind,w-1); else if(c.on){ c.on=false; moved=true; } }
    for(const [k,w] of want) for(let i=0;i<w;i++){ const free=SEATS.map((_,j)=>j).filter(j=>!chair[j]); if(!free.length) break; const load=r=>SEATS.reduce((a,p,j)=>a+(p.r===r?chair[j]?1:0:0),0)/SEATS.filter(p=>p.r===r).length, r0=load(2)<load(3)?2:3, near1=free.filter(j=>SEATS[j].r===r0), F1=near1.length?near1:free, j=F1[R()*F1.length|0], p=SEATS[j]; chair[j]={p,x:p.x+j*3,kind:k,on:true,f:fresh?1:0,a:p.a,look:p.a,t:R()*6,blink:R()*5}; moved=true; } fresh=false;
    if(moved) for(const [j,c] of chair.entries()) if(c&&j<SEATS[j].face){ const o=chair[SEATS[j].face]; c.grp=null; if(o) o.grp=null; if(c.on&&o?.on) group(c,o); } else if(c&&!chair[SEATS[j].face]?.on) c.grp=null;
    for(const [j,c] of chair.entries()){ if(!c) continue; c.f+=Math.sign((c.on?1:0)-c.f)*Math.min(dt/.8,Math.abs((c.on?1:0)-c.f)); if(!c.on&&c.f<=0){ chair[j]=null; continue; } c.blink-=dt; if(c.blink<-.14) c.blink=1.8+R()*4; c.t-=dt; if(c.t<0){ c.t=3+R()*8; const w=(c.p.a?1:-1)*c.p.s*(c.p.back?-1:1), q=R(); c.look=c.p.a+(q<.45?0:q<.85?w*(.45+R()*.5):-w*R()*.4); /* то на соседа, то в окно */ } c.a=turn(c.a,c.look,Math.min(1,dt*3)); } }
  const sitPose=c=>P.SIT+(say(c,U.uTime.value)?2:tel(c)?3:c.blink<0?1:0);
  // КАТОК: едут по кругу тремя дорожками, посередине у ёлки двое кружатся, у бортика смотрят. Место катка берётся из списка построек (rink)
  const rinks=new Map(), oval=(A,r,u)=>{ const Q=Math.PI*r, len=4*A+2*Q; u=((u%len)+len)%len; if(u<2*A) return [A-u,-r,Math.PI]; u-=2*A; if(u<Q){ const t=u/r; return [-A-Math.sin(t)*r,-Math.cos(t)*r,Math.PI+t]; } u-=Q; if(u<2*A) return [-A+u,r,0]; u-=2*A; const t=u/r; return [A+Math.sin(t)*r,Math.cos(t)*r,t]; };
  function rink(h){ const r=rng((h.x|0)+31), J=P1.JOBS.skater, L=[], q=(o)=>L.push({kind:JOB+J.at+(L.length*3+(h.x|0))%J.length,blink:r()*4,ph:r()*9,n:L.length,wv:r()<.5,a:0,...o}); (small?[[5.3,3],[2.9,2]]:[[5.5,5],[4.2,4],[2.9,3]]).forEach(([R1,m],k)=>{ for(let i=0;i<m;i++) q({lane:R1,u:(i+r()*.35)/m,v:2.7-k*.55}); }); q({spin:-6.6}); if(!small) q({spin:6.6}); return {h,L,far:[-3.2,-1.9,4.1].slice(0,small?1:3).map((x,i)=>({x,kind:r()*997|0,blink:r()*4,n:i,a:0,t:0}))}; }
  function skate(dt){ const c0=Math.floor((foc.x-230)/60), c1=Math.floor((foc.x+290)/60); for(const k of rinks.keys()) if(k<c0||k>c1) rinks.delete(k); for(let c=c0;c<=c1;c++) if(!rinks.has(c)&&(!chunks||chunks.has(c))){ const h=homesFor(c,60).find(h=>h.kind==='rink'); rinks.set(c,h?rink(h):null); }
    const T=U.uTime.value; for(const K1 of rinks.values()) if(K1){ const {h}=K1, cs=Math.cos(h.ry), sn=Math.sin(h.ry), y=h.y+RINK.ice, near=st.v>1&&Math.abs(st.x-h.x)<50, at=(x,z)=>[h.x+x*cs+z*sn,h.z-x*sn+z*cs], lamp=(x,z)=>{ const X=x<0?-RINK.A:RINK.A, Z=z<0?-RINK.R-.5:RINK.R+.5; return [(X-x)*cs+(Z-z)*sn,4,-(X-x)*sn+(Z-z)*cs]; };
      for(const q of K1.L){ q.blink-=dt; if(q.blink<-.14) q.blink=1.6+R()*4; let x,z,a,f; const go=Math.sin(T*1.1+q.n*2); q.ph+=dt; if(q.spin){ const w=Math.max(0,Math.sin(T*.42+q.n*2.4)); q.a+=dt*(.7+7*w); x=q.spin+Math.cos(T*.5+q.n)*.5; z=Math.sin(T*.5+q.n)*.5; a=q.a; f=w>.25?4:0; }
        else { const len=4*RINK.A+2*Math.PI*q.lane; q.s=(q.s??q.u*len)+dt*q.v; const k=q.ph*1.35, e=Math.sin(k*Math.PI)*.16; [x,z,a]=oval(RINK.A,q.lane+e,q.s*(4*RINK.A+2*Math.PI*(q.lane+e))/len+go*.35); f=near&&q.wv?4+(Math.floor(T*3.2+q.n)&1):q.blink<0?1:(k%1)<.72?((k|0)&1?2:3):0; }
        const [X,Z]=at(x,z); put(X,y,Z,a+h.ry,q.kind,f,q,1,lamp(x,z)); }
      for(const q of K1.far){ q.blink-=dt; if(q.blink<-.14) q.blink=2+R()*4; const [X,Z]=at(q.x,-RINK.R-1.15); put(X,K.height(X,Z)+.02,Z,-Math.PI/2+h.ry+Math.sin(T*.3+q.n*2)*.5,q.kind,q.blink<0?1:0,q,1,lamp(q.x,-RINK.R-1)); } } }
  // сколько ещё стоять: пока идёт посадка, отсчёт замирает на трёх секундах
  const hold=(left,dt)=>B&&!B.done&&B.t<26?Math.max(Math.min(left,2.6),left-dt):left-dt;
  return {step,hold,cast,look,pose,tel,get boarding(){ return !!B&&!B.done; },peek(ci,all){ crowd1=!!all; folk.clear(); const q=people(ci); crowd1=false; return q; },reset(){ F=null; B=null; L=[]; folk.clear(); },get list(){ return L; },get world(){ return world; },get ride(){ return ride; },get chair(){ return chair; },get rinks(){ return rinks; },sitPose,uni,LIM,cell:(kind,v,d,f)=>A.at(kind>=JOB?KINDS+kind-JOB:kind%KINDS,v,d,f),get DROP(){ return DROP; },get B(){ return B; },get n(){ return n; },men,get A(){ return A; }}; }

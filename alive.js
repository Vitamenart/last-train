// ЖИВОЙ МИР: машины на дорогах, самолёты высоко в небе, дым из труб.
// Машины ездят по полосам. Полоса это ломаная с шагом 3 м, у неё есть места, где надо остановиться: переезд и светофор.
import * as THREE from './three.module.js';
import * as K from './world.js';
import * as G from './shaders.js';
import { Builder, homesFor, geo, flat } from './build.js';
import { phase } from './street.js';
const { pathZ, pathD, trackY, height, near, tunnelAt, clamp, ss, STREET, CITIES, CANAL } = K, rnd=(a,b)=>a+Math.random()*(b-a);

// ---------- дым из труб ----------
const chimV=`attribute vec4 iP; attribute vec2 iK; uniform float uTime,uGust; varying vec3 vW,vR,vUp,vF; varying vec2 vU; varying float vA,vS,vK;
void main(){ vK=step(4.,iK.x); float big=step(2.,iK.x), a=fract(uTime/mix(9.,21.,big)+iP.w); vS=fract(iK.y*7.31+iP.w*3.7); vA=.10+.90*a; vU=position.xy*2.; vec3 c=iP.xyz;
  c.y+=mix(6.5,30.,big)*pow(a,.82); c.xz+=vec2(-1.,.55)*a*a*mix(3.2,17.,big)*(1.+uGust*.6)+vec2(sin(vS*40.),cos(vS*57.))*a*.45*iK.x; float R=iK.x*mix(.26,1.25,pow(a,.7))*(.85+.3*vS);
  vR=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]); vUp=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); vF=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]); vW=c+(vR*vU.x+vUp*vU.y)*R; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(vW-cameraPosition),1.); }`;
/* vK: густой тёмный дым заводов Челябинска */ const chimF=G.steamF.replace('varying float vA,vS;','varying float vA,vS,vK;').replace('o=fogged(o,vW);','o*=1.-vK*vec3(.50,.52,.54); o=fogged(o,vW); o=mix(o,fogged(o,vW),vK*.3);');
export const chimneyMat=U=>new THREE.ShaderMaterial({uniforms:U,vertexShader:chimV,fragmentShader:chimF,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor});
const plane=new THREE.PlaneGeometry(1,1);
// vents: [x,y,z,сила]. Из одной трубы идёт ровная цепочка клубов
// Весь дым одна сетка: трубы идут от дальней к ближней, поэтому ближний дым всегда поверх дальнего
export function chimneySmoke(){ let cap=0, P, Q, was='', org=null; const g=new THREE.InstancedBufferGeometry(); g.index=plane.index; g.setAttribute('position',plane.attributes.position); g.instanceCount=0;
  const room=n=>{ if(n<=cap) return; cap=Math.max(1024,n*2); g.dispose(); delete g._maxInstanceCount; const a=(k,s)=>{ const q=new THREE.InstancedBufferAttribute(new Float32Array(cap*s),s); q.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k,q); return q; }; P=a('iP',4); Q=a('iK',2); };
  // chunks: участки мира с полем vents, cx и cz камера в мире, shift сдвиг начала координат
  room(1); return {g,sort(chunks,cx,cz,shift){ const L=[]; for(const c of chunks) if(c.vents) for(const v of c.vents) L.push([(v[0]-cx)**2+(v[2]-cz)**2,v]); L.sort((a,b)=>b[0]-a[0]); g.userData.at=[cx,cz,shift]; let key=''; for(const [,v] of L) key+=(v[0]*4|0)+','+(v[2]*4|0)+','+(v[1]*4|0)+';'; if(key===was&&shift===org) return; was=key; org=shift;
    let n=0; for(const [,v] of L) n+=v[3]>1?18:10; room(n); let i=0; for(const [,[x,y,z,k]] of L){ const m=k>1?18:10, o=Math.abs(Math.sin(x*3.1+z*1.7)); for(let j=0;j<m;j++,i++){ P.array[i*4]=x-shift; P.array[i*4+1]=y; P.array[i*4+2]=z; P.array[i*4+3]=(j/m+o)%1; Q.array[i*2]=k; Q.array[i*2+1]=o*9+j*.37; } } g.instanceCount=n; if(n){ P.needsUpdate=true; Q.needsUpdate=true; } }}; }

// ---------- модели машин ----------
// белый цвет кузова заменяется краской; свечение: 1 фары, 2 задние огни, 3 стекло
const PAINT='#ffffff', GL='#26303a', TY='#1d1b22', CH='#c9ccd0';
// кузов по боковому силуэту: точки [x,y], ширина у низа w0 и у верха w1 (бока чуть завалены внутрь). side: только две боковины толщиной side
let profN=0; function prof(b,pts,w0,w1,col,em=0,side=0){ const ys=pts.map(p=>p[1]), y0=Math.min(...ys), y1=Math.max(...ys), sh=new THREE.Shape(); pts.forEach(([x,y],i)=>i?sh.lineTo(x,y):sh.moveTo(x,y)); const w=y=>(w0+(w1-w0)*(y-y0)/(y1-y0||1))/2;
  for(const s of side?[-1,1]:[0]){ const g=new THREE.ExtrudeGeometry(sh,{depth:1,bevelEnabled:false}), p=g.attributes.position; for(let i=0;i<p.count;i++){ const h=w(p.getY(i)), t=p.getZ(i); p.setZ(i,s?s*h-(s>0?1-t:-t)*side:(t*2-1)*h); } const k='car'+profN++; geo[k]=flat(g); b.add(k,0,0,0,1,1,1,col,em); delete geo[k]; } }
// салон: стекло трапецией, поверх него стойки и крыша. a,d низ лобового и заднего стекла, c и e их верх
function cabin(b,{y,h,front,ftop,rtop,rear,w0,w1,posts=[]}){ const Y=y+h; prof(b,[[rear,y],[rtop,Y],[ftop,Y],[front,y]],w0,w1,GL,3);
  prof(b,[[front+.03,y],[ftop+.03,Y],[ftop-.09,Y],[front-.12,y]],w0+.04,w1+.04,PAINT,0,.09); prof(b,[[rear-.03,y],[rtop-.03,Y],[rtop+.12,Y],[rear+.2,y]],w0+.04,w1+.04,PAINT,0,.09); for(const x of posts) prof(b,[[x-.05,y],[x-.05,Y],[x+.05,Y],[x+.05,y]],w0+.04,w1+.04,PAINT,0,.06);
  prof(b,[[rtop-.06,Y-.02],[rtop+.06,Y+.07],[ftop-.1,Y+.07],[ftop+.06,Y-.02]],w1+.06,w1-.08,PAINT); }
const DKB='#3a3a42';
const KINDS=[
  // седан
  {len:4.3,build(b){ prof(b,[[-2.12,.34],[-2.15,.74],[-2.04,.93],[-1.5,.98],[.8,.98],[1.55,.88],[2.02,.75],[2.15,.58],[2.12,.34]],1.8,1.68,PAINT); cabin(b,{y:.96,h:.5,front:.98,ftop:.2,rtop:-.98,rear:-1.62,w0:1.6,w1:1.28,posts:[-.38]});
    for(const s of [-1,1]) b.box(0,.6,s*.885,2.5,.05,.03,CH).box(.78,.98,s*.9,.16,.13,.2,PAINT); wheels(b,[-1.3,1.32],.84,.34); lights(b,2.1,.58,.62); b.box(0,.26,0,4.36,.14,1.6,DKB); }},
  // универсал с вещами на крыше
  {len:4.4,build(b){ prof(b,[[-2.1,.4],[-2.13,.86],[-2.05,1.08],[.88,1.08],[1.6,.99],[2.02,.86],[2.13,.68],[2.1,.4]],1.86,1.72,PAINT); cabin(b,{y:1.06,h:.56,front:1.1,ftop:.42,rtop:-1.72,rear:-2.02,w0:1.64,w1:1.36,posts:[-.95,-.12]});
    for(const s of [-1,1]) b.box(-.65,1.72,s*.56,1.9,.06,.06,CH).box(.88,1.08,s*.92,.16,.13,.2,PAINT); b.box(-.7,1.78,0,1.25,.32,.98,'#7a5a40').box(-.7,2.08,0,.12,.05,1.02,'#d8c49c'); wheels(b,[-1.3,1.3],.88,.39); lights(b,2.08,.7,.64); b.box(0,.32,0,4.3,.14,1.66,DKB); }},
  // фургон с покатым носом
  {len:5.2,build(b){ prof(b,[[-2.55,.42],[-2.58,1.2],[1.62,1.2],[2.2,1.06],[2.52,.88],[2.58,.6],[2.55,.42]],1.94,1.9,PAINT); prof(b,[[-2.58,1.18],[-2.5,2.08],[-2.4,2.2],[.62,2.2],[.95,2.08],[1.72,1.18]],1.9,1.7,PAINT); prof(b,[[1.0,2.04],[1.7,1.24],[1.76,1.24],[1.06,2.04]],1.72,1.54,GL,3);
    prof(b,[[.1,1.24],[.1,1.94],[.86,1.94],[1.46,1.24]],1.93,1.79,GL,3,.05); for(const s of [-1,1]) b.box(1.4,1.2,s*1.02,.14,.26,.16,DKB).box(-1.05,1.16,s*.96,2.9,.05,.03,CH); wheels(b,[-1.55,1.6],.92,.4); lights(b,2.5,.7,.7,-2.58); b.box(0,.34,0,5.2,.14,1.7,DKB); }},
  // автобус: наклонное лобовое и скруглённый верх
  {len:10.6,build(b){ prof(b,[[-5.18,.45],[-5.22,2.5],[-5.02,2.85],[4.55,2.85],[4.86,2.62],[5.2,1.3],[5.22,.45]],2.45,2.36,PAINT); prof(b,[[-4.9,2.83],[-4.75,2.99],[4.3,2.99],[4.5,2.83]],2.2,1.9,'#e6e0d4'); prof(b,[[4.89,2.52],[5.17,1.42],[5.24,1.42],[4.96,2.52]],2.16,2.06,GL,3); prof(b,[[-4.85,1.5],[-4.85,2.38],[4.7,2.38],[4.92,1.5]],2.46,2.43,GL,3,.05); b.box(0,1.1,0,10.46,.14,2.47,'#e6e0d4');
    for(let i=0;i<8;i++) for(const s of [-1,1]) b.box(-4.2+i*1.2,1.48,s*1.235,.14,.92,.03,PAINT); wheels(b,[-3.2,3.4],1.14,.48); lights(b,5.2,.72,.85); }},
  // грузовик: кабина с наклонным стеклом и обтекателем
  {len:12.6,build(b){ prof(b,[[4.1,.55],[4.1,2.7],[5.45,2.7],[5.72,2.58],[6.08,1.6],[6.16,1.4],[6.16,.55]],2.35,2.28,PAINT); prof(b,[[5.75,2.46],[6.05,1.64],[6.12,1.64],[5.82,2.46]],2.1,2.02,GL,3); prof(b,[[4.9,1.62],[4.9,2.32],[5.62,2.32],[5.86,1.62]],2.37,2.34,GL,3,.05); prof(b,[[4.12,2.68],[4.12,3.5],[4.5,3.42],[5.5,2.68]],2.2,2,PAINT);
    b.box(-1.1,.75,0,10.4,.25,2.2,'#4a4650').box(-1.1,1,0,10.2,2.75,2.45,'#dcd6ca'); for(const s of [-1,1]) b.box(-1.1,1.7,s*1.24,10.2,.5,.03,PAINT).box(5.75,1.75,s*1.3,.1,.5,.2,DKB); wheels(b,[-4.9,-3.7,-2.5,5.1],1.06,.5); lights(b,6.14,.82,.85,-6.24); }},
  // комбайн: широкая жатка с мотовилом впереди, стеклянная кабина, бункер с зерном и выгрузная труба
  {len:8.4,farm:1,col:['#c8402f','#4f8a3c','#d9a52e'],build(b){ prof(b,[[-3.5,1.1],[-3.7,2.5],[-3.2,3.05],[1.1,3.05],[1.35,2.2],[1.35,1.1]],2.5,2.4,PAINT); cabin(b,{y:2.1,h:1.35,front:2.75,ftop:2.45,rtop:1.35,rear:1.3,w0:2,w1:1.8}); b.box(1.95,1.75,0,1.6,.4,2,PAINT); b.box(-1.1,3.05,0,2.9,.5,2.1,'#8d919c').box(-1.1,3.45,0,2.6,.2,1.8,'#e2b850');
    b.add('cyl8',-2.2,3.35,1.5,.16,3.6,.16,PAINT,0,0,0,1.35); b.box(2.9,1,0,1.8,.75,1.1,'#4a4650'); b.box(3.85,.3,0,.9,.75,6,PAINT).box(4.25,.24,0,.5,.12,6,'#8d919c'); for(const s of [-1,1]) b.box(4.15,.35,s*3.05,1.7,.8,.12,PAINT); for(let i=0;i<6;i++){ const a=i*1.047; b.box(4.3+Math.cos(a)*.55,1.15+Math.sin(a)*.55,0,.08,.08,5.8,'#d9c25a'); } b.add('cyl8',4.3,1.15,0,.09,5.9,.09,'#8d919c',0,1.5708);
    for(const s of [-1,1]) b.add('cyl12',1.3,.95,s*1.4,.95,.62,.95,TY,0,1.5708).add('cyl8',1.3,.95,s*1.74,.45,.1,.45,'#e0b13c',0,1.5708).add('cyl12',-2.6,.62,s*1.2,.62,.4,.62,TY,0,1.5708).add('cyl8',-2.6,.62,s*1.42,.3,.1,.3,'#e0b13c',0,1.5708).box(.2,1.9,s*1.24,2.2,.2,.05,'#efe7d4'); lights(b,2.6,2.02,.75,-3.68); }},
  // трактор с прицепом зерна
  {len:9.6,farm:1,col:['#3f78a0','#c8402f','#4f8a3c'],build(b){ const X=2.6; prof(b,[[X-.2,.95],[X-.2,1.85],[X+1.75,1.7],[X+1.95,1.45],[X+1.95,.95]],.95,.85,PAINT); cabin(b,{y:1.35,h:1.25,front:X-.1,ftop:X-.25,rtop:X-1.45,rear:X-1.55,w0:1.4,w1:1.25,posts:[X-.9]}); b.box(X-.8,.85,0,1.8,.55,1.1,DKB).box(X+.9,.7,0,2.1,.3,.6,DKB).add('cyl8',X+1.1,2.05,.3,.07,.9,.07,DKB);
    for(const s of [-1,1]) b.add('cyl12',X-.9,.92,s*.95,.92,.5,.92,TY,0,1.5708).add('cyl8',X-.9,.92,s*1.23,.45,.08,.45,'#e0b13c',0,1.5708).add('cyl12',X+1.35,.55,s*.8,.55,.36,.55,TY,0,1.5708).add('cyl8',X+1.35,.55,s*1,.27,.08,.27,'#e0b13c',0,1.5708).box(X-.95,1.9,s*.95,1.3,.1,.55,PAINT);
    b.box(.35,.75,0,1.4,.12,.12,DKB).box(-2.3,.85,0,4.4,.2,1.7,DKB); prof(b,[[-4.5,1.05],[-4.7,2.2],[.1,2.2],[-.1,1.05]],1.9,2.3,'#a8553a'); b.box(-2.3,2.12,0,4.5,.22,2,'#e6bd58'); for(const x of [-3.2,-1.5]) for(const s of [-1,1]) b.add('cyl12',x,.5,s*.9,.5,.34,.5,TY,0,1.5708).add('cyl8',x,.5,s*1.08,.24,.08,.24,'#9a9da4',0,1.5708); lights(b,X+1.95,1.35,.3,-4.7); }}]; for(const k of KINDS) if(k.col) k.col=k.col.map(c=>new THREE.Color(c));
function wheels(b,xs,z,q){ for(const x of xs) for(const s of [-1,1]) b.add('cyl12',x,q,s*z,q,.24,q,TY,0,1.5708).add('cyl8',x,q,s*(z+.07),q*.5,.14,q*.5,'#9a9da4',0,1.5708); }
function lights(b,x,y,z,back=-x){ b.lamp=[x,y+.1,z,back]; for(const s of [-1,1]) b.box(x,y,s*z,.08,.2,.36,'#f2ead2',1).box(back,y+.04,s*(z+.04),.08,.2,.3,'#b3302a',2); }
const COLORS=['#b8483c','#3f78a0','#e2ddd0','#d2a43c','#5f8a62','#8d919c','#33425a','#d07a46','#7d3f4c','#74a8a4'].map(c=>new THREE.Color(c));
const N=340;
const carV=`attribute vec3 color,ex; attribute vec4 iP,iQ; attribute vec2 iR; varying vec3 vW,vN,vC; varying float vE,vF,vB;
void main(){ vC=color.r>.99&&color.b>.99?iQ.rgb:color; vE=ex.x; vF=iQ.a; vB=iR.y; float c=cos(iR.x), s=sin(iR.x), C=cos(iP.w), S=sin(iP.w); vec3 p=vec3(position.x*c-position.y*s,position.x*s+position.y*c,position.z), n=vec3(normal.x*c-normal.y*s,normal.x*s+normal.y*c,normal.z);
  vN=vec3(n.x*C-n.z*S,n.y,n.x*S+n.z*C); vW=iP.xyz+vec3(p.x*C-p.z*S,p.y,p.x*S+p.z*C); gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(vW-cameraPosition),1.); }`;
const carF=G.COMMON+`varying vec3 vW,vN,vC; varying float vE,vF,vB; void main(){ if(vF<bayer4(gl_FragCoord.xy)) discard; vec3 n=normalize(vN), v=normalize(uCam-vW); vec3 o=shade(vC,n,vW,0.); float on=smoothstep(.10,.28,uNight), fr=pow(1.-max(dot(n,v),0.),3.);
  if(vE>2.5){ vec3 r=reflect(-v,n); o=mix(o,mix(uFog,uSky,.5)*(.5+.5*smoothstep(-.1,.5,r.y)),.22+.5*fr); } else if(vE>1.5) o=mix(o,vec3(1.15,.17,.10),max(on*.8,vB)); else if(vE>.5) o=mix(o,vec3(1.35,1.18,.82),on);
  else { o=mix(o,mix(uFog,uSky,.5),fr*.35+uWet*.08); o+=uLumC*glint(vW,n,30.,.55); }
  gl_FragColor=vec4(fogged(o,vW),.85*gMist); }`;
const carD=`varying float vF; void main(){ if(vF<.5) discard; gl_FragColor=vec4(1.); }`;
// пятно света от фар: от каждой фары свой луч, дальше они сливаются. Лежит на дороге и редеет точками
const poolV=`attribute vec4 iP,iQ; attribute vec2 iR; varying vec2 vU; varying float vF,vZ,vL; varying vec3 vW; void main(){ vL=iQ.x; vU=vec2(position.x+.5,position.y*2.); vF=iQ.a; float C=cos(iP.w), S=sin(iP.w), x=2.+vU.x*11., z=vU.y*(1.4+vU.x*2.6); vZ=z; vW=iP.xyz+vec3(x*C-z*S,.10+x*sin(iR.x),x*S+z*C); vec4 q=vec4(mat3(viewMatrix)*(vW-cameraPosition),1.); gl_Position=projectionMatrix*q; gl_Position.z-=.0006*gl_Position.w; }`;
const poolF=G.COMMON+`varying vec2 vU; varying float vF,vZ,vL; varying vec3 vW; void main(){ if(vW.y<uClipY) discard; float c=vL*(1.+vU.x*.9), s=.34+vU.x*1.5, p=(vZ-c)/s, q=(vZ+c)/s, a=(1.-vU.x)*smoothstep(0.,.12,vU.x)*min(1.1,max(0.,1.-p*p)+max(0.,1.-q*q))*smoothstep(.10,.5,uNight)*vF; a=dots(a*.62,5.); if(a<=0.) discard; gl_FragColor=vec4(vec3(.95,.78,.46)*exp(-pow(distance(vW,uCam)*uFogK*.7,1.7)),a); }`;
// огоньки: издалека машина видна как тёплая или красная точка
const dotV=`attribute vec4 l; attribute vec3 d; uniform float uPt,uNight,uFogK; uniform vec3 uCam; varying vec3 vC; varying float vA; void main(){ vec3 v=uCam-position; float D=length(v), f=max(0.,dot(v/D,d)); vC=l.rgb; vA=l.a*smoothstep(.10,.4,uNight)*smoothstep(.05,.6,f)*exp(-pow(D*uFogK*.6,1.7)); vec4 q=vec4(mat3(viewMatrix)*(position-cameraPosition),1.); gl_Position=projectionMatrix*q; gl_Position.z-=.0004*gl_Position.w; gl_PointSize=vA>.01?clamp(820./D,4.5,30.)*uPt:0.; }`;
const dotF=`varying vec3 vC; varying float vA; void main(){ float r=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(vC,(pow(max(0.,1.-r),2.4)*.55+smoothstep(.34,.2,r)*.9)*vA); }`;

export function createAlive({scene,U,st,wx,foc,cam,pan,mesh,caster,glowMix}){
  const DS=THREE.DoubleSide, mk=(v,f,o={})=>new THREE.ShaderMaterial({uniforms:U,vertexShader:v,fragmentShader:f,...o}), dyn=(n,k)=>{ const a=new THREE.InstancedBufferAttribute(new Float32Array(n*k),k); a.setUsage(THREE.DynamicDrawUsage); return a; };
  const mCar=mk(carV,carF,{side:DS}), dCar=mk(carV,carD,{side:DS}), inst=(src,n)=>{ const g=new THREE.InstancedBufferGeometry(); for(const k in src.attributes) g.setAttribute(k,src.attributes[k]); if(src.index) g.setIndex(src.index); g.setAttribute('iP',dyn(n,4)); g.setAttribute('iQ',dyn(n,4)); g.setAttribute('iR',dyn(n,2)); g.instanceCount=0; return g; };
  const fleet=KINDS.map(k=>{ const b=new Builder(); k.build(b); const g=inst(b.geometry(),N); return {g,lamp:b.lamp,m:mesh(g,mCar),s:caster(g,dCar)}; });
  const pool=inst(plane,N), poolM=mesh(pool,mk(poolV,poolF,{...glowMix,side:DS}),3);
  const dg=new THREE.BufferGeometry(); for(const [k,n] of [['position',3],['l',4],['d',3]]){ const a=new THREE.BufferAttribute(new Float32Array(N*4*n),n); a.setUsage(THREE.DynamicDrawUsage); dg.setAttribute(k,a); } const dots=new THREE.Points(dg,mk(dotV,dotF,glowMix)); dots.frustumCulled=false; dots.renderOrder=6; scene.add(dots); K.LOOSE.a.push(dg.attributes.position,pool.attributes.iP,...fleet.map(f=>f.g.attributes.iP));

  // ---------- полосы ----------
  // высота дороги: земля, настил переезда, горбатые мосты и набережные Амстердама
  const roadY=(x,z)=>{ const a=z-pathZ(x), ad=Math.abs(a); let y=height(x,z)+.03; if(ad<6) y=Math.max(y,trackY(x)-.03-.32*ss(2.2,5,ad)); const c=CITIES[0], u=x-c.x; if(Math.abs(u)<CANAL.E+30){ if(K.canalD(x,z)<10) y=Math.max(y,.60); const hump=(d,H)=>{ const R=H+3.6; if(d<R) y=Math.max(y,.56+1.55*(1-(d/R)**2)+.10); }, n=Math.round(u/STREET.X); if(CANAL.N.includes(n)) hump(Math.abs(u-n*STREET.X),CANAL.C); else if(Math.abs(u-n*STREET.X)<5) for(const A of K.canalA(a)) hump(Math.abs(ad-A),CANAL.W); } return y; };
  // линия по оси дороги, off метров вправо по ходу
  function lane(pts,off,o){ const L=[]; for(let i=0;i<pts.length;i++){ const a=pts[Math.max(0,i-1)], b=pts[Math.min(pts.length-1,i+1)], tx=b[0]-a[0], tz=b[1]-a[1], l=Math.hypot(tx,tz)||1; L.push([pts[i][0]-tz/l*off,pts[i][1]+tx/l*off]); }
    const X=[], Z=[], S=3; let left=0; for(let i=0;i<L.length-1;i++){ const [x,z]=L[i], [p,q]=L[i+1], l=Math.hypot(p-x,q-z); let s=left; for(;s<l;s+=S){ X.push(x+(p-x)*s/l); Z.push(z+(q-z)*s/l); } left=s-l; }
    const Y=new Float32Array(X.length).fill(NaN), n=X.length, q={X,Z,Y,len:(n-1)*S-.01,cars:[],stops:[],v:12,gap:[60,160],kinds:[0,0,1,2],far:400,...o, y:i=>Number.isNaN(Y[i])?(Y[i]=o.Y?o.Y(X[i],Z[i]):roadY(X[i],Z[i])):Y[i], at(s,out){ s=clamp(s,0,q.len)/S; const i=Math.min(n-2,s|0), f=s-i; out.x=X[i]+(X[i+1]-X[i])*f; out.z=Z[i]+(Z[i+1]-Z[i])*f; out.y=q.y(i)+(q.y(i+1)-q.y(i))*f; return out; }, find(t){ for(let i=1;i<n;i++) if(t(X[i],Z[i])) return i*S; return null; } }; return q; }
  const newCar=(l,s)=>{ const k=l.kinds[Math.random()*l.kinds.length|0]; return {s,v:l.v,k,len:KINDS[k].len,q:rnd(.86,1.12),c:(KINDS[k].col||COLORS)[Math.random()*(KINDS[k].col||COLORS).length|0],b:0,yaw:null}; };
  const fill=l=>{ let s=l.len-rnd(0,l.gap[0]); while(s>4){ l.cars.push(newCar(l,s)); s-=14+rnd(...l.gap); } return l; };
  const gate=f=>()=>{ const d=f.x-st.x; return d<160&&d>-56; }, light=(n,long)=>()=>{ const q=(U.uTime.value+phase(n)/.98*24)%24; return long?q>10.6:q<13.4||q>21.6; };
  const pathsAt=(f,x,D)=>{ const Z=pathZ(f.x), p=[]; for(let o=-D;o<=D;o+=3) p.push([x(Z+o),Z+o]); return p; };
  // остановка перед местом: t(s) проверяет, доехали ли мы до черты
  const stop=(l,t,shut,clear=0)=>{ const s=l.find(t); if(s!==null) l.stops.push({s,shut,clear}); };
  // загородная дорога: до края поля зрения или до портала автотоннеля и ещё 17 метров вглубь горы, там машины и исчезают
  const roadPts=(f,R,D)=>{ const p=[], e=s=>R[s].port?R[s].E+17:D; for(let a=-e(-1);a<=e(1);a+=3){ const x=R[a<0?-1:1].x(Math.abs(a)); p.push([x,pathZ(x)+a]); } return p; };
  function crossing(f){ const D=f.str?198:235, w=f.str?1.8:1.3, R=f.str?null:K.roadProf(f), base=R?roadPts(f,R,D):pathsAt(f,()=>f.x,D), out=[], c=f.str&&K.cityAt(f.x), n=c&&Math.round((f.x-c.x)/STREET.X); for(const dir of [1,-1]){ const l=lane(dir>0?base:[...base].reverse(),w,{v:f.str?9.5:12.5,gap:f.str?[22,80]:[60,230],kinds:f.str?[0,0,1,1,2,3]:[0,0,0,1,1,2,2,4],...(R?{Y:(x,z)=>{ const a=z-pathZ(x); return Math.abs(a)<7?roadY(x,z):R[a<0?-1:1].y(Math.abs(a))+.05; },f0:R[-dir].port?9:26,f1:R[dir].port?9:26}:{})}); const o=(x,z)=>(z-pathZ(x))*dir;
      stop(l,(x,z)=>o(x,z)>-9.6,gate(f),19); if(c) for(const a of [-STREET.A0,STREET.A0]) stop(l,(x,z)=>o(x,z)>a-8.5,light(n,false),17); out.push(fill(l)); } return out; }
  function highway(f){ const Z=pathZ(f.x), y=trackY(f.x)+f.H+.03, out=[]; for(const s of [-1,1]) for(const [w,v] of [[3.75,27],[7.4,24],[11,21],[15.4,17.5]]){ const p=[]; for(let z=-516;z<=516;z+=6) p.push([K.hiX(f,Z+z)+s*w,Z+z]); if(s>0) p.reverse(); out.push(fill(lane(p,0,{v,gap:w<8?[45,150]:[25,110],kinds:w<8?[0,0,1,1,2]:w<12?[0,1,2,3]:[4,4,2,3],far:560,Y:()=>y}))); } return out; }
  // Улица вдоль путей: машины выезжают из одного квартала и сворачивают в другой, поэтому у вокзала и на краю города никто не пропадает на глазах
  function* street(c){ const S=STREET, marks=[], ci0=Math.floor((c.x-c.L)/60), ci1=Math.floor((c.x+c.L)/60); for(let i=ci0;i<=ci1;i++){ for(const h of homesFor(i,60)) if(h.mark) marks.push(h); yield; }
    const out=[], water=c===CITIES[0], M=Math.floor((c.L-14)/S.X), bad=(x,a,m)=>marks.some(h=>{ const A=h.z-pathZ(h.x); return Math.abs(h.x-x)<h.rad*.8+m&&Math.abs(A-a)<h.rad*.8+m; });
    for(const s of water?[-1]:[-1,1]){ const okX=n=>{ for(let u=-S.X;u<=0;u+=7){ const x=c.x+n*S.X+u; if(K.gareAt(x,9)||bad(x,s*S.A0,5)) return false; } return true; }, okN=n=>{ if(n%3===0||water&&CANAL.N.includes(n)||K.gareAt(c.x+n*S.X,9)) return false; for(let a=S.A0;a<200;a+=8) if(bad(c.x+n*S.X,s*a,5)) return false; return true; };
      let a=-M; while(a<M){ let b=a; while(b<M&&okX(b+1)) b++; let n1=a, n2=b; while(n1<n2&&!okN(n1)) n1++; while(n2>n1&&!okN(n2)) n2--; if(n2-n1>=2){ const x1=c.x+n1*S.X, x2=c.x+n2*S.X, P=(x,q)=>[x,pathZ(x)+s*q], pts=[], turn=(p0,p1,p2)=>{ for(let i=0;i<=8;i++){ const t=i/8; pts.push([(1-t)**2*p0[0]+2*t*(1-t)*p1[0]+t*t*p2[0],(1-t)**2*p0[1]+2*t*(1-t)*p1[1]+t*t*p2[1]]); } }, R=7;
          for(let q=196;q>S.A0+R;q-=4) pts.push(P(x1,q)); turn(P(x1,S.A0+R),P(x1,S.A0),P(x1+R,S.A0)); for(let x=x1+R+3;x<x2-R-1;x+=4) pts.push(P(x,S.A0)); turn(P(x2-R,S.A0),P(x2,S.A0),P(x2,S.A0+R)); for(let q=S.A0+R+3;q<=196;q+=4) pts.push(P(x2,q));
          for(const dir of [1,-1]){ const l=lane(dir>0?pts:[...pts].reverse(),1.8,{v:9.5,gap:[20,85],kinds:[0,0,0,1,1,2,3]}); for(let n=n1+1;n<n2;n++) stop(l,(x,z)=>Math.abs(z-pathZ(x))<S.A0+5&&(x-c.x-n*S.X)*dir>-8.5,light(n,true)); out.push(fill(l)); } } a=Math.max(b,a+1); } } yield; return out; }
  // УБОРКА: по сжатой полосе поля медленно ходит техника. Проход у нестриженого края, широкий разворот, обратно вдоль другого края
  function harvest(f){ const C=K.CROP, a=C.C0+3.4, b=C.C1-3.4, R=(b-a)/2, m=(a+b)/2, E=f.L-R-5, p=[], P=(u,o)=>{ const x=f.x+u; p.push([x,pathZ(x)+f.s*o]); }; for(let n=0;n<4;n++){ for(let u=-E;u<E;u+=4) P(u,b); for(let i=0;i<=8;i++){ const t=i/8*Math.PI; P(E+Math.sin(t)*R,m+Math.cos(t)*R); } for(let u=E;u>-E;u-=4) P(u,a); for(let i=0;i<=8;i++){ const t=i/8*Math.PI; P(-E-Math.sin(t)*R,m-Math.cos(t)*R); } }
    const l=lane(p,0,{v:2.3,gap:[60,60],kinds:[5],far:430,Y:(x,z)=>K.ground(x,z)+.03}), turn=l.len/4, s0=turn*1.5+f.k/50*turn; for(const [k,d] of f.kind?[[6,0],[5,turn*.42]]:[[5,0],[6,turn*.33],[5,turn*.62]]) l.cars.push({...newCar(l,Math.max(1,s0-d)),k,len:KINDS[k].len,q:1,c:KINDS[k].col[(f.k*7|0)%3]}); l.farm=1; return [l]; }
  const active=new Map(); let job=null, seen=-1;
  function open(key,x0,x1,make){ if(active.has(key)) return; active.set(key,{x0,x1,l:make()}); }
  function scan(){ const x=st.x; for(const [k,q] of active) if(x<q.x0-520||x>q.x1+320) active.delete(k); let n=0;
    for(const f of K.FEATURES) if(f.t==='road'&&!f.sea&&f.x>x-250&&f.x<x+470&&!active.has(f)){ if(!f.str&&K.CASTLE&&Math.abs(f.x-K.CASTLE+1575)<420) continue; /* в городе призраков никого */ open(f,f.x,f.x,()=>crossing(f)); if(++n>1) return; }
    for(const f of K.SITES) if(f.t==='hiway'&&f.x>x-300&&f.x<x+500) open(f,f.x,f.x,()=>highway(f));
    for(const f of K.CROPS) if(f.x>x-400&&f.x<x+640) open(f,f.x-f.L,f.x+f.L,()=>harvest(f));
    if(!job) for(const c of CITIES) if(x>c.x-c.L-500&&x<c.x+c.L+300&&!active.has(c)) { job={c,g:street(c)}; break; } }
  const pa={x:0,y:0,z:0}, pb={x:0,y:0,z:0};
  function drive(l,dt){ const cs=l.cars; for(let i=0;i<cs.length;i++){ const c=cs[i], lead=cs[i-1]; let gap=lead?lead.s-lead.len/2-c.s-c.len/2-2.2:1e3;
      for(const q of l.stops){ const g=q.s-c.s-c.len/2; if(g<-.6||g>70) continue; if((q.shut()&&c.v*c.v/11<g+1.2)||(q.clear&&lead&&lead.s-lead.len/2<q.s+q.clear+c.len+1.5&&lead.s>q.s)) gap=Math.min(gap,g); }
      const want=Math.min(l.v*c.q,gap>0?Math.sqrt(2*3.2*Math.max(0,gap)):0), dv=clamp(want-c.v,-7*dt,2*dt); c.b+=((dv<-.9*dt?1:c.v<.3?.8:0)-c.b)*Math.min(1,dt*7); c.v=Math.max(0,c.v+dv); c.s+=c.v*dt; }
    if(!l.farm&&cs.length&&cs[0].s>l.len){ const last=cs[cs.length-1]; if(last===cs[0]||last.s>12+(l.rest??=rnd(...l.gap))){ cs.shift(); cs.push(newCar(l,.1)); l.rest=null; } else { cs[0].s=l.len+.01; } } }
  const cnt=KINDS.map(()=>0); let total=0;
  function put(l){ for(const c of l.cars){ const h=c.len*.34; l.at(c.s,pa); const dx=pa.x-foc.x, dz=pa.z-foc.z, D=Math.hypot(dx,dz); if(D>l.far||total>=N) continue; l.at(c.s-h,pb); l.at(c.s+h,pa); const tx=pa.x-pb.x, tz=pa.z-pb.z, yaw=Math.atan2(tz,tx), pit=Math.atan2(pa.y-pb.y,Math.hypot(tx,tz)||1), x=(pa.x+pb.x)/2, y=(pa.y+pb.y)/2, z=(pa.z+pb.z)/2, fade=Math.min(clamp(c.s/(l.f0||26)),clamp((l.len-c.s)/(l.f1||26)),clamp((l.far-D)/50));
      const g=fleet[c.k].g, i=cnt[c.k]++; g.attributes.iP.array.set([x,y,z,yaw],i*4); g.attributes.iQ.array.set([c.c.r,c.c.g,c.c.b,fade],i*4); g.attributes.iR.array.set([pit,c.b],i*2);
      pool.attributes.iP.array.set([x+Math.cos(yaw)*c.len*.5-Math.cos(yaw)*2,y,z+Math.sin(yaw)*c.len*.5-Math.sin(yaw)*2,yaw],total*4); const [lx,ly,lz,lb]=fleet[c.k].lamp; pool.attributes.iQ.array[total*4]=lz; pool.attributes.iQ.array[total*4+3]=fade; pool.attributes.iR.array[total*2]=pit;
      const C=Math.cos(yaw), Q=Math.sin(yaw), a=dg.attributes; /* по огоньку на каждую фару и каждый задний фонарь */ for(let k=0;k<4;k++){ const F=k<2, e=F?lx+.08:lb-.08, w=k%2?lz:-lz, o=total*4+k; a.position.array.set([x+C*e-Q*w,y+ly+e*Math.sin(pit),z+Q*e+C*w],o*3); a.l.array.set(F?[1,.86,.55,fade*.85]:[1,.16,.08,fade*(.45+.45*c.b)],o*4); a.d.array.set(F?[C,0,Q]:[-C,0,-Q],o*3); } total++; } }
  let scanT=0;
  function traffic(dt){ if((scanT-=dt)<0){ scanT=.4; scan(); } if(job){ const r=job.g.next(); if(r.done){ active.set(job.c,{x0:job.c.x-job.c.L,x1:job.c.x+job.c.L,l:r.value}); job=null; } }
    cnt.fill(0); total=0; for(const q of active.values()) for(const l of q.l){ drive(l,dt); put(l); }
    fleet.forEach((f,i)=>{ f.g.instanceCount=cnt[i]; f.m.visible=f.s.visible=cnt[i]>0; for(const k of ['iP','iQ','iR']) f.g.attributes[k].needsUpdate=true; }); const night=U.uNight.value>.1&&total>0; poolM.visible=dots.visible=night; pool.instanceCount=total; dg.setDrawRange(0,total*4); if(night){ for(const k of ['iP','iQ','iR']) pool.attributes[k].needsUpdate=true; for(const k of ['position','l','d']) dg.attributes[k].needsUpdate=true; } }

  // ---------- самолёт высоко в небе ----------
  const jet=(()=>{ const b=new Builder(), W='#eef0f2', D='#b9bec8', T='#c8553f'; b.add('cyl16',0,0,0,1.95,30,1.95,W,0,0,0,1.5708).add('ball',15,0,0,4,1.95,1.95,W).add('cone',-17.6,.45,0,1.6,6,1.6,W,0,0,0,1.5708).box(2,-.1,0,27,.34,3.98,'#4a6f94');
    for(const s of [-1,1]){ b.add('box',-1.2,-.9,s*9.2,4.6,.42,17,D,0,s*-.07,s*.46).add('box',-6.2,.35,s*18.2,2,1.6,.2,T,0,0,s*.4).add('cyl12',2.6,-2.1,s*6.2,1.1,4.4,1.1,D,0,0,0,1.5708).add('box',-18.4,.9,s*3.6,2.6,.26,7,D,0,0,s*.5); } b.add('box',-17.4,4.6,0,4,7.6,.42,T,0,0,0,.52); return b.geometry(); })();
  const uA={value:0}, uDir={value:new THREE.Vector3(1,0,0)}, uPos={value:new THREE.Vector3()}, uni={...U,uA,uDir,uPos}, far1=K.LOOSE.u.push(uPos.value), jm=(v,f,o={})=>new THREE.ShaderMaterial({uniforms:uni,vertexShader:v,fragmentShader:f,...o});
  const HAZE=`vec3 airy(vec3 c,vec3 w){ float k=clamp(.30+uFogK*22.,0.,.72); vec3 d=normalize(w-uCam); return mix(c,mix(uFog,uTop,smoothstep(0.,.35,d.y)),k); }`;
  const jetM=mesh(jet,jm(G.solidV,G.COMMON+HAZE+`uniform float uA; varying vec3 vW,vN,vC,vL,vM; varying float vE,vX,vS; void main(){ if(uA<bayer4(gl_FragCoord.xy)||vW.y<uClipY) discard; vec3 n=normalize(vN); vec3 o=vC*(mix(uGnd,uSky,n.y*.5+.5)+uSunCol*smoothstep(-.1,.7,dot(n,uSun))); gl_FragColor=vec4(airy(o,vW),.25); }`,{side:DS}));
  // инверсионный след: лента всегда повёрнута к камере, от хвоста расширяется и тает
  const tg=new THREE.BufferGeometry(), TN=60; { const p=[], ix=[]; for(const s of [-1,1]) for(let i=0;i<=TN;i++) for(const e of [-1,1]) p.push(i/TN,e,s); for(let k=0;k<2;k++) for(let i=0;i<TN;i++){ const a=k*(TN+1)*2+i*2; ix.push(a,a+1,a+2,a+1,a+3,a+2); } tg.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); tg.setIndex(ix); }
  const trailM=mesh(tg,jm(`uniform vec3 uDir,uPos,uCam; varying vec2 vU; varying vec3 vW; varying float vS; void main(){ float u=position.x*position.x*.35+position.x*.65; vec3 r=normalize(vec3(-uDir.z,0.,uDir.x)), c=uPos-uDir*(9.+u*820.)+r*position.z*(6.-u*3.)-vec3(0.,1.5+u*5.,0.), s=normalize(cross(uDir,uCam-c)); vW=c+s*position.y*(1.1+7.5*pow(u,.7)); vU=vec2(u,position.y); vS=position.z; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(vW-cameraPosition),1.); }`,
    G.COMMON+HAZE+`uniform float uA; uniform vec3 uDir; varying vec2 vU; varying vec3 vW; varying float vS; void main(){ if(vW.y<uClipY) discard; float along=dot(vW,uDir), n=texture2D(uNoise,vec2(along*.011,vU.y*.10+vS*.3)).r*.65+texture2D(uNoise,vec2(along*.031,vU.y*.21+vS*.7)).g*.35; float a=smoothstep(1.,.25,abs(vU.y)+(n-.5)*1.3*vU.x)*smoothstep(0.,.02,vU.x)*pow(1.-vU.x,1.2)*uA*mix(.72,.22,uNight)*(1.-uOver); a=dots(a,10.); if(a<=0.) discard; vec3 c=(uSky*.55+uSunCol*.62+.14)*mix(1.,.75,uNight); gl_FragColor=vec4(mix(c,uFog,clamp(uFogK*14.,0.,.5)),a); }`,{transparent:true,depthWrite:false,side:DS,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor}),1);
  const ng=new THREE.BufferGeometry(); ng.setAttribute('position',new THREE.Float32BufferAttribute([-6,.4,-18.2,-6,.4,18.2,-19,1,0,0,-2.2,0],3)); ng.setAttribute('l',new THREE.Float32BufferAttribute([1,.2,.12,0, .25,1,.4,0, 1,.97,.9,1, 1,.25,.15,2],4));
  const navM=new THREE.Points(ng,jm(`attribute vec4 l; uniform float uPt,uTime,uNight,uA; varying vec4 vL; void main(){ float t=fract(uTime/1.3), k=l.a<.5?.8:l.a<1.5?step(t,.07)+step(.15,t)*step(t,.22):step(.5,t)*step(t,.62); vL=vec4(l.rgb,k*uA*smoothstep(.15,.6,uNight)); vec4 w=modelMatrix*vec4(position,1.); gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(w.xyz-cameraPosition),1.); gl_PointSize=(l.a>.5?26.:15.)*uPt; }`,`varying vec4 vL; void main(){ float r=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(vL.rgb,(pow(max(0.,1.-r),2.6)*.6+smoothstep(.4,.2,r))*vL.a); }`,glowMix)); navM.frustumCulled=false; navM.renderOrder=6; scene.add(navM);
  let sky=null, skyT=rnd(12,26); const show=v=>{ jetM.visible=trailM.visible=navM.visible=v; }; show(false);
  // u: сколько метров пути уже позади. Самолёт проходит там, куда смотрит камера
  function fly(at=0){ const D=rnd(760,900), y=cam.position.y+D*rnd(.13,.19), s=Math.random()<.5?-1:1, a=-pan.yaw+s*(1.5708+rnd(-.35,.35)); sky={D,y,yaw:pan.yaw,a,u:at-800,v:rnd(30,38)}; }
  function planes(dt){ if(!sky){ show(false); if((skyT-=dt)<0){ skyT=6; if(wx.o<.5&&wx.f<.45&&wx.x<.2&&!tunnelAt(foc.x,30)){ fly(); skyT=rnd(45,120); } } return; }
    const q=sky; q.u+=q.v*dt; const cx=foc.x+Math.cos(q.yaw)*q.D, cz=foc.z-Math.sin(q.yaw)*q.D; uDir.value.set(Math.cos(q.a),0,Math.sin(q.a)); jetM.position.set(cx+uDir.value.x*q.u,q.y,cz+uDir.value.z*q.u); jetM.rotation.y=-q.a; jetM.updateMatrixWorld(); navM.position.copy(jetM.position); navM.rotation.y=-q.a; navM.updateMatrixWorld(); uPos.value.copy(jetM.position); uA.value=Math.min(clamp((q.u+800)/120),clamp((1500-q.u)/260))*(1-ss(.45,.75,wx.o))*(1-ss(.4,.7,wx.f)); show(uA.value>.01); if(q.u>800&&q.u>1500) sky=null; }
  return { jet:jetM, uA, step(dt){ traffic(dt); planes(dt); }, reset(){ active.clear(); job=null; scanT=0; sky=null; skyT=rnd(12,26); }, fly, active, get total(){ return total; }, settle(){ while(job||scanT>=0){ const j=job; scanT=0; traffic(.02); if(!job&&j) break; if(!job) break; } } };
}

import { createGlow } from './glow.js';
import * as THREE from './three.module.js';
import * as K from './world.js';
import { makeStats } from './stats.js';
import { T, BIOMES, W, START, END, STATION, clamp, lerp, ss, rng, pathZ, pathD, trackY, height, ground, biomeAt, busy, tunnelAt, landGap } from './world.js';
import * as A from './art.js';
import * as G from './shaders.js';
import { createSound } from './sound.js';
import { createEvents, haunt } from './events.js';
import { readVox, fromList, quads } from './voxel.js';
import { homesFor, forget, solids, Builder, sails, rotor, gateArm, trainParts, wheel, rods, LOCO, FAUNA, animal, whale, dolphin, glassGeo , falls } from './build.js';

THREE.ColorManagement.enabled = false;
const $ = id => document.getElementById(id), TEST = new URLSearchParams(location.search).has('test');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);

// ---------- состояние ----------
const st = { x:START, speed:14, v:14, weather:'auto', sky:'auto', lens:true, stats:true, rate:1, hour:9, flood:false, seed:1+Math.random()*1e6|0, yaw:.75, pitch:.58, dist:84, orbit:!calm, stop:0, stopped:false, done:false };
const WEATHER = { // тень облаков, хмурость, дождь, снег, туман, мокро, снежный покров, пыль, ветер
  clear:{c:.35,o:0,r:0,s:0,f:0,w:0,k:0,d:0,g:.4}, clouds:{c:.85,o:.12,r:0,s:0,f:.05,w:0,k:0,d:0,g:1}, rain:{c:.5,o:.72,r:.6,s:0,f:.42,w:1,k:0,d:0,g:1.4},
  storm:{c:.6,o:1,r:1,s:0,f:.5,w:1,k:0,d:0,g:3}, snow:{c:.4,o:.45,r:0,s:1,f:.35,w:0,k:.9,d:0,g:.9}, fog:{c:.3,o:.55,r:0,s:0,f:1,w:.35,k:0,d:0,g:.2}, dust:{c:.3,o:.4,r:0,s:0,f:.72,w:0,k:0,d:1,g:3},
  // b радуга, l листья, m метель. Небо (z закат, a сияние, e звездопад) от погоды не зависит, оно считается по часам ниже
  rainbow:{c:.45,o:.12,r:.38,s:0,f:.05,w:1,k:0,d:0,g:.7,b:1},
  // p пышные рваные облака, y барашки, q полосы дождя вдали, i низкий туман, t сухая гроза
  broken:{c:.8,o:0,r:0,s:0,f:0,w:0,k:0,d:0,g:.9,p:1}, mackerel:{c:.4,o:0,r:0,s:0,f:0,w:0,k:0,d:0,g:.5,y:1}, farrain:{c:.9,o:.28,r:0,s:0,f:.03,w:.25,k:0,d:0,g:1.6,p:.9,q:1}, mist:{c:.3,o:.06,r:0,s:0,f:.06,w:.2,k:0,d:0,g:.15,i:1}, overcast:{c:.3,o:.82,r:0,s:0,f:.18,w:0,k:0,d:0,g:.8},
  drizzle:{c:.4,o:.55,r:.22,s:0,f:.3,w:.7,k:0,d:0,g:.5}, sunsnow:{c:.45,o:.05,r:0,s:.45,f:.05,w:0,k:.85,d:0,g:.4,y:.5}, heat:{c:.85,o:.3,r:0,s:0,f:.08,w:0,k:0,d:0,g:1.8,p:1,t:1}, leaves:{c:.6,o:.05,r:0,s:0,f:.05,w:0,k:0,d:0,g:2.2,l:1}, blizzard:{c:.3,o:.7,r:0,s:1,f:.8,w:0,k:1,d:0,g:3.6,m:1},
  // жёсткая погода: x глухой туман, u ураган, v ливень стеной
  murk:{c:.2,o:.7,r:0,s:0,f:1,w:.45,k:0,d:0,g:.15,x:1}, hurricane:{c:.5,o:1,r:1,s:0,f:.62,w:1,k:0,d:0,g:4.2,u:1}, deluge:{c:.4,o:.92,r:1,s:0,f:.8,w:1,k:0,d:0,g:1.6,v:1} };
for(const k in WEATHER) WEATHER[k]={b:0,l:0,m:0,p:0,y:0,q:0,i:0,t:0,x:0,u:0,v:0,...WEATHER[k]};
const wx = {...WEATHER.rain,z:0,a:0,e:0};
// какие новые небеса добавить каждому биому к его собственной погоде

// ---------- рендер ----------
const renderer = new THREE.WebGLRenderer({canvas:$('view'),antialias:false,stencil:false,powerPreference:'high-performance',preserveDrawingBuffer:TEST});
renderer.outputColorSpace=THREE.LinearSRGBColorSpace; renderer.autoClear=false; renderer.info.autoReset=false;
const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(34,1,1,1400);
const rt=new THREE.WebGLRenderTarget(4,4,{stencilBuffer:false,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthTexture:new THREE.DepthTexture(4,4,THREE.UnsignedIntType)});
const tex=(t,rep=1)=>{ if(rep) t.wrapS=t.wrapT=THREE.RepeatWrapping; t.generateMipmaps=true; t.minFilter=THREE.LinearMipmapLinearFilter; t.magFilter=THREE.LinearFilter; t.anisotropy=4; t.needsUpdate=true; return t; };
const u=v=>({value:v});
const NT=84, NS=124;     // клубов дыма: от паровоза и всего
const U={ uTime:u(0),uCloud:u(0),uWet:u(0),uPud:u(0),uSnow:u(0),uNight:u(0),uFogK:u(.007),uCamD:u(50),uFlash:u(0),uBolt:u(new THREE.Vector4()),uFlood:u(-500),uGust:u(1),uEdge:u(new THREE.Vector2(-1e5,1e5)),uWind:u(0),uOver:u(0), uDream:u(0),uClipY:u(-1e4),uRefl:u(0),tRefl:u(null),uRMat:u(new THREE.Matrix4()),uAur:u(0),uBow:u(0),uStar:u(0),uDa:u(V3()),uDb:u(V3()),uDc:u(V3()),uMoon:u(V3(0,0,1)),uBowD:u(V3(0,0,1)),
  uSun:u(V3(.5,.7,.4).normalize()),uSunP:u(V3(0,1,0)),uMoonP:u(V3(0,1,0)),uLum:u(V3(0,1,0)),uLumC:u(V3(1,1,1)),uLumI:u(1),uLow:u(0),uImpD:u(1e9),tImpC:u(null),tImpN:u(null),uPuffy:u(0),uMack:u(0),uShaft:u(0),uHill:u(0),uMist:u(0),uMurk:u(0),uPour:u(0),uGale:u(0),uHaunt:u(0),uZar:u(new THREE.Vector2()),uPh:u(new THREE.Vector2(-1,1)),uCity:u(0),uSunCol:u(V3()),uSky:u(V3()),uGnd:u(V3()),uFog:u(V3()),uTop:u(V3()),uCam:u(V3()),uLamp:u(V3()),uLampDir:u(V3(1,0,0)),uCloudOff:u(new THREE.Vector2()),
  uWake:u(0), uCars:u([V3(),V3(),V3(),V3(),V3()]), uCarD:u([V3(),V3(),V3(),V3(),V3()]), uBeam:u(V3(0,-1e4,0)), uBeamD:u(V3(1,0,0)), uNoise:u(tex(new THREE.DataTexture(A.noiseData(),256,256))), uBrush:u(tex(new THREE.CanvasTexture(A.brushTexture()))), uSM:u(null), uSMat:u(new THREE.Matrix4()), uPuff:u(Array.from({length:NS},()=>new THREE.Vector4(0,0,0,9))) };
const mat=(v,f,o={})=>new THREE.ShaderMaterial({uniforms:U,vertexShader:v,fragmentShader:f,...o});
const sm3=s=>s.replace('NSM',NS), DS={side:THREE.DoubleSide};
// прозрачное меняет цвет, но не силу контура (она лежит в альфа-канале): иначе свет фонаря возвращает контуры, спрятанные дымом
const glowMix={transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor}, overMix={...glowMix,blendDst:THREE.OneMinusSrcAlphaFactor};
const mTer=mat(G.terrainV,G.terrainF), mPla=mat(G.plantV,G.plantF,DS), mSol=mat(G.solidV,G.solidF,DS), mSolF=mat(G.solidV,G.solidF,{...DS,defines:{FADE:1}}), mWat=mat(G.waterV,G.waterF,DS);
const dTer=mat(G.terrainV,G.depthF,DS), dPla=mat(G.plantV,G.plantD,{...DS,defines:{CALM:1}}), dSol=mat(G.solidV,G.depthF,DS), dSmo=mat(sm3(G.smokeV),G.smokeD,DS);
// карта теней: сцена глазами солнца. Слой 1 виден только солнцу
const TOUCH=matchMedia('(pointer:coarse)').matches;
// уровни качества: дальность перехода деревьев в картинки, как часто обновлять тени и отражения. Телефон начинает со второго
const LEVELS=[{tree:118,sh:1,mir:1,far:120,ao:true,name:'полное'},{tree:84,sh:2,mir:2,far:90,ao:true,name:'облегчённое'},{tree:62,sh:3,mir:3,far:60,ao:false,name:'лёгкое'}]; let level=TOUCH?1:0;
const SMR=TOUCH?1536:2560, SR=TOUCH?165:210, smRT=new THREE.WebGLRenderTarget(SMR,SMR,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthTexture:new THREE.DepthTexture(SMR,SMR,THREE.UnsignedIntType)}), sunCam=new THREE.OrthographicCamera(-SR,SR,SR,-SR,1,700); sunCam.layers.set(1); U.uSM.value=smRT.depthTexture;
const mesh=(g,m,o=0,parent=scene)=>{ const q=new THREE.Mesh(g,m); q.frustumCulled=false; q.renderOrder=o; parent.add(q); return q; };
const caster=(g,m,parent=scene)=>{ const q=mesh(g,m,0,parent); q.layers.set(1); return q; };
const mSky=mat(G.skyV,G.skyF,{side:THREE.BackSide,depthWrite:false}); mesh(new THREE.SphereGeometry(1,32,20),mSky,1);

// ---------- участки мира ----------
const CH=60, BACK=7, FRONT=9, chunks=new Map();
const gGlow=mat(`attribute float sz; varying float vF; uniform float uCamD; uniform vec3 uCam; void main(){ vec4 p=vec4(mat3(viewMatrix)*(position-cameraPosition),1.); gl_Position=projectionMatrix*p; float d=max(0.,distance(position,uCam)-uCamD*.75); vF=exp(-d*.009); gl_PointSize=min(sz*900./-p.z*uPt,500.); }`.replace('attribute','uniform float uPt; attribute'),
  `uniform float uNight; varying float vF; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=pow(max(0.,1.-r),2.4)*.5+smoothstep(.13,.05,r)*.6; gl_FragColor=vec4(vec3(1.,.66,.3)*a*uNight*vF,1.); }`,glowMix); U.uPt=u(1);
// модели растений: одна геометрия на вид и вариант
const plants={}; function setPlant(t,list){ plants[t]=list.map(v=>{ const g=new THREE.InstancedBufferGeometry(), f=(a,k)=>new THREE.Float32BufferAttribute(a,k), n=v.p.length/3; g.setAttribute('position',f(v.p,3)); g.setAttribute('normal',f(v.n,3)); g.setAttribute('color',f(v.c,3)); g.setAttribute('k',f(v.k||new Float32Array(n*4),4)); g.setIndex(v.i||new THREE.BufferAttribute(quads(n/4),1)); return g; }); }
const stock=t=>setPlant(t,Array.from({length:A.variants(t)},(_,v)=>A.plantModel(t,v))); for(const t of A.KINDS) stock(t);
// съёмка деревьев в общую картинку для дальнего плана
const TREES=[...new Set(BIOMES.flatMap(b=>b.trees.map(t=>t[0])))], CELL=TOUCH?64:96, impSlot={}, impRT=()=>new THREE.WebGLRenderTarget(21*CELL,21*CELL,{stencilBuffer:false,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}), rtC=impRT(), rtN=impRT(); U.tImpC.value=rtC.texture; U.tImpN.value=rtN.texture;
const mImp=mat(G.impV,G.impF,DS), dImp=mat(G.impV,G.impD,{...DS,defines:{ORTHO:1}}), impQuad=new THREE.PlaneGeometry(2,2);
function bake(types){ const S=new THREE.Scene(), ms=[mat(G.plantV,G.bakeF,DS),mat(G.plantV,G.bakeF,{...DS,defines:{NRM:1}})], c=new THREE.OrthographicCamera(-1,1,1,-1,1,200), was=renderer.getClearColor(new THREE.Color()).clone(), wa=renderer.getClearAlpha(), D=U.uImpD.value; U.uImpD.value=1e9; renderer.setClearColor(0,0);
  for(const t of types) for(let v=0;v<plants[t].length;v++){ const src=plants[t][v], P=src.attributes.position, k=src.attributes.k; let R=.1,lo=0,hi=.1; for(let i=0;i<P.count;i++){ const e=k.getZ(i)>.5?Math.hypot(k.getX(i),k.getY(i)):0; R=Math.max(R,Math.hypot(P.getX(i),P.getZ(i))+e); hi=Math.max(hi,P.getY(i)+e); lo=Math.min(lo,P.getY(i)-e*.5); }
    const id=t+','+v, slot=(impSlot[id]??={n:Object.keys(impSlot).length*12}), s=Math.max(2*R,hi-lo)*1.03, y=(hi+lo)/2; slot.s=s; slot.y=y;
    const g=new THREE.InstancedBufferGeometry(); g.index=src.index; for(const a of ['position','normal','color','k']) g.setAttribute(a,src.attributes[a]); const I=(a,q)=>g.setAttribute(a,new THREE.InstancedBufferAttribute(new Float32Array(q),q.length)); I('iP',[0,0,0]); I('iS',[1,0,0,0]); I('iC',[1,1,1,0]); g.instanceCount=1; const m=new THREE.Mesh(g,ms[0]); m.frustumCulled=false; S.add(m);
    c.left=c.bottom=-s/2; c.right=c.top=s/2; c.updateProjectionMatrix(); for(let q=0;q<12;q++){ const a=(q%6)/6*Math.PI*2, e=q<6?.07:.45, n=slot.n+q, x=n%21*CELL, yy=(n/21|0)*CELL; c.position.set(Math.cos(a)*Math.cos(e)*90,y+Math.sin(e)*90,Math.sin(a)*Math.cos(e)*90); c.lookAt(0,y,0); for(const [w,T] of [rtC,rtN].entries()){ T.viewport.set(x,yy,CELL,CELL); T.scissor.set(x,yy,CELL,CELL); T.scissorTest=true; m.material=ms[w]; renderer.setRenderTarget(T); renderer.clear(); renderer.render(S,c); } } S.remove(m); }
  renderer.setRenderTarget(null); renderer.setClearColor(was,wa); U.uImpD.value=D; for(const m of ms) m.dispose(); }
bake(TREES);
// сетка земли: густая у путей, редкая вдали
const STEP=2, NX=CH/STEP+1, OFF=[0]; { let o=0; while(o<600){ o+=Math.max(1,landGap(o)); OFF.push(o); OFF.unshift(-o); } } const NZ=OFF.length;
const grid=(nx,nz)=>{ const a=[]; for(let i=0;i<nx-1;i++) for(let j=0;j<nz-1;j++){ const p=i*nz+j; a.push(p,p+1,p+nz,p+1,p+nz+1,p+nz); } return new THREE.Uint16BufferAttribute(a,1); }, gridIndex=grid(NX,NZ), LANE=[-240,-130,-55,55,130,240];
// редкая сетка для дальних участков: клетки 2×2 сливаются, по краям участка остаются все точки, чтобы не было щелей
const gridFar=(()=>{ const a=[], mid=(NZ-1)/2; let J=0; while(OFF[J+2]<=-24) J+=2; for(let j=0;j<NZ-1;){ const co=j+2<=J||j>=NZ-1-J; if(!co){ for(let i=0;i<NX-1;i++){ const p=i*NZ+j; a.push(p,p+1,p+NZ,p+1,p+NZ+1,p+NZ); } j++; continue; }
    for(let i=0;i<NX-1;i+=2){ const at=(u,v)=>(i+u)*NZ+j+v, ring=[[0,0]]; if(i===0) ring.push([0,1]); ring.push([0,2]); if(j+2===J) ring.push([1,2]); ring.push([2,2]); if(i+2===NX-1) ring.push([2,1]); ring.push([2,0]); if(j===NZ-1-J) ring.push([1,0]);
      if(ring.length===4) a.push(at(0,0),at(0,2),at(2,0),at(0,2),at(2,2),at(2,0)); else for(let k=0;k<ring.length;k++) a.push(at(1,1),at(...ring[k]),at(...ring[(k+1)%ring.length])); } j+=2; } return new THREE.Uint16BufferAttribute(a,1); })();

function* buildChunk(ci){
  const x0=ci*CH, r=rng(ci+11), grp=new THREE.Group(), cast=new THREE.Group(), B={}, TB=K.tmp;
  const S=solids(ci,CH), around=[ci-1,ci,ci+1].flatMap(i=>homesFor(i,CH)), lamps=[...S.lamps]; yield;
  for(const h of around) if(h.light&&!S.lamps.some(l=>l[0]===h.x&&l[2]===h.z)) lamps.push([h.x,h.y+2,h.z,h.light*5]);
  const glow=(x,z)=>{ let g=0; for(const l of lamps){ const q=(l[0]-x)**2+(l[2]-z)**2; if(q<900) g+=l[3]*.24*Math.exp(-q*.013); } return Math.min(g,1.98); };
  // ---- земля
  let water=false; const patch=function*(xs,off,lid){ const n=xs.length*off.length, F=k=>new Float32Array(n*k), pos=F(3),nor=F(3),cA=F(3),cB=F(3),cC=F(3),cR=F(3),mi=F(4),tY=F(2),wa=F(4); let k=0;
    // сетка высот с запасом в три столбца по краям: по ней срезаются тонкие каменные лезвия. Точка не может торчать над обоими соседями круче, чем на .75
    const nz=off.length, nx=xs.length, raw=lid?null:new Float32Array((nx+6)*nz); if(raw) for(let i=-3;i<nx+3;i++){ const x=xs[0]+i*STEP, pz=pathZ(x); for(let j=0;j<nz;j++) raw[(i+3)*nz+j]=height(x,pz+off[j],false); if(i%4===3) yield; }
    const blunt=(i,j)=>{ const q=(i+3)*nz+j, h=raw[q], ad=Math.abs(off[j]); if(ad<16) return h; let m=h; for(let s=1;s<4;s++) for(const [u,v] of [[s,0],[0,s],[s,s],[s,-s]]){ if(j-Math.abs(v)<0||j+Math.abs(v)>=nz) continue; const a=raw[q-u*nz-v], b=raw[q+u*nz+v], l=Math.hypot(u*STEP,v?(off[j+s]-off[j-s])/2:0); m=Math.min(m,Math.max(a,b)+.75*l); } return lerp(h,m,ss(16,30,ad)); };
    for(let i=0;i<xs.length;i++){ const x=xs[i], pz=pathZ(x), ty=trackY(x); for(let j=0;j<off.length;j++,k++){ const z=pz+off[j], top=lid||Math.abs(off[j])>3.6, h=raw?blunt(i,j):height(x,z,lid), e=1; let dx=height(x+e,z,top)-height(x-e,z,top), dz=height(x,z+e,top)-height(x,z-e,top); if(raw&&raw[(i+3)*nz+j]-h>.3&&j&&j<nz-1){ const q=(i+3)*nz+j; dx=(raw[q+nz]-raw[q-nz])/STEP; dz=(raw[q+1]-raw[q-1])/(off[j+1]-off[j-1])*2; } const l=Math.hypot(dx,2*e,dz);
        pos.set([x,h,z],k*3); nor.set([-dx/l,2*e/l,-dz/l],k*3); biomeAt(x,z,B); for(let c=0;c<3;c++){ cA[k*3+c]=lerp(B.A.a[c],B.B.a[c],B.t); cB[k*3+c]=lerp(B.A.b[c],B.B.b[c],B.t); cC[k*3+c]=lerp(B.A.c[c],B.B.c[c],B.t); cR[k*3+c]=lerp(B.A.rock[c],B.B.rock[c],B.t); }
        const g=lamps.length?glow(x,z):0, port=K.near(x).some(f=>f.t==='port'&&Math.abs(x-f.x)<f.L+6&&off[j]*f.s-f.D>7&&off[j]*f.s-f.D<29.5); let rd=port?1:0; for(const f of K.near(x)) if(f.t==='road'&&!(f.sea&&off[j]*f.sea<-34)){ const e=Math.abs(x-K.roadX(f,z)); if(e<9) rd=e/9-1; } mi.set([B.snow,rd,off[j],g],k*4); tY[k*2]=ty; tY[k*2+1]=K.sideDist(x,z); const wl=K.waterAt(x,z,B.water), vl=K.valeAt(x,z,60); wa.set(vl?[wl,Math.abs(off[j])<14&&h<wl?Math.min(h,wl-1.3):h,ty,g+10]:[wl,h,ty,g],k*4); /* +10: тихая вода долины, без волн и прибоя */ if(h<wl+.5) water=true; } if(i%4===3) yield; }
    const g=new THREE.BufferGeometry(); for(const [q,a,s] of [['position',pos,3],['normal',nor,3],['cA',cA,3],['cB',cB,3],['cC',cC,3],['cR',cR,3],['misc',mi,4],['tY',tY,2]]) g.setAttribute(q,new THREE.BufferAttribute(a,s)); return {g,wa}; };
  const land=yield* patch(Array.from({length:NX},(_,i)=>x0+i*STEP),OFF,false), g=land.g, geos=[]; g.setIndex(gridIndex); g.computeBoundingSphere(); mesh(g,mTer,0,grp); caster(g,dTer,cast);
  // крыша тоннеля поверх выемки с рельсами
  const tun=[x0+.01,x0+30,x0+CH-.01].map(x=>K.near(x).find(f=>f.t==='tunnel'&&f.x+f.L>x0&&f.x-f.L<x0+CH)).find(Boolean); if(tun){ const a=Math.max(x0,tun.x-tun.L), b=Math.min(x0+CH,tun.x+tun.L), n=Math.max(2,Math.ceil((b-a)/2)+1), off=[-7,-5.6,-4.2,-2.8,-1.4,0,1.4,2.8,4.2,5.6,7], l=yield* patch(Array.from({length:n},(_,i)=>clamp(lerp(a,b,i/(n-1)),tun.x-tun.L+.01,tun.x+tun.L-.01)),off,true); l.g.setIndex(grid(n,off.length)); mesh(l.g,mTer,0,grp); caster(l.g,dTer,cast); geos.push(l.g); }
  let w=null; if(water||st.flood){ w=new THREE.BufferGeometry(); w.setIndex(gridIndex); w.setAttribute('position',g.attributes.position); w.setAttribute('wa',new THREE.BufferAttribute(land.wa,4)); mesh(w,mWat,2,grp); } yield;
  // ---- растения и камни
  const obs=new Map(), block=(x,z,q)=>{ const k=Math.floor(x/8)+','+Math.floor(z/8); (obs.get(k)||obs.set(k,[]).get(k)).push(x,z,q); }; // что звери обходят
  const bag=new Map(), col=[1,1,1], small=[], trees=[], far={P:[],S:[],C:[],T:[]};
  const pick=l=>{ let s=0; for(const t of l) s+=t[1]; s*=r(); for(const t of l) if((s-=t[1])<=0) return t; return l[0]; };
  // высота нарисованной земли: растения стоят на треугольниках сетки, а не на точной формуле, иначе у обрывов они висят в воздухе
  const lp=g.attributes.position.array; let tilt=0; const onLand=(x,z)=>{ const u0=clamp((x-x0)/STEP,0,NX-1.001), i=Math.floor(u0), u=u0-i, o=z-pathZ(x); let a=0, b=NZ-1; while(b-a>1){ const m=(a+b)>>1; if(OFF[m]<=o) a=m; else b=m; } const v=clamp((o-OFF[a])/(OFF[a+1]-OFF[a])), Y=(p,q)=>lp[((i+p)*NZ+a+q)*3+1], A=Y(0,0), B=Y(0,1), C=Y(1,0), D=Y(1,1); tilt=(Math.max(A,B,C,D)-Math.min(A,B,C,D))/Math.hypot(STEP,OFF[a+1]-OFF[a]); return u+v<=1?A+u*(C-A)+v*(B-A):D+(1-u)*(B-D)+(1-v)*(C-D); };
  const plant=(x,z,t,big)=>{ const d=z-pathZ(x), ad=Math.abs(d); if(ad<(big?6:3.2)||Math.abs(K.sideDist(x,z))<(big?5.5:3)) return; const h=tunnelAt(x,2)&&ad<16?height(x,z,true):onLand(x,z); if(!(tunnelAt(x,2)&&ad<16)&&tilt>(big?1.15:1.35)) return; if(h<K.waterAt(x,z,TB.water)+(t===T.reed?-.5:.3)&&!(big&&ad>9&&r()<.10&&K.valeAt(x,z))) return; /* в затопленной долине из воды стоят редкие деревья */ if(big&&h-trackY(x)>52) return; if(big&&Math.abs(height(x+1.5,z,true)-height(x-1.5,z,true))>4) return;
    for(const q of around) if(Math.hypot(q.x-x,q.z-z)<q.rad*(big?1.1:.85)) return; if(big) for(const q of around) if(q.rad===23&&Math.abs(q.x-x)<24+Math.abs(z-q.z)*.35&&(z-K.pathZ(x))*(q.z-z)>0&&Math.sin(x*7.3+z*3.1)<.8) return; /* просека к заводу */ for(const f of K.near(x)) if((f.t==='yard'&&big&&Math.abs(x-f.x)<f.L+4&&ad<(Math.abs(x-f.x)<78?84:38))||(f.t==='dam'&&Math.abs(x-f.x)<f.L+40&&d*f.s<9&&d*f.s>-37)||(f.t==='aqua'&&Math.abs(x-f.x)<(big?6:2.6))||(f.t==='fall'&&((d*f.s>40&&Math.abs(x-f.x)<f.ww*.5+2)||(big&&Math.abs(x-f.x)<44&&d*f.s>4&&d*f.s<68)))||(f.t==='port'&&Math.abs(x-f.x)<f.L+4&&d*f.s-f.D>3)||(f.t==='road'&&Math.abs(x-K.roadX(f,z))<(big?6:3.3))) return; if(big&&Math.abs(x-STATION)<36&&Math.abs(d-10)<17) return; if(big) for(const q of around) if(q.kind==='plane'&&Math.abs(x-q.x)<26&&d*(q.z-K.pathZ(q.x))>0&&ad<Math.abs(q.z-K.pathZ(q.x))+16&&Math.sin(x*7.3+z*3.1)<.86) return; /* самолёт виден с поезда */
    if(t===T.grass){ const q=r()<.5?(B.t<.5?B.A.c:B.B.c):(B.t<.5?B.A.b:B.B.b), k=.95+r()*.3; col[0]=q[0]*k; col[1]=q[1]*k; col[2]=q[2]*k; } else { const k=.9+r()*.2; col[0]=k*(1+r()*.08); col[1]=k; col[2]=k*(1-r()*.08); }
    if(big) block(x,z,t===T.spruce||t===T.spruceSnow||t===T.larch?1.9:1.1); else if(t===T.rock||t===T.rockSnow) block(x,z,1.2); const v=t===T.tulip?Math.floor(z/5+400)%5:r()*plants[t].length|0, id=t+','+(v%plants[t].length)+(big?',1,'+(d<-130?0:d<-55?1:d<55?2:d<130?3:4):',0'); let q=bag.get(id); if(!q) bag.set(id,q={P:[],S:[],C:[]}); q.P.push(x,h-.04,z); q.S.push(big?.86+r()*.3:.9+r()*.35,(r()*4|0)+(big?0:8),t===T.rock||t===T.rockSnow?0:1,t===T.tulip?0:r()*6); q.C.push(col[0],col[1],col[2],lamps.length?glow(x,z):0); };
  const n1=CH*9.5; for(let i=0;i<n1;i++){ const x=x0+r()*CH, o=(r()*2-1)*225, z=pathZ(x)+o; biomeAt(x,z,B); const grove=ss(-.28,.3,K.fbm(x*.02+7,z*.02)+B.dens*.45-.1); if(r()>B.dens*lerp(.3,1.3,grove)) continue; plant(x,z,pick((r()<B.t?B.B:B.A).trees)[0],1); if(i%60===0) yield; }
  for(let i=0;i<CH*27;i++){ const x=x0+r()*CH, q=r(), o=(r()<.5?-1:1)*(3.4+q*Math.sqrt(q)*170), z=pathZ(x)+o; if(r()<ss(70,172,Math.abs(o)+(r()-.5)*30)) continue; biomeAt(x,z,B); if(r()>B.udens) continue; const s=(r()<B.t?B.B:B.A).small, big=r()<.3; plant(x,z,big?pick(s)[0]:s.some(q=>q[0]===T.grass)?((r()<B.t?B.B:B.A).bloom&&r()<.6*(1-ss(.15,.6,B.snow))?(r()<B.t?B.B.bloom:B.A.bloom)??T.grass:B.snow<.2&&r()<.16?A.FLOWERS:T.grass):pick(s)[0],0); if(i%80===0) yield; }
  biomeAt(x0+30,pathZ(x0+30),B); if(B.polder>.6) for(const s of [-1,1]) if(r()<.6) for(let o=21;o<51;o+=2){ for(let x=x0+4;x<x0+CH-4;x+=2) plant(x,pathZ(x)+s*o,T.tulip,0); yield; }
  for(const [id,q] of bag){ const [t,v,bg,band]=id.split(','), src=plants[t][v], ig=new THREE.InstancedBufferGeometry(); ig.index=src.index; for(const k of ['position','normal','color','k']) ig.setAttribute(k,src.attributes[k]); const I=(k,a,s)=>ig.setAttribute(k,new THREE.InstancedBufferAttribute(new Float32Array(a),s)); I('iP',q.P,3); I('iS',q.S,4); I('iC',q.C,4); ig.instanceCount=q.P.length/3; { const m=mesh(ig,mPla,0,grp); const cs=caster(ig,dPla,cast); if(bg==='0') small.push(m); else { trees.push({m,cs,a:LANE[band],b:LANE[+band+1]}); const f=impSlot[t+','+v]; for(const k of 'PSC') for(const e of q[k]) far[k].push(e); for(let i=0;i<q.P.length;i+=3) far.T.push(f.n,f.s,f.y); } } geos.push(ig); } yield;
  let imp=null; if(far.P.length){ const ig=new THREE.InstancedBufferGeometry(); ig.index=impQuad.index; ig.setAttribute('position',impQuad.attributes.position); for(const [k,a,n] of [['iP','P',3],['iS','S',4],['iC','C',4],['iT','T',3]]) ig.setAttribute(k,new THREE.InstancedBufferAttribute(new Float32Array(far[a]),n)); ig.instanceCount=far.P.length/3; imp=mesh(ig,mImp,0,grp); caster(ig,dImp,cast); geos.push(ig); }
  mesh(S.geometry,mSolF,0,grp); caster(S.geometry,dSol,cast);
  if(S.lamps.length){ const pg=new THREE.BufferGeometry(); pg.setAttribute('position',new THREE.Float32BufferAttribute(S.lamps.flatMap(l=>[l[0],l[1],l[2]]),3)); pg.setAttribute('sz',new THREE.Float32BufferAttribute(S.lamps.map(l=>l[3]*1.1),1)); const p=new THREE.Points(pg,gGlow); p.frustumCulled=false; p.renderOrder=5; grp.add(p); }
  const sp=S.spin.map(s=>{ const h=new THREE.Group(), h2=new THREE.Group(); for(const q of [h,h2]){ q.position.set(s.x,s.y,s.z); q.rotation.y=s.ry; } const G2=s.k?rotG:sailG, m=mesh(G2,mSolF,0,h), m2=caster(G2,dSol,h2); grp.add(h); cast.add(h2); return [m,m2,s.k?.75:.4]; });
  { let w=null; try{ w=falls(ci,CH); }catch(e){ console.error(e); } const P=[], k=[], s=[]; if(w){ w.g.computeBoundingSphere(); mesh(w.g,mFall,0,grp); geos.push(w.g); for(const m of w.mist){ P.push(m[0],m[1],m[2]); k.push(m[3],m[4],m[5],0); s.push(m[6]); } }
    for(const q of S.wreck) for(let i=0;i<70;i++){ P.push(...q); k.push(i/70+q[0]*.01%1,2.8,82,0); s.push(3.7); } // дым над самолётом виден издалека
    if(P.length){ const pg=new THREE.BufferGeometry(); pg.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); pg.setAttribute('pk',new THREE.Float32BufferAttribute(k,4)); pg.setAttribute('ps',new THREE.Float32BufferAttribute(s,1)); const p=new THREE.Points(pg,mPlume); p.frustumCulled=false; p.renderOrder=1; grp.add(p); } } yield;
  if(S.wires.length){ const wg=new THREE.BufferGeometry(); wg.setAttribute('position',new THREE.Float32BufferAttribute(S.wires,3)); const l=new THREE.LineSegments(wg,mWire); l.frustumCulled=false; grp.add(l); geos.push(wg); }
  const beams=S.beams.map(q=>{ const h=new THREE.Group(); h.position.set(...q); mesh(beamG,mBeam,3,h); grp.add(h); return {h,q}; });
  const gates=S.gates.map(q=>{ const h=new THREE.Group(), h2=new THREE.Group(); for(const o of [h,h2]){ o.position.set(q.x,q.y,q.z); o.rotation.order='YXZ'; o.rotation.y=q.ry; o.rotation.z=1.35; } mesh(gateG,mSol,0,h); caster(gateG,dSol,h2); grp.add(h); cast.add(h2); const L=[-1,1].map(k=>{ const p=mesh(redG,mSol,0,grp); p.position.set(q.lx+k*.28,q.ly,q.lz); return p; }); return {h,h2,L,fx:q.fx,a:1.35}; });
  for(const q of homesFor(ci,CH)) if(q.kind!=='farsky') block(q.x,q.z,Math.min(q.rad*.8,13));
  scene.add(grp,cast); return {wires:S.wires,obs,small,trees,imp,x0,zm:pathZ(x0+30),beams,gates,grp,cast,g,w,geos,sg:S.geometry,sp,smoke:S.smoke,ci,box:new THREE.Sphere(g.boundingSphere.center,g.boundingSphere.radius)};
}
const mFall=mat(G.fallV,G.fallF,DS), mPlume=mat(G.plumeV,G.plumeF); const mWire=mat(G.wireV,G.wireF), mBeam=mat(G.beamV,G.beamF,{...glowMix,side:THREE.DoubleSide}), beamG=(()=>{ const L=150, a=new THREE.CylinderGeometry(.5,9,L,14,1,true); a.translate(0,-L/2,0); a.rotateZ(1.5708-.03); return a; })(), gateG=gateArm(), redG=(()=>{ const b=new Builder(); b.box(0,-.17,0,.36,.36,.36,'#ff5a3c',3); return b.geometry(); })(), sailG=sails(), rotG=rotor(), run=it=>{ let q; do q=it.next(); while(!q.done); return q.value; };
function drop(c){ scene.remove(c.grp,c.cast); c.g.dispose(); c.w?.dispose(); for(const g of c.geos) g.dispose(); c.sg.dispose(); c.grp.traverse(o=>{ if(o.isPoints) o.geometry.dispose(); }); }
let job=null;
// докуда мир уже построен: шейдеры прячут всё, что ближе к краю
function edge(){ const c=Math.floor(st.x/CH); let a=c,b=c; while(chunks.has(a-1)) a--; while(chunks.has(b+1)) b++; const e=U.uEdge.value; e.x=Math.max(a*CH,st.x-BACK*CH); e.y=Math.min((b+1)*CH,st.x+FRONT*CH); for(const [k,v] of chunks) for(const m of v.small) m.near=Math.abs(k-c)<6; }
function stream(all){ const c=Math.floor(st.x/CH); for(const [k,v] of chunks) if(k<c-BACK-1||k>c+FRONT+1){ drop(v); chunks.delete(k); } if(all) job=null;
  const next=()=>{ for(let d=0;d<=FRONT;d++) for(const k of [c+d,c-d]) if(k>=c-BACK&&!chunks.has(k)) return k; return null; };
  if(all){ for(let k;(k=next())!==null;) chunks.set(k,run(buildChunk(k))); return; }
  const t=performance.now(); if(!job){ const k=next(); if(k===null) return; job={k,it:buildChunk(k)}; } while(performance.now()-t<4.5){ const q=job.it.next(); if(q.done){ if(job.k<c-BACK-1) drop(q.value); else chunks.set(job.k,q.value); job=null; break; } } }
function clearWorld(){ for(const v of chunks.values()) drop(v); chunks.clear(); job=null; forget(); }

// ---------- поезд ----------
const parts=trainParts(), train=[], solid=(g,p=scene)=>{ const h=new THREE.Group(); mesh(g,mSol,0,h); caster(g,dSol,h); p.add(h); return h; };
{ let at=0; for(const p of parts){ train.push({o:solid(p.g),d:at+p.len/2,len:p.len}); at+=p.len; } }
// стёкла: отражают мир у путей. Цвета земли и леса берём у места, где едет поезд
for(const [k,v] of [['uRefG',V3()],['uRefT',V3()],['uRefD',.3]]) U[k]=u(v); { const m=mat(G.glassV,G.glassF,{...overMix,side:THREE.DoubleSide}); for(const i of [0,2,3]) mesh(glassGeo(i),m,2,train[i].o); }
const mirB={}, SNOWY=[.87,.90,.95]; function paneWorld(){ const b=biomeAt(st.x,pathZ(st.x),mirB); for(const [n,k,w] of [['uRefG','b',.8],['uRefT','c',.55]]) U[n].value.set(...[0,1,2].map(i=>lerp(lerp(b.A[k][i],b.B[k][i],b.t),SNOWY[i],clamp(b.snow)*w))); U.uRefD.value=clamp(b.dens*1.5); }
// колёса и рычаги: левая и правая сторона сдвинуты на четверть оборота
// лучи фары и окон в тумане и ливне
U.uRay=u(0); const ray=new THREE.Group(); ray.visible=false; { const m=mat(G.rayV,G.rayF,{...glowMix,side:THREE.DoubleSide}), L=78, a=new THREE.CylinderGeometry(.28,9.5,L,20,1,true); a.translate(0,-L/2,0); a.rotateZ(1.5708-.045); a.setAttribute('k',new THREE.BufferAttribute(new Float32Array(a.attributes.position.count),1)); { const q=a.attributes.uv; for(let i=0;i<q.count;i++) q.setY(i,1-q.getY(i)); } const b=a.clone(); b.scale(1,.45,.45); for(const g of [a,b]) mesh(g,m,4,ray).position.set(LOCO.lamp[0]+.2,LOCO.lamp[1]+.25,0);
  const P=[],N=[],T=[],K=[]; for(const s of [-1,1]) for(let w=-3;w<=3;w++){ const x=w*1.3, V=[[x-.42,2.75,s*1.5,0,0],[x+.42,2.75,s*1.5,1,0],[x+.95,.9,s*8.2,1,1],[x-.95,.9,s*8.2,0,1]]; for(const i of [0,1,2,0,2,3]){ const v=V[i]; P.push(v[0],v[1],v[2]); N.push(0,1,0); T.push(v[3],v[4]); K.push(1); } }
  const g=new THREE.BufferGeometry(); for(const [n,q,c] of [['position',P,3],['normal',N,3],['uv',T,2],['k',K,1]]) g.setAttribute(n,new THREE.Float32BufferAttribute(q,c)); ray.cars=[2,3].map(i=>mesh(g,m,4,train[i].o)); train[0].o.add(ray); }
const drive=[1,-1].map(s=>{ const o=train[0].o, w=wheel(s), r=rods(s); return { ph:s>0?0:-Math.PI/2, wheels:LOCO.wheels.map(x=>{ const m=mesh(w,mSol,0,o); m.position.set(x,LOCO.R+.02,0); return m; }), side:mesh(r.side,mSol,0,o), main:mesh(r.main,mSol,0,o), piston:mesh(r.piston,mSol,0,o) }; }); let turn=0;
function motion(dt){ turn-=st.v*dt/LOCO.R; const y0=LOCO.R+.02, k=LOCO.crank; for(const d of drive){ const a=turn+d.ph, cx=Math.cos(a)*k, cy=Math.sin(a)*k, px=LOCO.wheels[2]+cx, py=y0+cy, hy=.98, dx=Math.sqrt(LOCO.rod**2-(hy-py)**2); for(const w of d.wheels) w.rotation.z=a; d.side.position.set(cx,y0+cy,0); d.main.position.set(px,py,0); d.main.rotation.z=Math.atan2(hy-py,dx); d.piston.position.set(px+dx,hy,0); } }
const lampG=new THREE.BufferGeometry(); lampG.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,0,0,0],3)); lampG.setAttribute('sz',new THREE.Float32BufferAttribute([9,5],1)); { const p=new THREE.Points(lampG,gGlow); p.frustumCulled=false; p.renderOrder=5; scene.add(p); }
const back=(x,d)=>{ for(let i=0;i<4;i++) x-=d/4*Math.cos(Math.atan(pathD(x))); return x; };
function placeTrain(){ paneWorld(); for(const [i,t] of train.entries()){ const h=t.len*.34, a=back(st.x,t.d-h), b=back(st.x,t.d+h), ya=trackY(a), yb=trackY(b), za=pathZ(a), zb=pathZ(b);
    t.o.position.set((a+b)/2,(ya+yb)/2+.02,(za+zb)/2); t.o.rotation.set(0,-Math.atan2(za-zb,a-b),Math.atan2(ya-yb,Math.hypot(a-b,za-zb)),'YXZ'); t.o.updateMatrixWorld(); U.uCars.value[i].copy(t.o.position).y+=2; { const c=Math.hypot(a-b,za-zb); U.uCarD.value[i].set((a-b)/c,(za-zb)/c,noseTo(i)); } } U.uCars.value[4].copy(U.uCars.value[3]);
  const L=train[0].o; U.uLamp.value.set(LOCO.lamp[0]+.2,LOCO.lamp[1]+.25,0).applyMatrix4(L.matrixWorld); U.uLampDir.value.set(1,-.2,0).transformDirection(L.matrixWorld); const p=lampG.attributes.position; p.setXYZ(0,...U.uLamp.value); const q=V3(-5.1,3.5,0).applyMatrix4(L.matrixWorld); p.setXYZ(1,...q); p.needsUpdate=true; }

// ---------- дым: круглые клубы ----------
let steam; const puffs=U.uPuff.value, vel=Array.from({length:NS},()=>V3());
{ const g=new THREE.InstancedBufferGeometry(), b=new THREE.IcosahedronGeometry(1,3), a=[],q=[]; g.setAttribute('position',b.attributes.position); g.instanceCount=NS*3;
  for(let i=0;i<NS;i++) for(const v of [[0,0,0,0],[.95,.12,.25,.6],[-.75,.3,-.55,.9]]){ a.push(...v); q.push(i); }
  g.setAttribute('iA',new THREE.InstancedBufferAttribute(new Float32Array(a),4)); g.setAttribute('iQ',new THREE.InstancedBufferAttribute(new Float32Array(q),1)); caster(g,dSmo);
  const pg=new THREE.PlaneGeometry(1,1), bill=n=>{ const g=new THREE.InstancedBufferGeometry(); g.index=pg.index; g.setAttribute('position',pg.attributes.position); const q=[], k=[]; for(let i=0;i<NS;i++) for(let j=0;j<n;j++){ q.push(i); k.push(j); } g.setAttribute('iQ',new THREE.InstancedBufferAttribute(new Float32Array(q),1)); g.setAttribute('iB',new THREE.InstancedBufferAttribute(new Float32Array(k),1)); g.instanceCount=q.length; return g; };
  const airy=mat(sm3(G.steamV),G.steamF,{transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor});
  steam=mesh(bill(3),airy,4); }
// прозрачные клубы рисуются от дальних к ближним: ближний всегда поверх. Большой клуб толще, поэтому его передняя стенка ближе к камере.
// Порядок меняется только при заметной разнице, чтобы соседние клубы не перескакивали
const order=Array.from({length:NS},(_,i)=>i), deep=new Float32Array(NS);
function sortSmoke(c){ const a=steam.geometry.attributes.iQ, n=a.count/NS, e=c.matrixWorldInverse.elements; for(let i=0;i<NS;i++){ const p=puffs[i]; deep[i]=p.w>=1?1e6:-(e[2]*p.x+e[6]*p.y+e[10]*p.z+e[14])-(.43+2.4*(1-(1-p.w)**1.95))*.7; }
  for(let i=1;i<NS;i++){ const v=order[i]; let j=i; while(j&&deep[order[j-1]]<deep[v]-.12){ order[j]=order[j-1]; j--; } order[j]=v; } for(let i=0;i<NS;i++) for(let k=0;k<n;k++) a.array[i*n+k]=order[i]; a.needsUpdate=true; }
let puff=0, pi=0, si=0, sig=0; const vents=[], pp=V3(), pl=V3();
function emit(i,x,y,z,up,age=0){ puffs[i].set(x,y,z,age); vel[i].set((Math.random()-.5)*.7,up,(Math.random()-.5)*.7); }
function smoke(dt){
  for(let i=0;i<NS;i++){ const p=puffs[i]; if(p.w>=1) continue; p.w+=dt/(i<NT?6.2:6.5); const v=vel[i]; p.x+=(v.x-.35*wx.g)*dt; p.y+=v.y*dt; p.z+=(v.z+.25*wx.g)*dt; v.y*=1-.34*dt; }
  // клубы ставятся вдоль пути трубы ровно, независимо от частоты кадров
  pp.set(LOCO.stack[0],LOCO.stack[1],0).applyMatrix4(train[0].o.matrixWorld); const rate=st.v<.3?1.3:Math.min(2.2+st.v*.56,13.4), was=puff; puff+=dt*rate; if(pl.distanceTo(pp)<12&&!tunnelAt(st.x-2.5,2)) for(let n=Math.floor(was)+1;n<=puff;n++){ const f=(n-was)/(puff-was), late=(1-f)*dt; emit(pi++%NT,lerp(pl.x,pp.x,f),lerp(pl.y,pp.y,f)+3.2*late,lerp(pl.z,pp.z,f),3.0+Math.random()*.7,late/6.2+1e-4); } puff%=1; pl.copy(pp);
  sig+=dt; if(sig>.28){ sig=0; vents.length=0; for(const c of chunks.values()) for(const s of c.smoke){ const d=Math.hypot(s[0]-foc.x,s[2]-foc.z); if(d<150) vents.push([d,s]); } vents.sort((a,b)=>a[0]-b[0]); const s=vents[si%Math.min(5,vents.length||1)]?.[1]; if(s) emit(NT+si%(NS-NT),s[0],s[1],s[2],1.5); si++; } }

// ---------- брызги из-под колёс ----------
const ND=1400, dp=new Float32Array(ND*3), dl=new Float32Array(ND*2), dv=new Float32Array(ND*3), dy=new Float32Array(ND), dg=new THREE.BufferGeometry(), nz=A.noiseData(); let di=0;
dg.setAttribute('position',new THREE.BufferAttribute(dp,3)); dg.setAttribute('l',new THREE.BufferAttribute(dl,2)); // l: остаток жизни и размер
const drops=new THREE.Points(dg,mat(`attribute vec2 l; uniform float uPt; varying float a; void main(){ a=l.x; vec4 v=vec4(mat3(viewMatrix)*(position-cameraPosition),1.); gl_Position=l.x>0.?projectionMatrix*v:vec4(2.,2.,2.,1.); gl_PointSize=max(1.,l.y*1600.*uPt/-v.z); }`,
  G.COMMON+`varying float a; void main(){ if(length(gl_PointCoord-.5)>.5||min(1.,a*2.2)<bayer4(gl_FragCoord.xy)) discard; gl_FragColor=vec4(mix(uFog,uSky,.4)*.8+uSunCol*.3+vec3(.05)*(1.-uNight*.5),0.); }`)); drops.frustumCulled=false; drops.renderOrder=3; scene.add(drops);
const nzAt=(x,z,c)=>{ x=x*256-.5; z=z*256-.5; const i=Math.floor(x), j=Math.floor(z), f=x-i, g=z-j, q=(a,b)=>nz[((b&255)*256+(a&255))*4+c]/255; return lerp(lerp(q(i,j),q(i+1,j),f),lerp(q(i,j+1),q(i+1,j+1),f),g); };
const puddle=(x,z)=>nzAt(x*.034+.3,z*.034+.3,0)+.25*nzAt(x*.13,z*.13,1)>1.06-U.uPud.value*.385; // та же формула, что рисует лужи на земле
const sp3=V3(), sf=V3(), noseTo=i=>{ let s=0; for(let k=0;k<i;k++) s+=train[k].len+.9; return s+train[i].len/2; }; // от носа поезда до середины вагона i
function splash(dt){ for(let i=0;i<ND;i++){ if(dl[i*2]<=0) continue; dl[i*2]-=dt; const k=i*3; dv[k+1]-=13*dt; dp[k]+=dv[k]*dt; dp[k+1]+=dv[k+1]*dt; dp[k+2]+=dv[k+2]*dt; if(dp[k+1]<dy[i]) dl[i*2]=0; }
  const vale=K.valeAt(st.x-15,pathZ(st.x-15)); U.uWake.value=vale?clamp(st.v/12):0;
  if((U.uPud.value>.3||vale)&&st.v>1.5&&!tunnelAt(st.x-20,24)) for(const [n,t] of train.entries()) for(const lx of [-t.len*.34,t.len*.34]) for(const s of [-1,1]){ sp3.set(lx,0,s*1.75).applyMatrix4(t.o.matrixWorld); const wet=vale&&trackY(sp3.x)-.35<vale.y; if(!wet&&(U.uPud.value<=.3||!puddle(sp3.x,sp3.z))) continue; const y=wet?vale.y:ground(sp3.x,sp3.z); if(Math.abs(y-trackY(sp3.x)+.35)>.6) continue;
    sf.set(0,0,s).transformDirection(t.o.matrixWorld); const e=Math.min(1.3,st.v/16), m=st.v*dt*(n||lx<0?3:11); for(let c=Math.floor(m+Math.random());c>0;c--){ const i=di++%ND, k=i*3, r=Math.random(), o=(1.2+Math.random()*3.4)*e, f=st.v*(.15+Math.random()*.3); dp[k]=sp3.x+(Math.random()-.5)*1.4; dp[k+1]=dy[i]=y+.05; dp[k+2]=sp3.z+(Math.random()-.5)*.4; dv[k]=sf.x*o+sf.z*s*f; dv[k+1]=(2.2+r*4.6)*e; dv[k+2]=sf.z*o-sf.x*s*f; dl[i*2]=.45+r*.5; dl[i*2+1]=Math.random()<.18?.13+Math.random()*.13:.05+Math.random()*.07; } }
  // нос паровоза режет воду: брызги веером в обе стороны
  if(vale&&st.v>1.5&&trackY(st.x)-.35<vale.y){ const t=train[0], e=Math.min(1.25,st.v/15); for(let c=Math.floor(st.v*dt*16+Math.random());c>0;c--){ const s=Math.random()<.5?-1:1, i=di++%ND, k=i*3, u=Math.random(), o=(2.2+Math.random()*3.2)*e, f=st.v*(.35+Math.random()*.4); sp3.set(t.len/2-.2-u*2.6,0,s*(.7+u*1.1)).applyMatrix4(t.o.matrixWorld); sf.set(0,0,s).transformDirection(t.o.matrixWorld); dp[k]=sp3.x; dp[k+1]=dy[i]=vale.y+.06; dp[k+2]=sp3.z; dv[k]=sf.x*o+sf.z*s*f; dv[k+1]=(1.6+Math.random()*3)*e; dv[k+2]=sf.z*o-sf.x*s*f; dl[i*2]=.4+Math.random()*.45; dl[i*2+1]=Math.random()<.25?.14+Math.random()*.14:.06+Math.random()*.08; } }
  drops.visible=U.uPud.value>.25||!!vale; if(drops.visible){ dg.attributes.position.needsUpdate=dg.attributes.l.needsUpdate=true; } }

// осадки: дождь, снег, пыль
const NP=5200, BOX=110, prec=(()=>{ const s=new Float32Array(NP*6), e=new Float32Array(NP*2), r=rng(2); for(let i=0;i<NP;i++){ const a=[r(),r(),r()]; s.set(a,i*6); s.set(a,i*6+3); e[i*2+1]=1; }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(s,3)); g.setAttribute('e',new THREE.BufferAttribute(e,1)); const sg=new THREE.BufferGeometry(); sg.setAttribute('position',new THREE.BufferAttribute(s.filter((_,i)=>i%6<3),3));
  const wrap=`uniform vec3 uFoc; uniform vec3 uVel; uniform float uTime; vec3 at(vec3 s){ return mod(s*${BOX}.+uVel*uTime-uFoc,${BOX}.)-${BOX/2}.+uFoc; }`;
  U.uFoc??=u(V3()); U.uAmt=u(0); const mk=(vel,col,k)=>{ const UU={...U,uVel:u(vel),uAmt:u(0),uCol:u(col)}; return {UU,line:(len)=>new THREE.LineSegments(g,new THREE.ShaderMaterial({uniforms:UU,...overMix,depthTest:false,vertexShader:wrap+`attribute float e; varying float a; void main(){ vec3 p=at(position)-uVel*e*${len}; a=1.-e*.7; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(p-cameraPosition),1.); }`,fragmentShader:`uniform vec3 uCol; uniform float uAmt; varying float a; void main(){ gl_FragColor=vec4(uCol,a*uAmt); }`})),
    pts:(q=1)=>new THREE.Points(sg,new THREE.ShaderMaterial({uniforms:UU,...overMix,depthTest:false,vertexShader:wrap+`uniform float uPt; void main(){ vec3 p=at(position); p.xz+=vec2(sin(uTime*1.3+position.x*40.),cos(uTime+position.z*40.))*.9; vec4 v=vec4(mat3(viewMatrix)*(p-cameraPosition),1.); gl_Position=projectionMatrix*v; gl_PointSize=clamp((.12+position.y*.16)*1600.*${q.toFixed(2)}*uPt/-v.z,1.,9.*uPt*${q.toFixed(2)}+1.); }`,fragmentShader:`uniform vec3 uCol; uniform float uAmt; void main(){ gl_FragColor=vec4(uCol,.9*uAmt); }`}))}; };
  const B=mk(V3(-58,-10,17),V3(.95,.96,1)), L=mk(V3(-10,-5,4),V3(.93,.60,.24)), R=mk(V3(-9,-62,6),V3(.75,.82,.95)), Q=mk(V3(-74,-46,27),V3(.72,.79,.92)), P=mk(V3(-13,-78,7),V3(.78,.84,.95)), J=mk(V3(-52,-6,19),V3(.36,.27,.17)), S=mk(V3(-4,-7.5,2.5),V3(.95,.96,1)), D=mk(V3(-46,-3,14),V3(.93,.72,.47)); const o={R:R.line('.026'),Q:Q.line('.034'),P:P.line('.05'),J:J.pts(.5),S:S.pts(),D:D.line('.05'),B:B.line('.03'),L:L.pts()}; for(const k in o){ o[k].frustumCulled=false; o[k].renderOrder=6; o[k].visible=false; } o.a={R:R.UU.uAmt,Q:Q.UU.uAmt,P:P.UU.uAmt,J:J.UU.uAmt,S:S.UU.uAmt,D:D.UU.uAmt,B:B.UU.uAmt,L:L.UU.uAmt}; return o; })();

// ---------- свет по часам ----------
const c3=(s,k=1)=>{ const n=parseInt(s,16); return [(n>>16)/255*k,(n>>8&255)/255*k,(n&255)/255*k]; };
//        час  верх неба       горизонт        солнце/луна       свет сверху     свет снизу
const SKY=[[0,c3('1f2158'),c3('4d4286'),c3('6676c8',.5),c3('565cb0'),c3('2e2e66')],[4.8,c3('24285e'),c3('6a4a86'),c3('6c6cb4',.42),c3('545098'),c3('2e2a58')],[6.6,c3('56679c'),c3('e8a08c'),c3('ffb087',.62),c3('807ca8'),c3('4a4260')],[9,c3('4f8fc0'),c3('cbdcdd'),c3('ffe6bc',.78),c3('849fb0'),c3('56604f')],[15,c3('4f95cc'),c3('d3e4e2'),c3('fff0d0',.82),c3('88a4b6'),c3('5a644e')],[17.6,c3('6a7fb4'),c3('f4bf86'),c3('ffb668',.88),c3('9088a0'),c3('5c4c50')],[19.4,c3('4a4484'),c3('e08a72'),c3('ff8a58',.62),c3('7a68a0'),c3('44365c')],[21,c3('2a2860'),c3('6e4a8a'),c3('7a68b8',.4),c3('544e9c'),c3('2e2a5a')],[24,c3('1f2158'),c3('4d4286'),c3('6676c8',.5),c3('565cb0'),c3('2e2e66')]];
const nightAt=h=>Math.max(1-ss(5,7.4,h),ss(17.2,19.8,h)), mix3=(o,a,b,t)=>o.set(lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t));
const g3=V3();
// палитры нереальных закатов: у горизонта, середина, верх, свет
const DREAM=[['ffa25e','e0527e','3a2470','ff9a62'],['ffd27a','f0705a','5a2c78','ffb060'],['ff8fa0','b04aa8','1f2468','ff8a86'],['ffc48a','d8608c','24407c','ffa078']].map(p=>p.map(q=>c3(q)));
const seaAt=x=>K.near(x).find(f=>f.t==='port'&&Math.abs(x-f.x)<f.O+20), mountAt=x=>K.near(x).find(f=>f.t==='mount'&&Math.abs(x-f.x)<f.L), side=()=>(seaAt(st.x-16)||mountAt(st.x))?.s||1;
const landNow={}; let sunSide=1, moonSide=-1;
const arc=(o,h,rise,len,top,s)=>{ const t=((h-rise)%24+24)%24, q=t<len?t/len*Math.PI:Math.PI*(1+(t-len)/(24-len)); return o.set(Math.cos(q)*.9,Math.sin(q)*top,(.40+.22*Math.max(0,Math.sin(q)))*s).normalize(); };
function light(){ const h=((st.hour%24)+24)%24; let i=0; while(SKY[i+1][0]<h) i++; const a=SKY[i],b=SKY[i+1],t=(h-a[0])/(b[0]-a[0]), N=nightAt(h), o=wx.o, day=1-N;
  mix3(U.uTop.value,a[1],b[1],t); mix3(U.uFog.value,a[2],b[2],t); mix3(U.uSunCol.value,a[3],b[3],t); mix3(U.uSky.value,a[4],b[4],t); mix3(U.uGnd.value,a[5],b[5],t);
  const gr=v=>{ const l=v.x*.3+v.y*.59+v.z*.11; return g3.set(l*.94,l,l*1.05); }; U.uFog.value.lerp(gr(U.uFog.value).multiplyScalar(.86),o*.75*(.35+.65*day)); U.uTop.value.lerp(g3.copy(U.uFog.value).multiplyScalar(.9),o*.92); U.uSunCol.value.multiplyScalar(1-o*.72); U.uSky.value.multiplyScalar(1-o*.1*day);
  if(wx.d>.01){ const k=wx.d*.72, l=.35+.65*day; U.uFog.value.lerp(g3.set(.86*l,.60*l,.40*l),k); U.uTop.value.lerp(g3.set(.70*l,.46*l,.34*l),k); U.uSky.value.lerp(g3.set(.66*l,.50*l,.42*l),k*.6); }
  // солнце встаёт впереди (восток), проходит дугой сбоку и садится позади; луна идёт следом ночью
  const S=U.uSunP.value, M=U.uMoonP.value; if(h>21||h<4.6) sunSide+=(side()-sunSide)*(Math.abs(side()-sunSide)>.01?1:0); if(h>8&&h<17) moonSide=-side(); arc(S,h,6.1,13.5,.86,sunSide); arc(M,h,18.8,11.4,.72,moonSide);
  const isDay=h>5.3&&h<20.3, hq=Math.round(h/.05)*.05; if(isDay) arc(U.uSun.value,hq,6.1,13.5,.86,sunSide); else arc(U.uSun.value,hq,18.8,11.4,.72,moonSide); { const v=U.uSun.value, y=Math.max(v.y,.32), k=Math.sqrt((1-y*y)/Math.max(1e-4,v.x*v.x+v.z*v.z)); v.set(v.x*k,y,v.z*k); }
  const dip=ss(0,.55,Math.min(Math.abs(h-20.3),Math.abs(h-5.3))); U.uSunCol.value.multiplyScalar(lerp(.15,1,dip));
  const lowS=1-ss(0,.38,S.y); U.uLum.value.copy(isDay?S:M); U.uLow.value=isDay?lowS:.4; U.uLumI.value=(isDay?ss(-.05,.06,S.y):ss(-.02,.12,M.y)*.42)*(1-o)*(1-.45*wx.f)*dip; U.uLumC.value.set(...(isDay?[1,lerp(.95,.62,lowS),lerp(.80,.32,lowS)]:[.72,.80,1]));
  { const d=Math.floor((st.hour+12)/24), T=[-1,-.55,-.1,.35,.6,.1,-.45][((d%7)+7)%7]; U.uPh.value.set(T,d%7<4?1:-1); }
  // под рваными облаками небо остаётся голубым даже на закате, а у горизонта бледно-жёлтым
  { const k=wx.p*(1-wx.o)*(1-N*.8)*(1-wx.z), e=k*(1-ss(.1,.6,S.y))*(isDay?1:0); U.uTop.value.lerp(g3.set(.45,.61,.88),e*.92); U.uFog.value.lerp(g3.set(.93,.87,.70),e*.85); U.uSky.value.lerp(g3.set(.60,.60,.76),e*.5); }
  U.uFog.value.lerp(U.uTop.value,.30*wx.q+.18*wx.t); // под тёмной тучей и дымка темнее
  U.uPuffy.value=wx.p; U.uMack.value=wx.y; U.uShaft.value=wx.q; U.uMist.value=wx.i;
  const cx=((st.x/W)%1+1)%1; const near=biomeAt(st.x,pathZ(st.x),landNow); U.uHill.value=near.hill; U.uCity.value=near.far*ss(0,.25,cx)*(1-ss(.75,1,cx));
  if(wx.z>.01){ const z=wx.z, p=DREAM[Math.floor(rng(here()*7+Math.floor(st.x/2200))()*DREAM.length)], q=(k,c,m=1)=>U[k].value.lerp(g3.fromArray(c).multiplyScalar(m),z); if(z<.05||!U.uDa.value.x){ U.uDa.value.fromArray(p[0]); U.uDb.value.fromArray(p[1]); U.uDc.value.fromArray(p[2]); }
    U.uFog.value.lerp(g3.copy(U.uDb.value).lerp(U.uDa.value,.3),z); U.uTop.value.lerp(U.uDc.value,z); q('uSunCol',p[3],.82); q('uSky',c3('8a6cb8')); q('uGnd',c3('4e3464')); U.uMoon.value.copy(S); U.uMoon.value.y+=.07; U.uMoon.value.normalize(); }
  U.uDream.value=wx.z; U.uAur.value=wx.a; U.uBow.value=wx.b*(1-N*.85); U.uStar.value=wx.e; U.uBowD.value.set(-S.x,-.12*Math.hypot(S.x,S.z),-S.z).normalize();
  U.uNight.value=clamp(Math.max(N,wx.z*.62)*(1-wx.z*.3)+o*.42*(1-wx.m*.5)+wx.f*.12+wx.x*.36+wx.u*.16); U.uCloud.value=wx.c*(1-o*.6); U.uOver.value=o; U.uWet.value=wx.w; U.uSnow.value=wx.k; U.uGust.value=wx.g;
  const him=ss(W*(K.HIGH-.1),W*(K.HIGH+.5),st.x); U.uFogK.value=lerp(.0040,.0112,wx.f)*(1-.35*him*(1-wx.f))*(1-.5*wx.z)*(1-.25*N*(1-wx.f))+wx.x*.030+wx.v*.007; U.uMurk.value=Math.max(wx.x,wx.v*.8,wx.f**3*.75); U.uPour.value=Math.max(wx.v,wx.u*.6); U.uGale.value=wx.u;
  { const dk=1-.30*wx.x*(1-N)-.22*wx.v-.50*wx.u; U.uFog.value.multiplyScalar(dk); U.uTop.value.multiplyScalar(dk); U.uSky.value.multiplyScalar(1-.12*wx.x-.30*wx.u); } { // проклятые места: зелёный туман у земли, сумрак, зелёная дымка вдали
    const q=haunt(st.x), l=lerp(.47,.32,U.uNight.value); U.uHaunt.value=q; if(q>.001){ U.uFog.value.lerp(g3.set(.52*l,1*l,.66*l),q*.70); U.uTop.value.lerp(g3.set(.12*l,.42*l,.34*l),q*.6); U.uSky.value.lerp(g3.set(.34,.60,.46).multiplyScalar(.5+l*.6),q*.5); U.uSunCol.value.multiplyScalar(1-.45*q); U.uMist.value=Math.max(U.uMist.value,q); U.uNight.value=Math.max(U.uNight.value,q*.42); } }
  U.uRay.value=clamp(Math.max(wx.x,wx.f*.42,wx.i*.35,wx.r*.4,wx.s*.3))*ss(.25,.6,U.uNight.value); ray.visible=ray.cars[0].visible=ray.cars[1].visible=U.uRay.value>.02; }

// ---------- камера и управление ----------
const foc=V3(), pan={yaw:st.yaw,pitch:st.pitch,dist:st.dist}; let lift=0;
function camera(dt){ if(st.orbit){ // облёт сам опускается к горизонту, когда в небе есть на что смотреть
    const sea=seaAt(st.x), D=(wx.z>.5?U.uMoon.value:wx.b>.5?U.uBowD.value:sea?g3.set(.5,0,sea.s):null), show=Math.max(wx.z,wx.b*.8,wx.a,wx.e), slow=1-Math.exp(-dt*.55);
    if(D){ const w=Math.atan2(-D.z,D.x)+Math.sin(U.uTime.value*.09)*.38; let e=w-st.yaw; e=Math.atan2(Math.sin(e),Math.cos(e)); st.yaw+=clamp(e*slow,-dt*.4,dt*.4); } else st.yaw+=dt*.045;
    st.pitch+=(lerp(.5+.1*Math.sin(U.uTime.value*.07),sea?.2:.13,Math.max(show,sea?.75:0))-st.pitch)*slow; } const k=1-Math.exp(-dt*9); pan.yaw+=(st.yaw-pan.yaw)*k; pan.pitch+=(st.pitch-pan.pitch)*k; pan.dist+=(st.dist-pan.dist)*k;
  const x=back(st.x,16); foc.set(x,trackY(x)+2.2,pathZ(x)); const c=Math.cos(pan.pitch)*pan.dist; cam.position.set(foc.x-Math.cos(pan.yaw)*c,foc.y+Math.sin(pan.pitch)*pan.dist,foc.z+Math.sin(pan.yaw)*c);
  let need=0; for(const f of [1,.8,.6,.42,.28]){ const X=lerp(foc.x,cam.position.x,f), Z=lerp(foc.z,cam.position.z,f), Y=lerp(foc.y,cam.position.y,f); need=Math.max(need,Math.min(70,(height(X,Z,!tunnelAt(foc.x,4)&&f<.9)+(f<.5?1.5:4)-Y)/f)); } for(const f of [.9,.7,.5]) for(const o of [-15,15]){ const X=lerp(foc.x,cam.position.x,f)+Math.sin(pan.yaw)*o*f, Z=lerp(foc.z,cam.position.z,f)+Math.cos(pan.yaw)*o*f, Y=lerp(foc.y,cam.position.y,f); need=Math.max(need,Math.min(60,(height(X,Z,true)-2-Y)/f)); } lift=lift<0?need:lift+(need-lift)*(1-Math.exp(-dt*4)); cam.position.y+=Math.max(0,lift); cam.lookAt(foc.x,foc.y+pan.dist*lerp(.17,.05,ss(.12,.42,pan.pitch)),foc.z); cam.updateMatrixWorld(); U.uCam.value.copy(cam.position); U.uCamD.value=cam.position.distanceTo(foc); U.uFoc.value.copy(foc).lerp(cam.position,.45); }
const V=$('view'), ptr=new Map(); let pinch=0, tap=null;
// короткое нажатие на поезд, а не перетаскивание камеры
function onTrain(x,y){ let hit=false; const q=V3(), at=(o,dx)=>{ q.set(dx,2,0).applyMatrix4(o.matrixWorld).project(cam); return [(q.x*.5+.5)*innerWidth,(.5-q.y*.5)*innerHeight,q.z]; }; for(const t of train){ const a=at(t.o,-t.len/2), b=at(t.o,t.len/2); if(a[2]>1||b[2]>1) continue; const ux=b[0]-a[0], uy=b[1]-a[1], k=clamp(((x-a[0])*ux+(y-a[1])*uy)/(ux*ux+uy*uy||1)), d=Math.hypot(x-a[0]-ux*k,y-a[1]-uy*k), r=Math.max(TOUCH?26:12,3.2*innerHeight/(2*Math.tan(cam.fov*Math.PI/360)*cam.position.distanceTo(t.o.position))); if(d<r) hit=true; } return hit; }
V.addEventListener('pointerdown',e=>{ V.setPointerCapture(e.pointerId); ptr.set(e.pointerId,[e.clientX,e.clientY]); tap=ptr.size===1&&e.button===0?[e.clientX,e.clientY,performance.now(),st.orbit]:null; setOrbit(false); V.classList.add('grab'); });
V.addEventListener('pointermove',e=>{ const p=ptr.get(e.pointerId); if(!p) return; if(ptr.size===1){ st.yaw-=(e.clientX-p[0])*.006; st.pitch=clamp(st.pitch+(e.clientY-p[1])*.005,.1,1.35); } p[0]=e.clientX; p[1]=e.clientY; if(tap&&Math.hypot(e.clientX-tap[0],e.clientY-tap[1])>7) tap=null; if(ptr.size===2){ const [a,b]=[...ptr.values()], d=Math.hypot(a[0]-b[0],a[1]-b[1]); if(pinch) st.dist=clamp(st.dist*pinch/d,20,170); pinch=d; } });
for(const k of ['pointerup','pointercancel']) V.addEventListener(k,e=>{ if(k==='pointerup'&&tap&&performance.now()-tap[2]<450&&onTrain(e.clientX,e.clientY)){ if(tap[3]) setOrbit(true); horn(); } tap=null; ptr.delete(e.pointerId); pinch=0; V.classList.remove('grab'); });
V.addEventListener('wheel',e=>{ e.preventDefault(); st.dist=clamp(st.dist*Math.exp(e.deltaY*.0011),20,170); },{passive:false});
const keys=new Set(); addEventListener('keydown',e=>{ if(/INPUT|SELECT/.test(e.target.tagName)&&e.target.type!=='range') return; if(e.code==='KeyG'||(e.code==='Space'&&e.target.tagName!=='BUTTON')){ e.preventDefault(); if(!e.repeat) horn(); } else if(e.code==='KeyH') toggleUI(); else if(e.code==='KeyM') $('mute').click(); else if(e.code==='KeyC') setOrbit(!st.orbit); else if(['KeyA','KeyD','KeyW','KeyS'].includes(e.code)){ keys.add(e.code); setOrbit(false); } }); addEventListener('keyup',e=>keys.delete(e.code)); addEventListener('blur',()=>keys.clear());

// ---------- интерфейс ----------
// ПОГОДА зависит только от места, ВРЕМЯ СУТОК идёт само по себе: любая погода бывает в любой час
const mood=()=>{ const l=BIOMES[here()].weather; return l[Math.floor(rng(here()*31+Math.floor(st.x/1300))()*l.length)]; };
const DAY=12*60, dusk=h=>ss(17,18.2,h)*(1-ss(20.2,21.4,h)), dawn=h=>ss(5,6,h)*(1-ss(7,8.2,h)), H=()=>((st.hour%24)+24)%24;
let hourTo=null, dream=0, wonder=''; // будет ли этот закат нереальным и что покажет эта ночь
function clock(dt){ if(hourTo!==null){ const e=((hourTo-H())%24+24)%24; if(e<.05||e>23.95) hourTo=null; else st.hour+=Math.min(e,dt*Math.max(1.5,e*2.2)); } else if(st.rate) st.hour+=dt*st.rate*24/DAY*(nightAt(H())>.95?1.5:dusk(H())>.1?.65:1); }
function sky(k){ const h=H(), tw=Math.max(dusk(h),dawn(h)*.8), N=ss(20.4,21.6,h)+1-ss(4,5.2,h), f=1-Math.min(1,wx.o*1.1);
  if(tw<=0) dream=0; else if(!dream) dream=Math.random()<(seaAt(st.x)||mountAt(st.x)?.8:.45)?1:-1; if(N<=0) wonder=''; else if(!wonder) wonder=Math.random()<(BIOMES[here()].snow>.1?.65:.12)?'aurora':Math.random()<.4?'stars':'none';
  const s=st.sky, t={z:(s==='dream'?tw:s==='auto'&&dream>0?tw*(1-.85*wx.p):0)*(1-.5*wx.o)*(1-.35*wx.f), a:s==='aurora'||(s==='auto'&&wonder==='aurora')?N*f:0, e:s==='stars'||(s==='auto'&&wonder==='stars')?N*f:0}; for(const q in t) wx[q]+=(t[q]-wx[q])*k; }
const here=()=>clamp(Math.floor(st.x/W),0,BIOMES.length-1);
function setOrbit(v){ st.orbit=v; $('orbit').setAttribute('aria-pressed',v); }
function toggleUI(){ const h=document.body.classList.toggle('bare'); $('show').hidden=!h; }
$('orbit').onclick=()=>setOrbit(!st.orbit); $('hide').onclick=toggleUI; $('show').onclick=toggleUI;
$('menu').onclick=()=>{ const o=$('panel').classList.toggle('open'); $('menu').setAttribute('aria-expanded',o); };
$('weather').onchange=e=>{ st.weather=e.target.value; };
$('hour').oninput=e=>{ hourTo=null; st.hour=+e.target.value; }; $('times').onclick=e=>{ const b=e.target.closest('button'); if(b) hourTo=+b.value; };
$('rate').onclick=e=>{ const b=e.target.closest('button'); if(b) setRate(+b.value); };
function setRate(v){ st.rate=[0,1,4,8].includes(v)?v:1; for(const b of $('rate').children) b.setAttribute('aria-pressed',+b.value===st.rate); }
$('speed').oninput=e=>{ st.speed=+e.target.value; };
$('stops').innerHTML=BIOMES.map((b,i)=>`<li><button data-i="${i}" title="${b.name}"><i></i><span>${b.name}</span></button></li>`).join('');
$('stops').onclick=e=>{ const b=e.target.closest('button'); if(b) go(+b.dataset.i); };
$('again').onclick=()=>go(0);
function go(i){ const x=i===K.CITY?STATION-230:i?W*i+130:START; goX(x); if(!i) setTimeout(()=>ev.reset(true),TEST?0:390); }
function goX(x){ $('veil').classList.add('on'); setTimeout(()=>{ st.x=x; st.done=false; st.stop=0; st.stopped=x>STATION; st.v=st.speed; try{ jump(); }catch(e){ console.error(e); } $('end').hidden=true; $('veil').classList.remove('on'); },TEST?0:380); }
function jump(){ ev.reset(false); if(bv){ bv=null; birdU.uB.value.y=-500; } sea.w=sea.d=null; sea.wt=2; sea.dt=1; sea.g.visible=false; for(const m of sea.D) m.visible=false; U.uDa.value.x=0; sunSide=side(); moonSide=-side(); for(const p of puffs) p.w=9; Object.assign(wx,WEATHER[st.weather==='auto'?mood():st.weather]); U.uPud.value=wx.w; for(let i=0;i<ND;i++) dl[i*2]=0; sky(1); for(const a of herd) scene.remove(a.h); herd.length=0; stream(true); placeTrain(); lift=-1; for(let i=0;i<70&&herd.length<46;i++) graze(true); }
// свои модели из MagicaVoxel вместо заглушек
$('world').onclick=()=>{ $('veil').classList.add('on'); setTimeout(()=>{ newWorld(1+Math.random()*1e6|0); $('veil').classList.remove('on'); },380); };
function newWorld(s){ st.seed=s; K.setSeed(s); clearWorld(); jump(); ev.reset(true); }
// перенестись к находке: место в начале, дальше поезд подъезжает сам
const FINDS={}; { const at=(n,u)=>W*(BIOMES.findIndex(b=>b.name===n)+u); Object.assign(FINDS,{crown:()=>at('Рур',.72),sunken:()=>K.VALE[0].x-K.VALE[0].L+130,bell:()=>K.FEATURES.find(f=>f.t==='lake').x,park:()=>at('Германия',.6),plane:()=>at('Поля Беларуси',.45),motel:()=>at('Германия',.45),lost:()=>K.SITES[1].x-20,aqua:()=>K.SITES[4].x+45,dam:()=>K.SITES[2].x+50,wall:()=>K.SITES[6].x-200,fall:()=>K.SITES[7].x+20,bamboo:()=>at('Бамбуковый лес',.5),radar:()=>at('Тайга Предуралья',.4),observ:()=>at('Предгорья Алматы',.6),booth:()=>at('Казахстан',.68),titan:()=>at('Русская равнина',.8),babas:()=>at('Казахстан',.14),town:()=>at('Трансильвания',.215),dracula:()=>at('Трансильвания',.57)}); }
$('finds').onchange=e=>{ const key=e.target.value, f=FINDS[key]; e.target.value=''; e.target.blur(); if(f){ const k=AIM[key]?.(), x=f(); goX(Math.max(START,k?k.x-75:x-90)); if(k){ const c={x:st.x-12,z:pathZ(st.x-12)}; st.yaw=pan.yaw=Math.atan2(c.z-k.z,k.x-c.x)+(k.t||0); st.pitch=pan.pitch=k.p||.22; } } };
// куда повернуть камеру, чтобы находка сразу была в кадре
const spotOf=(kind,x)=>{ let b=null; const c=Math.floor(x/60); for(let i=c-12;i<=c+12;i++) for(const h of homesFor(i,60)) if(h.kind===kind&&(!b||Math.abs(h.x-x)<Math.abs(b.x-x))) b=h; return b; }, sideOf=(i,d,q,p,dx=60)=>{ const f=K.SITES[i], x=f.x+dx; return {x,z:pathZ(x)+f.s*d*q,p}; };
const AIM={ fall:()=>sideOf(7,60,1,.16,0), dam:()=>sideOf(2,60,-1,.32), wall:()=>sideOf(6,120,1,.14), ...Object.fromEntries(['radar','observ','booth','titan','babas','plane'].map(k=>[k,()=>{ const q=spotOf(k,FINDS[k]()); return q&&k==='titan'?{x:q.x,z:q.z,p:.12}:q; }])) };
$('events').onchange=e=>{ const k=e.target.value; e.target.value=''; e.target.blur(); ev.show(k); };
// лента маршрута: сама едет за поездом, пока её не листают
const rail=$('rail'); rail.firstElementChild.style.setProperty('--n',BIOMES.length); let railT=-1e9, railAt=0, railX=null, railW=0, railS=0, dragged=false; new ResizeObserver(()=>{ railW=rail.clientWidth; railS=rail.scrollWidth; }).observe(rail);
function follow(at){ if(performance.now()-railT<6000||(railX!==null)) return; const to=clamp(at*railS-railW/2,0,Math.max(0,railS-railW)), d=to-rail.scrollLeft; if(Math.abs(d)>1) { rail.scrollLeft+=Math.sign(d)*Math.max(1,Math.abs(d)*.12); railAt=rail.scrollLeft; } }
rail.addEventListener('scroll',()=>{ if(Math.abs(rail.scrollLeft-railAt)>2){ railAt=rail.scrollLeft; railT=performance.now(); } },{passive:true}); // листают не мы: ждём
rail.addEventListener('wheel',e=>{ railT=performance.now(); if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){ rail.scrollLeft+=e.deltaY; e.preventDefault(); } },{passive:false});
rail.addEventListener('touchstart',()=>{ railT=performance.now(); },{passive:true}); rail.addEventListener('focusin',()=>{ railT=performance.now(); });
rail.addEventListener('pointerdown',e=>{ dragged=false; if(e.pointerType==='mouse'&&e.button===0) railX=e.clientX; });
addEventListener('pointermove',e=>{ if(railX===null) return; const d=e.clientX-railX; if(dragged||Math.abs(d)>5){ dragged=true; railT=performance.now(); rail.scrollLeft-=d; railX=e.clientX; } }); for(const t of ['pointerup','pointercancel']) addEventListener(t,()=>{ railX=null; });
rail.addEventListener('click',e=>{ if(dragged){ e.stopPropagation(); e.preventDefault(); dragged=false; } else railT=-1e9; },true);
let shown=-1;
let shownPart=-1;
function hud(){ const i=here(); if(i!==shown){ shown=i; $('place').textContent=BIOMES[i].name; $('note').textContent=BIOMES[i].note; [...$('stops').children].forEach((l,k)=>{ l.classList.toggle('past',k<i); if(k===i) l.firstChild.setAttribute('aria-current','step'); else l.firstChild.removeAttribute('aria-current'); }); }
  const at=clamp((st.x/W)/BIOMES.length); $('dot').style.left=at*100+'%'; follow(at); const h=((st.hour%24)+24)%24; $('hour').value=h; const part=dawn(h)>.3?0:dusk(h)>.3?2:nightAt(h)>.6?3:1; if(part!==shownPart){ shownPart=part; [...$('times').children].forEach((b,k)=>b.setAttribute('aria-pressed',k===part)); } $('clock').textContent=String(Math.floor(h)).padStart(2,'0')+':'+String(Math.floor(h%1*6)*10).padStart(2,'0');
  const w=st.stop>0?`Станция. Отправление через ${Math.ceil(st.stop)} с`:sayT>0?say:tunnelAt(st.x-25,8)?'Тоннель':''; $('wait').hidden=!w; if(w&&$('wait').textContent!==w) $('wait').textContent=w; }

// ---------- звери ----------
const herd=[]; let say='', sayT=0, crossT=45, birdT=6;
function addBeast(k,x,z,o={}){ const m=animal(k), h=new THREE.Group(), legs=[]; mesh(m.body,mSol,0,h); caster(m.body,dSol,h); for(const [i,[lx,ly,lz]] of m.hips.entries()){ const l=mesh(i>1?m.leg2:m.leg,mSol,0,h); l.position.set(lx,ly,lz); legs.push(l); } h.scale.setScalar(1.25*(.85+Math.random()*.3)); scene.add(h); const a={k,s:m.s,h,legs,x,z,dir:Math.random()*6.28,face:0,v:0,ph:Math.random()*9,st:'idle',t:Math.random()*4,...o}; a.face=a.dir; herd.push(a); for(let i=0;i<6;i++) free(a); return a; }
const dry=(x,z)=>{ const y=ground(x,z), t=K.tmp; return y>K.waterAt(x,z,t.water)+.3&&y>trackY(x)-7&&y<trackY(x)+16; };
function groupOf(k,x,z,n,o){ for(let i=0;i<n;i++) addBeast(k,x+(Math.random()-.5)*(3+n*1.6),z+(Math.random()-.5)*(3+n*1.4),o?.(i)); }
const local=()=>{ const f=BIOMES[here()].fauna; return f[Math.random()*f.length|0]; };
function graze(near){ const k=local(), x=st.x+(near?-150+Math.random()*640:430+Math.random()*90), z=pathZ(x)+(Math.random()<.5?-1:1)*(13+Math.random()*(Math.random()<.5?26:56)); if(x>END-40||Math.abs(x-STATION)<200||!dry(x,z)||busy(x,6)) return; groupOf(k,x,z,Math.max(1,Math.round(FAUNA[k].herd*(.5+Math.random()*.7)))); }
// стадо, которое давно пасётся впереди, перебегает пути с таким запасом, чтобы успеть; новых зверей рядом не создаём
function crossing(){ const ok=a=>{ const dx=a.x-st.x, d=Math.abs(a.z-pathZ(a.x)), m=st.v*(d+14)/a.s.sp+50; return a.st!=='cross'&&a.st!=='flee'&&d>9&&d<44&&dx>m&&dx<m+130&&dx<330; };
  for(const a of herd){ const x=a.x, side=Math.sign(a.z-pathZ(x)); if(!ok(a)||x>END-60||Math.abs(x-STATION)<150||busy(x,14)||K.near(x).some(f=>f.t==='port'&&Math.abs(x-f.x)<f.L+20)||[-22,-12,12,22].some(o=>!dry(x,pathZ(x)+o))) continue;
    let i=0; for(const q of herd) if(q.k===a.k&&Math.hypot(q.x-x,q.z-a.z)<22&&ok(q)&&i<6) Object.assign(q,{st:'cross',side,t:14,wait:i++*.35,dir:side*Math.PI/2}); say=FAUNA[a.k].t; sayT=5; return true; } return false; }
// препятствия рядом с точкой: деревья, камни, дома
const HIT=[]; function hits(x,z,R){ HIT.length=0; for(let cx=Math.floor((x-16)/8);cx<=Math.floor((x+16)/8);cx++){ const c=chunks.get(Math.floor((cx*8+4)/CH)), c2=chunks.get(Math.floor(cx*8/CH)); for(const q of c===c2?[c]:[c,c2]) if(q) for(let cz=Math.floor((z-16)/8);cz<=Math.floor((z+16)/8);cz++){ const l=q.obs.get(cx+','+cz); if(l) for(let i=0;i<l.length;i+=3) if(Math.hypot(l[i]-x,l[i+1]-z)<l[i+2]+R) HIT.push([l[i],l[i+1],l[i+2]]); } } return HIT; }
// вытолкнуть зверя из ствола или стены наружу
function free(a){ for(const [x,z,q] of hits(a.x,a.z,.9)){ const dx=a.x-x, dz=a.z-z, l=Math.hypot(dx,dz)||.01, m=(a.slim>0?q*.45+.3:q+.9)-l; if(m>0){ a.x+=dx/l*m; a.z+=dz/l*m; } } }
// куда свернуть, чтобы обойти ближайшее препятствие впереди
function around(a,dir){ const fx=Math.cos(dir), fz=-Math.sin(dir), look=3+a.v*.7; let best=1e9, turn=0; for(const [x,z,q] of hits(a.x,a.z,look)){ const dx=x-a.x, dz=z-a.z, f=dx*fx+dz*fz, o=dz*fx-dx*fz, w=a.slim>0?q*.45+.6:q+1.3; if(f<-.3||Math.abs(o)>w||f-q>look) continue; const e=Math.max(.1,f-q); if(e<best){ best=e; if(!a.keep||a.keepT<=0){ a.keep=o>0?1:-1; a.keepT=.9; } turn=a.keep*Math.min(1.45,Math.atan2(w-a.keep*o,Math.max(.6,f))+.15); } } return turn; }
function beasts(dt){ for(let i=herd.length-1;i>=0;i--){ const a=herd[i], dx=a.x-st.x, d=a.z-pathZ(a.x); if(dx<-300||dx>560){ scene.remove(a.h); herd.splice(i,1); continue; } a.t-=dt; let v=0;
    if(a.st==='cross'){ if((a.wait-=dt)<0){ v=a.s.sp*(Math.abs(d)<9&&dx<40?2.6:1); a.dir=Math.atan2(a.side,-.12); if(-d*a.side>17+a.ph){ a.st='idle'; a.t=2; } } }
    else {
      if(Math.abs(dx+14)<40&&Math.abs(d)<17&&a.st!=='flee'&&st.v>3){ a.st='flee'; a.t=2.5+Math.random()*2; a.dir=Math.atan2(-Math.sign(d),(Math.random()-.4)*.9); }
      if(a.st==='flee') v=a.s.sp; else if(a.st==='walk') v=1.3; if(a.t<0){ a.st=a.st==='walk'?'idle':'walk'; a.t=2+Math.random()*5; a.dir+=(Math.random()-.5)*2.4; if(Math.abs(d)<11) a.dir=Math.atan2(-Math.sign(d),Math.random()-.5); } }
    a.v+=(v-a.v)*Math.min(1,dt*4); a.keepT=(a.keepT||0)-dt; a.slim=(a.slim||0)-dt; const turn=a.v>.05?around(a,a.dir):0; a.av=(a.av||0)+(turn-(a.av||0))*Math.min(1,dt*(turn?9:3)); let e=a.dir+a.av-a.face; e=Math.atan2(Math.sin(e),Math.cos(e)); a.face+=e*Math.min(1,dt*6); const nx=a.x+Math.cos(a.face)*a.v*dt, nz=a.z-Math.sin(a.face)*a.v*dt;
    if(a.v>.05){ if(a.st==='cross'||(dry(nx,nz)&&Math.abs(nz-pathZ(nx))>4.5)){ const ox=a.x, oz=a.z; a.x=nx; a.z=nz; free(a); if(Math.hypot(a.x-ox,a.z-oz)<a.v*dt*.45){ if((a.jam=(a.jam||0)+dt)>.35){ a.jam=0; a.slim=2.5; a.keep=-a.keep; a.keepT=1.2; } } else a.jam=Math.max(0,(a.jam||0)-dt); } /* упёрся в чащу: протискивается между веток, обходя с другой стороны */ else { a.dir+=2.2; a.st='walk'; a.t=2; } }
    const y=Math.abs(a.z-pathZ(a.x))<1.8?trackY(a.x)+.05:ground(a.x,a.z); a.y=a.y===undefined?y:a.y+(y-a.y)*Math.min(1,dt*14); a.ph+=dt*(2+a.v*1.35); const sw=Math.min(1,a.v/2.5)*.65; a.legs.forEach((l,q)=>{ l.rotation.z=Math.sin(a.ph+(q%2)*Math.PI)*sw; }); a.h.position.set(a.x,a.y+Math.abs(Math.sin(a.ph))*a.v*.018,a.z); a.h.rotation.y=a.face; }
  if(herd.length<50&&Math.random()<dt*1.2) graze(false); crossT-=dt; if(crossT<0&&st.v>4) crossT=crossing()?100+Math.random()*140:4; sayT-=dt; }
// птицы: стая кружит и пролетает мимо, у моря это чайки
const NB=11, birdU={...U,uB:u(V3(0,-500,0)),uBd:u(V3(1,0,0)),uBank:u(0),uGull:u(0),uFade:u(0)}; { const P=[],N=[],C=[], tri=(a,b,c,k)=>{ const n=V3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).cross(V3(c[0]-a[0],c[1]-a[1],c[2]-a[2])).normalize(); for(const q of [a,b,c]){ P.push(...q); N.push(n.x,n.y,n.z); C.push(...k); } }, quad=(a,b,c,d,k)=>{ tri(a,b,c,k); tri(a,c,d,k); };
  // тело: кольца вдоль оси; цвет [спина, чёрные концы, клюв]
  const ring=[[-.44,.0,.02],[-.26,.0,.075],[0,.0,.115],[.2,.015,.10],[.32,.05,.062],[.41,.065,.068],[.48,.06,.035]]; for(let i=0;i<ring.length-1;i++) for(let k=0;k<6;k++){ const pt=(r,q)=>[r[0],r[1]+Math.sin(q*1.0472)*r[2],Math.cos(q*1.0472)*r[2]]; quad(pt(ring[i],k),pt(ring[i],k+1),pt(ring[i+1],k+1),pt(ring[i+1],k),[k<3&&i<3?.8:0,0,0]); }
  tri([.47,.085,-.022],[.47,.085,.022],[.60,.045,0],[0,0,1]); tri([-.38,.01,-.05],[-.38,.01,.05],[-.68,.0,.12],[0,0,0]); tri([-.38,.01,-.05],[-.68,.0,.12],[-.68,.0,-.12],[0,0,0]);
  // крылья: плечо, кисть, острый конец
  const W2=[[.0,.20,-.12],[.13,.21,-.12],[.34,.25,-.09],[.55,.27,-.05],[.80,.16,-.06],[1.02,.0,-.12],[1.18,-.14,-.17]]; for(const s of [-1,1]) for(let i=0;i<W2.length-1;i++){ const a=W2[i],b=W2[i+1], A=[a[1],.05,s*a[0]],B=[b[1],.05,s*b[0]],D=[b[2],.04,s*b[0]],E=[a[2],.04,s*a[0]], k=[1,i>=4?1:0,0]; s>0?quad(A,E,D,B,k):quad(A,B,D,E,k); }
  const g=new THREE.InstancedBufferGeometry(), F=(a,n)=>new THREE.Float32BufferAttribute(a,n); g.setAttribute('position',F(P,3)); g.setAttribute('normal',F(N,3)); g.setAttribute('color',F(C,3)); const a=[],r=rng(5); for(let i=0;i<NB;i++) a.push((r()-.5)*20,(r()-.5)*7,(r()-.5)*18,r()*6); g.setAttribute('i',new THREE.InstancedBufferAttribute(new Float32Array(a),4)); g.instanceCount=NB; mesh(g,new THREE.ShaderMaterial({uniforms:birdU,side:THREE.DoubleSide,vertexShader:G.birdV,fragmentShader:G.birdF})); }
let bv=null; function birds(dt){ const p=birdU.uB.value; if(bv){ bv.t+=dt; bv.a+=bv.w*dt*(bv.gull?1:Math.sin(bv.t*.35)); const d=birdU.uBd.value.set(Math.cos(bv.a),0,Math.sin(bv.a)); p.addScaledVector(d,dt*bv.v); p.x+=st.v*bv.k*dt; birdU.uBank.value+=((bv.gull?bv.w:bv.w*Math.sin(bv.t*.35))*1.2-birdU.uBank.value)*dt*2;
    const lo=Math.max(ground(p.x,p.z),trackY(p.x))+bv.h; p.y+=(lo-p.y)*Math.min(1,dt*.5); birdU.uFade.value=Math.min(1,bv.t/3.5,(bv.T-bv.t)/3.5); if(bv.t>bv.T){ bv=null; p.y=-500; } }
  else if((birdT-=dt)<0){ const f=seaAt(st.x), gull=!!f&&Math.random()<.8; birdT=6+Math.random()*(gull?6:16); birdU.uGull.value=+gull;
    // стая начинает далеко, проходит недалеко от поезда и улетает
    const a=gull?-f.s*1.57+(Math.random()-.5)*1.4:Math.random()*6.28, R=gull?95:210; const x=foc.x-Math.cos(a)*R+(gull?30:0), z=foc.z-Math.sin(a)*R; p.set(x,Math.max(ground(x,z),trackY(x))+16,z); birdU.uFade.value=0; bv={gull,t:0,T:gull?34:27,a:a+(gull?0:(Math.random()-.5)*.5),w:(Math.random()<.5?-1:1)*(gull?.2:.1),v:gull?9:15,k:gull?.9:.75,h:11+Math.random()*8}; } }

// ---------- киты и дельфины ----------
const sea=(()=>{ const w=whale(), g=new THREE.Group(), body=mesh(w.body,mSol,0,g), tail=mesh(w.tail,mSol,0,g); g.visible=false; scene.add(g); const dg=dolphin(), D=[0,1,2,3].map(()=>{ const m=mesh(dg,mSol); m.visible=false; return m; }); return {g,body,tail,D,wt:3,dt:2,w:null,d:null}; })();
const deepAt=(x,o)=>{ const f=seaAt(x); if(!f) return null; const z=pathZ(x)+f.s*(f.D+o), t={}, y=biomeAt(x,z,t).water; return height(x,z)<y-4.5?{x,y,z}:null; };
function ocean(dt){ const s=sea;
  if(s.w){ const w=s.w; w.t+=dt; const t=w.t, up=Math.sin(clamp(t/6.5)*Math.PI), fl=Math.sin(clamp((t-5.2)/4.2)*Math.PI); s.g.position.set(w.x+Math.cos(w.a)*t*1.7,w.y,w.z-Math.sin(w.a)*t*1.7); s.g.rotation.y=w.a; s.body.position.y=-3.1+up*3.3; s.body.rotation.z=Math.cos(clamp(t/6.5)*Math.PI)*.24; s.tail.position.set(-7.4+t*.35,-3.6+fl*4,0); s.tail.rotation.z=.75-fl*.75-clamp((t-7)/2.4)*.5;
    if(t>1.5&&t<3.4&&(w.sp-=dt)<0){ w.sp=.16; emit(NT+si++%(NS-NT),s.g.position.x+Math.cos(w.a)*3.4,w.y+1.8+(t-1.5)*1.3,s.g.position.z-Math.sin(w.a)*3.4,3.4,.12); } s.g.visible=t<9.6; if(t>11){ s.w=null; s.wt=6+Math.random()*12; } }
  else if((s.wt-=dt)<0){ const q=deepAt(st.x-10+(Math.random()-.4)*150,95+Math.random()*95); s.wt=1.5; if(q) s.w={...q,t:0,sp:0,a:(Math.random()<.5?0:Math.PI)+(Math.random()-.5)*.8}; }
  if(s.d){ const d=s.d; d.t+=dt; s.D.forEach((m,i)=>{ const t=d.t-i*.42, k=t/1.35, f=k-Math.floor(k), y=t>0&&k<5?4*2.1*f*(1-f)-.7:-3, u=t*4.6; m.visible=y>-.9; m.position.set(d.x+Math.cos(d.a)*u+(i%2)*1.3,d.y+y,d.z-Math.sin(d.a)*u+(i-1.5)*2); m.rotation.set(0,d.a,(.5-f)*1.9,'YXZ'); }); if(d.t>9){ s.d=null; s.dt=7+Math.random()*12; for(const m of s.D) m.visible=false; } }
  else if((s.dt-=dt)<0){ const q=deepAt(st.x-5+(Math.random()-.4)*90,45+Math.random()*35); s.dt=1.5; if(q) s.d={...q,t:0,a:Math.random()<.65?0:Math.PI}; } }

// ---------- вывод на экран ----------
// ---------- звук: отдельный модуль, включается после первого нажатия ----------
const snd=createSound(); // браузер разрешает звук только после нажатия, Safari не всякого, поэтому пробуем на каждом, пока не заиграет
const live=()=>snd.context?.state==='running'; let wasLive=false; const wake=()=>{ if(!live()) snd.start().catch(e=>{ sndErr='Звук не запустился: '+e.message; }); };
for(const e of ['pointerdown','keydown']) addEventListener(e,()=>{ wasLive=heard&&performance.now()-heard>2500; pressed||=performance.now(); wake(); },true); for(const e of ['pointerup','click']) addEventListener(e,wake,true);
// на кнопке написано действие, а не состояние; полоски показывают, что игра правда издаёт звук
let sndErr='', pressed=0, heard=0; const lvl=new Float32Array(1024);
function soundLabel(){ const run=live()&&snd.ready; if(run&&!heard) heard=performance.now(); const on=run&&!snd.muted, t=sndErr&&!run?'Ошибка звука':run?(on?'Выключить звук':'Включить звук'):snd.context&&pressed?(performance.now()-pressed>9000&&!live()?'Браузер блокирует звук':'Готовлю звук…'):'Включить звук', b=$('mute'); if($('mutet').textContent!==t){ $('mutet').textContent=t; b.setAttribute('aria-pressed',on); }
  let m=0; if(on&&snd.analyser){ snd.analyser.getFloatTimeDomainData(lvl); for(const v of lvl) m=Math.max(m,Math.abs(v)); } [...$('bars').children].forEach((e,k)=>e.style.height=(on?3+Math.min(1,m*2.6)*[9,14,11][k]:3)+'px');
  const n=sndErr||(on?(snd.track?'Играет «'+snd.track+'». ':'')+'Если полоски на кнопке прыгают, а звука нет, проверьте громкость компьютера и не заглушена ли вкладка или приложение.':'Звук выключен.'); if($('sndnote').textContent!==n) $('sndnote').textContent=n; }
function sound(dt){ const x=st.x-8, F=K.near(x); let br=false, water=K.valeAt(x,pathZ(x))?.45:0, road=null, roar=0; for(const f of F){ if(f.t==='river'||f.t==='gorge'){ const d=Math.abs(foc.x-f.x); if(d<f.w+6) br=true; water=Math.max(water,1-Math.max(0,d-f.w)/60); if(K.gorgeFalls(f).length) roar=Math.max(roar,.55*(1-d/110)); } else if(f.t==='fall') roar=Math.max(roar,1-Math.abs(foc.x-f.x)/210); }
  for(const c of chunks.values()) for(const g of c.gates){ const d=g.fx-st.x; if(d>-60&&d<260&&(road===null||Math.abs(d)<Math.abs(road))) road=d; }
  const f=seaAt(st.x); snd.update({v:st.v,cam:pan.dist,biome:BIOMES[here()].snd,night:U.uNight.value,tunnel:!!tunnelAt(foc.x),bridge:br,falls:clamp(roar),water:clamp(water),sea:f?clamp((f.O+20-Math.abs(st.x-f.x))/160)*.8:0,gulls:!!(bv&&bv.gull),crossing:road,bell:road!==null&&road<150&&road>-52,place:BIOMES[here()].name,cold:biomeAt(st.x,pathZ(st.x),coldB).snow,hour:((st.hour%24)+24)%24,wade:U.uWake.value,haunt:U.uHaunt.value,castle:clamp(1-Math.abs(st.x-K.CASTLE)/330),wx},dt);
  // звери и птицы кричат оттуда, где их видно: громче вблизи и с нужной стороны
  const side=(x,z)=>{ const dx=x-foc.x, dz=z-foc.z; return (dx*Math.sin(pan.yaw)+dz*Math.cos(pan.yaw))/(Math.hypot(dx,dz)+18); };
  if((mooT-=dt)<0){ mooT=1.5; const l=herd.map(a=>[a,Math.hypot(a.x-foc.x,a.z-foc.z)]).filter(([a,d])=>d<95&&a.k!=='hare'&&Math.random()<(CHATTY[a.k]||.25)); if(l.length&&!tunnelAt(foc.x)){ const [a,d]=l[Math.random()*l.length|0]; snd.beast(a.k,clamp(1.1-d/95),side(a.x,a.z)); mooT=4+Math.random()*9; } }
  if(bv&&(cawT-=dt)<0){ const q=birdU.uB.value, d=Math.hypot(q.x-foc.x,q.z-foc.z), n=clamp(1.15-d/170); cawT=5+Math.random()*8; const k=bv.gull?'gull':ev.haunt(st.x)>.3?'bat':snd.flock(BIOMES[here()].name); if(n>.05&&k&&!tunnelAt(foc.x)) snd.voice(k,1.3*n,side(q.x,q.z),1-n*.8); } }
let mooT=5, cawT=0; const coldB={}; const CHATTY={cow:1,sheep:1,goat:.8,horse:.5,camel:.6,yak:.6,panda:.4,deer:.12,elk:.15,wolf:.2};
$('mute').onclick=()=>{ snd.setMuted(wasLive?!snd.muted:false); soundLabel(); }; setInterval(soundLabel,120);
$('beep').onclick=e=>{ const b=e.target.closest('button'); if(!b) return; sndErr=''; snd.setMuted(false); for(const q of $('beep').children) q.setAttribute('aria-pressed',q===b); const say=t=>{ $('beepnote').textContent=t; }; say('Играю три ноты…'); snd.test(b.value).then(t=>say('Ноты сыграны. '+t),e=>say('Не вышло: '+e.name+' '+e.message)); };
// гудок звучит только по желанию игрока: кнопка, клавиша G или пробел, нажатие на поезд
let hornT=-9e9; function horn(){ const t=performance.now(); if(t-hornT<2600||st.done) return; hornT=t; snd.honk(); hiss=1.9; ev.honk(); const b=$('horn'); b.setAttribute('aria-pressed',true); setTimeout(()=>b.setAttribute('aria-pressed',false),700); } let hiss=0;
function whistle(dt){ if(hiss<=0) return; const was=hiss; hiss-=dt; if((was>1.45||hiss<1.25)&&Math.floor(was*16)!==Math.floor(hiss*16)&&!tunnelAt(st.x-4,2)){ pp2.set(1.7,4.6,0).applyMatrix4(train[0].o.matrixWorld); emit(NT+si++%(NS-NT),pp2.x,pp2.y,pp2.z,6.5,.34); } } const pp2=V3();
$('horn').onclick=horn;
const ev=createEvents({U,chunks,scene,st,wx,herd,foc,cam,pan,snd,emit,TEST,goX,sky:mSky,say:(t,s)=>{ say=t; sayT=s; },toHour:h=>{ hourTo=h; if(TEST){ st.hour=h; hourTo=null; } },weather:w=>{ st.weather=w; $('weather').value=w; }});
for(const k of ['music','train','world']) $('v'+k).oninput=e=>snd.setVolume(k,+e.target.value);

const post=new THREE.Scene(), pU={tD:u(rt.texture),tZ:u(rt.depthTexture),uPx:u(new THREE.Vector2()),uFogK:U.uFogK,uCamD:U.uCamD,uSunS:u(new THREE.Vector4()),uHead:u(new THREE.Vector4()),uLite:u(new THREE.Vector4()),uWall:u(new THREE.Vector4()),uNoise:U.uNoise,uTime:U.uTime,uFog:U.uFog,uSky:U.uSky,uSunK:U.uLumC,uAsp:u(1)}, ortho=new THREE.Camera(); { const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:pU,vertexShader:G.postV,fragmentShader:G.postF,depthTest:false,depthWrite:false})); m.frustumCulled=false; post.add(m); }
const glow=createGlow({renderer,rt,pU,U,cam});
for(const k of 'RSDBLQPJ') scene.add(prec[k]);
function resize(){ const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio||1,3), cell=Math.max(2,Math.round(h*d/560)), H=Math.ceil(h*d/cell), Wd=Math.ceil(w*d/cell);
  renderer.setPixelRatio(1); renderer.setSize(Wd,H,false); V.style.width=Wd*cell/d+'px'; V.style.height=H*cell/d+'px'; rt.setSize(Wd,H); glow.resize(Wd,H); rtR.setSize(TOUCH?Wd>>1:Wd,TOUCH?H>>1:H); pU.uPx.value.set(1/Wd,1/H); U.uPt.value=H/900; cam.aspect=w/h; cam.fov=w<h?46:34; cam.updateProjectionMatrix(); }
addEventListener('resize',resize);
const fr=new THREE.Frustum(), fm=new THREE.Matrix4(), sc=V3(), bias=new THREE.Matrix4();
function shadows(){ // солнце шагает по сетке своих пикселей, чтобы тени не дрожали
  sunCam.position.copy(U.uSun.value).multiplyScalar(330); sunCam.up.set(0,1,0); sunCam.lookAt(0,0,0); sunCam.updateMatrixWorld(); const t=2*SR/SMR; sc.copy(foc).lerp(V3(cam.position.x,foc.y,cam.position.z),-.35).applyMatrix4(sunCam.matrixWorldInverse); sc.x=Math.round(sc.x/t)*t; sc.y=Math.round(sc.y/t)*t; sc.z=-330; sc.applyMatrix4(sunCam.matrixWorld); const q=V3().copy(sc); sunCam.position.addScaledVector(q,1); const off=V3().copy(foc).sub(q).dot(U.uSun.value); sunCam.position.addScaledVector(U.uSun.value,off); sunCam.updateMatrixWorld(); U.uSMat.value.multiplyMatrices(sunCam.projectionMatrix,sunCam.matrixWorldInverse);
  const c=sc.copy(foc); for(const k of chunks.values()) k.cast.visible=Math.abs(k.ci*CH+30-c.x)<SR+45; renderer.setRenderTarget(smRT); renderer.clear(); renderer.render(scene,sunCam); }
// отражение: вторая камера смотрит из-под воды, как в зеркале
const rtR=new THREE.WebGLRenderTarget(4,4,{stencilBuffer:false,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}), camR=new THREE.PerspectiveCamera(); U.tRefl.value=rtR.texture;
function mirror(){ let f=null, bd=1e9; for(const x of [foc.x,foc.x+50,foc.x-50]) for(const q of K.near(x)){ const w=q.t==='port'?q.O:q.t==='river'||q.t==='gorge'?q.w+70:q.t==='lake'?130:q.t==='fall'?90:q.t==='vale'||q.t==='dam'?q.L+40:0; const d=Math.abs(q.x-foc.x)-w; if(w&&d<0&&d<bd){ bd=d; f=q; } }
  U.uRefl.value=f?Math.min(1,-bd/25):0; if(!f) return; const y=f.t==='lake'||f.t==='vale'||f.t==='fall'?f.y:f.t==='dam'?trackY(f.x)-2.4:K.waterAt(f.x,pathZ(f.x),biomeAt(f.x,pathZ(f.x)+(f.s||0)*60,{}).water), e=cam.matrixWorld.elements;
  camR.position.set(cam.position.x,2*y-cam.position.y,cam.position.z); camR.up.set(-e[4],e[5],-e[6]); camR.lookAt(cam.position.x-e[8],2*y-cam.position.y+e[9],cam.position.z-e[10]); camR.projectionMatrix.copy(cam.projectionMatrix); camR.projectionMatrixInverse.copy(cam.projectionMatrixInverse); camR.updateMatrixWorld(); U.uRMat.value.multiplyMatrices(camR.projectionMatrix,camR.matrixWorldInverse);
  fm.copy(U.uRMat.value); fr.setFromProjectionMatrix(fm); const c=st.x/CH|0; for(const k of chunks.values()) k.grp.visible=Math.abs(k.ci-c)<5&&fr.intersectsSphere(k.box); const pv=Object.values(prec).filter(o=>o.visible); for(const o of pv) o.visible=false;
  mWat.visible=false; U.uClipY.value=y-.15; U.tRefl.value=null; renderer.setRenderTarget(rtR); renderer.clear(); renderer.render(scene,camR); U.tRefl.value=rtR.texture; U.uClipY.value=-1e4; mWat.visible=true; for(const o of pv) o.visible=true; }
const bs=new THREE.Sphere(V3(),14);
function lens(){ const q=sc.copy(wx.z>.5?U.uMoon.value:U.uLum.value), p=pU.uSunS.value; q.multiplyScalar(900).add(cam.position).project(cam); const out=Math.max(Math.abs(q.x),Math.abs(q.y)); p.set(q.x*.5+.5,q.y*.5+.5,st.lens&&q.z<1&&q.z>-1?(1-ss(.98,1.25,out))*U.uLumI.value*(1-.35*wx.c)*(U.uLum.value.y>0?1:.6):0,.35+.65*U.uLow.value); pU.uAsp.value=cam.aspect; { const e=cam.matrixWorld.elements; pU.uWall.value.set(wx.v,Math.atan2(-e[10],-e[8]),Math.tan(cam.fov*Math.PI/360),Math.asin(clamp(-e[9],-1,1))); }
  // насколько фара повёрнута к камере: сбоку блика нет, прямо в лоб он полный
  const h=pU.uHead.value, L=U.uLamp.value; q.copy(cam.position).sub(L); const far=q.length(), face=q.dot(U.uLampDir.value)/far; q.copy(L).project(cam); const o2=Math.max(Math.abs(q.x),Math.abs(q.y)); h.set(q.x*.5+.5,q.y*.5+.5,st.lens&&q.z<1&&q.z>-1&&!tunnelAt(cam.position.x)?ss(.5,.97,face)*(1-ss(.96,1.15,o2))*lerp(.22,1,ss(.1,.6,U.uNight.value))*(1-ss(160,380,far)):0,V3().copy(L).applyMatrix4(cam.matrixWorldInverse).z*-1);
  // маяк: вспышка, когда его луч проходит по камере
  { const B=U.uBeam.value, l=pU.uLite.value; q.copy(cam.position).sub(B); const far=Math.hypot(q.x,q.z), face=(q.x*U.uBeamD.value.x+q.z*U.uBeamD.value.z)/Math.max(1,far); if(far>520||!st.lens||tunnelAt(cam.position.x)){ l.z=0; return; } q.copy(B).project(cam); const o3=Math.max(Math.abs(q.x),Math.abs(q.y)), dark=ss(.12,.6,U.uNight.value); l.set(q.x*.5+.5,q.y*.5+.5,q.z<1&&q.z>-1?(ss(.90,.997,face)*1.15+ss(.2,.9,face)*.10)*dark*(1-ss(.96,1.15,o3))*(1-ss(330,520,far))*(1-.6*wx.x):0,V3().copy(B).applyMatrix4(cam.matrixWorldInverse).z*-1); } }
// что показать моделью, а что картинкой: D расстояние от камеры, дальше которого дерево рисуется карточкой
function detail(D,mirrored){ U.uImpD.value=D; const cx=cam.position.x, cz=cam.position.z, L=LEVELS[level]; for(const c of chunks.values()){ const dx=Math.max(c.x0-cx,cx-c.x0-CH,0); for(const t of c.trees){ const dz=Math.max(c.zm+t.a-8-cz,cz-c.zm-t.b-8,0); t.m.visible=t.cs.visible=Math.hypot(dx,dz)<D; } for(const m of c.small) m.visible=m.near&&!mirrored;
    const lod=c.sg.userData.lod, f=dx>L.far*2||mirrored?0:dx>L.far?1:2; c.sg.setDrawRange(0,lod[f]); const ix=dx>L.far*1.3?gridFar:gridIndex; if(c.g.index!==ix){ c.g.setIndex(ix); c.w?.setIndex(ix); } } }
let frameN=0; renderer.info.autoReset=false;
function draw(){ renderer.info.reset(); const L=LEVELS[level], first=!frameN; lens(); edge(); detail(L.tree); if(first||frameN%L.sh===0) shadows(); if(first||frameN%L.mir===L.mir-1){ detail(Math.min(46,L.tree),true); mirror(); detail(L.tree); } frameN++; sortSmoke(cam);
  fm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse); fr.setFromProjectionMatrix(fm); for(const a of herd){ bs.center.copy(a.h.position); const v=fr.intersectsSphere(bs), l=v&&Math.abs(a.x-st.x)<200; a.h.visible=v; for(const q of a.legs) q.visible=l; } for(const c of chunks.values()) c.grp.visible=fr.intersectsSphere(c.box); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene,cam); glow.quality(L.ao); glow.render(); renderer.setRenderTarget(null); renderer.render(post,ortho); }
// счётчик: видеопамять складываем сами из картинок и геометрии
const bytes=c=>c.bytes??=(()=>{ let n=0; const seen=new Set(); for(const g of [c.g,c.w,c.sg,...c.geos]) if(g) for(const a of Object.values(g.attributes)) if(!seen.has(a)){ seen.add(a); n+=a.array.byteLength; } return n; })();
const stats=makeStats($('stats'),renderer,()=>{ let v=rt.width*rt.height*8+rtR.width*rtR.height*8+SMR*SMR*8+2*(21*CELL)**2*8+renderer.domElement.width*renderer.domElement.height*8+1.4e6; for(const c of chunks.values()) v+=bytes(c); return {video:v,tris:renderer.info.render.triangles,calls:renderer.info.render.calls,level:LEVELS[level].name}; });
function setStats(v){ st.stats=stats.on=v; $('stats').hidden=!v; $('fps').checked=v; } $('fps').onchange=e=>setStats(e.target.checked);
// если кадров стабильно меньше 28 в секунду, переходим на ступень легче
let slow=0; function adapt(fps){ if(fps===null||document.hidden) return; slow=fps<28?slow+1:0; if(slow>=6&&level<LEVELS.length-1){ level++; slow=0; } }

// ветвистая молния: ломаная лента вдали, живёт доли секунды
const mZap=mat(`uniform float uGlow; void main(){ gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(position-cameraPosition),1.); }`,`uniform float uGlow; void main(){ gl_FragColor=vec4(vec3(1.,.96,1.)*uGlow,.03); }`,DS), zapM=new THREE.Mesh(new THREE.BufferGeometry(),mZap); mZap.uniforms.uGlow=u(1); zapM.frustumCulled=false; zapM.visible=false; scene.add(zapM);
function strike(){ const a=st.yaw+(Math.random()-.5)*.7, D=230+Math.random()*130, dx=Math.cos(a), dz=-Math.sin(a); U.uBolt.value.set(foc.x+dx*D,foc.y+70,foc.z+dz*D,1); const rx=-dz, rz=dx, P=[], seg=(x0,y0,x1,y1,w0,w1)=>{ const q=(x,y)=>[foc.x+dx*D+rx*x,foc.y+y,foc.z+dz*D+rz*x], A=q(x0-w0,y0),B=q(x0+w0,y0),C=q(x1+w1,y1),E=q(x1-w1,y1); P.push(...A,...B,...C,...A,...C,...E); };
  const walk=(x,y,w,dir,end)=>{ while(y>end&&w>.12){ const nx=x+(Math.random()-.5)*15+dir*5, ny=y-5-Math.random()*8, nw=w*(dir?.86:.985); seg(x,y,nx,ny,w,nw); if(Math.random()<(dir?.12:.24)) walk(nx,ny,w*.5,Math.random()<.5?-1:1,ny-30-Math.random()*45); x=nx; y=ny; w=nw; } }; walk(0,150,.95,0,-25);
  zapM.geometry.dispose(); zapM.geometry=new THREE.BufferGeometry(); zapM.geometry.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); return D; }
let bolt=4;
let zapT=0, blink=9, zar=1, zarA=0;
function step(dt){ U.uTime.value+=dt; U.uWind.value+=dt*(1.1+wx.g*.8); const near=STATION+16;
  if(!st.stopped&&st.x>=near-.3){ st.stopped=true; st.stop=9; }
  let want=st.speed; if(!st.stopped) want=Math.min(want,Math.max(.6,(near-st.x)*.3)*(near-st.x<120?1:99)); if(st.stop>0){ st.stop-=dt; want=0; st.v=0; } want=Math.min(want,Math.max(0,(END-1-st.x)*.3)); st.v+=clamp(want-st.v,-6*dt*Math.max(1,st.v/12),3.2*dt); st.x+=st.v*dt;
  if(!st.done&&st.x>END-3){ st.done=true; $('end').hidden=false; }
  if(keys.size){ st.yaw+=((keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0))*dt*1.3; st.pitch=clamp(st.pitch+((keys.has('KeyW')?1:0)-(keys.has('KeyS')?1:0))*dt*.8,.1,1.35); }
  clock(dt); sky(Math.min(1,dt*.55));
  const w=WEATHER[st.weather==='auto'?mood():st.weather]; for(const k in w) wx[k]+=(w[k]-wx[k])*Math.min(1,dt*(k==='k'||k==='w'?.3:.55));
  { const p=U.uPud, q=wx.w; p.value=q>p.value?Math.min(q,p.value+dt*.12):Math.max(q,p.value-dt/130); } // лужи набираются секунд за десять, а сохнут пару минут, от краёв к середине
  U.uCloudOff.value.x+=dt*.0022*(1+wx.g); U.uCloudOff.value.y+=dt*.0012*(1+wx.g); U.uFlood.value=st.flood?st.x-66:-1e5; 
  bolt-=dt; if(bolt<0){ bolt=wx.u>.5?1.8+Math.random()*3.2:3+Math.random()*7; if(wx.r>.8){ const D=strike(); zapT=.42; blink=0; snd.lightning((D-230)/130*.4); /* молния рядом: гром всегда близкий и громкий */ } } zapT-=dt; zapM.visible=zapT>0&&wx.r>.8&&!tunnelAt(foc.x); /* два удара и мягкое угасание */ blink+=dt; U.uBolt.value.w=blink<1.2?1:0; U.uFlash.value=wx.r>.8&&!calm&&blink<1.2?Math.max(.85*Math.exp(-blink*16),blink>.13?.75*Math.exp(-(blink-.13)*6):0)*(tunnelAt(foc.x)?.15:1):0;
  light(); placeTrain(); motion(dt); smoke(dt); splash(dt); camera(dt); beasts(dt); birds(dt); ocean(dt); whistle(dt); ev.step(dt);
  // сухая гроза: зарницы внутри дальних туч, без дождя и почти без грома
  zar-=dt; if(zar<0){ zar=.9+Math.random()*3.2; zarA=wx.t>.5?.55+Math.random()*.45:0; U.uZar.value.x=Math.random()*6.283-3.1416; } zarA*=Math.exp(-dt*6); U.uZar.value.y=calm?0:zarA*(.7+.3*Math.sin(U.uTime.value*70));
  for(const [k,v] of [['R',wx.r*(1-wx.u)],['Q',wx.u*.62],['P',wx.v*.6],['J',wx.u],['S',wx.s],['D',wx.d],['B',wx.m*.8],['L',wx.l]]){ prec[k].visible=v>.03; prec.a[k].value=k==='R'?v*.5:k==='D'?v*.35:v; }
  for(const c of chunks.values()){ for(const s of c.sp){ s[0].rotation.x+=dt*s[2]*(.6+wx.g*.7); s[1].rotation.x=s[0].rotation.x; }
    for(const q of c.beams){ const a=U.uTime.value*.42; q.h.rotation.y=-a; if(Math.abs(q.q[0]-foc.x)<420){ U.uBeam.value.set(...q.q); U.uBeamD.value.set(Math.cos(a),0,Math.sin(a)); } }
    for(const q of c.gates){ const d=q.fx-st.x, shut=d<150&&d>-52; q.a+=clamp((shut?0:1.35)-q.a,-dt*.7,dt*.7); q.h.rotation.z=q.h2.rotation.z=q.a; const on=shut&&!calm?Math.floor(U.uTime.value*2.2)%2:-1; q.L[0].visible=shut&&on!==0; q.L[1].visible=shut&&on!==1; } } }
let last=0;
// сбой в одном кадре не должен останавливать игру: пишем его в консоль и едем дальше. Если кадры падают подряд, возвращаемся на 300 м назад
let bad=0; function frame(t){ requestAnimationFrame(frame); try{ tick(t); bad=0; }catch(e){ job=null; if(bad<3) console.error(e); if(++bad===40){ st.x=Math.max(START,st.x-300); try{ jump(); }catch{} } } }
function tick(t){ stats.begin(t); const dt=Math.min(.06,(t-last)/1000||.016); last=t; step(dt); try{ sound(dt); }catch(e){ if(!sndErr) console.error(e); sndErr='Ошибка звука: '+e.message; } stream(false); stats.gpuBegin(); draw(); stats.gpuEnd(); hud(); adapt(stats.end()); }

const hot=window.claude?.hot; hot?.snapshot?.(()=>({v2:1,v3:1,v4:1,seed:st.seed,x:st.x,speed:st.speed,weather:st.weather,stats:st.stats,rate:st.rate,hour:st.hour,yaw:st.yaw,pitch:st.pitch,dist:st.dist,orbit:st.orbit}));
function start(d){ if(d&&typeof d==='object'){ delete d.sky; delete d.flood; delete d.lens; if(!d.v4) delete d.x; if(!d.v2){ delete d.dist; delete d.pitch; } for(const k in d) if(k in st&&typeof d[k]===typeof st[k]) st[k]=d[k]; if(!WEATHER[st.weather]) st.weather='auto'; $('weather').value=st.weather; $('hour').value=st.hour; $('speed').value=st.speed; } st.stopped=st.x>STATION; setOrbit(st.orbit); setRate(st.rate); setStats(st.stats); resize(); K.setSeed(st.seed); light(); try{ jump(); }catch(e){ console.error(e); chunks.clear(); job=null; st.x=START; jump(); } /* сохранённое место сломано: начинаем с начала, а не с тёмного экрана */ $('load').remove(); if(TEST) window.game={glow,beast:addBeast,strike,ev,AIM,horn,FINDS,zap(){ bolt=0; },LEVELS,hits,setLevel:v=>{level=v;frameN=0;},stats,K,snd,sound,sea,birdU,foc,newWorld,crossing,herd,drive,st,wx,step,stream,draw,hud,jump,resize,renderer,chunks,pan,U}; else requestAnimationFrame(frame); }
if(hot?.ready) hot.ready(start); else start(hot?.data);

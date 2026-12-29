// СОБЫТИЯ В ПУТИ: огни на холмах, воздушный шар, призраки, птицы на проводах, метеорит.
// Ничего не появляется рядом с камерой: всё приходит издалека или проступает точками.
import * as THREE from './three.module.js';
import * as K from './world.js';
import * as G from './shaders.js';
import { Builder, homesFor } from './build.js';
const { W, BIOMES, END, STATION, pathZ, pathD, trackY, height, ground, clamp, lerp, ss } = K, V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), rnd=(a,b)=>a+Math.random()*(b-a);
const GHOST=BIOMES.findIndex(b=>b.haunt);
// насколько место проклято: 0 обычное, 1 у самого замка
export const haunt=x=>{ const q=x-K.CASTLE; return ss(-4680,-3870,q)*(1-ss(1980,2970,q))*(.62+.38*Math.max(1-ss(540,1800,Math.abs(q)),1-ss(450,1080,Math.abs(q+3150)))); };

export function createEvents(X){ const { U, scene, st, wx, herd, foc, cam, snd, say, emit }=X, u=v=>({value:v});
  const F=`uniform float uA; varying vec3 vW,vN,vC,vL,vM; varying float vE,vX; void main(){ float by=bayer4(gl_FragCoord.xy); if(uA<by) discard; vec3 n=normalize(vN), o=shade(vC,n,vW,0.); if(vE>2.) o=mix(o,vC*1.35,.45+.55*uNight); gl_FragColor=vec4(fogged(o,vW),gMist); }`;
  // призрак: плоская пиксельная картинка, всегда лицом к камере; к подолу редеет точками
  const VG=`uniform vec2 uSz; varying vec2 vU; varying vec3 vW; void main(){ vU=uv; vec3 o=modelMatrix[3].xyz-cameraPosition, r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]); r=normalize(vec3(r.x,0.,r.z)); o+=r*position.x*uSz.x+vec3(0.,(position.y+.5)*uSz.y,0.); vW=o+cameraPosition; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*o,1.); }`;
  const FG=`uniform float uA,uPh; uniform vec2 uSz; varying vec2 vU; varying vec3 vW;
float body(vec2 p,float t){ float y=p.y, sw=sin(y*4.5+t*1.6)*.05*(1.-y); p.x-=sw; float w=y>.70?sqrt(max(0.,.0625-(y-.70)*(y-.70)*.80)):.25+.10*pow((.70-y)/.70,1.5); float d=w-abs(p.x); float hem=.10+.055*sin(p.x*24.+t*2.2)+.03*sin(p.x*11.-t*1.3); d=min(d,(y-hem)*.8); vec2 a=vec2(abs(p.x)-.31,y-.50-.03*sin(t*1.9+sign(p.x)*1.2)); a=vec2(a.x*.86+a.y*.5,-a.x*.5+a.y*.86); d=max(d,.055-length(a*vec2(.55,1.))); return y>.985?-1.:d; }
void main(){ float by=bayer4(gl_FragCoord.xy), N=36.; vec2 q=(floor(vU*vec2(N*uSz.x/uSz.y,N))+.5)/vec2(N*uSz.x/uSz.y,N); vec2 p=vec2((q.x-.5)*uSz.x/uSz.y,q.y); float t=floor((uTime+uPh)*8.)/8., d=body(p,t); if(d<0.) discard; float a=uA*mix(.30,.95,smoothstep(.02,.55,p.y)); if(a<by) discard;
  float l=smoothstep(.0,.16,d)*.5+smoothstep(.2,.95,p.y)*.5-p.x*.5; vec3 c=l>.62?vec3(.93,1.,.95):l>.40?vec3(.70,.97,.82):vec3(.42,.84,.64); if(d<.03) c=vec3(.16,.44,.36);
  float sx=p.x-sin(p.y*4.5+t*1.6)*.05*(1.-p.y), blink=step(.04,fract((uTime+uPh*3.)*.21)); vec2 e=vec2(abs(sx)-.085,(p.y-.755)/mix(.2,1.,blink)); if(length(e*vec2(1.25,.8))<.042) c=vec3(.05,.13,.13); if(length(vec2(sx,p.y-.635)*vec2(1.1,.75))<.036) c=vec3(.05,.13,.13);
  c*=.60+.45*uNight; gl_FragColor=vec4(mix(c,fogged(c,vW),.4),0.); }`;
  const mk=(f)=>new THREE.ShaderMaterial({uniforms:{...U,uA:u(0)},vertexShader:G.solidV,fragmentShader:G.COMMON+f,side:THREE.DoubleSide});
  const add=(g,m,p)=>{ const q=new THREE.Mesh(g,m); q.frustumCulled=false; p.add(q); return q; }, group=()=>{ const g=new THREE.Group(); g.visible=false; scene.add(g); return g; };
  // сторона, куда сейчас смотрит камера
  const look=()=>{ const s=-Math.sin(X.pan.yaw); return Math.abs(s)>.25?Math.sign(s):Math.random()<.5?-1:1; };

  // ---------- далёкие огни ----------
  const N=8, lp=new Float32Array(N*3), la=new Float32Array(N*4), lg=new THREE.BufferGeometry(); lg.setAttribute('position',new THREE.BufferAttribute(lp,3)); lg.setAttribute('l',new THREE.BufferAttribute(la,4));
  { const m=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,vertexShader:`uniform float uPt,uFogK; attribute vec4 l; varying vec4 vL; void main(){ vec4 p=vec4(mat3(viewMatrix)*(position-cameraPosition),1.); gl_Position=projectionMatrix*p; { vec4 q=projectionMatrix*vec4(p.xy,min(p.z*.42,-1.),1.); gl_Position.z=q.z/q.w*gl_Position.w; } /* деревья рядом с огнём его не закрывают, холмы закрывают */ vL=l; vL.a*=exp(-pow(length(p.xyz)*uFogK*.55,1.7)); gl_PointSize=l.a>.01?clamp(15000./-p.z,64.,200.)*uPt:0.; }`,
      fragmentShader:`varying vec4 vL; void main(){ float r=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(vL.rgb*(pow(max(0.,1.-r),2.6)*.8+smoothstep(.27,.17,r)*1.3)*vL.a,1.); }`}); const p=new THREE.Points(lg,m); p.frustumCulled=false; p.renderOrder=6; scene.add(p); K.LOOSE.a.push(lg.attributes.position); }
  const lights=Array.from({length:N},()=>null);
  // вершина холма, которую видно от поезда
  function hill(x0,x1,o0,o1,s){ let best=null; for(let i=0;i<16;i++){ const x=rnd(x0,x1), q=i%4===3?-s:s, z=pathZ(x)+q*rnd(o0,o1), y=ground(x,z), t={}; if(y<K.waterAt(x,z,K.biomeAt(x,z,t).water)+.5) continue; let see=0; for(const f of [.25,.45,.65,.85,.95]) see=Math.max(see,height(lerp(foc.x+40,x,f),lerp(foc.z,z,f),true)-lerp(foc.y+12,y+3,f)); const v=y-Math.max(0,see)*6-(q===s?0:15); if(!best||v>best.v) best={x,y,z,v}; } return best; }
  function lamp(p,o){ const i=lights.indexOf(null); if(i<0||!p) return; lights[i]={...p,t:-(o.wait||0),T:o.T,c:o.c,beat:o.beat,k:o.k||1,ph:Math.random()*6}; }
  const BEAT=[1,0,1,0,1,1,1,0,0,0], FIRE=[1,.72,.36], GREEN=[.45,1,.65], SUNNY=[1,.97,.85];
  function lamps(dt){ for(let i=0;i<N;i++){ const q=lights[i]; if(!q){ la[i*4+3]=0; continue; } q.t+=dt; const b=q.t<0?0:BEAT[Math.floor(q.t/q.beat)%BEAT.length], sw=Math.sin(q.t*2.1+q.ph)*.5; q.a=(q.a||0)+(b-(q.a||0))*Math.min(1,dt*14); lp.set([q.x+sw,q.y+4.2+Math.abs(sw)*.3,q.z],i*3); la.set([...q.c,q.a*q.k],i*4); if(q.t>q.T||q.x-st.x<-230) lights[i]=null; } lg.attributes.position.needsUpdate=lg.attributes.l.needsUpdate=true; }

  // ---------- воздушный шар ----------
  const bal=(()=>{ const b=new Builder(), C=['#c8493c','#e8d9b8','#d99a3a','#e8d9b8'], R=6.4, pr=t=>t<.55?Math.sqrt(Math.max(0,1-(1-t/.55)**2)):lerp(1,.2,((t-.55)/.45)**1.35), S=20, M=12, P=(i,j)=>{ const t=j/M, a=i/S*6.2832, q=R*pr(t); return [Math.cos(a)*q,19-t*14.4,Math.sin(a)*q]; };
    for(let j=0;j<M;j++) for(let i=0;i<S;i++){ const a=(i+.5)/S*6.2832, up=lerp(.95,-.55,(j+.5)/M), h=Math.sqrt(1-up*up), patch=(i*7+j*3)%41===0; const c=patch?'#7a8a5a':j===5||j===6?'#5a3a4c':C[i%4], q=[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)]; b.face(q,[Math.cos(a)*h,up,Math.sin(a)*h],c,2); }
    b.box(0,0,0,1.9,1.25,1.9,'#8a6238').box(0,1.2,0,2.1,.18,2.1,'#5c3f28'); for(const x of [-.9,.9]) for(const z of [-.9,.9]) b.add('box',x*1.08,3,z*1.08,.07,3.5,.07,'#2f2830',0,z*.05,0,-x*.05); b.box(0,3.6,0,.5,.5,.5,'#5d626e'); for(let i=0;i<4;i++) b.add('ball',Math.cos(i*1.57)*1.15,.6,Math.sin(i*1.57)*1.15,.3,.42,.3,'#b9a888');
    for(const [x,z,c] of [[-.4,.25,'#4a5a72'],[.45,-.2,'#7a4a40']]) b.box(x,.9,z,.5,1,.36,c).box(x,1.95,z,.32,.36,.32,'#d8a888').box(x,2.25,z,.4,.16,.4,'#3a3040'); // двое в корзине, издалека только силуэты
    const m=mk(F), g=group(); add(b.geometry(),m,g); const f=new Builder(); f.add('tip',0,4.9,0,.42,1.8,.42,'#ffb050',3); const fire=add(f.geometry(),m,g); return {g,m,fire,on:null}; })();
  function flyBalloon(){ const s=look(); bal.on={t:0,x:st.x+rnd(330,390),o:s*rnd(85,125),h:rnd(38,52),burn:0,w:rnd(.42,.55)}; say('В небе воздушный шар, и в нём люди',7); }
  function balloon(dt){ const q=bal.on; bal.g.visible=!!q; if(!q) return; q.t+=dt; q.x+=Math.max(st.v*q.w,2)*dt; const dx=q.x-st.x, z=pathZ(q.x)*.4+q.o+pathZ(st.x)*.6; q.y??=trackY(q.x)+q.h; q.y+=(Math.max(trackY(q.x),ground(q.x,z)*.6)+q.h-q.y)*dt*.3; q.z=z; q.burn-=dt; if(q.burn<-3.5-Math.sin(q.t)*2) q.burn=1.1; bal.fire.visible=q.burn>0; bal.fire.scale.y=.85+.3*Math.sin(q.t*31); bal.g.position.set(q.x,q.y+Math.sin(q.t*.5)*1.2,z); bal.g.rotation.set(Math.sin(q.t*.6)*.03,q.t*.05,Math.sin(q.t*.45)*.04); bal.m.uniforms.uA.value=Math.min(1,q.t/6,Math.max(0,(dx+250)/60)); if(dx<-250) bal.on=null; }

  // ---------- призраки ----------
  const gh=(()=>{ const g=new THREE.PlaneGeometry(1,1); return Array.from({length:12},(_,i)=>{ const H=rnd(2.9,3.9), m=new THREE.ShaderMaterial({uniforms:{...U,uA:u(0),uPh:u(i*2.7),uSz:u(new THREE.Vector2(H*.86,H))},vertexShader:VG,fragmentShader:G.COMMON+FG,side:THREE.DoubleSide}), h=group(); add(g,m,h); return {h,m,a:0,on:null,ph:i*1.7}; }); })();
  let ghT=0, scare=0, moan=5; const HOUNT=new Set(['grave','ghosthouse','belfry','dracula']);
  function ghosts(dt){ const hx=haunt(st.x+60); scare-=dt; if(hx>.02&&(ghT-=dt)<0){ ghT=.35; const f=gh.find(q=>!q.on); if(f){ const c=Math.floor((st.x+rnd(40,230))/60), l=homesFor(c,60).filter(h=>HOUNT.has(h.kind)); if(l.length){ const h=l[Math.random()*l.length|0], house=h.kind==='ghosthouse'||h.kind==='belfry', big=h.kind==='grave'?8:h.kind==='dracula'?21:6; f.on={x:h.x+rnd(-1,1)*big,z:house?h.z-Math.sign(h.z-pathZ(h.x))*rnd(5.5,9):h.z+rnd(-1,1)*big*.7,q:house?rnd(.5,1.8):rnd(1.2,4),w:rnd(.12,.35)*(Math.random()<.5?-1:1),t:0,T:rnd(16,34),up:rnd(.3,1.6)}; } } }
    for(const f of gh){ const q=f.on; f.h.visible=!!q&&f.a>.02; if(!q){ f.a=0; continue; } q.t+=dt; const a=f.ph+q.t*q.w, x=q.x+Math.cos(a)*q.q, z=q.z+Math.sin(a)*q.q, near=Math.abs(z-pathZ(x))<4.5; f.h.position.set(x,Math.max(ground(x,z),trackY(x)-3)+q.up+Math.sin(q.t*1.3+f.ph)*.35,z); const to=scare>0||q.t>q.T||near?0:lerp(.42,1,U.uNight.value)*Math.min(1,hx*1.6); f.a+=(to-f.a)*Math.min(1,dt*(scare>0?3.5:.8)); f.m.uniforms.uA.value=f.a; if((q.t>q.T&&f.a<.03)||x-st.x<-190) f.on=null; }
    if(hx>.4&&(moan-=dt)<0){ moan=rnd(14,30); snd.moan?.(.4+.5*hx); } }

  // ---------- табун, который скачет рядом с поездом ----------

  // ---------- птицы на проводах: сидят, пока поезд не поравняется с ними ----------
  const NP=30, pr=(()=>{ const b=new Builder(), W=[], c='#2c2a38', c2='#575368'; b.add('ball',0,0,0,.30,.13,.13,c).add('ball',.26,.10,0,.11,.10,.10,c).add('tip',.40,.10,0,.035,.13,.035,'#d9a04a',0,0,0,-1.57).box(-.38,-.02,0,.28,.035,.12,c).add('ball',.06,-.03,0,.2,.11,.11,c2); const n0=b.p.length/3; for(const s of [-1,1]){ b.add('box',-.02,.05,s*.24,.24,.03,.32,c).add('box',-.07,.05,s*.52,.17,.025,.28,'#1f1d2a'); } for(let i=0;i<b.p.length/3;i++) W.push(i<n0?0:Math.sign(b.p[i*3+2]));
    const g=new THREE.InstancedBufferGeometry(), f=(a,n)=>new THREE.Float32BufferAttribute(a,n); g.setAttribute('position',f(b.p,3)); g.setAttribute('normal',f(b.n,3)); g.setAttribute('color',f(b.c,3)); g.setAttribute('w',f(W,1)); const P=new THREE.InstancedBufferAttribute(new Float32Array(NP*3),3), D=new THREE.InstancedBufferAttribute(new Float32Array(NP*4),4); g.setAttribute('iP',P); g.setAttribute('iD',D); g.instanceCount=NP;
    const m=new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:`attribute vec3 color,iP; attribute vec4 iD; attribute float w; varying vec3 vW,vN,vC; varying float vA; void main(){ float f=iD.z; vec3 p=position, n=normal; if(abs(w)>.5){ float z=abs(p.z), a=sin(iD.y)*.95*f+mix(-1.15,.12,f); float q=(z-.08)*mix(.12,1.,f); p.x-=(1.-f)*z*.38; p.z=w*(.08+cos(a)*q); p.y+=sin(a)*q; } float t=(1.-f)*.55; p.xy=mat2(cos(t),sin(t),-sin(t),cos(t))*p.xy; float c=cos(iD.x), s=sin(iD.x); mat3 R=mat3(c,0.,-s, 0.,1.,0., s,0.,c); p=R*p*1.3; vN=normalize(R*n); vC=color; vA=iD.w; vW=iP+p; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(iP-cameraPosition+p),1.); }`,
      fragmentShader:G.COMMON+`varying vec3 vW,vN,vC; varying float vA; void main(){ if(vA<bayer4(gl_FragCoord.xy)) discard; gl_FragColor=vec4(fogged(shade(vC,normalize(vN),vW,0.),vW),.5*gMist); }`}); const o=new THREE.Mesh(g,m); o.frustumCulled=false; o.visible=false; scene.add(o); K.LOOSE.a.push(P); return {o,P,D,B:null,cry:0}; })();
  // сажаем стаю на несколько соседних пролётов; d: как далеко впереди
  function perch(d0,d1){ const S=[]; for(const c of X.chunks.values()) for(let i=0;i<(c.wires?.length||0);i+=6){ const x=c.wires[i]-st.x; if(x>d0&&x<d1) S.push([c.wires,i]); } if(S.length<40) return false; const at=S[Math.random()*S.length|0], x0=at[0][at[1]], near=S.filter(([a,i])=>Math.abs(a[i]-x0)<27); if(near.length<24) return false;
    const B=[]; for(let t=0;t<260&&B.length<NP;t++){ const [a,i]=near[Math.random()*near.length|0], k=Math.random(), x=lerp(a[i],a[i+3],k), y=lerp(a[i+1],a[i+4],k)+.17, z=lerp(a[i+2],a[i+5],k); if(B.some(q=>Math.abs(q.x-x)<.95&&Math.hypot(q.y-y,q.z-z)<.4)) continue; B.push({x,y,z,yaw:(Math.random()<.5?1:-1)*1.5708+rnd(-.35,.35)-Math.atan(pathD(x)),f:0,ph:Math.random()*6,t:-1,wait:rnd(0,.75),a:0,look:rnd(1,5)}); } pr.B=B; pr.t=0; pr.gone=false; return true; }
  const startle=()=>{ if(pr.B) for(const q of pr.B) if(q.t<0){ q.t=0; q.wait*=.7; } };
  function perched(dt){ const B=pr.B; pr.o.visible=!!B; if(!B) return; pr.t+=dt; let left=0; for(let i=0;i<NP;i++){ const q=B[i]; if(!q){ pr.D.setW(i,0); continue; }
      if(q.t<0){ if(q.x-st.x<5&&st.v>1) q.t=0; if((q.look-=dt)<0){ q.look=rnd(1.5,6); q.yaw+=rnd(-.5,.5); } }
      if(q.t>=0&&(q.wait-=dt)<0){ if(!pr.gone){ pr.gone=true; snd.flutter?.(1); } q.t+=dt; if(!q.v){ const s=Math.sign(q.z-pathZ(q.x))||-1; q.h=Math.atan2(-s*rnd(.5,1.2),rnd(.5,1.4)); q.v=rnd(3,4.5); q.up=rnd(4,6.5); q.w=rnd(-.16,.16); } q.f=Math.min(1,q.f+dt*7); q.v+=(rnd(11,15)-q.v)*Math.min(1,dt*.9); q.up+=((q.t<4?2.6:.8)-q.up)*Math.min(1,dt*.8); q.h+=(q.w+Math.sin(q.t*1.7+i)*.12)*dt; q.x+=Math.cos(q.h)*q.v*dt; q.z-=Math.sin(q.h)*q.v*dt; q.y+=q.up*dt; q.ph+=dt*(q.t<1.5?30:21); let e=q.h-q.yaw; e=Math.atan2(Math.sin(e),Math.cos(e)); q.yaw+=e*Math.min(1,dt*7); }
      q.a=Math.min(1,pr.t/2.5,q.t>0?Math.max(0,(13-q.t)/3.5):1); if(q.a>0&&q.x-st.x>-260) left++; pr.P.setXYZ(i,q.x,q.y,q.z); pr.D.setXYZW(i,q.yaw,q.ph,q.f,q.a); } pr.P.needsUpdate=pr.D.needsUpdate=true; if(pr.t>3&&!left) pr.B=null; }

  // ---------- птицы, которых гудок поднимает с деревьев ----------
  const NF=54, fl=(()=>{ const g=pr.o.geometry.clone(), P=new THREE.InstancedBufferAttribute(new Float32Array(NF*3),3), D=new THREE.InstancedBufferAttribute(new Float32Array(NF*4),4); g.setAttribute('iP',P); g.setAttribute('iD',D); g.instanceCount=NF; const o=new THREE.Mesh(g,pr.o.material); o.frustumCulled=false; o.visible=false; scene.add(o); K.LOOSE.a.push(P); return {o,P,D,B:null}; })();
  function flush(sure){ if(fl.B||(!sure&&Math.abs(Math.sin(Math.floor(st.x/260)*12.9898+K.SEED)*43758.5453)%1>.6)) return false; const S=[]; for(const c of X.chunks.values()) for(const t of c.trees||[]){ const a=t.m.geometry.attributes.iP; for(let i=0;i<a.count;i++){ const x=a.getX(i)+c.org, z=a.getZ(i), dx=x-st.x, d=Math.abs(z-pathZ(x)); if(dx>-45&&dx<95&&d>7&&d<48) S.push([x,a.getY(i),z,d]); } } if(S.length<5) return false;
    const B=[], n=4+Math.random()*3|0; for(let k=0;k<n;k++){ const q=S[Math.random()*S.length|0], m=5+Math.random()*7|0, w=rnd(.05,.7), s=Math.sign(q[2]-pathZ(q[0]))||1, h=Math.atan2(-s*rnd(.4,1.3),rnd(-.7,1.2)); for(let i=0;i<m&&B.length<NF;i++) B.push({x:q[0]+rnd(-1.4,1.4),y:q[1]+rnd(3.4,6),z:q[2]+rnd(-1.4,1.4),h:h+rnd(-.5,.5),yaw:h,v:rnd(3,5),up:rnd(4.5,8),w:rnd(-.2,.2),ph:rnd(0,6),wait:w+rnd(0,.55),t:0}); } fl.B=B; snd.flutter?.(.8); return true; }
  function flushed(dt){ const B=fl.B; fl.o.visible=!!B; if(!B) return; let left=0; for(let i=0;i<NF;i++){ const q=B[i]; if(!q||(q.wait-=dt)>0){ fl.D.setXYZW(i,0,0,0,0); if(q) left++; continue; } q.t+=dt; q.v+=(rnd(11,15)-q.v)*Math.min(1,dt*.9); q.up+=((q.t<3?2.4:.6)-q.up)*Math.min(1,dt*.8); q.h+=(q.w+Math.sin(q.t*1.9+i)*.18)*dt; q.x+=Math.cos(q.h)*q.v*dt; q.z-=Math.sin(q.h)*q.v*dt; q.y+=q.up*dt; q.ph+=dt*(q.t<1.5?31:22); const a=Math.min(1,q.t/.25,(12-q.t)/3.5); if(a>0) left++; fl.P.setXYZ(i,q.x,q.y,q.z); fl.D.setXYZW(i,q.h,q.ph,1,Math.max(0,a)); } fl.P.needsUpdate=fl.D.needsUpdate=true; if(!left) fl.B=null; }

  // ---------- метеорит ----------
  const METEOR=false, met={t:9,on:false,boom:false}; let metAt=0;
  const clear=()=>wx.o<.42&&wx.f<.45&&wx.z<.3;
  // падает в кадр: направление и высоту берём у камеры в момент старта, полёт целиком помещается на экран
  const view=()=>{ const e=cam.matrixWorld.elements, v=Math.tan(cam.fov*Math.PI/360); return {yaw:Math.atan2(e[10],-e[8]),top:Math.asin(Math.max(-1,Math.min(1,-e[9])))+Math.atan(v),half:Math.atan(v*cam.aspect)}; };
  const skyline=a=>{ let m=.01; for(let d=30;d<420;d+=d*.16){ const x=cam.position.x+Math.cos(a)*d, z=cam.position.z-Math.sin(a)*d; m=Math.max(m,Math.atan2(height(x,z,true)+(d<60?4:11)-cam.position.y,d)); } return m; };
  // место падения: ближе к середине кадра, но там, где над холмами видно больше неба
  const spot=()=>{ const q=view(); let best=-9; for(let i=-6;i<=6;i++){ const o=i/6*.7, a=q.yaw+o*q.half, r=q.top-skyline(a), k=Math.min(r,.24)-Math.abs(o)*.10; if(k>best){ best=k; q.b=a; q.o=o; q.room=r; } } return q; };
  const meteor=()=>{ const q=spot(), s=q.o>0?1:q.o<0?-1:Math.random()<.5?-1:1; met.on=true; met.t=0; met.boom=false; met.b=q.b; met.a=q.b-s*Math.min(.42,q.half*.8); met.e=Math.max(.10,Math.min(.42,q.top-.02)); say('Метеорит падает за горизонт',6); };
  U.uMet=u(new THREE.Vector4(0,1,0,0)); U.uMetV=u(V3(0,-1,0)); U.uMetF=u(V3(1,0,0)); U.uMetA=u(V3(0,0,0)); for(const k of ['uMet','uMetV','uMetF','uMetA']) X.sky.uniforms[k]=U[k];
  const dir=(a,e)=>V3(Math.cos(a)*Math.cos(e),Math.sin(e),-Math.sin(a)*Math.cos(e));
  function wonders(dt){ 
    /* МЕТЕОРИТ ОТКЛЮЧЁН по просьбе Виталия 29.12.2026: похоже на ракету. Чтобы вернуть, поставить METEOR=true */
    if(METEOR&&metAt&&st.x>metAt&&clear()&&U.uNight.value>.85&&!K.tunnelAt(st.x)&&spot().room>.13){ metAt=0; meteor(); } met.t+=dt; const D=3.3, t=met.t/D, p=U.uMet.value, A=U.uMetA.value, fl=met.on?(met.t<D*.97?0:Math.exp(-(met.t-D*.97)*.8)):0;
    if(met.on){ const k=Math.min(1.02,t*(.72+.28*t)), a=lerp(met.a,met.b,k), el=lerp(met.e,-.04,k), d=dir(a,el), d2=dir(lerp(met.a,met.b,k+.02),lerp(met.e,-.04,k+.02)), s=dir(met.a,met.e); p.set(d.x,d.y,d.z,t<1.02?Math.min(1,t*6)*(.93+.07*Math.sin(met.t*31)):0); U.uMetV.value.copy(d2).sub(d).normalize(); A.set(Math.min(1,t*4)*Math.max(0,1-Math.max(0,met.t-D)/5.5),d.distanceTo(s),met.t); } else { p.w=0; A.x=0; }
    const b=dir(met.b??0,0); U.uMetF.value.set(b.x,b.z,fl); if(met.on&&met.t>5&&!met.boom){ met.boom=true; snd.lightning(.9); } if(met.t>9) met.on=false; if(met.on) U.uFlash.value=Math.max(U.uFlash.value,p.w*(.08+.10*Math.min(1,met.t/3.3)),fl*.34); }

  // ---------- падающие звёзды: одна или две за ночь, тонкая короткая черта там, куда смотрит камера ----------
  // uFall: направление начала полёта (угол, высота), сколько пролетела 0..1, яркость; uFallD: куда летит и длина пути
  U.uFall=u(new THREE.Vector4()); U.uFallD=u(V3(0,-1,.2)); for(const k of ['uFall','uFallD']) X.sky.uniforms[k]=U[k];
  const fs={t:9,left:-1,wait:0}; const shoot=()=>{ const q=view(), a=q.yaw+rnd(-.6,.6)*q.half, lo=skyline(a), e=lerp(lo,Math.min(q.top,1.1),rnd(.62,.86)), s=Math.random()<.5?-1:1, l=Math.min(rnd(.10,.17),(e-lo)*.8), w=rnd(.5,1.0); U.uFall.value.set(a,e,0,0); U.uFallD.value.set(s*Math.cos(w),-Math.sin(w),l); fs.t=0; };
  function falling(dt){ const N=U.uNight.value, F=U.uFall.value; fs.t+=dt; const k=fs.t/.75; F.z=k; F.w=k<1?Math.min(1,k*7)*(1-k*k):0;
    if(N<.3){ fs.left=-1; return; } if(N<.85||U.uHaunt.value>.3) return; if(fs.left<0){ fs.left=Math.random()<.5?1:2; fs.wait=rnd(15,70); } if(fs.left>0&&(fs.wait-=dt)<0){ const q=view(); if(clear()&&!K.tunnelAt(cam.position.x)&&q.top-skyline(q.yaw)>.06){ shoot(); fs.left--; fs.wait=rnd(60,110); } else fs.wait=2; } }

  // ---------- летучие мыши у замка Дракулы: кружат у башен, часть долетает до поезда; от гудка разлетаются ----------
  const NM=46, bt=(()=>{ const P=[], C=[], B=[], tri=(...q)=>{ for(const [x,y,z,c] of q){ P.push(x,y,z); const k=c||0; C.push(k); } };
    const ring=[[-.30,.02],[-.14,.10],[.06,.12],[.20,.09],[.30,.10],[.40,.03]]; for(let i=0;i<ring.length-1;i++) for(let k=0;k<5;k++){ const pt=(r,q)=>[r[0],Math.sin(q*1.2566)*r[1],Math.cos(q*1.2566)*r[1],.6], a=pt(ring[i],k), b=pt(ring[i],k+1), c=pt(ring[i+1],k+1), d=pt(ring[i+1],k); tri(a,b,c); tri(a,c,d); }
    for(const s of [-1,1]){ tri([.24,.07,s*.10,.6],[.33,.07,s*.03,.6],[.30,.24,s*.09,.6]); /* ухо */
      // крыло: передний край с пальцем, задний край вырезан фестонами
      const L=[[.16,.08],[.27,.42],[.16,.78],[.02,1.14],[-.13,1.42]], T=[[-.22,.08],[-.10,.26],[-.32,.46],[-.12,.66],[-.34,.88],[-.14,1.04],[-.13,1.42]], n=L.length; const at=z=>{ for(let i=0;i<n-1;i++) if(z<=L[i+1][1]) return lerp(L[i][0],L[i+1][0],(z-L[i][1])/(L[i+1][1]-L[i][1])); return L[n-1][0]; };
      for(let i=0;i<T.length-1;i++){ const a=T[i], b=T[i+1], A=[at(a[1]),0,s*a[1],.1], B2=[at(b[1]),0,s*b[1],.1], c=[a[0],0,s*a[1],.25], d=[b[0],0,s*b[1],.25]; tri(A,B2,d); tri(A,d,c); } }
    const g=new THREE.InstancedBufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('k',new THREE.Float32BufferAttribute(C,1)); for(let i=0;i<NM;i++) B.push(Math.random(),Math.random(),Math.random(),i/NM); g.setAttribute('i',new THREE.InstancedBufferAttribute(new Float32Array(B),4)); g.instanceCount=NM;
    const m=new THREE.ShaderMaterial({uniforms:{...U,uC:u(V3()),uTo:u(V3()),uT:u(0),uN:u(0),uS:u(0)},side:THREE.DoubleSide,vertexShader:`attribute vec4 i; attribute float k; uniform vec3 uC,uTo; uniform float uT,uN,uS; varying vec3 vW; varying float vK,vA;
vec3 path(float t){ float far=step(.80,i.w), w=(i.x<.5?-1.:1.)*mix(.42,.80,i.y)*mix(1.,.62,far), a=t*w+i.z*6.2832; float R=mix(15.+15.*i.x,34.+14.*i.x,far)+4.*sin(t*.7+i.y*40.)+uS*(18.+26.*i.y); vec3 c=mix(uC,uTo,far*.55);
 return c+vec3(cos(a)*R,mix(34.+34.*i.z,20.+12.*i.z,far)+3.2*sin(t*1.1+i.x*50.)+1.1*sin(t*3.7+i.y*60.)+uS*9.*i.z,sin(a)*R*.82)+vec3(sin(t*2.3+i.y*30.),0.,cos(t*1.9+i.z*30.))*1.6; }
void main(){ float t=uT+i.w*13., on=step(i.w*(i.w<.8?1.:1.)*.999,uN); vec3 o=path(t), v=path(t+.12)-o; vec3 f=normalize(vec3(v.x,v.y*.45,v.z)), sd=normalize(vec3(-f.z,0.,f.x)), up=cross(sd,f); vec3 v2=path(t+.4)-path(t+.28); float turn=clamp(dot(v2-v,sd)*2.2,-.7,.7);
 float ph=t*mix(15.,20.,i.y)+i.x*6., gl=smoothstep(.55,.9,sin(t*1.3+i.z*20.)), A=mix(1.,.18,gl), s=abs(position.z), g=sign(position.z), a=.12+.95*A*sin(ph), b=a-.10+.85*A*sin(ph-1.0)-.25*gl, u1=min(s,.5), u2=max(s-.5,0.), dn=.5+.5*cos(ph); vec3 p=position; p.y+=sin(a)*u1+sin(b)*u2; p.z=g*(cos(a)*u1+cos(b)*u2*mix(.72,1.,dn)); p.x-=u2*.30*(1.-dn)*A; p.y-=.10*A*sin(ph);
 float c=cos(turn), q=sin(turn); p.yz=vec2(p.y*c-p.z*q,p.y*q+p.z*c); p*=1.35+.5*i.y; vW=o+f*p.x+up*p.y+sd*p.z; vK=k; vA=on; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(vW-cameraPosition),1.); if(on<.5) gl_Position=vec4(2.,2.,2.,1.); }`,
      fragmentShader:G.COMMON+`uniform float uA; varying vec3 vW; varying float vK,vA; void main(){ if(uA<bayer4(gl_FragCoord.xy)) discard; vec3 c=mix(vec3(.055,.045,.085),vec3(.15,.11,.17),vK); gl_FragColor=vec4(mix(c,fogged(c,vW),.45),0.); }`}); m.uniforms.uA=u(0); const o=new THREE.Mesh(g,m); o.frustumCulled=false; o.visible=false; scene.add(o); K.LOOSE.u.push(m.uniforms.uC.value,m.uniforms.uTo.value); return {o,m,at:null,a:0,s:0,cry:4}; })();
  function bats(dt){ const X0=K.CASTLE, d=Math.abs(st.x-X0), on=d<520&&haunt(st.x)>.05; bt.a+=((on?1:0)-bt.a)*Math.min(1,dt*.9); bt.o.visible=bt.a>.02; if(!on&&!bt.o.visible){ bt.at=null; return; } if(!on&&!bt.at) return;
    if(!bt.at){ const h=[-1,0,1].flatMap(q=>homesFor(Math.floor(X0/60)+q,60)).find(h=>h.kind==='dracula'); if(!h) return; bt.at=h; const M=bt.m.uniforms; M.uC.value.set(h.x,h.y,h.z); M.uTo.value.set(h.x,Math.max(h.y-6,trackY(h.x)-8),pathZ(h.x)); }
    const M=bt.m.uniforms, N=U.uNight.value; M.uT.value+=dt*(1+.7*bt.s); if(M.uT.value>4000) M.uT.value-=4000; M.uN.value=N>.6?1:.45; /* днём их меньше */ M.uA.value=Math.min(1,bt.a*1.05); bt.s=Math.max(0,bt.s-dt*.16); M.uS.value=ss(0,1,Math.min(1,bt.s))*1.;
    if((bt.cry-=dt)<0){ bt.cry=rnd(2.5,7); if(d<230&&N>.3) snd.voice?.('bat',.9*(1-d/260),undefined,.7); } }

  // ---------- расписание ----------
  let tBal=150, tPer=300;
  function step(dt){ const calmSky=wx.g<1.7&&wx.r<.35&&wx.f<.5&&wx.s<.6;
    if((tBal-=dt)<0){ tBal=20; if(!bal.on&&calmSky&&U.uNight.value<.6&&!haunt(st.x+300)&&Math.abs(st.x-STATION)>500){ flyBalloon(); tBal=rnd(300,620); } }
    if((tPer-=dt)<0) tPer=!pr.B&&wx.r<.3&&wx.g<2.2&&U.uNight.value<.7&&perch(330,440)?rnd(600,1200):5; // очень редко
    lamps(dt); balloon(dt); ghosts(dt); perched(dt); flushed(dt); wonders(dt); falling(dt); bats(dt); }
  // гудок: звери врассыпную, призраки тают
  function honk(){ for(const a of herd){ const d=a.z-pathZ(a.x); if(Math.abs(a.x-st.x+10)<150&&Math.abs(d)<85&&a.st!=='cross'){ a.st='flee'; a.t=3.5+Math.random()*2.5; a.dir=Math.atan2(-Math.sign(d||1),(Math.random()-.5)*1.5); } } scare=7; if(bt.at&&Math.abs(st.x-K.CASTLE)<260) bt.s=1.6; if(pr.B&&pr.B[0]&&Math.abs(pr.B[0].x-st.x)<170) startle(); flush(); if(bal.on) bal.on.burn=2.4; }
  function reset(all){ lights.fill(null); bal.on=null; pr.B=null; pr.o.visible=false; fl.B=null; fl.o.visible=false; for(const f of gh){ f.on=null; f.a=0; f.h.visible=false; } bal.g.visible=false; met.on=false; fs.t=9; U.uFall.value.w=0; bt.at=null; bt.a=0; bt.o.visible=false; if(all){ metAt=rnd(5000,END*.6); tBal=rnd(90,200); tPer=rnd(240,600); } }
  // показать сразу, из настроек
  const SHOW={ perch(){ for(let i=0;i<30&&!perch(55+i*8,110+i*10);i++); }, balloon:flyBalloon, star(){ night(); shoot(); }, meteor(){ if(!METEOR) return; night(); st.pitch=Math.min(st.pitch,.12); setTimeout(meteor,X.TEST?0:2500); } }, night=()=>{ if(U.uNight.value<.85) X.toHour(22.5); };
  const HARD=/meteor|balloon/; function show(k){ if(!SHOW[k]) return; if(HARD.test(k)&&(wx.f>.4||wx.o>.4)) X.weather('broken'); SHOW[k](); }
  reset(true);
  return { pts:scene.children.find(o=>o.geometry===lg), step, honk, reset, show, flush, fl, bal, pr, gh, bt, fs, shoot, view, skyline, lights, haunt }; }

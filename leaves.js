// ЛИСТОПАД: листья лежат на земле (рисует terrainF, uLeaf), а здесь те, что поднимаются с неё.
// Каждый лист плывёт в поле скоростей: ветер у земли, несколько низких вихрей и вихревой след поезда. Выше трёх метров ничего не поднимается
import * as THREE from './three.module.js';
import * as G from './shaders.js';
import { pathZ, pathD, trackY, ground, waterAt, biomeAt, tunnelAt, gareAt, LOOSE } from './world.js';

export function createLeaves({scene,U,st,wx,foc,mat,small,LEN}){
  const N=small?460:1400, NW=small?4:8, p=new Float32Array(N*3), k=new Float32Array(N*4), v=new Float32Array(N*3), gy=new Float32Array(N), life=new Float32Array(N), g=new THREE.BufferGeometry(); let ni=0, frame=0, live=0;
  g.setAttribute('position',new THREE.BufferAttribute(p,3)); g.setAttribute('lk',new THREE.BufferAttribute(k,4)); // lk: видимость, размер, цвет, фаза
  const m=mat(`attribute vec4 lk; uniform float uPt; varying vec4 vK; varying vec3 vW; void main(){ vK=lk; vW=position; vec4 q=vec4(mat3(viewMatrix)*(position-cameraPosition),1.); gl_Position=lk.x>0.?projectionMatrix*q:vec4(2.,2.,2.,1.); gl_PointSize=clamp(lk.y*1600.*uPt/-q.z,1.6,22.*uPt+2.); }`,
    G.COMMON+`varying vec4 vK; varying vec3 vW; void main(){ if(vK.x<bayer4(gl_FragCoord.xy)) discard; float a=vK.w*6.28+uTime*(1.5+3.*fract(vK.w*7.)), c=cos(a), s=sin(a); vec2 q=mat2(c,-s,s,c)*(gl_PointCoord-.5)*2.; q.y/=.30+.45*abs(sin(uTime*(2.+4.*fract(vK.w*13.))+vK.w*40.)); if(abs(q.y)>1.-q.x*q.x) discard; // лист с острыми концами кувыркается
      vec3 l=vK.z<.45?vec3(.95,.74,.22):vK.z<.72?vec3(.90,.58,.17):vK.z<.9?vec3(.80,.40,.14):vec3(.55,.36,.18); l*=q.y>0.?1.12:.72; gl_FragColor=vec4(fogged(shade(l,vec3(0.,1.,0.),vW,0.),vW),0.); }`);
  const pts=new THREE.Points(g,m); pts.frustumCulled=false; pts.renderOrder=2; pts.visible=false; scene.add(pts); LOOSE.a.push(g.attributes.position);
  const R=(a=1,b=0)=>b+Math.random()*(a-b), B={}, wet=(x,z,y)=>y<waterAt(x,z,biomeAt(x,z,B).water)+.05;
  const add=(x,z,vx,vy,vz,t)=>{ const y=ground(x,z); if(wet(x,z,y)) return; const i=ni++%N; p[i*3]=x; p[i*3+1]=y+.05; p[i*3+2]=z; v[i*3]=vx; v[i*3+1]=vy; v[i*3+2]=vz; gy[i]=y; life[i]=t; k[i*4]=1; k[i*4+1]=R(.40,.22); k[i*4+2]=Math.random(); k[i*4+3]=Math.random(); };
  // вихрь: место, радиус, высота, сколько осталось жить
  const W=Array.from({length:NW},()=>({x:0,z:0,y:0,r:1,h:2,t:0,T:1,s:1,w:R(4)}));
  let due=0, tr=0;
  const reset=()=>{ life.fill(0); for(let i=0;i<N;i++) k[i*4]=0; for(const w of W){ w.t=0; w.w=R(2.5); } g.attributes.lk.needsUpdate=true; };
  function step(dt){ const A=U.uLeaf.value; if(A<.12&&!live){ pts.visible=false; return; } frame++; const wind=.5+.55*Math.min(wx.g,3), wxv=-1.5*wind, wzv=.62*wind, inT=tunnelAt(foc.x)||gareAt(foc.x,6), f=st.v/14, on=A>.12&&!inT&&wx.r+wx.u+wx.v<.2; /* в дождь листья не взлетают */
    for(const w of W){ if(w.t>0){ w.t-=dt; w.x+=wxv*.55*dt; w.z+=wzv*.55*dt; if((frame&7)===0) w.y=ground(w.x,w.z); if(on) for(let c=Math.floor(dt*(small?30:44)*A+Math.random());c>0;c--){ const a=R(6.283), q=Math.sqrt(Math.random())*w.r*1.5; add(w.x+Math.cos(a)*q,w.z+Math.sin(a)*q,0,R(1),0,R(5,2.5)); } }
      else if((w.w-=dt)<0&&on){ const s=Math.random()<.5?-1:1, x=foc.x+R(48,-48), z=pathZ(x)+s*R(34,5.5), y=ground(x,z); w.w=R(3.5,.6); if(wet(x,z,y)) continue; w.x=x; w.z=z; w.y=y; w.r=R(2.4,1.1); w.h=R(2.7,1.5); w.t=w.T=R(6.5,3.5); w.s=Math.random()<.5?-1:1; } }
    // позёмка: листья бегут по земле с ветром короткими скачками
    due+=dt*46*A*(on?1:0); for(;due>1;due--){ const x=foc.x+R(50,-50), z=pathZ(x)+R(40,-40); if(Math.abs(z-pathZ(x))>3) add(x,z,wxv*R(1.6,.8),R(1.7,.5),wzv*R(1.6,.8),R(3.5,1.5)); }
    // поезд: листья вырываются из-под колёс и крутятся за последним вагоном
    if(on&&st.v>1.5){ tr+=st.v*dt*(small?5:13)*A; for(;tr>1;tr--){ const tail=Math.random()<.45, x=st.x-(tail?LEN+R(5):R(LEN)), s=Math.random()<.5?-1:1; if(tunnelAt(x)||gareAt(x,4)) continue; const d=pathD(x), n=1/Math.hypot(1,d), o=s*(tail?R(1.9):R(2.7,1.75)); add(x-d*n*o,pathZ(x)+n*o,st.v*.3+-d*n*s*R(2),R(5,2)*Math.min(1.2,f),d*st.v*.3+n*s*R(3,.8)*f,R(5,2.2)); } } else tr=0;
    live=0; const T=U.uTime.value;
    for(let i=0;i<N;i++){ if(life[i]<=0) continue; life[i]-=dt; const j=i*3; if(life[i]<=0){ k[i*4]=0; continue; } live++; k[i*4]=Math.min(1,life[i]*2.2);
      const x=p[j], y=p[j+1], z=p[j+2]; if(((i+frame)&7)===0) gy[i]=ground(x,z); const h=y-gy[i], ph=k[i*4+3]*6.283, lift=Math.max(0,1-h/3), low=h<.09; if(low) life[i]-=dt*1.6; let vx=low?wxv*.15:wxv*(.45+.25*h), vy=low?-.2:-1.05+.5*Math.sin(T*3.1+ph*3), vz=low?wzv*.15:wzv*(.45+.25*h); if(!low){ vx+=.7*Math.sin(T*2.3+ph); vz+=.7*Math.cos(T*2.7+ph*2); }
      for(const w of W){ if(w.t<=0) continue; const dx=x-w.x, dz=z-w.z, d=Math.hypot(dx,dz); if(d>w.r*2.6||h>w.h+.6) continue; const e=Math.min(1,w.t,(w.T-w.t)*1.4), q=d/w.r, a=e*4.4*(q<1?q:1/(q*q))*w.s, pull=e*(1.1*(1-h/w.h)-.8*Math.max(0,h/w.h-.5)), id=1/(d+.05); vx+=-dz*id*a-dx*id*pull; vz+=dx*id*a-dz*id*pull; vy+=e*3.6*Math.exp(-q*q*.8)*Math.max(0,1-h/w.h); }
      { const back=st.x-x; if(back>-3&&back<LEN+26&&f>.1){ const D=pathD(x), n=1/Math.hypot(1,D), lat=(z-pathZ(x))*n, al=Math.abs(lat), past=Math.max(0,back-LEN), e=Math.min(1.3,f)*Math.exp(-Math.max(0,al-1.7)*.62)*Math.exp(-past*.09), s=lat<0?-1:1; if(e>.03){ const sw=Math.sin(x*.55+T*3.4+s*1.3+ph*.35), c2=Math.cos(x*.55+T*3.4+s*1.3+ph*.35); vx+=e*(st.v*.34+2.2*c2); vz+=e*D*st.v*.34; vy+=e*(2.5+3.2*sw)*lift; const o=e*(past>0?-1.6*s+2.6*c2:1.1*s+1.8*c2*s); vx-=D*n*o; vz+=n*o; }
          if(past<=0&&al<1.75&&back>0&&h<4){ const o=1.75*s-lat; p[j]-=D*n*o; p[j+2]+=n*o; } } } // сквозь вагоны не летят
      const q=Math.min(1,dt*(low?7:4.2)); v[j]+=(vx-v[j])*q; v[j+1]+=(vy-v[j+1])*q; v[j+2]+=(vz-v[j+2])*q; p[j]+=v[j]*dt; p[j+1]+=v[j+1]*dt; p[j+2]+=v[j+2]*dt; if(p[j+1]<gy[i]+.05){ p[j+1]=gy[i]+.05; if(v[j+1]<0) v[j+1]=0; } }
    pts.visible=live>0; if(live){ g.attributes.position.needsUpdate=g.attributes.lk.needsUpdate=true; } }
  return {step,reset,get live(){ return live; },whirls:W,p,gy,life}; }

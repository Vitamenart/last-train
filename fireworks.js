// САЛЮТЫ НАД ЕКАТЕРИНБУРГОМ. Ночью над дальним городом на горизонте по очереди взлетают ракеты и раскрываются цветными шарами
import * as THREE from './three.module.js';
import * as K from './world.js';
const RISE=1.5, F=850, SLOTS=26, N=170, TRAIL=4; // расстояние до картинки, сколько ракет чередуется, искр в шаре, точек в хвосте искры
export const over=x=>{ const a=K.spot('Екатеринбург',0), b=K.spot('Екатеринбург',1); return K.ss(0,1500,x-a)*K.ss(0,1500,b-x); };
export function createFireworks({scene,U,G,cam,overMix,boom}){
  let mesh=null; const uK={value:0}, uS={value:Array.from({length:SLOTS},()=>new THREE.Vector4(9,-1,0,0))}, own=Array.from({length:SLOTS},(_,i)=>{ const r=K.rng(i*131+7); return {P:7.6+r()*2.8,o:r()*9,n:-1}; });
  const m=new THREE.ShaderMaterial({uniforms:{...U,uK,uS},...overMix,vertexShader:`attribute vec4 k; attribute vec3 q; uniform float uTime,uPt,uK; uniform vec4 uS[${SLOTS}]; varying float a; varying vec3 c; varying float gl;
float h1(float x){ return fract(sin(x*12.9898)*43758.5453); }
vec3 pal(float i){ return i<1.?vec3(1.15,.76,.26):i<2.?vec3(1.15,.24,.20):i<3.?vec3(.30,1.05,.45):i<4.?vec3(.36,.66,1.2):i<5.?vec3(1.1,.36,1.05):vec3(1.15,1.02,.82); }
void main(){ // k: ракета, доля хвоста, случайное число, вид точки (0 искра, 1 ракета, 2 вспышка); q: куда летит искра
  vec4 S=uS[int(k.x+.5)]; float s=S.x, sd=S.y, rise=${RISE}; a=0.; gl=0.; float on=step(0.,sd);
  // залпы держатся над двумя сторонами горизонта, там, где виден дальний город
  float az=S.z, el=.13+.12*h1(sd+2.), R=(30.+34.*h1(sd+4.)), ty=S.w;
  vec3 dir=vec3(cos(az),0.,sin(az)), side=vec3(-dir.z,0.,dir.x), top=dir*${F}.+vec3(0.,el*${F}.,0.), p; c=pal(floor(h1(sd+5.)*6.)); vec3 c2=pal(floor(h1(sd+7.)*6.)); float px=1.;
  if(k.w>1.5){ float u=s-rise; p=top; a=step(0.,u)*exp(-u*2.6)*.45; gl=1.; px=R*4.2*uPt; }
  else if(k.w>.5){ float u=clamp(s/rise,0.,1.), y=1.-pow(1.-clamp(u-k.y*.09,0.,1.),2.); p=dir*${F}.+vec3(0.,el*${F}.*y,0.)+side*sin(u*9.+k.x)*1.2; a=step(s,rise)*(1.-k.y)*.75; c=vec3(1.,.72,.40); px=3.; }
  else { float u=s-rise-k.y*.26, life=2.9+1.4*k.z+(ty>2.5?1.1:0.), g=max(u,0.); float r=R*(1.-exp(-g*2.3))*(ty>1.5&&ty<2.5?(k.z<.45?.52:1.):.90+.10*k.z); if(ty>2.5) r*=.86;
    p=top+(side*q.x+vec3(0.,1.,0.)*q.y+dir*q.z)*r-vec3(0.,1.,0.)*(ty>2.5?5.2:2.6)*g*g; float f=clamp(1.-g/life,0.,1.); a=step(0.,u)*smoothstep(0.,.55,f)*(1.-k.y*.72);
    if(ty>1.5&&ty<2.5&&k.z<.45) c=c2;  if(ty<.5) a*=mix(1.,step(.45,h1(k.z*91.+floor(uTime*9.))),smoothstep(1.1,1.8,g)); if(ty>2.5) c=mix(c,vec3(1.,.70,.30),.75); c=mix(c,vec3(1.15,1.08,.95),exp(-g*4.5)); a*=mix(.25,1.,smoothstep(0.,.35,g)); px=mix(4.2,2.6,k.y); }
  a*=on*uK; vec4 v=viewMatrix*vec4(p+cameraPosition,1.); gl_Position=projectionMatrix*v; gl_PointSize=gl>.5?min(px,420.):max(px*uPt,1.5); if(a<.01) gl_Position=vec4(2.,2.,2.,1.); }`,
  fragmentShader:`varying float a,gl; varying vec3 c; void main(){ if(a<.01) discard; float r=length(gl_PointCoord-.5)*2.; if(r>1.) discard; gl_FragColor=vec4(c,gl>.5?a*pow(1.-r,2.):a); }`});
  function make(){ const r=K.rng(977), P=[], A=[], Q=[], add=(k,q)=>{ P.push(0,0,0); A.push(...k); Q.push(...q); };
    for(let s=0;s<SLOTS;s++){ add([s,0,0,2],[0,0,0]); for(let i=0;i<9;i++) add([s,i/9,0,1],[0,0,0]);
      for(let i=0;i<N;i++){ const y=1-2*(i+.5)/N, w=Math.sqrt(1-y*y), f=i*2.39996+r()*.2, z=r(); for(let j=0;j<TRAIL;j++) add([s,j/TRAIL,z,0],[Math.cos(f)*w,y,Math.sin(f)*w]); } }
    const g=new THREE.BufferGeometry(); for(const [n,a,c] of [['position',P,3],['k',A,4],['q',Q,3]]) g.setAttribute(n,new THREE.Float32BufferAttribute(a,c)); mesh=new THREE.Points(g,m); mesh.frustumCulled=false; mesh.renderOrder=1.6; scene.add(mesh); }
  // когда и куда летит каждая ракета, решается здесь, чтобы хлопок совпадал со вспышкой
  function fly(k){ const T=U.uTime.value; for(let i=0;i<SLOTS;i++){ const w=own[i], S=uS.value[i], t=T/w.P+w.o, n=Math.floor(t), s=(t-n)*w.P; if(n!==w.n){ w.n=n; const r=K.rng(i*7919+n*31+5); r(); S.y=r()<.72?1+r()*60:-1; S.z=((i<SLOTS/2?.37:.87)+(r()-.5)*.2)*Math.PI*2; S.w=r()*4|0; S.x=s; }
      if(S.y>0&&S.x<RISE&&s>=RISE&&s-S.x<.5&&k>.1&&boom){ const e=cam.matrixWorld.elements, x=Math.cos(S.z), z=Math.sin(S.z); boom({side:x*e[0]+z*e[2],front:-(x*e[8]+z*e[10]),k,spark:S.w===0}); } S.x=s; } }
  return {get mesh(){ return mesh; },step(x){ const k=over(x)*K.ss(.35,.75,U.uDark.value)*(1-K.ss(.006,.013,U.uFogK.value)*.75); uK.value=k; if(k>.02){ if(!mesh) make(); fly(k); } if(mesh) mesh.visible=k>.02; }};
}

// СВЕТ ИЗ ОКОН ДОМОВ: тёплые прямоугольники на земле перед горящими окнами, такие же, как у вагонов.
// Окон в городе сотни, поэтому они рисуются один раз в карту «вид сверху», а материалы читают её одной выборкой (warm в shaders.js).
import * as THREE from './three.module.js';
const N=10; // чисел на окно: x, z, направление наружу nx nz, полуширина, где пятно начинается и кончается, сила, верх окна, земля; плюс час включения
const ss=(a,b,x)=>{ const t=Math.min(1,Math.max(0,(x-a)/(b-a))); return t*t*(3-2*t); };

// найти окна в готовом участке: b строитель до сортировки, height высота земли
export function findWindows(b,height){ const {p,n,e,q}=b, out=[], wins=[], cells=new Map(), C=6; let at=0;
  for(let i=0;i<q.length;i+=2){ const c=q[i], em=e[at*3], lo=[1e9,1e9,1e9], hi=[-1e9,-1e9,-1e9]; for(let k=at*3;k<(at+c)*3;k++){ const a=k%3; if(p[k]<lo[a]) lo[a]=p[k]; if(p[k]>hi[a]) hi[a]=p[k]; }
    if(em>=.5&&em<1.24) wins.push({at,c,em,lo,hi}); else if(em<=0&&Math.min(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])>.35) for(let x=Math.floor(lo[0]/C);x<=Math.floor(hi[0]/C);x++) for(let z=Math.floor(lo[2]/C);z<=Math.floor(hi[2]/C);z++){ const k=x+'_'+z; let l=cells.get(k); if(!l) cells.set(k,l=[]); l.push([lo,hi]); }
    at+=c; }
  if(!wins.length) return out; const seen=new Set();
  const solid=(x,y,z)=>{ for(const [l,h] of cells.get(Math.floor(x/C)+'_'+Math.floor(z/C))??[]) if(x>l[0]&&x<h[0]&&y>l[1]&&y<h[1]&&z>l[2]&&z<h[2]) return true; return false; };
  for(const w of wins){ // куда окно смотрит: самая большая вертикальная грань
    let best=0, nx=0, nz=0; for(let i=w.at;i<w.at+w.c;i+=3){ const a=i*3, X=n[a], Z=n[a+2], h=Math.hypot(X,Z); if(h<.9) continue; const ux=p[a+3]-p[a], uy=p[a+4]-p[a+1], uz=p[a+5]-p[a+2], vx=p[a+6]-p[a], vy=p[a+7]-p[a+1], vz=p[a+8]-p[a+2], s=Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx); if(s>best+1e-3){ best=s; nx=X/h; nz=Z/h; } }
    if(!best) continue; const cx=(w.lo[0]+w.hi[0])/2, cz=(w.lo[2]+w.hi[2])/2, y0=w.lo[1], y1=w.hi[1]; let hw=0, hd=0; for(let i=w.at*3;i<(w.at+w.c)*3;i+=3){ const X=p[i]-cx, Z=p[i+2]-cz; hw=Math.max(hw,Math.abs(X*nz-Z*nx)); hd=Math.max(hd,Math.abs(X*nx+Z*nz)); } if(hw<.2||y1-y0<.3) continue;
    for(const s of [1,-1]){ const dx=nx*s, dz=nz*s, at=d=>[cx+dx*(hd+d),cz+dz*(hd+d)], y=(y0+y1)/2; let far=0; while(far<7){ const [X,Z]=at(far+.35); if(solid(X,y,Z)) break; far+=.5; } if(far<1.5) continue; // эта сторона смотрит в стену
      const [gx,gz]=at(2), g=height(gx,gz), H=Math.max(0,y0-g); if(H>7||y1<g) continue; // с верхних этажей свет до земли не доходит
      const key=Math.round(cx*2)+'_'+Math.round(cz*2)+'_'+Math.round(dx*3)+'_'+Math.round(dz*3)+'_'+Math.floor(H/2.4); if(seen.has(key)) continue; seen.add(key); // верх и низ одного окна светят вместе
      const [X,Z]=at(0); out.push(X,Z,dx,dz,Math.min(hw+.08,1.7),Math.max(0,H-1.4)*.3,Math.min(far,6.8+H*.25),1-.8*ss(1.8,7,H),y1,g,w.em); } }
  return out; }

export function createWinLight(renderer,U,touch){ const S=N+1, SIZE=touch?1024:1536, R=touch?100:120, MAX=touch?1500:3000, tx=2*R/SIZE;
  const rt=new THREE.WebGLRenderTarget(SIZE,SIZE,{type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false});
  const g=new THREE.InstancedBufferGeometry(), A=(k)=>{ const a=new THREE.InstancedBufferAttribute(new Float32Array(MAX*4),4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k,a); return a; }; g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0, 1,0,0, 1,1,0, -1,1,0],3)); g.setIndex([0,1,2,0,2,3]); const a=A('wa'), b=A('wb'), c=A('wc');
  const m=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,side:THREE.DoubleSide,transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneFactor,
    vertexShader:`attribute vec4 wa,wb,wc; varying vec2 vP; varying vec4 vB,vC; void main(){ vB=wb; vC=wc; float l=position.y*wb.z, w=position.x*(wb.x+.9); vP=vec2(w,l); vec2 p=wa.xy+wa.zw*l+vec2(-wa.w,wa.z)*w; gl_Position=vec4(p,0.,1.); }`,
    fragmentShader:`varying vec2 vP; varying vec4 vB,vC; void main(){ float l=vP.y, d=max(l-vB.y,0.), e=.05+d*.045, x=abs(vP.x)/(1.+d*.05); /* края пятна размываются с расстоянием, как у вагона */
      float v=(1.-smoothstep(vB.x-e*.3,vB.x+e,x))*smoothstep(vB.y,vB.y+.6,l)*pow(smoothstep(vB.z,vB.y+.5,l),.9)*vB.w; gl_FragColor=vec4(v,v*vC.x,v*vC.y,1.); }`});
  const q=new THREE.Mesh(g,m); q.frustumCulled=false; const sc=new THREE.Scene(); sc.add(q); const cam=new THREE.Camera(), col=new THREE.Color(); U.tWl.value=rt.texture;
  let X=1e9, Z=1e9, D=-1, V=-1, seen=0;
  return { rt, count:()=>g.instanceCount,
    // перерисовать, если поезд отъехал, стемнело или появились новые участки
    step(chunks,foc){ const dark=U.uDark.value; if(dark<.1||this.off){ U.uWl.value.w=0; D=-1; return; } let v=0; for(const k of chunks) if(k.wins?.length) v+=k.ci*7+k.wins.length;
      if(Math.hypot(foc.x-X,foc.z-Z)<R*.12&&Math.abs(dark-D)<.012&&v===V&&U.uWl.value.w) return; X=Math.round(foc.x/tx)*tx; Z=Math.round(foc.z/tx)*tx; D=dark; V=v; const Y=foc.y; let i=0;
      for(const k of chunks){ const w=k.wins; if(!w?.length||Math.abs(k.x0+30-X)>R+45) continue; for(let j=0;j<w.length&&i<MAX;j+=S){ const x=w[j]-X, z=w[j+1]-Z; if(Math.abs(x)>R+8||Math.abs(z)>R+8) continue; const t=.8-.7*Math.min(1,Math.max(0,(w[j+10]-.5)/.75)), on=ss(t,t+.08,dark); /* тот же час, что у стекла в solidF */ if(on<.02) continue;
        a.setXYZW(i,x/R,z/R,w[j+2]/R,w[j+3]/R); b.setXYZW(i,w[j+4],w[j+5],w[j+6],w[j+7]*on); c.setXYZW(i,w[j+8]-Y,w[j+9]-Y,0,0); i++; } }
      g.instanceCount=i; a.needsUpdate=b.needsUpdate=c.needsUpdate=true; U.uWl.value.set(X,Y,Z,i?R:0); if(!i) return;
      renderer.getClearColor(col); const al=renderer.getClearAlpha(), was=renderer.getRenderTarget(); renderer.setClearColor(0,0); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(sc,cam); renderer.setRenderTarget(was); renderer.setClearColor(col,al); } }; }

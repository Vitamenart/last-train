// МЯГКИЕ ТЕНИ В УГЛАХ ВНУТРИ ПОЕЗДА. Считаются один раз при входе: комната делится на кубики по 5 см, и для каждого пустого кубика
// у поверхности проверяется, сколько направлений вокруг закрыто. Во время игры это одно чтение из объёмной картинки, без шума и мерцания
import * as THREE from './three.module.js';
const S=.05, DIRS=[], STEPS=[1,2,3.2,5,8,12];
for(let i=0;i<24;i++){ const y=1-(i+.5)/12, r=Math.sqrt(1-y*y), a=i*2.39996; DIRS.push([Math.cos(a)*r,y,Math.sin(a)*r]); }
export function bakeAO(g){ g.computeBoundingBox(); const b=g.boundingBox, o=[b.min.x-S*3,b.min.y-S*3,b.min.z-S*3], nx=Math.ceil((b.max.x-o[0])/S)+3, ny=Math.ceil((b.max.y-o[1])/S)+3, nz=Math.ceil((b.max.z-o[2])/S)+3, N=nx*ny*nz, nxy=nx*ny, occ=new Uint8Array(N), p=g.attributes.position.array;
  // какие кубики заняты поверхностями
  for(let i=0;i<p.length;i+=9){ const ax=(p[i]-o[0])/S, ay=(p[i+1]-o[1])/S, az=(p[i+2]-o[2])/S, ux=(p[i+3]-p[i])/S, uy=(p[i+4]-p[i+1])/S, uz=(p[i+5]-p[i+2])/S, vx=(p[i+6]-p[i])/S, vy=(p[i+7]-p[i+1])/S, vz=(p[i+8]-p[i+2])/S, n=Math.ceil(Math.hypot(ux,uy,uz)/.7)||1, m=Math.ceil(Math.hypot(vx,vy,vz)/.7)||1;
    for(let j=0;j<=n;j++){ const u=j/n, M=Math.ceil(m*(1-u)); for(let k=0;k<=M;k++){ const v=M?k/M*(1-u):0; occ[(ax+ux*u+vx*v|0)+(ay+uy*u+vy*v|0)*nx+(az+uz*u+vz*v|0)*nxy]=1; } } }
  // пустые кубики рядом с поверхностью: доля открытых направлений. У ровной стены открыта половина, это и есть «без тени»
  const out=new Uint8Array(N).fill(255), todo=new Uint8Array(N); for(let z=2;z<nz-2;z++) for(let y=2;y<ny-2;y++) for(let x=2;x<nx-2;x++){ const i=x+y*nx+z*nxy; if(occ[i]) for(let c=-2;c<=2;c++) for(let d=-2;d<=2;d++) for(let e=-2;e<=2;e++) todo[i+e+d*nx+c*nxy]=1; }
  for(let z=0;z<nz;z++) for(let y=0;y<ny;y++) for(let x=0;x<nx;x++){ const i=x+y*nx+z*nxy; if(!todo[i]||occ[i]) continue; let open=0; for(const d of DIRS){ let hit=0; for(let s=0;s<6;s++){ const t=STEPS[s], X=Math.round(x+d[0]*t), Y=Math.round(y+d[1]*t), Z=Math.round(z+d[2]*t); if(X<0||Y<0||Z<0||X>=nx||Y>=ny||Z>=nz) break; if(occ[X+Y*nx+Z*nxy]){ hit=1-s*.13; break; } } open+=1-hit; } out[i]=Math.min(254,open/DIRS.length*360); }
  // занятые кубики берут среднее у пустых соседей, чтобы на стыках не было чёрных точек
  for(let q=0;q<2;q++){ const add=[]; for(let z=1;z<nz-1;z++) for(let y=1;y<ny-1;y++) for(let x=1;x<nx-1;x++){ const i=x+y*nx+z*nxy; if(!occ[i]) continue; let s=0,n=0; for(let c=-1;c<=1;c++) for(let d=-1;d<=1;d++) for(let e=-1;e<=1;e++){ const j=i+e+d*nx+c*nxy; if(!occ[j]&&out[j]<255){ s+=out[j]; n++; } } if(n) add.push(i,s/n); } for(let k=0;k<add.length;k+=2){ out[add[k]]=add[k+1]; occ[add[k]]=0; } }
  const t=new THREE.Data3DTexture(out,nx,ny,nz); t.format=THREE.RedFormat; t.type=THREE.UnsignedByteType; t.minFilter=t.magFilter=THREE.LinearFilter; t.wrapS=t.wrapT=t.wrapR=THREE.ClampToEdgeWrapping; t.unpackAlignment=1; t.needsUpdate=true;
  return {t,o:new THREE.Vector3(...o),k:new THREE.Vector3(1/(nx*S),1/(ny*S),1/(nz*S))}; }

// ВОКСЕЛИ: сетка кубиков → поверхность. Соседние грани одного цвета склеиваются в полосы.
const DIR=[[1,0,0],[-1,0,0],[0,1,0],[0,0,1],[0,0,-1]];               // нижние грани не видны, их нет
const Q=[ // углы грани для каждого направления
 [[1,0,1],[1,0,0],[1,1,0],[1,1,1]], [[0,0,0],[0,0,1],[0,1,1],[0,1,0]], [[0,1,1],[1,1,1],[1,1,0],[0,1,0]], [[0,0,1],[1,0,1],[1,1,1],[0,1,1]], [[1,0,0],[0,0,0],[0,1,0],[1,1,0]] ];
// dims [X,Y,Z], ids: 0 пусто, иначе номер цвета+1; pal: [[r,g,b,em],…]; g размер кубика; o начало сетки
export function meshCells(dims, ids, pal, g, o){ const [X,Y,Z]=dims, p=[],n=[],c=[],e=[], at=(x,y,z)=>x<0||y<0||z<0||x>=X||y>=Y||z>=Z?0:ids[x+X*(z+Z*y)];
  for(let f=0;f<5;f++){ const D=DIR[f], run=D[0]?2:0, N=run?Z:X, A=run?X:Z;
    for(let y=0;y<Y;y++) for(let a=0;a<A;a++) for(let i=0;i<N;i++){ const id=run?at(a,y,i):at(i,y,a); if(!id) continue; const ex=j=>{ const x=run?a:j, z=run?j:a; return at(x,y,z)===id&&!at(x+D[0],y+D[1],z+D[2]); }; if(!ex(i)) continue; let j=i+1; while(j<N&&ex(j)) j++;
      const L=j-i, C=pal[id-1]; for(const q of Q[f]){ p.push(o[0]+((run?a:i)+q[0]*(run?1:L))*g, o[1]+(y+q[1])*g, o[2]+((run?i:a)+q[2]*(run?L:1))*g); n.push(...D); c.push(C[0],C[1],C[2]); e.push(C[3]||0); } i=j-1; } }
  return {p,n,c,e,g}; }
export const quads = n => { const a=new Uint32Array(n*6); for(let i=0;i<n;i++) a.set([i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3],i*6); return a; };
// список кубиков [x,y,z,цвет] → модель
export function fromList(list, g){ let a=[1e9,1e9,1e9], b=[-1e9,-1e9,-1e9]; for(const v of list) for(let k=0;k<3;k++){ a[k]=Math.min(a[k],v[k]); b[k]=Math.max(b[k],v[k]); }
  const d=[0,1,2].map(k=>b[k]-a[k]+1), ids=new Uint16Array(d[0]*d[1]*d[2]), pal=[], key=new Map();
  for(const [x,y,z,col] of list){ const k=col.map(v=>v.toFixed(3)).join(); if(!key.has(k)){ pal.push(col); key.set(k,pal.length); } ids[x-a[0]+d[0]*(z-a[2]+d[2]*(y-a[1]))]=key.get(k); }
  return meshCells(d,ids,pal,g,a.map(v=>v*g)); }
// файл .vox из MagicaVoxel: первая модель, вертикаль там ось z
export function readVox(buf){ const v=new DataView(buf); if(v.getUint32(0,false)!==0x564f5820) throw Error('not vox'); let at=8, size=null, cells=null, pal=null; const len=v.byteLength;
  while(at+12<=len){ const id=v.getUint32(at,false), n=v.getUint32(at+4,true), b=at+12; if(id===0x53495a45&&!size) size=[v.getUint32(b,true),v.getUint32(b+4,true),v.getUint32(b+8,true)]; else if(id===0x58595a49&&!cells){ const k=v.getUint32(b,true); if(b+4+k*4>len) throw Error('cut'); cells=[]; for(let i=0;i<k;i++) cells.push([0,1,2,3].map(j=>v.getUint8(b+4+i*4+j))); } else if(id===0x52474241) pal=Array.from({length:255},(_,i)=>[0,1,2].map(j=>v.getUint8(b+i*4+j)/255)); at=b+n; }
  if(!cells?.length||!size||Math.max(...size)>128) throw Error('empty or too big'); const mx=size[0]>>1, my=size[1]>>1; return {h:size[2],list:cells.map(([x,y,z,c])=>[x-mx,z,my-y,pal?pal[c-1]:[.7,.7,.7]])}; }

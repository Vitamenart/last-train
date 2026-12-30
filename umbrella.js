// ЗОНТ: купол из восьми клиньев, посчитанный под пять наклонов камеры и три степени раскрытия. Черновик Claude, как и шапки
export const UW=26, UH=26, UP=[4,20,36,54,86], OPEN=[.16,.6,1];
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)), mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
export const UMB=['#c8432f','#e0a93a','#2f5f8a','#4b9a86','#8a4f8f','#e8dfcc','#39424f','#d9798c'];
// тон в красном: ступень 0-3 (контур, тень, цвет, свет), рядом нормаль. Цвет подставляется в шейдере
export function sheet(){ const w=UW*OPEN.length, h=UH*UP.length, d=new Uint8Array(w*h*4), n=new Uint8Array(w*h*4);
  UP.forEach((deg,v)=>OPEN.forEach((o,k)=>{ const e=deg*Math.PI/180, C=Math.cos(e), S=Math.sin(e), R=11.4*(.28+.72*o)*(k?1:.55), Hh=k===2?6.2:k===1?8.5:11, g=Array(UW*UH).fill(null);
    // купол y=Hh*(1-r^2), край между спицами чуть подобран. Луч из камеры ищет первую точку купола
    for(let py=0;py<UH;py++) for(let px=0;px<UW;px++){ const X=px-UW/2+.5, Y=UH/2-py-.5; for(let t=16;t>-16;t-=.2){ const y=Y*C+t*S, z=-Y*S+t*C, r=Math.hypot(X,z)/R; if(r>1) continue; const a=Math.atan2(z,X)+.2, q=Math.abs(Math.cos(a*4)), lim=1-.13*(1-q); if(r>lim) continue; const yy=Hh*(1-r*r); if(y>yy||y<yy-.7) continue;
          let N=[2*Hh*X/R/R,1,2*Hh*z/R/R], l=Math.hypot(...N); N=N.map(q=>q/l); const front=N[1]*S+N[2]*C>0, rib=q>.965&&r>.16&&r<.97&&k>0; g[py*UW+px]={t:front?rib?1:(Math.floor(a/Math.PI*4+16)%2?2:2.45):.75,n:front?[N[0],N[1]*C-N[2]*S,N[1]*S+N[2]*C]:[0,-.5,.85]}; break; } }
    const at=(x,y)=>x>=0&&y>=0&&x<UW&&y<UH?g[y*UW+x]:null, out=g.map((c,i)=>{ if(!c) return null; const x=i%UW, y=i/UW|0; return !at(x-1,y)||!at(x+1,y)||!at(x,y-1)||!at(x,y+1)?{...c,t:0}:c; });
    { const y=Math.round(UH/2-Hh*C-1), x=UW/2; if(v<4&&y>0) for(const [i,j] of [[-1,0],[0,0]]) for(const q of [0,-1]) out[(y+q)*UW+x+i]={t:0,n:[0,.6,.8]}; }
    out.forEach((c,i)=>{ if(!c) return; const q=((v*UH+(i/UW|0))*w+k*UW+i%UW)*4; d[q]=Math.round(c.t*80); d[q+3]=255; for(let j=0;j<3;j++) n[q+j]=128+c.n[j]*127; n[q+3]=255; }); }));
  return {d,n,w,h}; }
export const COLS3=UMB.map(c=>hex(c).map(v=>v/255));

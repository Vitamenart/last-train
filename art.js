// ЗАГЛУШКИ РАСТЕНИЙ И КАМНЕЙ. Дерево = ствол + комки листвы, каждый комок рисуется крупными пикселями.
import { T, rng } from './world.js';
const canvas = (w,h=w) => Object.assign(document.createElement('canvas'),{width:w,height:h});
function dab(c, x, y, r, col, ang, sq=.55){ c.save(); c.translate(x,y); c.rotate(ang); c.fillStyle=col; c.beginPath();
  for(let i=0;i<7;i++){ const a=i/7*6.283, k=r*(.82+.3*Math.sin(i*2.4+x)); c.lineTo(Math.cos(a)*k, Math.sin(a)*k*sq); } c.closePath(); c.fill(); c.restore(); }

const hx=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255), pick=(r,a)=>a[r()*a.length|0], hs=a=>a.map(hx);
const C={ spruce:hs(['#2c5a48','#33664c','#26504a','#3d7350']), frost:hs(['#2f5560','#375f68','#28495a']), oak:hs(['#4f8448','#5c9449','#437a4c','#6ca350']), birch:hs(['#d99a3a','#e6ab45','#c9822f','#efbf5a']), pine:hs(['#3f7050','#4a7d54','#35624e']), poplar:hs(['#4c7f42','#5f9449','#416f45']), bush:hs(['#4c7c44','#5c8c48','#3f6d48']) };
const WOOD=hx('#8a5540'), RED=hx('#a05c40'), PALE=hx('#ece4d8'), GREY=hx('#6e5a56'), SNOW=hx('#eef1fb');
// вид комка: 1 круглая листва, 2 хвоя, 3 травинки, 4 цветок, 5 снег, 6 свисающие ветви ивы
class P { constructor(s){ this.r=rng(s); this.p=[];this.n=[];this.c=[];this.k=[];this.i=[]; }
  quad(ps,n,col,ks){ const b=this.p.length/3; ps.forEach((q,j)=>{ this.p.push(...q); this.n.push(...n); this.c.push(...col); this.k.push(...ks[j]); }); this.i.push(b,b+1,b+2,b,b+2,b+3); }
  card(x,y,z,w,h,n,col,kind){ const v=Math.floor(this.r()*50); this.quad([[x,y,z],[x,y,z],[x,y,z],[x,y,z]],n,col,[[-w,-h],[w,-h],[w,h],[-w,h]].map(q=>[...q,kind,v])); return this; }
  trunk(x,z,y0,y1,r0,r1,col,dx=0,dz=0){ for(let s=0;s<6;s++){ const a=s*1.0472, b=a+1.0472, A=[Math.cos(a),Math.sin(a)], B=[Math.cos(b),Math.sin(b)], m=[Math.cos(a+.52),.1,Math.sin(a+.52)]; this.quad([[x+B[0]*r0,y0,z+B[1]*r0],[x+A[0]*r0,y0,z+A[1]*r0],[x+dx+A[0]*r1,y1,z+dz+A[1]*r1],[x+dx+B[0]*r1,y1,z+dz+B[1]*r1]],m,col,[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]]); } return this; }
  blob(x,y,z,R,Ry,cs,n,s,kind=1,ks=0){ for(let i=0;i<n;i++){ const u=1-2*(i+.5)/n, a=i*2.4+this.r(), q=Math.sqrt(1-u*u), nx=q*Math.cos(a), nz=q*Math.sin(a); if(u<-.65) continue; const top=u>.35, w=s*(.8+this.r()*.45); this.card(x+nx*R*.8,y+u*Ry*.8,z+nz*R*.8,w,w*.85,[nx,u*.9+.25,nz],top&&ks&&this.r()<ks?SNOW:pick(this.r,top?cs.slice(1).concat([cs[cs.length-1]]):cs),kind); } return this; }
  out(){ return this; } }
function spruce(s,v,cs,snow){ const m=new P(s+v), H=9+v*1.9, tiers=6+v; m.trunk(0,0,-.4,2.2,.42,.28,WOOD); m.trunk(0,0,2,H*.5,.28,.17,WOOD); m.trunk(0,0,H*.5,H-.85,.13,.05,cs[0].map(q=>q*.62)); // ствол кончается под верхней лапой и темнее хвои, чтобы не торчал палкой
  for(let t=0;t<tiers;t++){ const f=t/(tiers-1), y=1.7+f*(H-2.3), R=(1-f)*(2.5+v*.22)+.2, n=Math.max(1,Math.round(9*(1-f)+1)); for(let i=0;i<n;i++){ const a=i/n*6.283+t*.7+m.r()*.35, nx=Math.cos(a), nz=Math.sin(a), sz=.62+R*.33; m.card(nx*R*.66,y-R*.1,nz*R*.66,sz,sz*.72,[nx*.85,.5,nz*.85],pick(m.r,cs),2); if(snow&&m.r()<.8) m.card(nx*R*.6,y+sz*.32,nz*R*.6,sz*.82,sz*.34,[nx*.3,1,nz*.3],SNOW,5); } if(f>.4&&t<tiers-1){ const g=(H-2.3)/(tiers-1), q=.34+(1-f)*.55; for(const e of [-1,1]) m.card(e*q*.35,y+g*.52,-e*q*.3,q,q*.8,[e*.6,.5,-e*.5],cs[(t+(e>0?1:0))%cs.length],2); } } // лапы между ярусами, чтобы верхушка не висела в воздухе
  m.card(0,H-.2,0,.42,.95,[0,1,0],cs[cs.length-1],2); if(snow) m.card(0,H+.25,0,.3,.4,[0,1,0],SNOW,5); return m; }
// голое дерево: ствол, ветки, от них веточки; снег лежит полосками сверху вдоль веток, а не комками
function sticks(s,v,h,col,snow){ const m=new P(s+v), dark=col.map(q=>q*.86);
  const twig=(a,b,r0,r1,c)=>{ const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]], l=Math.hypot(...d)||1, f=Math.hypot(d[0],d[2])||.01, u=[-d[2]/f,0,d[0]/f], w=[(u[1]*d[2]-u[2]*d[1])/l,(u[2]*d[0]-u[0]*d[2])/l,(u[0]*d[1]-u[1]*d[0])/l], Z=[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]], at=(p,r,q)=>[0,1,2].map(k=>p[k]+(u[k]*Math.cos(q)+w[k]*Math.sin(q))*r); for(let k=0;k<3;k++){ const q=k*2.0944, e=q+2.0944, n=[0,1,2].map(i=>u[i]*Math.cos(q+1.047)+w[i]*Math.sin(q+1.047)); m.quad([at(a,r0,e),at(a,r0,q),at(b,r1,q),at(b,r1,e)],n,c,Z); m.quad([at(a,r0,q),at(a,r0,e),at(b,r1,e),at(b,r1,q)],n,c,Z); }
    if(snow&&f/l>.45){ const y=r0*.75; m.quad([[a[0]-u[0]*r0,a[1]+y,a[2]-u[2]*r0],[a[0]+u[0]*r0,a[1]+y,a[2]+u[2]*r0],[b[0]+u[0]*r1,b[1]+r1+.03,b[2]+u[2]*r1],[b[0]-u[0]*r1,b[1]+r1+.03,b[2]-u[2]*r1]],[0,1,0],SNOW,Z); m.quad([[a[0]+u[0]*r0,a[1]+y,a[2]+u[2]*r0],[a[0]-u[0]*r0,a[1]+y,a[2]-u[2]*r0],[b[0]-u[0]*r1,b[1]+r1+.03,b[2]-u[2]*r1],[b[0]+u[0]*r1,b[1]+r1+.03,b[2]+u[2]*r1]],[0,1,0],SNOW,Z); } };
  const lean=(m.r()-.5)*.25, top=h*.62; m.trunk(0,0,-.3,top,.3,.19,col,lean,lean*.6); const N=9+v%2; for(let i=0;i<N;i++){ const f=i/(N-1), a=i*2.4+v+m.r()*.5, y=h*(.27+f*.6), o=y/top, l=h*(.37-.23*f)*(.85+m.r()*.3), A=[lean*o,y,lean*.6*o], up=.45+f*.75, B=[A[0]+Math.cos(a)*l*.62,y+l*.42*up,A[2]+Math.sin(a)*l*.62], a2=a+(m.r()-.5)*.5, C=[B[0]+Math.cos(a2)*l*.45,B[1]+l*.52*up,B[2]+Math.sin(a2)*l*.45]; twig(A,B,.13-.05*f,.07,col); twig(B,C,.07,.03,dark);
    for(const [P0,k,q] of [[B,.55,.8],[B,.5,-.9],[[(A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2],.42,m.r()<.5?1:-1]]){ const t=a+q, L=l*k; twig(P0,[P0[0]+Math.cos(t)*L*.6,P0[1]+L*(.5+m.r()*.5),P0[2]+Math.sin(t)*L*.6],.055,.028,dark); } }
  twig([lean,top-.1,lean*.6],[lean*1.5,h*1.02,lean*.9],.2,.045,col); return m; }
function stone(s,v,snow){ const m=new P(s+v), R=.9+v*.45, N=7, ring=(y,q)=>Array.from({length:N},(_,i)=>{ const a=i/N*6.283, e=q*(.82+.3*Math.sin(i*2.3+v*3)); return [Math.cos(a)*R*e,y,Math.sin(a)*R*e*.85]; }), A=ring(-.3,1.05), B=ring(R*.42,.95), D=ring(R*.78,.5), Z=[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]], g=hs(['#77727c','#6a6673','#85808a']);
  for(const [L,U,ny] of [[A,B,.15],[B,D,.75]]) for(let i=0;i<N;i++){ const j=(i+1)%N, a=(i+.5)/N*6.283; m.quad([L[j],L[i],U[i],U[j]],[Math.cos(a)*(1-ny*.6),ny,Math.sin(a)*(1-ny*.6)],snow&&ny>.5?SNOW:g[i%3],Z); } for(let i=0;i<N;i+=2) m.quad([D[i],[0,R*.86,0],D[(i+2)%N],D[(i+1)%N]].reverse(),[0,1,0],snow?SNOW:g[2],Z); return m; }
const FLOWER=hs(['#e8584f','#f6cf58','#e27aa4','#f3efe6','#9a63c9']);
const MODEL={
 [T.spruce]:v=>spruce(3,v,C.spruce,0), [T.spruceSnow]:v=>spruce(9,v,C.frost,1),
 [T.oak]:v=>{ const m=new P(20+v); m.trunk(0,0,-.4,4,.55,.36,WOOD).blob(0,5.6+v*.4,0,2.5,2,C.oak,24,1.02); for(let i=0;i<3;i++) m.blob(Math.cos(i*2.1+v)*1.9,4.6+m.r()*1.5,Math.sin(i*2.1+v)*1.9,1.6,1.25,C.oak,12,.9); return m; },
 [T.birch]:v=>{ const m=new P(30+v); m.trunk(0,0,-.4,6,.27,.17,PALE).blob(0,6.6+v*.5,0,1.7,2.2,C.birch,22,.82).blob(.9,5,-.7,1.2,1,C.birch,9,.7).blob(-.9,5.4,.8,1.2,1.1,C.birch,9,.7); return m; },
 [T.pine]:v=>{ const m=new P(40+v), H=8+v*1.5; m.trunk(0,0,-.4,H,.4,.2,RED).blob(0,H,0,2.3,1,C.pine,16,1,2).blob(.8,H+1.4,0,1.5,.8,C.pine,9,.85,2).blob(-1.5,H-1.8,.6,1.2,.6,C.pine,7,.75,2); return m; },
 [T.bare]:v=>sticks(50,v,5.5+v,GREY,1), [T.dead]:v=>sticks(60,v,4.5+v,GREY,0),
 [T.poplar]:v=>{ const m=new P(70+v), H=9+v*1.6; m.trunk(0,0,-.4,2.4,.32,.24,WOOD); for(let y=2.2;y<H;y+=1.05){ const R=1.15*Math.sin(Math.min(1,(H+.6-y)/3.4)*1.57); for(let i=0;i<5;i++){ const a=i*1.257+y; m.card(Math.cos(a)*R*.7,y,Math.sin(a)*R*.7,.72,.8,[Math.cos(a),.35,Math.sin(a)],pick(m.r,C.poplar),1); } } return m; },
 [T.bush]:v=>new P(80+v).blob(0,.55,0,1.05+v*.15,.75,C.bush,12,.6), [T.shrubSnow]:v=>new P(90+v).blob(0,.5,0,1.05,.7,C.frost,12,.58,1,.8),
 [T.dry]:v=>{ const m=new P(100+v); for(let i=0;i<3;i++) m.card((m.r()-.5)*.6,.5,(m.r()-.5)*.6,.6,.6,[0,1,0],hx(pick(m.r,['#a8804e','#8f6a44'])),3); return m; },
 [T.grass]:v=>{ const m=new P(110+v); for(let i=0;i<3;i++){ const s=.75+m.r()*.5; m.card((m.r()-.5)*1.3,.42,(m.r()-.5)*1.3,.55,.5,[0,1,0],[s,s,s],3); } return m; },
 [T.tulip]:v=>{ const m=new P(120+v); for(let i=0;i<4;i++){ const x=(i%2)*.9-.45, z=(i>>1)*.9-.45; m.card(x,.4,z,.32,.45,[0,1,0],hx('#4f8a48'),3).card(x,.98+(i%3)*.07,z,.25,.31,[0,1,0],FLOWER[v],4.2); } return m; },
 [T.reed]:v=>{ const m=new P(150+v); for(let i=0;i<4;i++) m.card((m.r()-.5)*1.4,.85,(m.r()-.5)*1.4,.55,.95,[0,1,0],hx(pick(m.r,['#8a8a48','#6f7c42','#a08350'])),3); return m; },
 [T.rock]:v=>stone(130,v,0), [T.rockSnow]:v=>stone(140,v,1),
 [T.poppy]:v=>{ const m=new P(170+v), c=hs(['#e8402f','#f0593a','#d83438']); for(let i=0;i<5;i++){ const x=(m.r()-.5)*2, z=(m.r()-.5)*2, y=.62+m.r()*.35; m.trunk(x,z,-.05,y,.022,.018,hx('#5d9048')).card(x,y*.32,z,.24,y*.34,[0,1,0],hx('#5d9048'),3).card(x,y+.04,z,.27,.23,[0,1,0],pick(m.r,c),4.3); } return m; },
 [T.fire]:v=>{ const m=new P(180+v), c=hs(['#c85aa8','#b04a9c','#de7abc']); for(let i=0;i<4;i++){ const x=(m.r()-.5)*1.5, z=(m.r()-.5)*1.5, h=1+m.r()*.6; m.card(x,h*.35,z,.24,h*.38,[0,1,0],hx('#4f7c4c'),3); m.card(x,h*.95,z,.21,h*.42,[0,1,0],pick(m.r,c),4.45); } return m; },
 [T.apple]:v=>{ const m=new P(190+v), c=hs(v===1?['#d98aa0','#e8a4b4','#f2c0c8','#f8dcdc']:['#d8b8bc','#ead0d0','#f4e4e0','#fbf4ee']); m.trunk(0,0,-.4,2.6,.36,.24,WOOD).trunk(0,0,2,3.4,.2,.1,WOOD,1.2,.4).trunk(0,0,2,3.4,.2,.1,WOOD,-1,-.7).blob(0,4.1,0,2.1,1.5,c,24,.8).blob(1.4,3.6,.6,1.3,1,c,11,.7).blob(-1.3,3.7,-.8,1.3,1,c,11,.7).blob(0,3.2,0,1.6,.6,C.oak,8,.6); return m; },
 [T.larch]:v=>spruce(200,v,hs(['#b08a3a','#c49a40','#9a7c3c','#d8b04c']),0),
 [T.willow]:v=>{ const m=new P(210+v), c=hs(['#6f8f48','#7f9f50','#5e8046','#90ad5a']), dk=hs(['#557443','#4c6a40','#5e7c46']), lx=(v%2?-1:1)*.5; // плакучая ива: толстый ствол, пышная шапка, с её краёв завесой свисают тонкие ветви разной длины
   m.trunk(0,0,-.4,2.6,.62,.42,GREY,lx*.4,.1); m.trunk(lx*.4,.1,2.5,5,.3,.14,GREY,lx*2.2,.5); m.trunk(lx*.4,.1,2.5,5.2,.32,.15,GREY,-lx*1.7,-.4); m.trunk(lx*.4,.1,2.5,5.4,.26,.12,GREY,lx*.1,-1.1);
   for(let i=0;i<9;i++){ const a=i*.698+v, R=1.5+m.r()*.3; m.card(Math.cos(a)*R,4.05+m.r()*.3,Math.sin(a)*R,.95,1.35,[Math.cos(a)*.7,.1,Math.sin(a)*.7],pick(m.r,dk),6); }
   for(let i=0;i<13;i++){ const a=i*.4833+v*.7, R=2.35+m.r()*.45, h=1.75+m.r()*.45; m.card(Math.cos(a)*R,5.5-h,Math.sin(a)*R,.85+m.r()*.2,h,[Math.cos(a),.25,Math.sin(a)],pick(m.r,c),6); }
   m.blob(0,5.75,0,2.3,1.0,c,24,.95); m.blob(lx,6.45,.3,1.4,.7,c,10,.8); for(let i=0;i<7;i++){ const a=i*.9+v, R=1.9+m.r()*.5, h=1.2+m.r()*.4; m.card(Math.cos(a)*R,6.2-h,Math.sin(a)*R,.8,h,[Math.cos(a)*.9,.45,Math.sin(a)*.9],pick(m.r,c.slice(1)),6); } return m; },
 [T.salt]:v=>stone(220,v,1),
 // бамбук: пучок тонких стволов с коленцами, макушки клонятся в стороны, листья длинными кистями
 [T.bamboo]:v=>{ const m=new P(230+v), st=hs(['#8aa24c','#7a9644','#9cae58','#6f8a40']), lf=hs(['#5f8f3e','#74a448','#4f7f3c','#8ab452']); for(let i=0;i<6;i++){ const a=i*1.05+v, x=Math.cos(a)*(.35+m.r()*.75), z=Math.sin(a)*(.35+m.r()*.75), H=8.5+m.r()*4.5, dx=Math.cos(a)*(.4+m.r()*.6), dz=Math.sin(a)*(.4+m.r()*.6), c=st[i%4]; m.trunk(x,z,-.4,H*.55,.13,.11,c,dx*.4,dz*.4).trunk(x+dx*.4,z+dz*.4,H*.55,H,.10,.04,c,dx*1.5,dz*1.5); for(let q=1;q<4;q++) m.trunk(x+dx*.4*q/5,z+dz*.4*q/5,H*.55*q/4,H*.55*q/4+.09,.17,.17,c.map(w=>w*.72));
    for(let q=0;q<6;q++){ const f=.42+q*.11, y=H*f, k=f<.55?.4*f/.55:.4+(f-.55)/.45*1.5, b=a+q*2.4+m.r(), R=.5+m.r()*.35; m.card(x+dx*k+Math.cos(b)*R,y,z+dz*k+Math.sin(b)*R,.62,.5,[Math.cos(b)*.7,.6,Math.sin(b)*.7],pick(m.r,lf),q%2?1:2); } } return m; },
 [T.sun]:v=>{ const m=new P(240+v), g=hx('#5f8a42'); for(let i=0;i<3;i++){ const x=(i-1)*.62+(m.r()-.5)*.2, z=(m.r()-.5)*.8, h=1.35+m.r()*.4; m.card(x,h*.45,z,.3,h*.5,[0,1,0],g,3).card(x,h*.5,z,.34,.26,[0,1,0],hx('#6f9a4a'),1).card(x,h+.1,z,.42,.42,[.2,.9,.2],hx(pick(m.r,['#f4bc30','#fccc48','#eca828'])),4.4); } return m; },
 16:v=>{ const m=new P(160+v), c=[FLOWER[3],FLOWER[1],FLOWER[2],hx('#7ea4e0')][v]; const K=[4.1,4.3,4.1,4.45][v], G=hx('#588c44'); for(let i=0;i<4;i++){ const x=(m.r()-.5)*2.2, z=(m.r()-.5)*2.2, y=.42+m.r()*.3, s=v===3?.17:.17+m.r()*.05; m.trunk(x,z,-.05,y,.02,.016,G).card(x,y*.34,z,.2,y*.32,[0,1,0],G,3); v===3?m.card(x,y+.16,z,s,.32,[0,1,0],c,K):m.card(x,y+.03,z,s,s,[0,1,0],c,K); } return m; } };
export const FLOWERS=16, KINDS=Object.keys(MODEL).map(Number);
export const variants=t=>t===T.tulip?5:t===FLOWERS?4:3;
export const plantModel=(t,v)=>MODEL[t](v).out();
// бесшовная текстура мазков: ею «прокрашены» земля, вагоны и дома
export function brushTexture(){ const S=512, t=canvas(S), c=t.getContext('2d'), r=rng(5); c.fillStyle='#808080'; c.fillRect(0,0,S,S);
  for(let i=0;i<2600;i++){ const x=r()*S,y=r()*S,R=8+r()*20,a=.5+(r()-.5)*.9,v=128+(r()-.5)*150|0; for(const X of [x,x-S,x+S]) for(const Y of [y,y-S,y+S]) if(X>-40&&X<S+40&&Y>-40&&Y<S+40) dab(c,X,Y,R,`rgb(${v} ${v} ${v} / .75)`,a,.38); } return t; }
export function noiseData(S=256){ const r=rng(8), d=new Uint8Array(S*S*4), f=[new Float32Array(S*S),new Float32Array(S*S)];
  for(const F of f){ let amp=.5; for(const n of [4,8,16,32,64]){ const g=Float32Array.from({length:n*n},r); for(let y=0;y<S;y++) for(let x=0;x<S;x++){ let u=x*n/S,v=y*n/S; const i=u|0,j=v|0; u-=i;v-=j;u=u*u*(3-2*u);v=v*v*(3-2*v);
      const q=(a,b)=>g[(a%n)+(b%n)*n]; F[x+y*S]+=amp*((q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v); } amp*=.5; } }
  for(let i=0;i<S*S;i++){ d[i*4]=f[0][i]*262; d[i*4+1]=f[1][i]*262; d[i*4+3]=255; } return d; }

// ЛОДКИ С НАСТОЯЩИМ КОРПУСОМ: борта гнутые, нос острый, корма срезана. Размеры в метрах, нос смотрит вдоль +x
const WOOD='#a8744a', IN='#8a5f3c', FLOOR='#c29a68', DK='#33343c', WIN='#4a4450';
const pw=(a,b)=>Math.pow(Math.max(0,a),b);
// L длина, W ширина, top высота борта посередине, floor пол, low низ. Возвращает полуширину и высоту борта в точке x
function hull(b,{L,W,top,floor,low=-.3,rise=.32,side,band,rim=WOOD,inn=IN,deck=0}){ const N=10, X=i=>-L/2+L*i/N, half=x=>{ const t=x/L+.5; return W/2*(t<.35?.80+.20*Math.sin(t/.35*Math.PI/2):pw(1-pw((t-.35)/.65,2.3),.72)); }, sheer=x=>{ const t=x/L+.5; return top+rise*pw((t-.35)/.65,2)+rise*.3*pw((.35-t)/.35,2); };
  const quad=(p,c,s,big=1)=>{ const u=p[1].map((v,k)=>v-p[0][k]), w=p[3].map((v,k)=>v-p[0][k]), w2=Math.hypot(...w)<.01?p[2].map((v,k)=>v-p[0][k]):w; let n=[u[1]*w2[2]-u[2]*w2[1],u[2]*w2[0]-u[0]*w2[2],u[0]*w2[1]-u[1]*w2[0]]; const l=Math.hypot(...n)||1; n=n.map(v=>v/l); if(n[s[0]]*s[1]<0) n=n.map(v=>-v); b.face(p,n,c,big); };
  for(let i=0;i<N;i++){ const a=X(i), e=X(i+1), ha=half(a), he=half(e), ya=sheer(a), ye=sheer(e), ia=Math.max(0,ha-.13), ie=Math.max(0,he-.13); for(const s of [-1,1]){ const ring=(h,x,y,k)=>[x,y,s*h*k];
      quad([ring(ha,a,low,.55),ring(he,e,low,.55),ring(he,e,ye-.2,.96),ring(ha,a,ya-.2,.96)],side,[2,s]); quad([ring(ha,a,ya-.2,.96),ring(he,e,ye-.2,.96),ring(he,e,ye,1),ring(ha,a,ya,1)],band,[2,s]); // борт и светлая полоса под кромкой
      quad([[a,ya+.03,s*(ha+.03)],[e,ye+.03,s*(he+.03)],[e,ye+.03,s*ie],[a,ya+.03,s*ia]],rim,[1,1]); // кромка
      if(e<=L/2-deck+.01) quad([[a,ya,s*ia],[e,ye,s*ie],[e,floor,s*ie*.86],[a,floor,s*ia*.86]],inn,[2,-s],.4); }
    if(e<=L/2-deck+.01) quad([[a,floor,-ia*.88],[e,floor,-ie*.88],[e,floor,ie*.88],[a,floor,ia*.88]],i&1?FLOOR:'#b88f5e',[1,1]); else quad([[a,ya+.02,-ia],[e,ye+.02,-ie],[e,ye+.02,ie],[a,ya+.02,ia]],rim,[1,1]); }
  const h=half(-L/2), y=sheer(-L/2); quad([[-L/2,low,-h*.55],[-L/2,low,h*.55],[-L/2,y,h],[-L/2,y,-h]],side,[0,-1]); b.box(-L/2+.06,y-.12,0,.16,.17,h*2,rim); // корма
  return {half,sheer}; }
const bench=(b,h,x,y,w=.34)=>b.box(x,y,0,w,.07,h.half(x)*1.72,IN);
const fenders=(b,h,xs,c='#e9e4d6')=>{ for(const x of xs) for(const s of [-1,1]) b.add('cyl8',x,h.sheer(x)-.30,s*(h.half(x)+.07),.075,.32,.075,c); };
const motor=(b,x,y)=>b.box(x,y,0,.30,.36,.30,DK).box(x+.02,y+.36,0,.36,.09,.34,'#b8443a').box(x-.02,y-.65,0,.12,.66,.12,'#50535c');
export function addHulls(HOMES){ Object.assign(HOMES,{
  // гребная лодка: скамьи, вёсла вдоль бортов
  boat(b,r){ const [c,d]=[['#4c7a8c','#eee6d2'],['#8a4238','#eadfc4'],['#e8e0cc','#3c6480'],['#46694f','#e6d9b8']][r()*4|0], h=hull(b,{L:4.8,W:1.75,top:.86,floor:.42,low:.02,side:c,band:d}); for(const x of [-1.55,-.35,.85]) bench(b,h,x,.64); for(const s of [-1,1]){ b.add('box',-.15,.80,s*.42,3,.05,.06,'#d9b27a',0,s*.05).add('box',1.5,.80,s*.35,.55,.03,.17,'#d9b27a',0,s*.05); b.box(-.6,.86,s*h.half(-.6),.08,.14,.06,DK); } b.box(1.55,.44,0,.42,.16,.42,'#c9b48a'); },
  // открытый катер, на каких катаются по каналам: скамьи, мотор, подушки
  sloop(b,r){ const [c,d,p]=[['#f1ece0','#2f4a68','#3f6485'],['#2f4a68','#f1ece0','#c9a45c'],['#7a3a34','#efe4cc','#e0d2b0'],['#3f6a5a','#efe4cc','#c8643e']][r()*4|0], h=hull(b,{L:7.2,W:2.2,top:.58,floor:.24,side:c,band:d,deck:1.45}); for(const x of [-1.7,-.3,1.1]){ bench(b,h,x,.48,.42); b.box(x,.55,0,.36,.07,h.half(x)*1.5,p); } b.box(-2.95,.26,0,.62,.46,.8,IN).box(-2.55,.26,.55,.10,.62,.10,DK); motor(b,-3.72,.42); fenders(b,h,[-2.2,-.2,1.6]); b.add('cyl6',3.0,h.sheer(3)+.12,0,.05,.2,.05,DK); },
  // катер под тентом: стоит у набережной зачехлённый
  tarp(b,r){ const [c,d,t]=[['#e9e2d0','#8a4238','#4f6f86'],['#3b4a5c','#e9e2d0','#8b8f86'],['#5a3a2c','#d9b27a','#5f7a5c']][r()*3|0], h=hull(b,{L:6.2,W:2.1,top:.60,floor:.24,side:c,band:d,deck:1.24}); for(let i=0;i<7;i++){ const x=-2.65+i*.66, w=h.half(x); for(const s of [-1,1]) b.add('box',x,h.sheer(x)+.20,s*w*.5,.68,.05,w*1.07,i%2?t:t,0,s*.38); } b.box(-.65,.95,0,4.7,.05,.10,'#2f3a44'); motor(b,-3.2,.42); fenders(b,h,[-1.6,.6]); },
  // салонный катер: низкая рубка с окнами
  salon(b,r){ const [c,d,k]=[['#2c3540','#efe6d0','#f0e8d6'],['#f0e9da','#7a4a34','#7a4a34'],['#33503f','#efe6d0','#8a5a3a']][r()*3|0], h=hull(b,{L:9,W:2.6,top:.68,floor:.28,rise:.36,side:c,band:d,deck:2.7}); b.box(-.35,.28,0,4.5,.78,1.86,k).box(-.35,1.06,0,4.3,.50,1.76,k).box(-.35,1.56,0,4.8,.10,2.1,'#d8d0be'); for(const s of [-1,1]) for(let i=0;i<5;i++) b.box(-2.05+i*.85,1.08,s*.89,.62,.42,.06,WIN,1); b.box(1.82,1.08,0,.06,.42,1.4,WIN); bench(b,h,-3.4,.52,.5); b.box(-2.95,.28,-.4,.12,.75,.12,DK).add('disc',-3.02,1.05,-.4,.04,.22,.22,'#8a5f3c'); fenders(b,h,[-2.8,-.6,1.6]); b.add('cyl6',-4.3,1.35,0,.03,1.2,.03,DK).box(-4.52,1.62,0,.42,.26,.03,'#b8443a'); } }); }

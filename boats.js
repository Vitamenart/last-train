// ЛОДКИ ПЛАВАЮТ. Гондолы, каноэ, фелюги, дау, плавучие дома Кералы и катера в каналах Амстердама ходят туда и обратно вдоль пути,
// на концах разворачиваются. Людей в них рисует crowd.js: здесь только места, где кто сидит или стоит
import * as K from './world.js'; import { homesFor, homeModel, Builder } from './build.js'; import { JOBS } from './people.js'; import { group } from './crowd.js';
const { rng, pathZ, pathD } = K;
// v скорость, r половина длины, w половина ширины, crew: [x, y, z, кто, сидит]. y это пол под ногами, сидящий опущен в корпус
export const FLEET={
  gondola:{v:1,r:6,w:1,crew:[[-3.7,.62,0,'gondolier'],[-.35,.62,0,0,1],[.95,.5,0,0,1]]},
  canoe:{v:.8,r:3.8,w:.8,crew:[[-1.9,.4,0,'boatman'],[1.5,.4,0,0,1]]},
  felucca:{v:1.4,r:6,w:1.4,crew:[[-3.4,.8,0,'nile'],[-1.3,.8,.5,0,1],[3.1,.8,0,'nile']]},
  dhow:{v:1.2,r:8,w:1.9,crew:[[-3,1.85,.7,'sailor'],[3.4,1.9,0,'sailor']]},
  houseboat:{v:.6,r:9.5,w:2.1,crew:[[7.9,1.6,0,'boatman'],[6,1.25,.7,0],[5.6,1.25,-.7,0]]},
  sloop:{v:1.5,r:3.6,w:1.1,crew:[[-2.95,.48,0,'skipper',1],[-1.7,.38,.38,0,1],[-.3,.38,-.38,0,1],[1.1,.38,.2,0,1]]},
  trawler:{v:0,r:5,w:2,crew:[[2.9,1.72,.6,'sailor'],[-4.2,1.72,-.4,'sailor']]},
  boat:{v:.35,r:2.4,w:.9,crew:[[-.35,.9,0,'fisher',1]]} };
export function createBoats({solid,U,st,foc,chunks,small}){
  const geoms=new Map(), pool=new Map(), byChunk=new Map(), live=[], crew=[], far=small?330:520, back=small?300:400, max=small?16:44, men=small?170:260; let fresh=true; /* far и back: до куда видно лодки впереди и позади, men: до куда видно людей в них */ let ams=null;
  const geom=(k,v)=>{ const id=k+v; if(!geoms.has(id)){ const b=new Builder(); b.keep=1; b.put(homeModel(k,v),0,0,0,0); geoms.set(id,b.geometry()); } return geoms.get(id); };
  const take=(k,v)=>{ const id=k+v, L=pool.get(id)||pool.set(id,[]).get(id), o=L.pop()||solid(geom(k,v)); o.visible=true; o.rotation.order='YXZ'; return o; }, give=q=>{ if(!q.o) return; q.o.visible=false; pool.get(q.kind+q.vr).push(q.o); q.o=null; };
  // вода по всей ширине лодки, без домов рядом
  const clear=(x,d,q,H)=>{ for(const e of [-1,0,1]){ const z=pathZ(x)+d+e*(q.F.w+1.1); if(K.height(x,z)>q.y-.3||Math.abs(d)<q.F.w+6) return false; if(H.some(h=>h!==q.h&&!FLEET[h.kind]&&h.kind!=='farsky'&&Math.hypot(h.x-x,h.z-z)<(h.rad||4)*.95+q.F.w)) return false; } return true; };
  function make(h,kind,x,d,y,A,B,r){ const F=FLEET[kind], q={kind,vr:(h?.seed??r()*4|0)%4,F,h,x,d,y,A,B,dir:r()<.5?-1:1,t:0,ph:r()*9,v:F.v*(.8+r()*.4),v0:0}; q.a=q.dir>0?0:Math.PI;
    q.men=F.crew.filter((c,i)=>i===0||c[3]||r()<.75).map((c,i)=>({c,kind:c[3]?1e4+JOBS[c[3]].at+(r()*JOBS[c[3]].length|0):r()*997|0,blink:r()*4,n:r()*8|0,ph:r()*6,row:c[3]&&!c[4]&&i===0&&F.v>0&&JOBS[c[3]][0].tool==='oar',fr:!c[3]&&r()<.8,at:r()*6,q:{x:0,y:0,z:0,f:1}})); group(...q.men.filter(m=>m.kind<1e4).map(m=>Object.assign(m.q,{x,kind:m.kind}))); return q; } // пассажиры лодки разговаривают
  function spawn(ci){ const r=rng(ci*131+17), H=[ci-1,ci,ci+1].flatMap(c=>homesFor(c,60)), out=[]; for(const h of homesFor(ci,60)){ const F=FLEET[h.kind]; if(!F||h.dead) continue; let d=h.z-pathZ(h.x); const q=make(h,h.kind,h.x,d,h.y,h.x,h.x,r); if(F.v){ // у кромки тесно: сдвинуться туда, где чистая вода
        const len=D=>{ let n=0; if(!clear(h.x,D,q,H)) return 0; for(const e of [-1,1]) for(let i=1;i<8&&clear(h.x+e*i*4,D,q,H);i++) n++; return n; }; let best=len(d), D0=d; for(const o of [-3,3,-6,6,-9,9,-13,13]){ if(best>=6) break; const n=len(d+o); if(n>best+1&&!H.some(p=>p!==h&&FLEET[p.kind]&&Math.abs(p.x-h.x)<30&&Math.abs(p.z-pathZ(p.x)-d-o)<4)) best=n, D0=d+o; } d=q.d=D0;
        for(const e of [-1,1]){ let x=h.x; while(Math.abs(x-h.x)<52&&clear(x+e*(F.r+3),d,q,H)) x+=e*2; q[e<0?'A':'B']=x; }
        // соседи на той же дорожке делят воду пополам
        for(const p of H) if(p!==h&&FLEET[p.kind]){ const dd=Math.abs(p.z-pathZ(p.x)-d), gap=F.r+FLEET[p.kind].r+1; if(dd>F.w+FLEET[p.kind].w+1.5) continue; const m=(p.x+h.x)/2; if(p.x>h.x) q.B=Math.max(h.x,Math.min(q.B,m-gap/2)); else q.A=Math.min(h.x,Math.max(q.A,m+gap/2)); } }
      else q.a=h.ry; if(q.B-q.A<8){ if(h.kind==='gondola') continue; q.still=true; q.a=h.ry; } out.push(q); } return out; }
  // катера ходят посередине каналов, пригнувшись под мостами
  function canals(){ const c=K.CITIES[0], E=K.CANAL.E-24, r=rng(77), out=[]; for(const s of [-1,1]) for(const A of K.canalA(s)) for(const k of A<100?[-1,1]:[0]){ const q=make(null,'sloop',c.x+k*E/2+(r()-.5)*E*.5,s*A,K.CANAL.Y-.12,k<0?c.x-E:k?c.x+8:c.x-E,k<0?c.x-8:c.x+E,r); q.x=Math.max(q.A,Math.min(q.B,q.x)); out.push(q); } return out; }
  return { crew, live, reset(){ for(const L of byChunk.values()) L.forEach(give); byChunk.clear(); ams?.forEach(give); ams=null; live.length=0; crew.length=0; fresh=true; },
    step(dt){ let n=0; const T=U.uTime.value; for(const [ci,L] of byChunk) if(!chunks.has(ci)){ L.forEach(give); byChunk.delete(ci); }
      for(const ci of chunks.keys()) if(!byChunk.has(ci)&&Math.abs(ci*60+30-foc.x)<far+60&&(fresh||n++<2)) byChunk.set(ci,spawn(ci));
      const inA=Math.abs(foc.x-K.CITIES[0].x)<K.CANAL.E+far; if(inA&&!ams) ams=canals(); else if(!inA&&ams){ ams.forEach(give); ams=null; }
      live.length=0; for(const L of [...byChunk.values(),ams||[]]) for(const q of L){ q.far=Math.hypot(q.x-foc.x,q.d); q.on=q.far<(q.x<foc.x?back:far); if(q.on||q.o) live.push(q); } /* лишние дальние гаснут постепенно, а уже видимые уступают место последними, иначе лодки мигают */ live.sort((a,b)=>(b.on-a.on)||a.far-(a.o?60:0)-b.far+(b.o?60:0)); live.forEach((q,i)=>{ q.on&&=i<max; q.vis=fresh?+q.on:Math.max(0,Math.min(1,(q.vis||0)+(q.on?dt:-dt)/1.8)); if(q.vis<=0&&!q.on) give(q); }); for(let i=live.length;i--;) if(!live[i].on&&!live[i].o) live.splice(i,1); fresh=false;
      crew.length=0; for(const q of live){ q.o??=take(q.kind,q.vr); q.o.vis=q.vis; q.ph+=dt; const want=q.dir>0?0:Math.PI;
        if(!q.still&&q.F.v){ const end=q.dir>0?q.B-q.x:q.x-q.A; if(end<.4&&!q.turn){ q.turn=1; q.dir=-q.dir; } if(q.turn){ const to=q.dir>0?0:Math.PI, e=to-q.a; q.v0*=Math.exp(-dt*2); q.a+=Math.sign(e)*Math.min(Math.abs(e),dt*.42); if(Math.abs(to-q.a)<.01) q.turn=0; } else q.v0+=(q.v*Math.min(1,.25+Math.max(0,end)/6)-q.v0)*Math.min(1,dt*.8); if(!q.turn) q.x+=q.dir*q.v0*dt; }
        const a=q.a-Math.atan(pathD(q.x))*(q.still?0:1), z=q.still?(q.h?q.h.z:pathZ(q.x)+q.d):pathZ(q.x)+q.d, y=q.y+Math.sin(q.ph*1.1)*.03, C=Math.cos(a), S=Math.sin(a), rl=Math.sin(q.ph*.9)*.018, pt=Math.sin(q.ph*.7+1)*.008; q.z=z; q.o.position.set(q.x,y,z); q.o.rotation.set(rl,a,pt);
        const nose=st.x-q.x, near=nose>-46&&nose<66&&st.v>1; if(q.far<men&&q.vis>.5) for(const m of q.men){ const [cx,cy,cz,,sit]=m.c; m.blink-=dt; if(m.blink<-.14) m.blink=1.6+Math.random()*4; const wave=near&&m.fr, look=wave?(q.d>0?Math.PI/2:-Math.PI/2):a+(m.row?0:Math.sin(m.ph+T*.12)*.9);
          Object.assign(m.q,{x:q.x+cx*C+cz*S,y:y+cy-(sit?(q.kind==='sloop'?.3:.55):0)+cx*pt,z:z-cx*S+cz*C,a:look,kind:m.kind,f:1,stp:wave?4+(Math.floor(T*3.2+m.n)&1):m.row&&q.v0>.15?6+(Math.sin(T*2.1+m.ph)>0?1:0):m.blink<0?1:0}); crew.push(m.q); } } } }; }

// ЭТНА ВДАЛИ. Гора стоит в нескольких километрах сбоку от пути: щит с рисунком, который всегда повёрнут к камере и меняет размер и сторону, пока поезд едет мимо
import * as THREE from './three.module.js';
import * as K from './world.js';
export const ETNA={x:K.spot('Этна',.50),d:11500,s:-1,x0:K.spot('Этна',1/3)-150,x1:K.spot('Этна',2/3)+150};
// сплошной чёрный пепел только вокруг Катании, ближайшей к вулкану остановки. У Мессины и Рандаццо он лежит островками
export const CORE=[K.spot('Этна',.47)-1630-ETNA.x0,K.spot('Этна',.47)+2720-ETNA.x0];
const edge=x=>K.ss(0,700,x-ETNA.x0)*K.ss(0,700,ETNA.x1-x), core=x=>K.ss(0,700,x-ETNA.x0-CORE[0])*K.ss(0,700,CORE[1]-x+ETNA.x0);
// сколько пепла в воздухе и в небе: у соседних остановок вдвое меньше
export const ashAt=x=>edge(x)*(.45+.55*core(x));
// лежит ли пепел в этой точке земли, 0..1. То же самое считает ashK в shaders.js
let ND=null; export const useNoise=d=>{ ND=d; }; /* тот же рисунок шума, что у видеокарты */ const tx=(u,v,k)=>{ u=((u%1+1)%1)*256-.5; v=((v%1+1)%1)*256-.5; const i=Math.floor(u), j=Math.floor(v), a=u-i, b=v-j, q=(x,y)=>ND[((x&255)+(y&255)*256)*4+k]/255; return (q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b; };
export const ashIn=(x,z)=>{ const e=edge(x); if(e<.01) return 0; const c=core(x); if(c>.99) return 1; const n=tx(x/256,z/256,0)*.7+tx(z*5/1024+.31,x*5/1024+.31,1)*.3, t=.54+.35*(1-e)-.54*c; return K.ss(t-.022,t+.022,n); };
export function createVolcano({scene,U,G,cam,overMix}){
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-6,-.6,0,6,-.6,0,6,6.6,0,-6,6.6,0]),3)); g.setIndex([0,1,2,0,2,3]);
  const uK={value:0}, uL={value:new THREE.Vector2()}, m=new THREE.ShaderMaterial({uniforms:{...U,uK,uL},...overMix,side:THREE.DoubleSide,vertexShader:'varying vec2 p; varying vec3 vD; void main(){ p=position.xy; vD=(modelMatrix*vec4(position,1.)).xyz-cameraPosition; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',fragmentShader:G.COMMON+`uniform float uK; uniform vec2 uL; varying vec2 p; varying vec3 vD;
float N(vec2 q){ return texture2D(uNoise,q).r-.5; }
float fb(vec2 q){ return N(q)*.55+N(q*2.1+.31)*.32+N(q*4.7+.73)*.20+N(q*9.7+.17)*.10; }
float stream(float t,float x,float w){ return smoothstep(w,w*.25,abs(p.x-x))*step(0.,t); }
void main(){ float by=bayer4(gl_FragCoord.xy); if(uK<=by) discard; float ax=abs(p.x), T=uTime, nt=uDark;
  // склоны: внизу пологие, к вершине круче, вершина срезана кратером
  float H=1.66*pow(max(0.,1.-ax/5.7),1.5)+.16*N(vec2(p.x*.06,.31))*smoothstep(.3,1.6,ax)+.05*N(vec2(p.x*.3,.77))+.09*exp(-pow((p.x+.95)/.16,2.)); H=min(H,1.50+.05*N(vec2(p.x*.7,.2)));
  vec3 c=vec3(0.); float a=0., v=p.y-1.42;
  // зарево вокруг вершины
  { float e=exp(-length((p-vec2(.12,1.62))*vec2(1.,.9))*1.55); c=vec3(.95,.26,.10); a=e*.62*nt; }
  // сила света от кратера: днём слабая, в сумерках и ночью полная
  float em=.16+.84*smoothstep(.02,.45,nt), beat=.90+.07*sin(T*.9)+.05*sin(T*2.3+1.);
  // столб пепла: из кратера выходит узким, выше расходится, ветер клонит его в сторону
  float u=max(v,0.), xs=.02+.28*pow(u,1.45), w=.055+.40*u, side=(p.x-xs)/w;
  if(abs(side)<2.6&&v>-.10&&p.y<6.6){ vec2 q=vec2(side*.16+xs*.05,log(w)*.34-T*.0085); q+=vec2(N(q*.7+.4),N(q*.7+.9))*.16; float n=N(q)*1.1+N(q*2.1+.37)*.5, n2=N(q+vec2(.03,-.035))*1.1+N(q*2.1+.37+vec2(.05,-.06))*.5;
    // размытый дым: плотный в середине, к краям тает без границы
    float r=abs(side)+n*.75, al=1.-smoothstep(.25,1.75,r); al*=al*(3.-2.*al)*.25+.75; al*=smoothstep(-.10,.02,v)*(1.-smoothstep(3.2,6.3,p.y+n*.8))*.94;
    if(al>.003){ float s=clamp(.48+(n-n2)*1.5+side*uL.x*.22+n*.25,0.,1.); vec3 lt=uSky*1.05+uSunCol*.62, sm=mix(vec3(.20,.19,.22),vec3(.52,.48,.48),s)*lt; sm=mix(sm,uTop*.9+vec3(.03,.03,.05),.12+.26*smoothstep(1.2,5.,p.y)*(1.-nt)); sm+=mix(vec3(.015,.018,.04),vec3(.08,.09,.15),s)*nt;
      // свет лавы снизу: у жерла яркий, выше плавно гаснет и краснеет
      float near=exp(-u*2.2), far=exp(-u*.55), b=clamp(.42+(n2-n)*1.1-abs(side)*.12,0.,1.); vec3 fire=mix(vec3(.80,.15,.08),vec3(1.12,.50,.14),near); sm*=1.-.40*far*em; sm+=fire*b*(far*.80+near*.70)*em*beat+vec3(.55,.10,.05)*near*.35*em;
      float k=a+al-a*al; c=mix(c,sm,al/max(k,.001)); a=k; } }
  // сама гора
  if(p.y<H){ float t=1.52-p.y, k=p.x/(t+.32), gu=N(vec2(k*.13,p.y*.035)), g2=N(vec2(k*.34+.3,p.y*.09)); float s=clamp(.5+sign(p.x)*uL.x*.42*smoothstep(0.,.6,ax)+gu*1.5+g2*.8,0.,1.); s=floor(s*5.+by)/5.;
    vec3 r=mix(vec3(.13,.12,.14),vec3(.36,.33,.33),s); r=mix(r,mix(vec3(.16,.19,.15),vec3(.34,.37,.27),s),smoothstep(.62,.25,p.y+gu*.5)*.8); c=r*(uSky*.95+uSunCol*.75); float air=.20+.10*exp(-max(p.y,0.)*2.1); c=mix(c,uFog,mix(air,air*.55,nt)); c+=vec3(.55,.11,.05)*nt*exp(-t*2.4)*.45;
    // туман горизонта поднимается на подножие: внизу гора целиком в дымке, выше плавно проступает. В дождь и туман дымка выше
    float hi=mix(1.,1.35,clamp((uFogK-.003)*140.,0.,1.)), mst=pow(1.-smoothstep(.0,hi,p.y+N(vec2(p.x*.05+T*.0006,p.y*.10+.6))*.08),2.); c=mix(c,hazeAt(vD),floor(mst*24.+by)/24.);
    // огни деревень на нижних склонах
    { vec2 gc=p*vec2(16.,20.), id=floor(gc), e=fract(gc)-.5; float hs=hash3(vec3(id,3.)); float tw=N(vec2(p.x*.09+.2,p.y*.13)); if(hs>.985-.42*smoothstep(.02,.16,tw)&&p.y<.46&&p.y<H-.05&&p.y>.02) c+=vec3(1.,.66,.30)*step(dot(e,e),.05)*nt*smoothstep(.0,.15,p.y)*(.65+.35*sin(T*1.3+hs*90.)); }
    // лава: от кратера вниз по правому склону, ниже поток делится и гаснет
    float x1=.08+t*.92+.07*sin(t*8.5)+.03*sin(t*21.), x2=.40+(t-.34)*1.75+.05*sin(t*13.), x3=-.10-t*.42+.04*sin(t*15.), fl=.70+.9*N(vec2(p.x*.9,p.y*.8+T*.011));
    float s1=stream(t,x1,.030+.035*t)*smoothstep(1.12,.62,t), s2=stream(t-.34,x2,.026)*smoothstep(.95,.55,t), s3=stream(t,x3,.024)*smoothstep(.42,.12,t), lv=max(s1,max(s2,s3))*clamp(fl,.2,1.3); float hl=exp(-abs(p.x-x1)*11.)*smoothstep(1.2,.5,t)*step(0.,t)+.6*exp(-abs(p.x-x2)*13.)*smoothstep(1.,.5,t)*step(.34,t);
    c+=vec3(.90,.17,.05)*hl*(.12+.55*nt); lv=floor(lv*4.+by*.9)/4.; vec3 hot=mix(vec3(.86,.15,.04),vec3(1.05,.52,.10),smoothstep(.1,.55,lv)); hot=mix(hot,vec3(1.15,.95,.46),smoothstep(.6,1.,lv)); c=mix(c,hot*(.85+.3*nt),step(.12,lv)); a=1.; }
  // жерло: яркий засвет без края, внутри дышит огонь
  { vec2 r=p-vec2(.02,1.47); float n=N(vec2(p.x*1.5,p.y*1.1-T*.085))+N(vec2(p.x*3.1+.4,p.y*2.3-T*.15))*.6, up=max(r.y,0.);
    float halo=exp(-length(r*vec2(1.,r.y>0.?.75:1.7))*4.6)*.84, core=exp(-pow(abs(r.x)/(.105+.05*up),2.))*exp(-up*(9.-2.*(beat-.9)*10.))*smoothstep(-.10,.0,r.y)*(1.+n*1.1);
    float e=clamp(halo*(.35+.65*em)+core*.95,0.,1.)*beat; e=floor(e*9.+by)/9.; vec3 hot=mix(vec3(.90,.20,.06),vec3(1.12,.52,.12),smoothstep(.12,.55,e)); hot=mix(hot,vec3(1.22,1.02,.62),smoothstep(.55,.95,e)); float k=smoothstep(.0,.62,e); c=mix(c,hot,a>0.?k/max(a+k-a*k,.001):1.); a=a+k-a*k; }
  a*=smoothstep(-.45,-.02,p.y)*smoothstep(5.95,4.9,ax); if(a<.004) discard; gl_FragColor=vec4(c,a); }`});
  const o=new THREE.Mesh(g,m); o.frustumCulled=false; o.renderOrder=1.5; o.visible=false; scene.add(o); const F=850;
  return {o,step(x,sun){ const k=K.ss(-1500,500,x-ETNA.x0)*K.ss(-1500,500,ETNA.x1-x); uK.value=k; o.visible=k>.01; if(!o.visible) return; const c=cam.position, X=ETNA.x-c.x, Z=K.pathZ(ETNA.x)+ETNA.s*ETNA.d-c.z, D=Math.hypot(X,Z), q=F/D; o.position.set(c.x+X*q,c.y-(c.y-K.trackY(x))*q,c.z+Z*q); o.rotation.y=Math.atan2(-X,-Z); o.scale.setScalar(1000*q); const rx=Math.cos(o.rotation.y), rz=-Math.sin(o.rotation.y); uL.value.set(sun.x*rx+sun.z*rz,sun.y); }};
}

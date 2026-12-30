// Общий свет, тени облаков и туман для всех материалов.
// ВСЕ точки считаются от камеры (X-cameraPosition), а не от начала мира: до него сотня километров, и из-за округления окна и снег мерцали
// КРЫША ВОКЗАЛА: контур ближайшего вокзала. Внутри него не идёт дождь, пол сухой. 1 под крышей, у торцов плавно 0
export const ROOF = `uniform vec4 uRf0,uRf1,uRf2; uniform vec2 uRf3;
float roofed(vec3 w,float gap){ if(uRf1.x<1.) return 0.; vec2 d=w.xz-uRf0.xy; float x=abs(d.x*uRf0.z-d.y*uRf0.w), z=abs(d.x*uRf0.w+d.y*uRf0.z), y=w.y-uRf1.w+gap; if(x>uRf1.x) return 0.;
  float k=z/uRf1.z, h=z<uRf1.y||k>=1.?-99.:uRf2.x+uRf2.y*pow(1.-k*k,uRf2.z*.5); if(z<uRf3.x&&k>=1.) h=uRf3.y; return step(y,h)*smoothstep(0.,uRf2.w,uRf1.x-x); }`;
export const COMMON = ROOF+`
const vec3 ASH=vec3(.150,.142,.158);
uniform float uTime,uCloud,uWet,uPud,uSnow,uNight,uDark,uFogK,uCamD,uFlash,uFlood,uDream,uClipY,uOver; uniform vec3 uTop,uSun,uSunCol,uSky,uGnd,uFog,uCam,uLamp,uLampDir; uniform vec2 uCloudOff,uEdge; uniform vec3 uCars[5],uCarD[5],uBeam,uBeamD; uniform vec3 uLum,uLumC; uniform float uLumI,uLow,uMist,uMurk,uPour,uHaunt; uniform float uIn; uniform sampler2D uNoise,uBrush,uSM,uTM; uniform mat4 uSMat,uTMat; uniform float uSMR; uniform sampler2D tWl; uniform vec4 uWl; uniform vec3 uBrz,uCb,uFrC; uniform vec4 uFr;
uniform vec3 uAshA,uAshB;
// пепел: у самого вулкана (uAshA.y .. uAshA.z от начала края) сплошной, по сторонам островками через шум. То же самое считает ashIn в volcano.js
float ashK(vec2 p){ float x=p.x-uAshA.x, e=smoothstep(0.,700.,x)*smoothstep(0.,700.,uAshB.x-p.x); if(e<.01) return 0.; float c=smoothstep(0.,700.,x-uAshA.y)*smoothstep(0.,700.,uAshA.z-x); if(c>.99) return 1.; float n=texture2D(uNoise,p/256.).r*.7+texture2D(uNoise,p.yx*5./1024.+.31).g*.3, t=.54+.35*(1.-e)-.54*c; return smoothstep(t-.022,t+.022,n); }
// ВЕТЕР: полосы порывов бегут по земле. Одна и та же картина гнёт траву, качает деревья и рисует волны на лугу
float gust(vec2 p){ float a=texture2D(uNoise,p*vec2(.0052,.0088)+uBrz.xy).r*.68+texture2D(uNoise,p*vec2(.017,.029)+uBrz.xy*2.).g*.32; return smoothstep(.47,.66,a); }
float cloudShade(vec3 w){ // крупные пятна, сотни метров: чем облачнее, тем больше земли в тени; край рваный, но мягкий
  float c=texture2D(uNoise,w.xz*.0017+uCloudOff).r*.8+texture2D(uNoise,w.xz*.0075+uCloudOff*3.6).g*.2, a=mix(.60,.48,uCloud); return 1.-smoothstep(.05,.45,uCloud)*.92*smoothstep(a,a+.055,c); }
float bayer4(vec2 p){ p=mod(floor(p),4.); vec2 a=mod(p,2.), b=floor(p/2.); float A=a.x<.5?(a.y<.5?0.:3.):(a.y<.5?2.:1.), B=b.x<.5?(b.y<.5?0.:3.):(b.y<.5?2.:1.); return (A*4.+B+.5)/16.; }
// брызги ливня на земле и крышах
float splat(vec3 w,float up){ if(uPour<.02||up<.6||roofed(w,.7)>.5) return 0.; vec2 q=w.xz/.4, id=floor(q), o=abs(fract(q)-.5); float ph=fract(sin(dot(id,vec2(12.9898,78.233)))*43758.5453), t=floor(uTime*8.+ph*8.), r=fract(sin(dot(id+t*1.7,vec2(39.346,11.135)))*24634.6345); return step(max(o.x,o.y),.24)*step(1.-.16*uPour,r)*smoothstep(150.,60.,distance(w,uCam)); }
// точечная прозрачность: всё, что закрывает поезд, плавно редеет точками вокруг него
float seeThrough(vec3 w){ if(uIn>.5) return 1.; vec3 a=(viewMatrix*vec4(w,1.)).xyz; float o=1.; for(int i=0;i<5;i++){ vec3 c=(viewMatrix*vec4(uCars[i],1.)).xyz; float r=length((a.xy/-a.z-c.xy/-c.z)*vec2(1.,1.15))*-c.z; o=min(o,max(smoothstep(4.5,17.,r),1.-smoothstep(1.5,7.,a.z-c.z))); }
  return min(o,smoothstep(uCamD*.2,uCamD*.42,-a.z)); }
// мелочь (трава, камни, кусты) не прячется, пропускаем её только у самого объектива
void lensFade(vec3 w){ if(uIn>.5) return; if(smoothstep(2.5,8.,distance(w,uCam))<bayer4(gl_FragCoord.xy)) discard; }
void dotFade(vec3 w){ if(seeThrough(w)<bayer4(gl_FragCoord.xy)) discard; }
float dots(float v,float n){ return floor(v*n+bayer4(gl_FragCoord.xy))/n; } // ступени яркости, между которыми рассыпаны точки
float hash3(vec3 p){ p=fract(p*vec3(.1031,.1130,.1369)); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }
vec3 gS=vec3(0.); // у листвы и хвои тень берётся одна на весь комок, иначе снег на ветках мигает
// Край тени без сглаживания, ступеньками: так задумано. У поезда отдельная карта, она обновляется каждый кадр
float smTap(sampler2D m,vec2 p,float z,float R){ return step(z,texture2D(m,p).r); }
float sunShadow(vec3 w,vec3 n){ vec3 W=w+n*.16; vec3 q=(uSMat*vec4(W,1.)).xyz*.5+.5; vec2 e=abs(q.xy-.5); if(max(e.x,e.y)>.495) return 1.;
  float far=smoothstep(.24,.485,max(length(e),max(e.x,e.y))+(texture2D(uNoise,w.xz*.012).g-.5)*.08); // вдали тени постепенно тают, без черты
  float s=smTap(uSM,q.xy,q.z-.0012,uSMR);
  vec3 t=(uTMat*vec4(W,1.)).xyz*.5+.5; if(s>0.&&max(abs(t.x-.5),abs(t.y-.5))<.49&&t.z<1.) s=smTap(uTM,t.xy,t.z-.0016,1024.);
  return max(far,s); }
// ТЕНИ ОТ ПРОЖЕКТОРА: карта глубины из самого фонаря. Возвращает 1, где луч доходит, и 0 за препятствием; гасит только свет прожектора, остальной свет не трогает
uniform sampler2D uLM; uniform mat4 uLMat; uniform float uLK; vec4 gL=vec4(0.); // у листвы тень одна на комок, как у солнца
float beamMask(vec3 w,vec3 n,float d){ if(uLK<.5) return 1.; vec3 W=w+gL.xyz+(uLamp-w)/d*gL.w+n*(.05+.0026*d); vec4 q=uLMat*vec4(W,1.); vec2 p=q.xy/q.w*.5+.5; if(q.w<.8||abs(p.x-.5)>.499||abs(p.y-.5)>.499) return 1.;
  float z=texture2D(uLM,p).r, e=.8*96./(96.-z*95.2); return step(q.w,e+.07+.004*d); }
vec3 warm(vec3 w,vec3 n,float glow){
  float g=glow*min(1.,uDark/max(uNight,.05)), low=smoothstep(-7.,-2.6,w.y-uCars[2].y); /* ниже насыпи свет поезда гаснет: на опоры моста он не ложится */ for(int i=0;i<5;i++){ vec3 q=(w-uCars[i])*vec3(1.,1.4,1.); g+=low*(i>1?.38:.75)*exp(-dot(q,q)*.022); }
  // окна вагонов: светлые прямоугольники на земле по обе стороны поезда
  float pw=0.; for(int i=2;i<4;i++){ vec3 q=w-uCars[i]; float lx=dot(q.xz,uCarD[i].xy), lz=abs(dot(q.xz,vec2(-uCarD[i].y,uCarD[i].x)))-1.5; if(lz>.15&&lz<5.4&&q.y<.9&&abs(lx)<9.){ float x=lx/(1.+lz*.05), f=abs(fract(x/1.3+.5)-.5)*1.3; pw+=(1.-smoothstep(.36-lz*.05,.46+lz*.05,f))*step(abs(x),4.5)*smoothstep(.15,.9,lz)*pow(smoothstep(5.4,.6,lz),1.3); } }
  pw*=smoothstep(-4.4,-2.5,w.y-uCars[2].y);
  // окна домов: карта сверху (winlight.js), r сила, g верх окна, b земля. Выше окна и глубоко под ним света нет
  if(uWl.w>0.){ vec2 q=(w.xz-uWl.xz)/uWl.w; float ed=max(abs(q.x),abs(q.y)); if(ed<1.){ vec3 a=texture2D(tWl,q*.5+.5).rgb; if(a.r>.004){ float y=w.y-uWl.y; float v=min(a.r,1.)*smoothstep(.3,-.6,y-a.g/a.r)*smoothstep(-3.,-1.2,y-a.b/a.r)*smoothstep(1.,.8,ed); pw+=v*1.5; g+=v*.7; /* у поезда тёплый свет складывается из двух, здесь так же, иначе трава выходит зелёной */ } } }
  pw=dots(min(pw,1.5),4.);
  // луч маяка скользит по воде и берегу
  vec3 bv=w-uBeam; float bl=length(bv.xz), bs=smoothstep(.978,.995,dot(bv.xz/max(bl,.1),uBeamD.xz))*smoothstep(230.,30.,bl);
  vec3 v=w-uLamp; float d=length(v), c=dot(v/d,uLampDir); float s=smoothstep(.80,.985,c)*pow(smoothstep(85.,4.,d),1.3); s*=mix(smoothstep(-11.,-3.5,w.y-uCars[2].y),1.,smoothstep(25.,60.,d)); s=dots(s,5.); if(s>0.) s*=beamMask(w,n,d);
  g=dots(1.-exp(-g*.85),7.); return (g*vec3(.92,.46,.16)+(s+dots(bs,5.)*.9)*vec3(.8,.68,.42))*uNight+pw*vec3(.58,.35,.13)*min(1.,uNight*1.7); }
// снег на ветках: вблизи чёткие пятна, вдали мягче, чтобы мелкие белые точки не рябили на ходу
float ashOn(float q,vec3 w){ float k=ashK(w.xz), t=1.30-k*.78, f=smoothstep(45.,150.,distance(w,uCam)); return k<.02?0.:mix(step(t,q),smoothstep(t-.4,t+.3,q),f*.75); } // пепел ложится на ветки и крыши, как снег
float snowOn(float q,vec3 w){ float t=1.25-uSnow*.55, f=smoothstep(45.,150.,distance(w,uCam)); return mix(step(t,q),smoothstep(t-.5,t+.35,q),f*.75)*step(.05,uSnow); }
vec3 shade(vec3 a,vec3 n,vec3 w,float glow){
  float nl=dot(n,uSun), d=smoothstep(-.1,.85,nl);
  float lit=d*min(cloudShade(w),mix(.08,1.,sunShadow(w+gS,n))); lit=clamp(floor(lit*4.+.5+(bayer4(gl_FragCoord.xy)-.5)*.5)/4.,0.,1.);
  vec3 L=mix(uGnd,uSky,floor((n.y*.5+.5)*3.+.5)/3.)+uSunCol*lit; L+=uFlash*vec3(.7,.75,1.);
  vec3 W=warm(w,n,glow); float dk=1.-.2*uNight*smoothstep(.55,.95,a.g); return a*dk*(L+W*1.25); }
// отблеск солнца или луны на поверхности: gloss острота, amt сила
float glint(vec3 w,vec3 n,float gloss,float amt){ float s=pow(max(dot(n,normalize(normalize(uCam-w)+uLum)),0.),gloss)*amt*uLumI*cloudShade(w)*sunShadow(w,n); return clamp(floor(s*5.+bayer4(gl_FragCoord.xy))/5.,0.,1.); }
// БЛЕСК СНЕГА: в каждой крупинке свой повёрнутый кристалл. Вспыхивает тот, что поймал свет, поэтому при движении искры перебегают. Вдали крупинки крупнее, чтобы не рябило
vec3 soft(vec3 o){ return min(o,vec3(.68))+max(o-.68,0.)*vec3(.40,.42,.46); } // яркий снег не выгорает в сплошное белое пятно: остаются тени и блёстки
vec3 glitter(vec3 w,vec3 n,float m){ float D=distance(w,uCam); if(m<=.01||uLumI<.02||D>260.) return vec3(0.); float s=.075*exp2(ceil(log2(max(D/34.,1.)))); vec3 g=mod(floor(w/s+.01),719.), q=vec3(hash3(g+1.3),hash3(g+7.7),hash3(g+17.1)); vec3 H=normalize(normalize(uCam-w)+uLum), f=normalize(n*.62+(q-.5)*1.75);
  float a=dot(f,H), sp=smoothstep(.955,.992,a)*step(.45,fract(q.x*7.3+q.y*3.1)), tw=mix(.65+.35*sin(uTime*2.2+q.z*60.),pow(.5+.5*sin(uTime*(.7+q.x)+q.z*60.),2.),uNight); vec3 col=mix(uLumC*1.25,mix(vec3(.62,.86,1.25),mix(vec3(.95,.75,1.2),vec3(.65,1.15,1.),step(.5,q.y)),step(.4,q.z)),uNight*.9);
  float sheen=pow(max(dot(n,H),0.),14.)*mix(.05,.42,uNight); sheen=floor(sheen*7.+bayer4(gl_FragCoord.xy))/7.;
  return (col*sp*tw*mix(2.,1.5,uNight)+uLumC*sheen)*m*min(uLumI*mix(1.,2.1,uNight),1.)*cloudShade(w)*sunShadow(w,n)*smoothstep(260.,120.,D); }
float gMist=1.; // где низкий туман закрыл предмет, там не нужен и контур
// цвет дымки по сторонам: там, где впереди стоит тёмная туча, дымка у земли того же цвета, что и туча, иначе между белым туманом и чёрным небом видна черта
vec3 hazeAt(vec3 d){ if(uFr.y<.01) return uFog; float l=max(length(d.xz),.05), a=atan(d.z,d.x), sw=texture2D(uNoise,vec2(a*.35+.4,uTime*.002)).r; return mix(uFog,uFrC,smoothstep(-.02,.42,d.x/l+(sw-.5)*.35)*uFr.y*.94); }
vec3 flashAt(vec3 d){ return vec3(uFlash*.35); }
vec3 fogged(vec3 c,vec3 w){ if(w.y<uClipY) discard; float d=max(0.,distance(w,uCam)-uCamD*.75); float f=1.-exp(-pow(d*uFogK,1.7)); f=max(f,(1.-exp(-d*uFogK*2.2))*smoothstep(12.,-6.,w.y)*.55); f=floor(clamp(f,0.,1.)*24.+.5+(bayer4(gl_FragCoord.xy)-.5))/24.; 
  // низкий туман стелется у земли, макушки и крыши торчат над ним
  if(uMist>.01){ float base=uCars[1].y-2., nn=texture2D(uNoise,w.xz*.006+uTime*.0022).r*.7+texture2D(uNoise,w.xz*.021-uTime*.003).g*.3; float m=uMist*smoothstep(8.+nn*9.,-3.,w.y-base)*(1.-exp(-max(0.,distance(w,uCam)-uCamD*mix(.55,.35,uHaunt))*mix(.028,.045,uHaunt)))*smoothstep(mix(.28,.12,uHaunt),mix(.58,.46,uHaunt),nn+.12); f=max(f,floor(m*.93*12.+.5+(bayer4(gl_FragCoord.xy)-.5)*.9)/12.); gMist=1.-smoothstep(.12,.55,m); }
  // низкие облака цепляются за склоны: слой на высоте, рваный от шума, вблизи его нет
  float cb=0.; if(uCb.z>.01){ float dd=distance(w,uCam), yy=w.y-uCb.x; if(dd>60.&&yy>-uCb.y*3.4&&yy<uCb.y*3.4){ float n1=texture2D(uNoise,w.xz*.0031+uTime*.0011).r, n2=texture2D(uNoise,w.xz*.013-uTime*.0017+w.y*.004).g; float y2=(yy-(n1-.5)*34.)/uCb.y; cb=exp(-y2*y2)*smoothstep(.36,.60,n1*.62+n2*.38)*smoothstep(60.,190.,dd)*uCb.z; cb=floor(cb*9.+.5+(bayer4(gl_FragCoord.xy)-.5)*.95)/9.; } }
  // фронт непогоды идёт навстречу: сначала темнеет даль, потом стена доходит до поезда
  float fw=0.; if(uFr.y>.01){ float fx=w.x-uFr.x+(texture2D(uNoise,w.xz*.0040+uTime*.006).r-.5)*150.; fw=smoothstep(-30.,150.,fx)*uFr.y; fw=floor(fw*16.+.5+(bayer4(gl_FragCoord.xy)-.5)*.95)/16.; }
  gMist*=1.-max(cb,fw*.8);
  // край построенного мира: сначала всё уходит в дымку, потом растворяется точками в небе
  float e=max(max(w.x-uEdge.y,uEdge.x-w.x),abs(w.z-uCam.z)-590.); f=max(f,smoothstep(-170.,-60.,e)); if(smoothstep(-60.,-4.,e)>bayer4(gl_FragCoord.xy)+.02) discard; vec3 hz=hazeAt(w-uCam), r=mix(c,hz+flashAt(vec3(0.)),min(f,1.)); if(cb>.0) r=mix(r,uFog*.55+uSky*.42+uSunCol*.16,min(cb,.95)); if(fw>0.) r=mix(r,mix(uFrC,hz,smoothstep(-170.,-20.,e)),min(fw,.94)); return r; }
`;
export const terrainV = `
attribute vec3 cA,cB,cC,cR; attribute vec4 misc; attribute vec4 tY; varying float vS; varying vec2 vCt; varying vec3 vA,vB,vC,vR,vW,vN; varying vec4 vM; varying float vT;
void main(){ vA=cA;vB=cB;vC=cC;vR=cR;vM=misc;vN=normal;vT=tY.x;vS=tY.y;vCt=tY.zw;vW=position; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(position-cameraPosition),1.); }`;
export const terrainF = COMMON+`
varying vec3 vA,vB,vC,vR,vW,vN; varying vec4 vM; varying vec2 vCt; varying float vT,vS;
uniform sampler2D tRefl; uniform mat4 uRMat; uniform float uPRefl,uLeaf;
float relief(vec2 p){ vec2 v=texture2D(uNoise,p*.0085).rg; return abs(v.r-.5)*2.+(abs(v.g-.5)*2.)*.45; }
void main(){ vec3 n=normalize(vN);
  // мелкий рельеф склонов: гребни и ложбины, которых нет в сетке земли, видны по свету и снегу
  // проекция одна на весь мир: если крутить её за наклоном склона, вдали от начала карты рисунок закручивается в разводы
  { float sl=smoothstep(.96,.8,n.y); vec2 p=vW.xz+vW.y*vec2(.6,-.8); float r0=relief(p), rx=relief(p+vec2(1.6,0.))-r0, rz=relief(p+vec2(0.,1.6))-r0; n=normalize(n-sl*2.1*vec3(rx,(.6*rx-.8*rz)*.7,rz)); }
  vec2 t=floor(vW.xz/.15)*.15, tb=floor(vW.xz/.3)*.3; float h=hash3(vec3(t,1.)*2.381), hb=hash3(vec3(tb,2.)), ed=(bayer4(gl_FragCoord.xy)-.5)*.65+(h-.5)*.35; // ed: точки на границах, размером с пиксель картинки
  float m=texture2D(uNoise,t*.011).r+(h-.5)*.07, k=texture2D(uNoise,t*.026).g+(h-.5)*.1;
  vec3 c=mix(vA,vB,step(.5,m)); c=mix(c,mix(vA,vB,.5),step(abs(m-.5),.025)); c=mix(c,vC,step(.57,k)); c*=.95+.09*hb; c*=1.-.13*step(.93,h)+.1*step(h,.05);
  { float gr=step(c.b*1.18,c.g)*step(c.r,c.g*1.20)*step(.82,n.y)*(1.-smoothstep(.2,.6,vM.x))*(1.-uSnow); if(gr>.01&&uBrz.z>.02){ float gw=gust(vW.xz); gw=floor(gw*3.+bayer4(gl_FragCoord.xy))/3.; c*=1.+gr*uBrz.z*(.34*gw-.10); } } // трава клонится под порывом и показывает светлую изнанку
  // скалы: зерно того же размера, что у травы. Рисунок берётся в плоскости стены, иначе на обрыве он вытягивается в полосы
  float rk=step(n.y+ed*.13,.77); vec2 q=abs(n.x)>abs(n.z)?vW.zy:vW.xy, qt=floor(q/.15)*.15; float hr=hash3(vec3(qt*2.381,5.)), h2=hash3(vec3(qt*1.733,8.)); vec2 qj=q+(vec2(hr,h2)-.5)*vec2(1.1,.3);
  float g1=texture2D(uNoise,qj*vec2(.019,.047)).r, g2=texture2D(uNoise,qj*vec2(.05,.09)+.37).g, mr=texture2D(uNoise,qj*.011).r+(hr-.5)*.07; vec3 rc=vR*(.93+.13*hr); rc*=1.-.10*step(.56,g1)+.09*step(g1,.43); rc*=1.-.12*step(.60,g2)+.08*step(g2,.38);
  float cr=abs(texture2D(uNoise,qj*vec2(.013,.034)+.7).g-.5); rc*=1.-.22*step(cr,.012+.010*hr); // тонкие трещины
  // большие наклонные пласты, тёмные промоины сверху вниз, пятна мха и светлые осыпи на пологом
  float eb=ed*.09, ba=texture2D(uNoise,vec2((q.x+(hr-.5)*5.)*.0015,(q.y+q.x*.22)*.021)).r+eb, gu=texture2D(uNoise,vec2(q.x*.021+ba*.05,(q.y+(h2-.5)*3.2)*.0024)).g+eb; rc*=.88+.10*step(.44,ba)+.11*step(.55,ba); rc=mix(rc,rc*vec3(1.1,1.,.88),step(.6,ba)); rc*=1.-.19*step(.58,gu)+.08*step(gu,.36);
  float sl=n.y+ed*.1; rc=mix(rc,mix(vR*(.90+.22*hr),vC,.25),step(.63,sl)); rc=mix(rc,vC*(.80+.12*hr),step(.55,mr)*step(.5,sl)*step(vW.y-vT,46.+k*30.)*.8); c=mix(c,rc,rk);
  float up=vW.y-vT, sn=vM.x*(.80+smoothstep(6.,42.,up))+(m-.5)*1.2; float cover=max(step(.62,sn),step(vM.x>.02?41.+(m-.5)*50.:74.,up)); cover=max(cover,step(h*.9+.06,uSnow)); cover*=step(.6+ed*.17,n.y); c=mix(c,vec3(.80,.85,.95)*(.95+.06*hb),cover); { float as=ashK(vW.xz); if(as>.01){ float ac=step(h*.30+(m-.2)*1.05+.10*hb,as*1.02)*step(.52+ed*.17,n.y); c=mix(c,mix(c,ASH*1.6,.75),as*.9); c=mix(c,ASH*(.86+.24*hb+.22*step(.90,h)),ac*.94); } } // чёрный пепел лежит, как снег, на краю видны проплешины
  // дорога у переезда
  if(vM.y<-.01){ float rd=9.*(1.+vM.y)+ed*.7; vec3 as=mix(vec3(.43,.42,.47),vec3(.60,.50,.40),step(.5,vR.r))*(.86+.2*hb+.08*h); if(rd<2.5) c=mix(rd<.24&&fract(vW.z/4.2)<.55?vec3(.92,.90,.82):as,vec3(.84,.88,.97),step(h*.9+.2,uSnow)*.8); else if(rd<3.4) c=mix(c,as*.86,step(.45,h)); }
  // поля полосами: x отрицательный это сила, y вид (1 тюльпаны, 2 подсолнухи)
  float rice=0.; if(vCt.x<-.02&&vCt.y>8.5){ float a=abs(vM.z)+ed*.35, on=step(.5+ed*.6,-vCt.x)*step(7.2,a), q1=hash3(vec3(floor(vW.xz/.3),3.)); if(on>.5&&n.y>.66){ float row=fract((a-7.)/2.4), path=step(abs(fract(vW.x/31.+.3*sin(a*.06))-.5),.022); vec3 lf=mix(vec3(.20,.47,.20),vec3(.44,.70,.27),step(.40,q1)*step(row,.72)); lf=mix(lf,vec3(.60,.80,.34),step(.86,q1)); c=mix(lf*(.92+.14*hb),vec3(.40,.34,.20)*(.8+.3*hb),max(step(.80,row),path)); } } /* чайные ряды вдоль склона */
  else if(vCt.x<-.02&&vCt.y>6.5){ float a=abs(vM.z)+ed*.4+1.2*(texture2D(uNoise,vec2(vW.x*.004,.3)).r-.5), on=step(.5+ed*.6,-vCt.x)*step(11.,a), q1=hash3(vec3(floor(vW.xz/.3),3.)); if(on>.5&&n.y>.8){ float row=step(.40,fract(a/(vCt.y<7.5?1.6:2.4))); vec3 fl=vCt.y<7.5?mix(vec3(.50,.36,.76),vec3(.64,.48,.86),step(.5,q1)):mix(vec3(.30,.50,.26),vec3(.88,.42,.58),step(.52,q1)); c=mix((vCt.y<7.5?vec3(.62,.54,.38):vec3(.52,.44,.32))*(.86+.24*hb),fl*(.90+.14*hb),step(.40-.32*row,q1)); } } /* лаванда и розы рядами */
  else if(vCt.x<-.02&&vCt.y>4.4){ float a=abs(vM.z)+ed*.35, on=step(.5+ed*.12,-vCt.x)*step(14.6,a)*step(a,112.6), cut=step(43.6,a)*step(a,64.4), q1=hash3(vec3(floor(vW.xz/.3),3.)), big=texture2D(uNoise,vW.xz*.007).r; if(on>.5&&n.y>.8){
    if(cut>.5){ float row=step(.45,fract(a/1.1)); c=mix(vec3(.62,.50,.30),vec3(.86,.72,.42),step(.42-.14*row,q1))*(.92+.14*hb); c=mix(c,vec3(.50,.40,.26),step(.9,q1)*.7); float tr=abs(fract((a-44.)/6.8)-.5)*6.8; c=mix(c,vec3(.52,.42,.29),step(abs(tr-1.1),.22)*step(.25,q1)); }
    else if(vCt.y<5.5){ float row=step(.35,fract(a/1.35)); c=mix(vec3(.70,.50,.20),mix(vec3(.90,.70,.28),vec3(.97,.82,.42),step(.5,q1)),step(.30-.12*row,q1))*(.90+.12*hb+.14*step(.52,big)); }
    else { float row=step(.40,fract(a/1.5)); c=mix(mix(vec3(.38,.30,.20),vec3(.24,.36,.18),step(.5,q1)),mix(vec3(.30,.48,.20),vec3(.45,.60,.26),step(.55,q1)),step(.45-.30*row,q1))*(.90+.12*hb+.10*step(.52,big)); c=mix(c,vec3(.88,.76,.40),step(.94,q1)*row); } } }
  else if(vCt.x<-.02&&vCt.y>3.5){ float on=step(.5+ed*.6,-vCt.x*smoothstep(9.,24.,abs(vM.z)+ed*3.)*smoothstep(1.,6.,vW.y-vT+ed*2.)); float q=vW.y+vW.x*.10+vW.z*.06+(texture2D(uNoise,vW.xz*.004).r-.5)*14.+(texture2D(uNoise,vW.xz*.02).g-.5)*3.+ed*.9+(hb-.5)*.5, w=q/2.3, id=floor(w), z1=hash3(vec3(mod(id,64.),2.,7.)); int s1=int(mod(id,7.)); vec3 b1=s1==0?vec3(.80,.40,.27):s1==1?vec3(.93,.72,.44):s1==2?vec3(.70,.30,.26):s1==3?vec3(.90,.84,.72):s1==4?vec3(.84,.54,.30):s1==5?vec3(.55,.55,.58):vec3(.88,.62,.36); b1=mix(vec3(dot(b1,vec3(.3,.59,.11))),b1,.82)*(.80+.10*z1); b1*=(.94+.10*hb)*(1.-.10*step(.93,h)); b1=mix(b1,b1*vec3(.90,.82,.84),step(fract(w),.22)*step(.4,z1)); c=mix(c,b1,on); } // полосатые горы: пласты разного цвета
  else if(vCt.x<-.02&&vCt.y>2.5){ if(-vCt.x>.5+ed*.6&&abs(vM.z)>9.5+ed*2.){ rice=step(.988+ed*.006,vN.y/length(vN)); c=mix(mix(vec3(.42,.56,.24),vec3(.52,.44,.30),step(.55,k+ed*.1))*(.88+.2*hb),vec3(.30,.36,.30),rice); } }
  else if(vCt.x<-.02){ float a=abs(vM.z)+ed*.5+1.2*(texture2D(uNoise,vec2(vW.x*.004,.3)).r-.5), on=step(.5+ed*.6,-vCt.x)*step(11.,a), sd=step(0.,vM.z); vec2 g2=floor(vW.xz/.3); float q1=hash3(vec3(g2,3.)); if(on>.5&&n.y>.8){
    if(vCt.y<1.5){ float st=floor((a-11.)/6.), u=fract((a-11.)/6.)*6.; int fc=int(mod(st+sd*2.,6.)); vec3 fl=fc==0?vec3(.86,.27,.24):fc==1?vec3(.95,.78,.30):fc==2?vec3(.88,.45,.64):fc==3?vec3(.95,.92,.88):fc==4?vec3(.58,.36,.74):vec3(.94,.55,.26); float row=step(.5,fract(u/.75)); c=u<.9?mix(vec3(.45,.60,.33),vec3(.56,.48,.38),step(.6,q1))*(.9+.14*hb):mix(vec3(.30,.50,.30),fl*(.90+.16*q1),step(.30+.22*row,q1)); }
    else { float row=step(.42,fract(a/1.5)); c=mix(vec3(.33,.46,.24)*(.85+.25*hb),mix(vec3(.94,.72,.20),vec3(.99,.82,.34),step(.6,hb))*(.92+.1*q1),step(.46-.10*row+.0*q1,q1)*step(q1,.93)); c=mix(c,vec3(.36,.24,.18),step(.93,q1)); } } }
  float road=0.; if(vCt.x>.5){ float u=vCt.y, a=abs(vM.z), e2=ed*.35, w2=smoothstep(.52,.60,k+ed*.06); vec3 as=vec3(.40,.40,.45)*(.88+.16*hb+.08*h), sl=vec3(.60,.58,.58)*(.90+.13*hb);
    if(vCt.x>1.5){ vec2 g=abs(fract(vec2(u,vM.z)/1.6)-.5); vec3 pv=mix(vec3(.62,.56,.54),vec3(.52,.47,.48),step(.5,fract(floor(u/1.6)*.5+floor(vM.z/1.6)*.5)))*(.9+.13*hb); pv*=1.-.22*step(.455,max(g.x,g.y)); c=mix(pv,c,step(vCt.x>2.2?.88:.5,w2+ed*.3)*.8); }
    else { float n=floor(u/84.+.5), sx=u-n*84., r1=clamp(floor((a-32.)/52.+.5),0.,3.), sz=a-32.-r1*52., ax=abs(sx), az=abs(sz); if(a<32.&&mod(n,3.)>.5) ax=99.; float rd=min(ax,az)+e2*.5;
      vec2 bk=vec2(floor(u/84.),floor((a-32.)/52.))+step(0.,vM.z)*17.; float bh=hash3(vec3(bk,4.)); vec2 inb=vec2(fract(u/84.)*84.-42.,fract((a-32.)/52.)*52.-26.);
      if(a>32.&&bh<.55&&rd>6.4&&max(abs(inb.x)-28.,abs(inb.y)-16.)+e2*2.<0.){ vec2 g=abs(fract(inb/3.)-.5); vec3 q=mix(sl,as,.55)*(1.-.18*step(.485,max(g.x,g.y))); c=mix(q,c,step(.5,smoothstep(.44,.56,k+ed*.08))); } // двор: бетон, сквозь который растёт трава
      else if(rd<3.6){ road=1.; vec3 q=as*(1.-.10*step(.5,m)); q*=1.-.3*step(abs(texture2D(uNoise,t*.021).r-.5),.006); float mk=step(k,.60);
        if(ax<az){ if(az>9.){ q=mix(q,vec3(.84,.83,.76),mk*step(ax,.13)*step(fract(a/4.2),.55)); } else if(az>4.7&&az<7.1&&ax<3.2) q=mix(q,vec3(.84,.83,.78),mk*step(fract(sx/1.15+.25),.5)); else if(az>7.7&&az<8.15&&sx*sign(sz)>.2) q=mix(q,vec3(.84,.83,.78),mk); }
        else { if(ax>9.){ q=mix(q,vec3(.84,.83,.76),mk*step(az,.13)*step(fract(u/4.2),.55)); } else if(ax>4.7&&ax<7.1&&az<3.2) q=mix(q,vec3(.84,.83,.78),mk*step(fract(sz/1.15+.25),.5)); else if(ax>7.7&&ax<8.15&&sz*sign(sx)<-.2) q=mix(q,vec3(.84,.83,.78),mk); }
        c=mix(q,c,step(.5,smoothstep(.60,.68,k+ed*.05))*step(.35,h)); float sn2=max(uSnow,vM.x*.9), tr=abs(abs(abs(min(ax,az))-1.8)-.75); c=mix(c,vec3(.84,.88,.97)*(.95+.05*hb),step(h*.7+.12+.5*step(tr,.28),sn2*(.55+k*.9))); }
      else if(rd<6.4){ vec2 g=abs(fract(vec2(u,a)/.9)-.5); vec3 q=rd<3.95?vec3(.70,.69,.68)*(.93+.1*hb):sl*(1.-.16*step(.44,max(g.x,g.y))); c=mix(q,c,step(.5,smoothstep(.55,.63,k+ed*.08))*step(3.95,rd)*.9); c=mix(c,vec3(.84,.88,.97)*(.95+.05*hb),step(h*.8+.1,max(uSnow,vM.x*.95)*(.6+k*.8))); } } }
  float ad=min(abs(vM.z),abs(vS)); if(road>.5&&ad<3.4){} else if(vM.y>.5) c=vec3(.52,.53,.58)*(.9+.14*hb)*(1.-.2*step(.92,fract(vW.x/4.))); 
  else if((vM.y>=-.01||9.*(1.+vM.y)>2.7)&&ad+ed*1.1<2.7&&abs(up+.35)<.9) c=mix(vec3(.44,.39,.40)*(.78+.42*h),c,max(.35*uSnow,smoothstep(.80,1.,vM.x)*(ad>1.45?.85:.25)*step(h,.8)));
  // опавшие листья: почти сплошной ковёр с проплешинами, на дороге и щебне их меньше
  if(uLeaf>.01&&vCt.x>-.5){ vec2 li=floor((t+(vec2(h,hash3(vec3(t,7.)*1.713))-.5)*.42)/.33); float l1=hash3(vec3(li,11.)), l2=hash3(vec3(li,23.)), dn=texture2D(uNoise,t*.019+.6).r*.7+texture2D(uNoise,t*.07).g*.3; float bare=max(max(step(vM.y,-.01)*step(9.*(1.+vM.y),3.4),road)*.62,smoothstep(3.1,1.9,ad)*.66);
    float lv=step(l1*.82+h*.18,uLeaf*(.70+.9*smoothstep(.36,.58,dn))*(1.-bare))*(1.-cover)*step(.74,n.y+ed*.1)*(1.-rk); vec3 lc=l2<.46?vec3(.84,.64,.24):l2<.68?vec3(.76,.49,.19):l2<.80?vec3(.87,.74,.40):l2<.92?vec3(.67,.37,.17):vec3(.46,.32,.20); lc*=(.80+.24*h)*(.93+.12*step(.5,m)); c=mix(c,lc,lv); }
  float under=roofed(vW,.7), wet=max(uWet,uPud*.6)*(1.-under); c*=1.-.24*wet; vec3 o=shade(c,n,vW,vM.w);
  // мокрая земля: лужи с небом; низкое солнце золотит землю, снег искрится
  float flat1=smoothstep(.965,.99,n.y), pud=flat1*step(under,.5)*step(1.06-uPud*.385,texture2D(uNoise,t*.034+.3).r+.25*texture2D(uNoise,t*.13).g+(h-.5)*.03); vec3 vv=normalize(uCam-vW); float fr=pow(1.-max(vv.y,0.),2.); vec3 pc=mix(uFog,uSky*1.2,.35)*(.62+.4*fr); float pk=.44+.12*fr; /* лужа прозрачная наполовину: сквозь неё видна мокрая земля */
  // отражение в луже: снимок сделан для одной высоты, поэтому точка берётся в 10 м вдоль отражённого луча, тогда лужи выше и ниже тоже верны
  if(pud*uPRefl>.01){ float pd=distance(vW,uCam); vec3 rr=vec3(-vv.x,max(vv.y,.02),-vv.z); vec4 q=uRMat*vec4(vW+rr*10.,1.); vec2 rn=(texture2D(uNoise,vW.xz*.21+uTime*.03).rg-.5)*(.004+.010*uPour)*vec2(.6,1.), ruv=q.xy/max(q.w,.01)*.5+.5+rn; vec2 re=smoothstep(vec2(0.),vec2(.04),ruv)*smoothstep(vec2(0.),vec2(.04),1.-ruv); float rk=re.x*re.y*step(.01,q.w)*smoothstep(150.,80.,pd)*uPRefl; pc=mix(pc,texture2D(tRefl,clamp(ruv,.002,.998)).rgb*(.80+.2*fr),rk); }
  o=mix(o,pc,pud*pk);
  o=mix(o,uLumC*1.12,max(glint(vW,mix(n,vec3(0.,1.,0.),pud),mix(22.,90.,pud),mix(.10+.30*uLow+.35*wet,1.6,pud)),0.)*(.55+.4*pud));
  if(rice>.5){ float up1=max(vv.y,0.), sg=pow(max(dot(reflect(-vv,vec3(0.,1.,0.)),uLum),0.),40.)*uLumI, wv=texture2D(uNoise,t*.05+uTime*.004).r; vec3 sk=mix(mix(uFog,uSky*1.2,.25),uTop*1.05,smoothstep(.02,.65,up1+(wv-.5)*.12)); vec2 sp=fract(vW.xz/vec2(.9,.7))-.5; float gr=step(length(sp),.20)*step(.44,texture2D(uNoise,vW.xz*.006).r)*smoothstep(130.,50.,distance(vW,uCam)); o=mix(sk*(.86+.10*step(.5,wv)),shade(vec3(.42,.62,.24)*(.9+.2*hb),vec3(0.,1.,0.),vW,vM.w),gr*.85); o=mix(o,uLumC*1.12,step(bayer4(gl_FragCoord.xy),sg*(.6+wv))); } // залитая терраса: в воде небо, из неё торчат ростки
  { float wt=max(cover,smoothstep(.55,.68,min(c.r,min(c.g,c.b)))*step(c.r,c.b+.01)*step(.02,vM.x+uSnow))*(1.-pud)*step(-.5,vCt.x); o=mix(o,soft(o),wt); o+=glitter(vW,n,wt); } o+=(uSky*.5+.12)*splat(vW,n.y);
  o=fogged(o,vW); gl_FragColor=vec4(o,(1.)*gMist); }`;
// ЗАНОС НА РЕЛЬСАХ: пока нос паровоза не дошёл, это целый сугроб, за носом остаётся прорезанная траншея с рваными стенками. dr: d поперёк, высота, полотно, зерно
export const driftV = `attribute vec4 dr; uniform float uNose; uniform vec3 uCam; varying vec3 vW,vN; varying float vC2;
void main(){ float d=abs(dr.x)+.22*sin(position.x*2.3+dr.w)+.12*sin(position.x*5.1), cut=smoothstep(uNose+.9,uNose-.5,position.x+abs(dr.x)*.35), wall=1.-smoothstep(1.55,2.35,d), c=1.-cut*wall; vW=vec3(position.x,dr.z+dr.y*c-.14*step(dr.y*c,.05),position.z); vC2=cut*smoothstep(3.2,2.,d); vN=normalize(mix(normal,vec3(0.,.55,-sign(dr.x)),vC2*.8)); gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(vW-cameraPosition),1.); }`;
export const driftF = COMMON+`varying vec3 vW,vN; varying float vC2; void main(){ vec3 n=normalize(vN); vec2 t=floor(vW.xz/.15)*.15; float h=hash3(vec3(t,1.)*2.381), m=texture2D(uNoise,t*.05).r+(h-.5)*.12; vec3 c=mix(vec3(.72,.79,.90),vec3(.80,.85,.94),step(.5,m))*(.95+.08*h); c*=1.-.10*vC2*step(.5,hash3(floor(vW/.22)+3.)); vec3 o=shade(c,n,vW,0.); o=soft(o)+glitter(vW,n,1.); o=fogged(o,vW); gl_FragColor=vec4(o,.5*gMist); }`;
// СНЕЖНАЯ ПЫЛЬ: мягкие рваные клубы из-под колёс и из заносов. du: возраст, размер, зерно, плотность
export const dustV = `attribute vec4 du; uniform float uPt; varying float vA,vS,vK; varying vec3 vW; void main(){ vA=du.x; vS=du.z; vK=du.w; vW=position; vec4 v=vec4(mat3(viewMatrix)*(position-cameraPosition),1.); gl_Position=du.x<1.?projectionMatrix*v:vec4(2.,2.,2.,1.); gl_PointSize=min(du.y*(.45+.9*sqrt(du.x))*1600.*uPt/max(-v.z,1.),420.); }`;
export const dustF = COMMON+`uniform vec3 uDuC; varying float vA,vS,vK; varying vec3 vW; void main(){ vec2 u=gl_PointCoord*2.-1.; float r=length(u); if(r>1.) discard; float n=texture2D(uNoise,u*.11+vS*vec2(5.3,9.1)+vec2(0.,vA*.05)).r*.6+texture2D(uNoise,u*.31+vS*3.7).g*.4, a=smoothstep(.05,.75,1.-r+(n-.5)*1.5)*vK*pow(1.-vA,1.2); a=floor(a*8.+bayer4(gl_FragCoord.xy))/8.; if(a<=0.) discard; vec3 o=uDuC*(uSky*1.05+uSunCol*(.42+.3*(-u.y))+.06)+warm(vW,vec3(0.,1.,0.),0.)*.6; o=fogged(o,vW); gl_FragColor=vec4(o,a*gMist); }`;
export const plantV = `
attribute vec3 color; attribute vec4 k; attribute vec3 iP; attribute vec4 iS; attribute vec4 iC; uniform float uTime,uGust,uWind,uGale; uniform vec3 uCars[5],uCam,uBrz; uniform sampler2D uNoise; float gustV(vec2 p){ float a=texture2D(uNoise,p*vec2(.0052,.0088)+uBrz.xy).r*.68+texture2D(uNoise,p*vec2(.017,.029)+uBrz.xy*2.).g*.32; return smoothstep(.47,.66,a); } uniform float uImpD; varying float vLod,vSm; varying vec4 vS; varying vec3 vW,vN,vC; varying vec4 vK; varying float vGl;
void main(){ float r=iS.y*1.5708+iS.w, c=cos(r), s=sin(r); vec3 p=vec3(position.x*c+position.z*s,position.y,position.z*c-position.x*s)*iS.x; float far=1.; vSm=step(7.5,iS.y); if(iS.y>15.5) vLod=0.; else if(iS.y>7.5){ float hr=fract(sin(iP.x*12.9898+iP.z*78.233)*43758.5453), D=125.+165.*hr; far=1.-smoothstep(D-34.,D,distance(iP.xz,uCars[1].xz)); p*=far; vLod=0.; } else { vLod=smoothstep(uImpD-16.,uImpD,distance(iP.xz,uCam.xz)); far=step(vLod,.999); p*=far; } vN=vec3(normal.x*c+normal.z*s,normal.y,normal.z*c-normal.x*s);
  vS=vec4(iP+p,k.z>.5&&(k.z<2.5||k.z>4.5)?max(abs(k.x),abs(k.y))*iS.x:0.);
  // примятая трава: iS.z больше единицы значит, что по ней пробежал зверь. Стебель лежит, ветер его почти не качает
  float cr=clamp(iS.z-1.,0.,1.), SW=min(iS.z,1.)*(1.-.92*cr); if(cr>0.){ float ca=iP.x*3.7+iP.z*5.3; p.xz+=vec2(cos(ca),sin(ca))*p.y*.75*cr; p.y*=1.-.86*cr; vS.w*=1.-.6*cr; }
vec3 p0=p;
  float GV=0.;
#ifndef CALM
  float gv=uBrz.z>.02?gustV(iP.xz)*uBrz.z*SW:0.; GV=gv; p.xz+=vec2(-.94,.35)*(vSm>.5?gv*.62*min(p.y*p.y,1.4):gv*min(p.y*p.y*.0105,p.y*.12)); // порыв: трава ложится, деревья клонятся целиком
  p.xz+=vec2(1.,.6)*sin(uWind+iP.x*.3+iP.z*.2)*.0022*(1.+uGust*1.4)*p.y*p.y*SW;
  if(uGale>.01){ float b=uGale*(.55+.45*sin(uWind*.23+iP.x*.03+iP.z*.02))*min(p.y*p.y*.034,p.y*.42)*SW; p.xz+=vec2(-.94,.35)*b; p.y-=b*.25; }
#endif
  vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), up=normalize(mix(vec3(0.,1.,0.),vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]),k.z>5.5?.08:k.z>2.5&&k.z<4.5?.25:.8));
  if(k.z>.5){ vec3 e=(rt*k.x+up*k.y*(1.-.72*cr))*iS.x*far; p+=e; p0+=e; } if(k.z>2.5&&k.z<3.5) p.xz+=vec2(-.94,.35)*vSm*GV*k.y*.45; if(k.z>2.5&&k.z<3.5) p.xz+=vec2(.7,.4)*sin(uWind*1.35+iP.x+iP.z)*.05*(1.+uGust)*step(0.,k.y)*(1.-cr); if(k.z>5.5) p.xz+=vec2(.8,.45)*sin(uWind*.9+iP.x+position.x*1.7+position.z)*.10*(1.+uGust*.8)*step(k.y,0.);
  vK=vec4(k.x==0.?0.:sign(k.x),k.y==0.?0.:sign(k.y),k.z,k.w+iS.w*7.); vW=iP+p; vC=color*iC.rgb*(1.-.14*cr); vGl=iC.a; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(iP-cameraPosition+p),1.);
  if(k.z<2.5||k.z>4.5){ vec4 g=projectionMatrix*vec4(mat3(viewMatrix)*(iP-cameraPosition+p0),1.); gl_Position.z=g.z/g.w*gl_Position.w; } } // ветер качает картинку, но не меняет, какая лапа впереди: иначе снег мигает
`;
// форма комка на сетке 8×8 пикселей
const CLUMP=`
float clump(out float h){ h=.5; if(vK.z<.5) return 1.; vec2 g=floor((vK.xy*.5+.5)*(vK.z>1.5&&vK.z<2.5?vec2(16.,13.):vK.z>3.5?vec2(6.):vK.z>2.5?vec2(13.,12.):vec2(15.,13.))); vec2 u=vK.xy; float v=floor(vK.w+.5); h=hash3(vec3(g,v)); if(vK.z>5.5){ g=floor((vK.xy*.5+.5)*vec2(11.,26.)); h=hash3(vec3(g,v)); float t=1.-(g.y+.5)/26., x=abs((g.x+.5)/5.5-1.), b=hash3(vec3(g.x,v,5.)), l=(.42+.58*hash3(vec3(g.x,v,8.)))*(1.-.3*x*x), on=step(t,l)*step(smoothstep(.05,.38,t)*.46,b)*step(h,1.2-.45*t/l); h=.15+.6*b+.25*h; return on; } 
  if(vK.z<1.5) return step(length((g+.5)/vec2(7.5,6.5)-1.),.72+.42*h);
  if(vK.z<2.5){ vec2 q=(g+.5)/vec2(8.,6.5)-1.; return step(abs(q.x)*(.75+.5*max(q.y+.2,0.))+max(-q.y*.5-.1+abs(q.x)*.25,0.),.62+.5*(h-.35))*step(q.y,.85-abs(q.x)*.8+h*.2); }
  if(vK.z<3.5){ float b=hash3(vec3(g.x,v,5.)); return step(.42,b)*step((g.y+.5)/12.,.35+.65*hash3(vec3(g.x,v,8.))); }
  if(vK.z<4.5){ float k=vK.z-4., L=length(u), A=atan(u.x,u.y); if(k<.05) return step(L,1.05); // цветы: h от 2 это серединка, иначе светлота лепестка
    vec2 p=(floor((u*.5+.5)*13.)+.5)/6.5-1.; L=length(p); A=atan(p.x,p.y)+v*.7;
    if(k<.15){ h=L<.30?2.:.42+.5*L; return step(L,.52+.46*step(.30,abs(cos(A*4.)))); }            // ромашка: восемь белых лепестков
    if(k<.25){ float q=abs(p.x), top=.62+.34*max(cos(p.x*8.2),0.)-.25*q; h=.55+.35*step(q,.26)+.2*p.y; return step(p.y,top)*step(q,.80*sqrt(max(1.-pow(max(-p.y-.05,0.)/.95,2.),0.)))*step(-.98,p.y); } // тюльпан: чашечка с тремя зубцами
    if(k<.35){ h=L<.24?3.:.40+.55*L*step(.12,abs(sin(A*2.)))+.05; return step(L,.80+.18*abs(cos(A*2.))); } // мак: четыре широких лепестка, чёрная середина
    if(k<.42){ h=L<.46?4.:.5+.4*step(.4,abs(cos(A*7.))); return step(L,.66+.34*abs(cos(A*7.))); }        // подсолнух: венец лепестков и тёмная корзинка
    float w=.34+.62*smoothstep(1.,-.8,p.y), e=hash3(vec3(floor((p+1.)*5.),v)); h=.35+.6*e; return step(abs(p.x),w)*step(.22,e); }         // колос из мелких цветков
 return step(length(vec2(u.x,u.y*.9)),.7+.4*h); }`;
export const plantF = COMMON+`
varying vec3 vW,vN,vC; varying vec4 vK,vS; varying float vGl,vLod,vSm;`+CLUMP+`
void main(){ float h; if(vLod>bayer4(gl_FragCoord.xy)) discard; if(clump(h)<.5) discard; if(vSm>.5) lensFade(vW); else dotFade(vW); vec3 n=normalize(vN), c=vC;
  if(vK.z>5.5) c*=.66+.46*h+.10*vK.y;
  if(vK.z>.5&&vK.z<2.5){ c*=.84+.3*step(.5,h)*step(-.1,vK.y+h*.4)+.06*vK.y; c=mix(c,vec3(.86,.9,.98),snowOn(n.y*.75+h*.5,vW)); c=mix(c,ASH*1.25,ashK(vW.xz)*.72); c=mix(c,ASH*(.9+.25*h),ashOn(n.y*.75+h*.5,vW)); }
  else if(vK.z<.5){ float g=hash3(floor(vW*vec3(7.,3.2,7.))); c*=.84+.28*g; } else if(vK.z<3.5) c*=.72+.32*(vK.y*.5+.5);
  if(vK.z>4.05&&vK.z<4.5) c=h>3.5?mix(vec3(.30,.18,.12),vec3(.44,.28,.14),step(.5,fract((vK.x+vK.y)*5.))):h>2.5?vec3(.13,.10,.15):h>1.5?vec3(.97,.76,.20):c*(.66+.44*h);
  { float as=ashK(vW.xz); if(as>.01&&(vK.z<.5||vK.z>2.5&&vK.z<4.)){ c=mix(c,ASH*1.8,as*.80); c=mix(c,ASH*(.9+.25*h),step(1.02-.55*as,n.y*.8+h*.3)*step(vK.z,.5)); } } /* камни и сухая трава под пеплом */
  c*=1.-.15*uWet; if(vS.w>0.){ gS=vS.xyz+uSun*vS.w*.9-vW; gL=vec4(vS.xyz-vW,vS.w*.9); } vec3 o=shade(c,n,vW,vGl); if(vK.z>.5){ float bk=pow(max(dot(normalize(vW-uCam),uLum),0.),5.)*uLumI*(.4+.6*uLow)*cloudShade(vW); o+=c*uLumC*floor(bk*4.+bayer4(gl_FragCoord.xy))/4.*.75; } o=fogged(o,vW); gl_FragColor=vec4(o,(vK.z>2.5&&vK.z<4.5?.2:.6)*gMist); }`;
// ДАЛЬНИЕ ДЕРЕВЬЯ. Модель один раз снята с 6 сторон и 2 высот в общую картинку; вдали рисуется плоская карточка
// с нужным ракурсом. Во второй картинке лежат нормали, поэтому свет, снег и время суток ложатся как на модель.
export const bakeF = `precision highp float; varying vec3 vW,vN,vC; varying vec4 vK; float hash3(vec3 p){ p=fract(p*vec3(.1031,.1130,.1369)); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }`+CLUMP+`
void main(){ float h; if(clump(h)<.5) discard; vec3 n=normalize(vN), c=vC; float leaf=step(.5,vK.z)*step(vK.z,2.5); if(vK.z>5.5) c*=.66+.46*h+.10*vK.y;
#ifdef NRM
  gl_FragColor=vec4(n*.5+.5,vK.z>.5?clamp((n.y*.75+h*.5)/1.25,.02,1.)*mix(.02,1.,leaf):0.);
#else
  if(leaf>.5) c*=.84+.3*step(.5,h)*step(-.1,vK.y+h*.4)+.06*vK.y; else if(vK.z<.5) c*=.84+.28*hash3(floor(vW*vec3(7.,3.2,7.))); else if(vK.z<3.5) c*=.72+.32*(vK.y*.5+.5);
  gl_FragColor=vec4(c*.75,1.);
#endif
}`;
export const impV = `
attribute vec3 iP,iT; attribute vec4 iS,iC; uniform vec3 uCam,uSun; uniform float uImpD; varying vec3 vW,vC,vT; varying vec2 vU,vR; varying float vGl,vLod,vA,vE,vH;
void main(){ vLod=smoothstep(uImpD-16.,uImpD,distance(iP.xz,uCam.xz)); float s=iT.y*iS.x; vec3 o=iP+vec3(0.,iT.z*iS.x,0.);
#ifdef ORTHO
  vec3 v=uSun;
#else
  vec3 v=normalize(cameraPosition-o);
#endif
  vec3 R=normalize(cross(vec3(0.,1.,0.),v)), Y=cross(v,R); float r=iS.y*1.5708+iS.w; vA=(atan(v.z,v.x)+r)/6.2831853*6.; vE=asin(clamp(v.y,-1.,1.)); vR=vec2(cos(r),sin(r)); vU=position.xy*.5+.5; vT=iT; vC=iC.rgb; vGl=iC.a; vH=s*.35; vW=o+(R*position.x+Y*position.y)*s*.5; gl_Position=vLod>0.?projectionMatrix*vec4(mat3(viewMatrix)*(vW-cameraPosition),1.):vec4(2.,2.,2.,1.); }`;
const IMPUV=`uniform sampler2D tImpC,tImpN; varying vec3 vT; varying vec2 vU; varying float vA,vE; vec2 impUv(float by){ float a=mod(floor(vA+.5+(by-.5)*.4)+12.,6.), e=step(.26+(by-.5)*.12,vE), n=vT.x+a+e*6.; return (vec2(mod(n,28.),floor(n/28.))+clamp(vU,.004,.996))/28.; }`;
export const impF = COMMON+IMPUV+`
varying vec3 vW,vC; varying vec2 vR; varying float vGl,vLod,vH;
void main(){ float by=bayer4(gl_FragCoord.xy); if(vLod<=by) discard; vec2 q=impUv(bayer4(gl_FragCoord.xy+vec2(1.,2.))); vec4 A=texture2D(tImpC,q); if(A.a<.5) discard; dotFade(vW); vec4 N=texture2D(tImpN,q); vec3 m=N.xyz*2.-1., n=normalize(vec3(m.x*vR.x+m.z*vR.y,m.y,m.z*vR.x-m.x*vR.y)), c=A.rgb/.75*vC;
  if(N.a>.03) c=mix(c,vec3(.86,.9,.98),snowOn(N.a*1.25,vW)); c=mix(c,ASH*1.25,ashK(vW.xz)*.72); c=mix(c,ASH*(.9+.25*N.a),ashOn(N.a*1.25,vW)); c*=1.-.15*uWet; gL=vec4(-uSun*vH,vH); vec3 o=shade(c,n,vW+uSun*vH,vGl);
  if(N.a>.03){ float bk=pow(max(dot(normalize(vW-uCam),uLum),0.),5.)*uLumI*(.4+.6*uLow)*cloudShade(vW); o+=c*uLumC*floor(bk*4.+by)/4.*.75; } o=fogged(o,vW); gl_FragColor=vec4(o,(.6)*gMist); }`;
export const impD = IMPUV+`void main(){ if(texture2D(tImpC,impUv(.5)).a<.5) discard; gl_FragColor=vec4(1.); }`;
export const plantD = `varying vec4 vK; float hash3(vec3 p){ p=fract(p*vec3(.1031,.1130,.1369)); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }`+CLUMP+`void main(){ float h; if(clump(h)<.5) discard; gl_FragColor=vec4(1.); }`;
export const depthF = `void main(){ gl_FragColor=vec4(1.); }`;
export const solidV = `
attribute vec3 color,ex; varying vec3 vW,vN,vC,vL,vM; varying float vE,vX,vS; uniform float uBm;
void main(){ vC=color; vE=ex.x; vX=ex.y; vS=ex.z; vL=position; vM=normal; vec4 w=modelMatrix*vec4(position,1.); vN=normalize(mat3(modelMatrix)*normal); vW=w.xyz; vec3 e=modelMatrix[3].xyz-cameraPosition+mat3(modelMatrix)*position; if(dot(vN,e)>0.) e*=1.+.05/max(length(e),1.); /* изнанка на 5 см дальше: где две коробки стоят вплотную, сквозь точки они иначе спорят за одно место и мерцают */ if(uBm>.5&&ex.x<-.0001&&ex.x>-.0003) e.y-=.4*smoothstep(9.,24.,length(e)); /* карта прожектора: дальние рельсы и шпалы тонут в насыпи и не дают ряби */ gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*e,1.); }`;
// МИР В ОТРАЖЕНИИ: небо с облаками, дальние холмы, ближние деревья и земля у путей. Им блестят стёкла, краска и латунь поезда
const MIRROR=`uniform vec3 uRefG,uRefT; uniform float uRefD;
vec3 mirrorWorld(vec3 P0,vec3 r,vec3 n,float by){ float k=1./max(length(r.xz),.12), base=uCars[1].y-2.; vec3 c=mix(mix(uFog,uTop,.35),uTop*1.08,smoothstep(0.,.34,r.y));
  vec2 cu=r.xz/max(r.y+.18,.12)*.05+uCloudOff*2.; float cl=texture2D(uNoise,cu).r*.7+texture2D(uNoise,cu*3.1).g*.3; c=mix(c,uSky*.75+uSunCol*.45,step(by,smoothstep(.50,.64,cl+uCloud*.12))*.8);
  for(int i=0;i<2;i++){ float D=i==0?95.:24., K=float(i); vec3 P=P0+r*(D*k); float s=P.x*.9+P.z*.35, y=P.y-base, a=texture2D(uNoise,vec2(s*mix(.0016,.011,K),.31+K*.4)).r, b=texture2D(uNoise,vec2(s*mix(.009,.06,K),.77)).g, top=i==0?mix(8.,26.,a)+b*4.:mix(-2.5,8.5,uRefD)*(.35+a)+b*mix(1.,5.,uRefD)-.4;
    vec3 q=mix(i==0?mix(uRefG,uRefT,.5):uRefT*(.75+.6*b),uRefG,step(y,.4)); q=q*(uSky*.75+uSunCol*.55); c=mix(c,mix(q,uFog,i==0?.5:.12),step(y+(by-.5)*.5,top)); }
  return c; }
`;
export const solidF = COMMON+MIRROR+`
#ifdef VIS
uniform float uVis;
#endif
uniform float uRoof;
varying vec3 vW,vN,vC,vL,vM; varying float vE,vX,vS;
// пиксельные текстуры: доски, черепица, кирпич, каменные блоки
vec3 skinA(vec3 c){ float X=vX<-.5?-vX-1.:vX; vec3 m=normalize(vM), t=abs(m.y)>.97?vec3(1.,0.,0.):normalize(cross(vec3(0.,1.,0.),m)), b=cross(m,t); vec2 u=vec2(dot(vL,t),dot(vL,b))+.01; vec2 p=floor(u/.085);
  float h=hash3(vec3(p,3.));
  if(X<.5) return c*(.94+.1*h);
  if(X>6.5){ float r=floor(u.y/.50), o=u.x/.62+mod(r,2.)*.5, k=hash3(vec3(floor(o),r,6.)); return c*(.63+.56*k)*mix(vec3(1.),vec3(1.06,.97,.90),step(.7,k))*(1.-.45*step(fract(u.y/.50),.24))*(1.-.24*step(fract(o),.17)); } // черепица замков: крупнее, чем на домах, чтобы читалась издалека
  if(X>5.5) return c*(.90+.12*h+.10*texture2D(uNoise,(vL.xz+vL.y)*.21).r);
  if(X>4.5&&vS>5.5){ // мех: vS 6 короткий, 7 со светлыми пятнами на спине, 8 овечья шерсть клубками, 9 длинные пряди
    vec3 q=floor(vL/.045)*.045; float hq=hash3(q*37.), nz=texture2D(uNoise,q.xy*.23+q.z*.31).r;
    if(vS>8.5){ float st=hash3(vec3(floor(q.x/.05),floor(q.z/.05),floor((q.y+hash3(vec3(floor(q.x/.05),floor(q.z/.05),4.))*.3)/.24))); return c*(.72+.36*st+.12*nz); }
    if(vS>7.5){ vec3 g=vL/.125, id=floor(g); float d=9.; for(int i=0;i<8;i++){ vec3 o=vec3(i&1,(i>>1)&1,(i>>2)&1), w=id+o; vec3 e=w+.5*(vec3(hash3(w+1.),hash3(w+5.),hash3(w+9.))-.5)-g; d=min(d,dot(e,e)); } return c*mix(1.06,.74,smoothstep(.18,.55,d+(hq-.5)*.1)); }
    c*=.86+.14*hq+.20*nz; if(vS>6.5&&m.y>-.15){ vec3 g=vL/vec3(.17,.15,.17), id=floor(g); vec3 e=fract(g)-.5-.3*(vec3(hash3(id+1.),hash3(id+3.),hash3(id+7.))-.5); c=mix(c,vec3(.93,.85,.72),step(dot(e,e),.055)*step(.25,hash3(id+11.))); } return c; }
  if(X>4.5){ // коровья шкура: крупные неровные пятна с мелким краем перетекают с бока на спину, живот светлый
    vec3 q=floor(vL/.045)*.045, s=q*vec3(2.5,2.2,2.3)+vS*vec3(7.1,3.7,5.3); s+=.75*sin(s.yzx*1.35+vS*2.1); float f=sin(s.x)*.8+sin(s.y*1.2+s.z*.7)*.55+sin(s.z*1.6-s.x*.5)*.35+.16*sin(q.x*17.+q.y*11.)+.13*sin(q.z*19.-q.x*9.)+(hash3(q*31.)-.5)*.14;
    float k=vS<1.5?.10:vS<2.5?.55:vS<3.5?.0:vS<4.5?1.02:.5; float m=step(k,f)*smoothstep(-.9,.95,vL.y+f*.4+(vL.y<0.?1.2:0.)); vec3 pt=vS<2.5?vec3(.085,.075,.095):vS<3.5?vec3(.40,.17,.075):vS<4.5?vec3(.90,.84,.74):vec3(.50,.32,.16);
    return mix(c,pt,step(.5,m))*(.93+.1*h); }
  if(X<1.5){ float i=floor(u.x/.32), e=fract(u.x/.32); return c*(.82+.3*hash3(vec3(i,1.,2.)))*(1.-.38*step(e,.22))*(1.-.16*step(.8,hash3(vec3(i,floor(u.y/.7),4.)))); }
  if(X<2.5){ float r=floor(u.y/.30), o=u.x/.38+mod(r,2.)*.5, i=floor(o); return c*(.74+.5*hash3(vec3(i,r,6.)))*(1.-.42*step(fract(u.y/.30),.26))*(1.-.22*step(fract(o),.2)); }
  if(abs(m.y)<.6) u.y-=vS; float R=X<3.5?.24:.62, Wd=X<3.5?.52:1.1, r=floor(u.y/R), o=u.x/Wd+mod(r,2.)*.5; return c*(.84+.3*hash3(vec3(floor(o),r,9.)))*(1.-.26*max(step(fract(u.y/R),X<3.5?.3:.14),step(fract(o),X<3.5?.16:.09))); }
// издалека кирпичи и черепица меньше точки экрана: рисунок тает, иначе на стенах выходят косые полосы и рябь
vec3 skin(vec3 c){ vec3 q=skinA(c); float X=vX<-.5?-vX-1.:vX; if(X>6.5) return mix(q,c*.92,smoothstep(110.,260.,distance(vW,uCam))*.85); return X>.5&&X<4.5?mix(q,c*.92,smoothstep(45.,120.,distance(vW,uCam))*.85):q; }
void main(){
#ifdef FADE
  if(vX>-.5) dotFade(vW);
#endif
#ifdef VIS
  if(uVis<=bayer4(gl_FragCoord.xy)) discard; // лодка вдали проступает постепенно
#endif
  vec3 n=normalize(vN), c=skin(vC); float h=hash3(floor(vL*8.)+5.);
  if(n.y>.4&&(vE>-.004||vE<-.01)) c=mix(c,vec3(.86,.9,.98),step(h*.9+.06,uSnow)); { float as=ashK(vW.xz); if(as>.01){ if(n.y>.3&&(vE>-.004||vE<-.01)&&vE<.5) c=mix(c,ASH*(.85+.4*h),step(h*.72+.22*(1.-n.y),as*.86)); else if(vE<=0.) c=mix(c,ASH*1.7,as*.16); } } c*=1.-.15*uWet;
  vec3 o=shade(c,n,vW,0.); float lit=0.;
  if(vE<-.01){ // краска, сталь и латунь: пиксельная маска решает, где отполировано, а где потёрто
    vec3 v=normalize(uCam-vW), t=abs(n.y)>.9?vec3(1.,0.,0.):vec3(0.,1.,0.); float by=bayer4(gl_FragCoord.xy), nv=max(dot(n,v),0.); vec2 px=floor(vec2(vL.x+vL.z*.7,vL.y+vL.z*.7)/.07); float wear=texture2D(uNoise,px*.0061+.13).r*.6+texture2D(uNoise,px*.029).g*.4, m=smoothstep(.34,.60,wear)*.8+.2; m*=.72+.28*step(.22,hash3(vec3(px,7.))); m*=1.-.55*step(.86,texture2D(uNoise,vec2(px.x*.011,px.y*.0009+.6)).g+.25*(1.-smoothstep(1.2,1.9,vL.y)));
    float mx=max(vC.r,max(vC.g,vC.b)), mn=min(vC.r,min(vC.g,vC.b)), brass=step(.62,vC.r)*step(vC.b,vC.r*.55)*step(vC.r*.55,vC.g), steel=step(mx-mn,.09)*smoothstep(.35,.6,mx), met=max(brass,steel*.75);
    vec3 r=reflect(-v,n); r.y=r.y*.75+.14*(1.-abs(n.y)); r=normalize(r); vec3 e=mirrorWorld(vW,r,n,by); e=mix(e,e*vC*1.9,brass*.75); e*=mix(1.,.62,uNight);
    float lum=dot(e,vec3(.3,.5,.2)), f=(.13+.62*pow(1.-nv,3.))*mix(1.,2.3,met)*m*(1.+.5*uWet); f*=mix(.55,1.25,smoothstep(.2,.8,lum)); f=floor(clamp(f,0.,.78)*8.+by)/8.; o=mix(o,e,f);
    vec3 hv=normalize(v+uLum); float sp=dot(n,hv), cs=cloudShade(vW)*min(uLumI,1.); o+=-vE*uLumC*cs*m*(step(.968+.02*(by-.5),sp)*.75+step(.90+.05*(by-.5),sp)*.20)*(1.-.45*uNight); }
  if(vE>4.5){ float q=mod(uTime+fract(vE)/.98*24.,24.), k=floor(vE), on=k<5.5?step(q,11.):k<6.5?step(11.,q)*step(q,13.):step(13.,q); o=mix(vC*.24*(uSky+uSunCol*.4+.1),vC*1.3,on); } // городской светофор
  else if(vE>3.5){ float up=.72+.28*n.y+.12*abs(n.z); o=mix(vC*up*(uSky*.80+uSunCol*.24+.12),vC*up*vec3(1.42,1.10,.72)+vec3(.17,.10,.03),smoothstep(.12,.55,uNight)); }
  else if(vE>3.005&&vE<3.025) o=vC*(1.2+.2*uNight)*(.76+.24*sin(uTime*1.6+(vE-3.01)*628.))+.05; // огоньки на ёлке горят и днём, медленно переливаются
  else if(vE>2.) o=mix(o,vC*1.35,.45+.55*uNight); else if(vE>.01){ float tw=mix(.80,.10,clamp((vE-.5)/.75,0.,1.)); lit=vE<1.3?smoothstep(tw,tw+.08,uDark):smoothstep(.12,.5,uNight*vE); /* окна домов горят только в тёмное время суток, у каждого свой час */ o=mix(o,vec3(1.18,.74,.32)*(.9+.2*h),lit); }
  { float wt=max(uWet,uPud*.75)*(1.-uIn)*step(.55,n.y)*(1.-uSnow); if(wt>.03) wt*=1.-roofed(vW,.7); if(wt>.03){ vec3 v2=normalize(uCam-vW); float fr2=pow(1.-max(dot(n,v2),0.),3.), by2=bayer4(gl_FragCoord.xy), wn=texture2D(uNoise,vW.xz*.31).g; float k2=wt*(.10+.62*fr2)*smoothstep(.30,.55,wn+.12); o=mix(o,mix(uFog,uSky*1.25,.45)*1.02,floor(k2*8.+by2)/8.); o+=uLumC*glint(vW,n,46.,.9)*wt; } } // мокрые рельсы, крыши и платформы ловят небо
#ifdef TRAIN
  { float hi=smoothstep(TRAIN,TRAIN+.5,vL.y)*smoothstep(.30,.62,n.y); if(uRoof>.02&&hi>0.){ float q2=texture2D(uNoise,vL.xz*.13+.2).r*.62+texture2D(uNoise,vL.xz*.47).g*.38+(h-.5)*.10, k3=step(1.02-uRoof*.92,q2*hi+.12*step(.9,n.y)); vec3 sn3=soft(shade(vec3(.82,.87,.96)*(.94+.08*h),normalize(n+vec3(0.,.8,0.)),vW,0.))+glitter(vW,n,k3); o=mix(o,sn3,k3); } } // снегопад ложится на крыши
#endif
  o+=(uSky*.5+.12)*splat(vW,n.y); { vec3 f=fogged(o,vW); o=mix(f,o,lit*.5*(1.-.7*uMurk)*smoothstep(.12,.6,uDark)); } /* ночью огни окон пробиваются сквозь дымку, днём туман прячет их вместе с домом */ gl_FragColor=vec4(o,(vE>3.5&&vE<4.5?.12:1.)*gMist); }`;
// Тень от дыма: простые круглые клубы, их видит только солнце.
export const smokeV = `
attribute vec4 iA; attribute float iQ; uniform vec4 uPuff[NSM]; varying vec3 vW,vN,vL; varying float vA,vS;
float h1(float x){ return fract(sin(x*12.9898)*43758.5453); }
void main(){ vec4 P=uPuff[int(iQ)]; float a=P.w, r0=h1(iQ+1.), sp=step(.5,iA.w), R=(.26+.92*(1.-pow(1.-min(a,1.),2.2)))*(.8+.4*r0)*mix(1.,.66,sp)*(1.-smoothstep(.5+.25*r0,1.,a));
  float w=iQ*2.4; vec3 o=vec3(iA.x*cos(w)-iA.z*sin(w),iA.y,iA.x*sin(w)+iA.z*cos(w))*R*sp; vec3 n=position; float bump=.07*sin(n.x*4.+iQ*3.)*sin(n.z*4.3+iQ)+.05*sin(n.y*6.+iQ*5.);
  vN=n; vL=n+iQ*3.7+iA.w; vA=a; vS=r0; vW=P.xyz+o+n*vec3(1.,.84,1.)*R*(1.+bump); gl_Position=a<1.?projectionMatrix*vec4(mat3(viewMatrix)*(vW-cameraPosition),1.):vec4(2.,2.,2.,1.); }`;
export const smokeD = `void main(){ gl_FragColor=vec4(1.); }`;
// ДЫМ, варианты 1 и 2: мягкий пар и густой дым. Каждый клуб это картинка из шума, повёрнутая к камере.
export const steamV = `
attribute float iQ,iB; uniform vec4 uPuff[NSM]; varying vec3 vW,vR,vUp,vF; varying vec2 vU; varying float vA,vS;
float h1(float x){ return fract(sin(x*12.9898)*43758.5453); }
void main(){ vec4 P=uPuff[int(iQ)]; float a=min(P.w,1.), s=h1(iQ+iB*37.+1.); vA=a; vS=s;
  float R=.43+2.4*(1.-pow(1.-a,1.95));
  R*=.8+.45*s; vR=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]); vUp=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); vF=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]); vU=position.xy*2.;
  vec3 o=iB*R*.62*(vec3(h1(iQ+3.),h1(iQ+5.),h1(iQ+7.))-.5)*2.; vW=P.xyz+o+(vR*vU.x+vUp*vU.y)*R; gl_Position=P.w<1.?projectionMatrix*vec4(mat3(viewMatrix)*(vW-cameraPosition),1.):vec4(2.,2.,2.,1.);
}`;
export const steamF = COMMON+`
varying vec3 vW,vR,vUp,vF; varying vec2 vU; varying float vA,vS;
float nz(vec2 q){ return texture2D(uNoise,q*.085+vS*vec2(7.3,3.1)+vec2(0.,vA*.05)).r*.62+texture2D(uNoise,q*.23+vS*vec2(1.7,9.2)-vec2(vA*.06,0.)).g*.38; }
void main(){ float r=length(vU); if(r>1.) discard; float w=vS*6.28+vA*(vS-.5)*2.2; mat2 M=mat2(cos(w),sin(w),-sin(w),cos(w)); vec2 q=M*vU; float n=nz(q), by=bayer4(gl_FragCoord.xy), nr=uIn>.5?smoothstep(.8,3.5,distance(vW,uCam)):smoothstep(.25,.80,distance(vW,uCam)/uCamD); // дым между камерой и поездом редеет, чтобы поезд было видно
  float d=1.-r+(n-.5)*1.38-vA*vA*.35, al=smoothstep(.12,.58,d)*pow(1.-vA,.75)*.93*smoothstep(0.,.02,vA)*nr; al=floor(al*10.+by)/10.; if(al<=0.) discard;
  vec2 g=vec2(nz(q+vec2(.09,0.))-n,nz(q+vec2(0.,.09))-n)*M*3.6; vec3 N=normalize(vR*(vU.x-g.x)+vUp*(vU.y-g.y)+vF*sqrt(1.-r*r)*.72); float k=clamp(.47+.46*dot(N,normalize(uSun+vec3(0.,.55,0.)))+(n-.5)*.4,0.,1.); k=floor(k*9.+(by-.5)*.9+.5)/9.;
  vec3 c=mix(vec3(.55,.52,.68),vec3(.98,.97,1.),k)*mix(.74,1.,smoothstep(0.,.25,vA));
  vec3 L=mix(uGnd,uSky,.4+.6*k)*(1.+.45*uOver*(1.-uNight*.4))+uSunCol*k*min(1.,cloudShade(vW)+.25), o=c*L+c*warm(vW,N,0.)*.7; o=mix(o,c*mix(uTop*1.15,uSunCol*1.2,k),uDream*.55); o+=uLumC*pow(max(dot(normalize(vW-uCam),uLum),0.),8.)*uLumI*(1.-d*.6)*.5; o=fogged(o,vW); gl_FragColor=vec4(o,(al)*gMist); }`;
// вода: базовый уровень биома и подъём воды
const SWELL=`
uniform float uGust; // волны океана: высота и наклон в точке
vec3 swell(vec2 p){ float t=uTime, a=dot(p,vec2(.24,.33))+t*1.05, b=dot(p,vec2(-.19,.43))+t*1.3+1.7, c=dot(p,vec2(.58,-.27))+t*1.75; return vec3(sin(a)*.5+sin(b)*.32+sin(c)*.18, cos(a)*.5*vec2(.24,.33)+cos(b)*.32*vec2(-.19,.43)+cos(c)*.18*vec2(.58,-.27)); }
float power(){ return .42+.2*min(uGust,3.); }`;
export const waterV = `
attribute vec4 wa,misc; uniform float uTime,uFlood; varying float vOff; varying vec3 vW; varying float vD,vGl,vSea,vL,vCalm,vIce;`+SWELL+`
void main(){ vec3 p=position; vOff=misc.z; vIce=floor(wa.w/20.+.001); float wl=wa.w-20.*vIce; vIce*=.1; vCalm=step(5.,wl); float s=smoothstep(0.,95.,uFlood-p.x+10.*sin(p.z*.05+uTime*.15)+5.*sin(p.z*.13)); s*=1.-smoothstep(0.,9.,wa.z);
  float l=mix(wa.x,wa.z+4.5,s); vD=l-wa.y; vGl=wl-10.*vCalm; vL=wa.x; vSea=smoothstep(3.6,5.4,vD)*(1.-vCalm)*(1.-vIce); p.y=l+swell(p.xz).x*power()*smoothstep(2.,6.,vD)*(1.-vCalm)*(1.-vIce); vW=p; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(p-cameraPosition),1.); }`;
export const waterF = COMMON+SWELL+`
float lv0(float h,float b){ return h+(b-.5)*.18; }
uniform float uTurq; uniform sampler2D tRefl; uniform mat4 uRMat; uniform float uRefl,uWake,uWakeP,uNose; uniform vec4 uHs[8]; varying float vOff; varying vec3 vW; varying float vD,vGl,vSea,vL,vCalm,vIce;
void main(){ if(vD<-.6||length(vec2(dFdx(vL),dFdy(vL)))>.12*(length(dFdx(vW.xz))+length(dFdy(vW.xz)))) discard; vec2 p=floor(vW.xz/.14)*.14; float by=bayer4(gl_FragCoord.xy), b=texture2D(uBrush,p*vec2(.028,.05)+uTime*.006).r, m=texture2D(uNoise,p*.02-uTime*.004).r, m2=texture2D(uNoise,p*.05+uTime*.008).g;
  vec3 sw=swell(p+(m-.5)*9.); float far=smoothstep(330.,60.,distance(vW,uCam)), hgt=sw.x*vSea; vec2 gr=sw.yz*power()*vSea*(.35+.65*far);
  vec3 v=normalize(uCam-vW); vec3 n=normalize(vec3((m2-.5)*.25-gr.x*1.7,1.,(m-.5)*.4-gr.y*1.7)); float fr=pow(1.-max(dot(v,n),0.),2.2);
  vec3 c=mix(vec3(.34,.56,.54),vec3(.12,.27,.40),smoothstep(0.,4.5,vD)); c=mix(c,vD<1.6?mix(vec3(.56,.90,.80),vec3(.24,.76,.76),smoothstep(0.,1.6,vD)):mix(vec3(.24,.76,.76),vec3(.06,.40,.62),smoothstep(1.6,6.5,vD)),uTurq*.9); c=mix(c,vec3(.20,.13,.36),uDream*.8); c=shade(c*(.92+.16*b),n,vW,vGl);
  // отражение: картинка мира, снятая из-под воды; волны сдвигают её полосами
  vec4 q=uRMat*vec4(vW.x,vW.y,vW.z,1.); vec2 uv=q.xy/q.w*.5+.5+vec2(gr.x*.05,(m-.5)*.03+(m2-.5)*.022+(b-.5)*.008+(gr.x+gr.y)*.10);
  vec3 rf=mix(mix(uFog,uSky*1.25,.4),texture2D(tRefl,clamp(uv,.002,.998)).rgb,uRefl); c=mix(c,rf,clamp(.2+.55*fr*(.85+.2*b)+uDream*.32+uRefl*.12+(1.-vSea)*uNight*uRefl*.34,0.,.93)); { float Lr=dot(rf,vec3(.3,.59,.11)), Lb=dot(mix(uFog,uSky*1.25,.4),vec3(.3,.59,.11)); c+=rf*smoothstep(.02,.35,Lr-Lb)*uRefl*(.10+.16*uNight)*(1.-.5*vSea); } /* ночью вода почти зеркало: сияние, луна, звёзды и метеорит лежат на ней яркими пятнами */
  // длинные изогнутые струи: светлые и тёмные линии текут по воде, как в видео
  float near=smoothstep(300.,40.,distance(vW,uCam)), deep=smoothstep(.5,2.,vD); vec2 wp=p+vec2(sin(p.y*.07+uTime*.12),sin(p.x*.05-uTime*.1))*5.+gr*6.;
  float s1=texture2D(uNoise,wp*vec2(.0045,.0125)+vec2(uTime*.0035,0.)).r+hgt*.05, s2=texture2D(uNoise,wp*vec2(.0075,.019)-vec2(uTime*.005,.3)).g+hgt*.06; float l1=abs(fract(s1*7.)-.5), l2=abs(fract(s2*6.)-.5);
  vec3 hi=mix(rf,uSky+uSunCol*.7,.45)+.10; float ln=mix(.55*smoothstep(.50,.66,texture2D(uNoise,p*.0045+uTime*.0012).r),1.,vSea); float brk=step(by,smoothstep(.40,.50,texture2D(uNoise,p*.03+uTime*.004).g)); c*=1.-.24*step(by,smoothstep(.425,.475,l1)*mix(.6,1.,vSea))*deep*mix(ln*.22,1.,vSea); c=mix(c,hi,step(by,smoothstep(.050+.02*vSea,.012,l1))*brk*near*deep*.75*ln); c=mix(c,hi,step(by,smoothstep(.040,.006,l2))*step(.5,m2)*near*deep*.55*mix(ln*.5,1.,vSea)); c*=1.-.16*step(by,smoothstep(-.22,-.40,lv0(hgt,b)))*near; c+=(uSky*.12+uSunCol*.10)*step(by,smoothstep(.24,.44,lv0(hgt,b)))*near;
  // круги на воде: появляются в случайных местах и расходятся
  for(int k=0;k<2;k++){ float K=float(k), sz=mix(15.,7.,K), T=uTime*mix(.30,.62,K); vec2 cp=vW.xz/sz+K*.37, id=floor(cp); float rr=hash3(vec3(id,3.+K)), ff=fract(T+rr), tn=floor(T+rr), on=step(k==0?.55:mix(.93,.25,uWet),hash3(vec3(id,tn+K*7.))); vec2 ce=.5+.22*(vec2(hash3(vec3(id,tn+1.)),hash3(vec3(id,tn+2.)))-.5); float dd=length(cp-id-ce)*sz, R=ff*sz*.36, wd=.16+distance(vW,uCam)*.0012; float ring=step(abs(dd-R),wd)+step(abs(dd-R*.62),wd*.8)*step(.25,ff); c=mix(c,hi+.08,min(ring,1.)*on*(1.-ff)*near*deep*.85); }
  // блики: вытянутые яркие мазки в сторону солнца
  vec2 vf=normalize(uCam.xz-vW.xz), sf=normalize(uLum.xz); float al=p.x+p.y*.25, ac=p.y; float gn=texture2D(uNoise,vec2(al*.020+uTime*.006,ac*.075+m*.08)).g*.65+texture2D(uNoise,vec2(al*.030-uTime*.01,ac*.10)).r*.35, to=smoothstep(-.2,1.,-dot(vf,sf)); float gls=step(by,smoothstep(.735,.785,gn+.12*to-.035*(1.-vSea)))*deep*(1.-uOver)*(1.-.75*uNight*(1.-uDream)); c=mix(c,vec3(1.,.95,.80),gls*.92); c=mix(c,vec3(1.,.82,.50),step(by,smoothstep(.715,.775,gn+.12*to-.035*(1.-vSea)))*(1.-gls)*deep*(1.-uOver)*.4*(1.-.75*uNight));
  float gp=pow(max(dot(reflect(-v,n),uLum),0.),mix(60.,16.,uLow))*uLumI*(1.-uDream*.5); c=mix(c,uLumC*1.12,step(by,smoothstep(.54,.66,gn*.55+gp*.62-.13*(1.-vSea)))*smoothstep(.02,.2,gp)*smoothstep(-.1,.8,vD)*mix(.7,.9,vSea));
  float cap=step(.66-.08*min(uGust,3.),hgt)*step(by,smoothstep(.47,.63,m2+(b-.5)*.5));
  // СОЛЁНОЕ ЗЕРКАЛО: вода по щиколотку, в ней лежит небо, видны только края соляных плит
  if(vIce>1.5){ if(vD<-.03) discard; vec4 q0=uRMat*vec4(vW,1.); float ds=distance(vW,uCam), n3=texture2D(uNoise,p*.05+uTime*.004).r-.5, n4=texture2D(uNoise,p*.013-uTime*.002).g-.5; vec3 r0=mix(mix(uFog,uSky*1.25,.4),texture2D(tRefl,clamp(q0.xy/q0.w*.5+.5+vec2(n3*.006,n3*.012+n4*.006),.002,.998)).rgb,uRefl);
    vec2 cp=p/7.+vec2(texture2D(uNoise,p*.01).r,texture2D(uNoise,p*.01).g)*1.6, id=floor(cp), fp=fract(cp); float d1=9.,d2=9.; for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++){ vec2 o=vec2(float(i),float(j)); float l=length(o+.5+.38*(vec2(hash3(vec3(id+o,1.)),hash3(vec3(id+o,2.)))*2.-1.)-fp); if(l<d1){ d2=d1; d1=l; } else d2=min(d2,l); }
    vec3 salt=shade(vec3(.95,.92,.91),vec3(0.,1.,0.),vW,vGl), mc=mix(salt,r0*.97+.02,.80+.17*pow(1.-max(v.y,0.),2.)); float wl=.045+ds*.0002; mc=mix(mc,salt,step(by,(1.-smoothstep(wl*.5,wl*1.6,d2-d1))*.75*smoothstep(170.,30.,ds))); mc=mix(mc,salt,step(by,smoothstep(.09,-.02,vD+n3*.12))); float g3=pow(max(dot(reflect(-v,normalize(vec3(n3*.06,1.,n4*.06))),uLum),0.),90.)*uLumI; mc=mix(mc,uLumC*1.12,step(by,g3)); gl_FragColor=vec4(fogged(mc,vW),0.); return; }
  // ЛЁД: тёмные прозрачные окна, белые трещины, пузырьки и снежные намёты
  if(vIce>.05&&smoothstep(.0,1.,vIce)>.25+.5*m2){ float n1=texture2D(uNoise,p*.012).r, n2=texture2D(uNoise,p*.031+.4).g, n3=texture2D(uNoise,p*.09).r, wd=.004+distance(vW,uCam)*.00003, blur=min(1.,60./distance(vW,uCam)+.35);
    vec3 ic=mix(vec3(.36,.58,.68),vec3(.17,.35,.50),smoothstep(.42,.60,n1+(n3-.5)*.15)); ic=shade(ic*(.94+.1*b),normalize(vec3((n3-.5)*.05,1.,(n2-.5)*.05)),vW,vGl); vec4 q0=uRMat*vec4(vW,1.); vec3 r0=mix(mix(uFog,uSky*1.25,.4),texture2D(tRefl,clamp(q0.xy/q0.w*.5+.5+vec2((n3-.5)*.012,(n2-.5)*.02),.002,.998)).rgb,uRefl); ic=mix(ic,r0,clamp(.22+.6*pow(1.-max(v.y,0.),2.5),0.,.72));
    vec2 wq=p+vec2(n3-.5,n2-.5)*7.; float c1=abs(texture2D(uNoise,wq*.0058+.13).r-.5), c2=abs(texture2D(uNoise,wq*.0091+.55).g-.5), c3=abs(texture2D(uNoise,wq*.021+.31).r-.5); vec3 wt=(vec3(.80,.90,1.)*(uSky*.95+uSunCol*.75)); ic*=1.-.2*step(min(c1,c2),wd*4.); ic=mix(ic,wt,step(min(c1,c2),wd)*blur); ic=mix(ic,wt,step(c3,wd*1.3)*.45*blur*step(.45,n2)); ic=mix(ic,wt,.35*step(.93,hash3(vec3(floor(p/.42),2.)))*step(.56,n2));
    float sn=smoothstep(.47,.60,texture2D(uNoise,p*vec2(.0065,.0125)+.2).r+(n3-.5)*.22+.34*smoothstep(2.2,.1,vD)); vec3 sc=shade(vec3(.86,.90,.98)*(.97+.06*step(.5,n3)),vec3(0.,1.,0.),vW,vGl); ic=mix(ic,sc,step(by,sn)); float gp2=pow(max(dot(reflect(-v,vec3(0.,1.,0.)),uLum),0.),30.)*uLumI; ic=mix(ic,uLumC*1.08,step(by,gp2*.75*(1.-sn)));
    if(vD<-.05) discard; gl_FragColor=vec4(fogged(ic,vW),0.); return; }
  // прибой: валы идут к берегу, перед самым берегом пена шире и рвётся кружевом
  float e=vD+(b-.5)*.55, f=smoothstep(.34,.16,e)*step(-.3,e), ph=vD*.42+uTime*.16+(m-.5)*1.5, w=fract(ph), nearS=smoothstep(4.6,.6,vD);
  float roll=step(w,.05+.13*nearS)*step(by,smoothstep(.28,.44,b+m2*.3)), lace=step(w,.18+.42*nearS)*step(by,smoothstep(.54,.66,texture2D(uBrush,p*.09+vec2(0.,uTime*.01)).r+nearS*.08)); f=max(f,max(roll,lace*.75)*step(.02,nearS)*smoothstep(4.6,3.4,vD)*(1.-vCalm));
  // след поезда в затопленной долине: пена у колёс и волны, которые расходятся в стороны
  if(uWake*vCalm>.01) for(int i=0;i<4;i++){ vec2 q3=vW.xz-uCars[i].xz; float la=dot(q3,uCarD[i].xy), lc=abs(dot(q3,vec2(-uCarD[i].y,uCarD[i].x))), in1=smoothstep(8.2,6.8,abs(la)); f=max(f,in1*uWake*step(by,smoothstep(2.9,1.7,lc+(b-.5)*1.6)*(.45+.8*smoothstep(.36,.58,texture2D(uNoise,vec2((la+uWakeP*1.7)*.03,lc*.09)).r)))); }
  // волна от носа паровоза: две косые гряды расходятся клином, внутри клина гребни ёлочкой. A метров позади носа, L в сторону от поезда
  // A и L считаются от оси пути, а не от ближайшего вагона, поэтому линии не ломаются на стыках вагонов. К хвосту поезда волны угасают
  if(uWake*vCalm>.01){ float A=(uNose-vW.x)*1.06, L=abs(vOff);
    float jg=(m-.5)*1.6+(b-.5)*.7, run=texture2D(uNoise,vec2((A-uWakeP*1.7)*.021,L*.05)).r*.6+texture2D(uNoise,p*.045).g*.4, E=1.7+max(A,0.)*.36+(.22+.012*max(A,0.))*sin((A-uWakeP*1.5)*.55), fall=smoothstep(110.,30.,A)*uWake, fin=smoothstep(66.,12.,A)*uWake, ins=smoothstep(E+.3,E-.5,L+jg*.3)*smoothstep(0.,2.5,A);
    float cr=smoothstep(1.05+.012*A,.25,abs(L-E+jg*.35))*smoothstep(-.9,.4,A)*fall, back=smoothstep(1.6,.4,abs(L-E+1.9+jg*.3))*smoothstep(3.,7.,A)*fall;
    float ph=fract((A-L*1.05-L*L*.035-uWakeP)/4.6+jg*.05), wd=mix(.17,.07,clamp(L/16.,0.,1.)), fe=smoothstep(wd+.05,wd*.35,abs(ph-.5))*ins*fin;
    c*=1.-.26*step(by,max(back,smoothstep(.26,.10,abs(ph-.80))*ins*fin)); fe*=smoothstep(.36,.52,run)*(.45+.55*fin); cr*=(.35+.85*smoothstep(.38,.56,run))*(.35+.65*fall); c=mix(c,hi+.10,step(by,fe)*.85); f=max(f,step(by,cr));
    // главная волна дошла до дома: от стены обратно к поезду расходятся дуги и гаснут
    for(int i=0;i<8;i++){ vec4 H=uHs[i]; if(H.w<.02) continue; vec2 q3=vW.xz-H.xy; float d3=length(q3), fr3=smoothstep(-.35,.35,-q3.y*sign(vOff)/max(d3,.1)), e3=0.; for(int k=0;k<2;k++){ float K=float(k); e3=max(e3,smoothstep(.75+.02*H.z,.15,abs(d3-(H.z-K*3.4)+jg*.4))*(1.-.45*K)*step(2.5,H.z-K*3.4)); } e3*=H.w*fr3; c*=1.-.2*step(by,smoothstep(1.4,.5,abs(d3-H.z+1.4))*H.w*fr3); c=mix(c,hi+.10,step(by,e3*(.18+.75*smoothstep(.36,.54,run)))*.9); }
    f=max(f,uWake*step(by,smoothstep(2.6,1.3,length(vec2((A+.1)*.8,L))+(b-.5)*1.4))); }
  vec3 foam=(uSky+uSunCol*.55*cloudShade(vW)+warm(vW,n,vGl)*.6)*vec3(.95,1.,1.04); foam=mix(foam,vec3(1.,.80,.78),uDream*.6); c=mix(c,foam,max(f*.88,cap*.8*far));
  gl_FragColor=vec4(fogged(c,vW),.2); }`;
export const wireV = `uniform float uTime,uGust; varying vec3 vW; void main(){ vW=position; vW.z+=sin(uTime*1.7+position.x*.12)*.05*uGust; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(vW-cameraPosition),1.); }`;
export const wireF = COMMON+`varying vec3 vW; void main(){ gl_FragColor=vec4(fogged(vec3(.17,.15,.21)*(uSky*.6+.5),vW),.1); }`;
// луч маяка: два конуса света, рассыпаются точками
// лучи в тумане: от фары паровоза и из окон вагонов. Видны, только когда в воздухе есть на чём светиться
export const rayV = `attribute float k; varying float vK; varying vec2 vB; varying vec3 vW,vN; void main(){ vB=uv; vK=k; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=mat3(modelMatrix)*normal; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(modelMatrix[3].xyz-cameraPosition+mat3(modelMatrix)*position),1.); }`;
export const rayF = COMMON+`uniform float uRay; varying float vK; varying vec2 vB; varying vec3 vW,vN; void main(){ if(vW.y<uClipY) discard; float n=texture2D(uNoise,vW.xz*.021+vec2(uTime*.012,-vW.y*.03)).r*.6+texture2D(uNoise,vW.xz*.06-uTime*.02).g*.4, l=vB.y, a;
  if(vK<.5){ float f=abs(dot(normalize(vN),normalize(uCam-vW))); a=pow(1.-l,1.35)*pow(f,1.6)*(.35+1.1*n)*1.05+exp(-l*22.)*.5; } else a=pow(1.-l,1.5)*smoothstep(0.,.25,min(vB.x,1.-vB.x))*(.5+.8*n)*.62;
  a*=uRay; a=floor(a*7.+bayer4(gl_FragCoord.xy))/7.; if(a<.01) discard; gl_FragColor=vec4(mix(vec3(1.,.62,.28),vec3(1.,.86,.56),step(vK,.5)),min(a,.8)*.52); }`;
// СТЁКЛА ВАГОНОВ: днём в них плывёт мир у путей (небо, облака, кромка леса или холмов, земля), сквозь отражение видно вагон; ночью свет изнутри сильнее
export const glassV = `varying vec3 vW,vN,vL; void main(){ vL=position; vec4 w=modelMatrix*vec4(position,1.); vN=normalize(mat3(modelMatrix)*normal); vW=w.xyz; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(modelMatrix[3].xyz-cameraPosition+mat3(modelMatrix)*position),1.); }`;
export const glassF = COMMON+MIRROR+`varying vec3 vW,vN,vL; void main(){ if(vW.y<uClipY) discard; vec3 n=normalize(vN), v=normalize(uCam-vW); float nv=dot(n,v); if(nv<.02) discard; float by=bayer4(gl_FragCoord.xy);
  vec3 r=reflect(-v,n); r.y=r.y*.6+.15+(vL.y-2.4)*.07; r=normalize(r); vec3 c=mirrorWorld(vW,r,n,by);
  float f=.27+.68*pow(1.-nv,2.), day=1.-smoothstep(.15,.7,uNight); vec3 h=normalize(v+uSun); float gl=step(.985,dot(n,h))*day*(1.-uOver);
  float bar=fract((vL.x*.8+vL.y*1.1+dot(v,vec3(1.,.4,1.))*2.4)*.55), st=(step(abs(bar-.3),.055)+step(abs(bar-.45),.022))*.16*day; // косые блики
  float al=mix(.10,min(f,.86),day)+st+gl*.5; c+=st*1.2+gl*uSunCol; c=mix(c,vec3(1.15,.70,.28),smoothstep(.25,.7,uNight)*.8); al=max(al,.24*smoothstep(.25,.7,uNight)); gl_FragColor=vec4(fogged(c,vW),clamp(al,0.,.92)); }`;
export const beamV = `varying vec2 vB; varying vec3 vW; void main(){ vB=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(modelMatrix[3].xyz-cameraPosition+mat3(modelMatrix)*position),1.); }`;
export const beamF = COMMON+`varying vec2 vB; varying vec3 vW; void main(){ if(vW.y<uClipY) discard; float a=pow(vB.y,1.6)*.85*smoothstep(.08,.6,uNight+uDream*.2); a*=mix(.55,1.,texture2D(uNoise,vW.xz*.01+uTime*.01).r*1.3); a*=smoothstep(22.,110.,distance(vW,uCam)); if(a<bayer4(gl_FragCoord.xy)) discard; gl_FragColor=vec4(1.,.84,.50,.18+.26*vB.y); }`;
// ПТИЦЫ: тело, голова, хвост и крылья из двух частей; машут и планируют
export const birdV = `
attribute vec3 color; attribute vec4 i; uniform vec3 uB,uBd; uniform float uTime,uBank,uWedge; varying vec3 vW,vC; varying float vU;
// КРЫЛО КРУПНОЙ ПТИЦЫ: плечо, локоть, кисть и концы перьев запаздывают друг за другом, волна бежит от тела к концу.
// Вниз крыло идёт расправленным и чуть вперёд, вверх складывается в кисти и подтягивается к телу. x: вынос вперёд, y: вверх, z: в сторону
vec3 bigWing(vec3 p,float t,float A){ float g=sign(p.z), s=abs(p.z), ph=t+.38*sin(t), up=.5+.5*cos(ph), f=up*A; float S=max(s-.13,0.); vec2 o=vec2(0.); float lead=0., a=0.;
  for(int n=0;n<4;n++){ float N=float(n), len=n==0?.24:n==1?.30:n==2?.28:.6, u=min(S,len); S-=u; a=.13+sin(ph-N*.52)*(.40+.13*N)*A-f*(n==0?-.10:n==1?.10:n==2?.62:.85); float k=n>1?1.-.16*f:1.; o+=vec2(cos(a),sin(a))*u*k; lead+=u*(n==0?.10:n==1?.02:-.62)*f+u*(n>1?.16:0.)*(1.-up)*A; }
  float tw=sin(ph+1.57)*A*smoothstep(.13,.9,s); /* крыло проворачивается: на взмахе вниз задний край отстаёт и остаётся выше */ return vec3(p.x+lead,p.y+o.y-(p.x-.05)*tw*-.45,g*(.13+o.x)); }
void main(){ float f=.5+.5*sin(uTime*.55+i.w*1.7), am=mix(.16,1.,smoothstep(.25,.6,f)), t=uTime*(6.6+.5*sin(i.w))+i.w*2.; vec3 p=position; float s=abs(p.z), g=sign(p.z), a=.10+sin(t)*.62*am, b2=a-.16+sin(t-1.15)*.55*am;
  if(uWedge>.5){ float gl=smoothstep(.62,.9,sin(uTime*.31+i.w*2.6)); am=mix(1.,.10,gl)*(.88+.12*sin(uTime*.7+i.w*4.)); t=uTime*(8.4+.5*sin(i.w*3.))-i.x*.22+i.w*.55; /* взмах передаётся по клину от вожака назад */ if(s>.13&&color.x>.5) p=bigWing(p,t,am); p.y+=cos(t+.38*sin(t)-.35)*.055*am*smoothstep(.75,.35,p.x); }
  else { if(s>.13){ float u=min(s,.55)-.13, o=max(s-.55,0.); p.y+=sin(a)*u+sin(b2)*o; p.z=g*(.13+cos(a)*u+cos(b2)*o); p.x-=.10*o*(1.-am); } p.y-=sin(t)*.07*am; } vU=normal.y>.0?1.:0.;
  float c=cos(uBank), q=sin(uBank); p=vec3(p.x,p.y*c-p.z*q,p.y*q+p.z*c)*(1.2+uWedge*1.1); vec3 sd=vec3(-uBd.z,0.,uBd.x); vW=uB+(uWedge>.5?uBd*(i.x+sin(uTime*.4+i.w)*.5)+sd*i.z+vec3(0.,i.y,0.):i.xyz)+uBd*p.x+vec3(0.,p.y,0.)+sd*p.z; vW.y+=sin(uTime*.9+i.w*3.)*mix(.5,.32,uWedge); vC=color; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(vW-cameraPosition),1.); }`;
// СГУСТОК: сотни скворцов вдалеке. Каждый кружит со своей скоростью, а весь ком тянется, сплющивается и переливается
export const swarmV = `
attribute vec4 i; uniform vec3 uB,uBd; uniform float uTime; varying vec3 vW; varying float vI;
void main(){ float t=uTime*1.15, a=t*(.75+.5*fract(i.w*7.3))+i.w*6.28; vec3 q=i.xyz; float c=cos(a), s=sin(a); q.xz=vec2(q.x*c-q.z*s,q.x*s+q.z*c); q.y+=.55*sin(q.x*2.1+t*1.25)+.15*sin(t*4.+i.w*40.); q.x*=1.15+.55*sin(t*.47); q.z*=1.+.5*sin(t*.61+1.); float w=sin(q.x*2.4-t*2.1)*.5+.5; q.yz*=mix(.42,1.2,w); q.y+=q.x*.45*sin(t*.33);
  vW=uB+uBd*q.x*30.+vec3(-uBd.z,0.,uBd.x)*q.z*19.+vec3(0.,q.y*10.,0.); vI=i.w; vec4 v=vec4(mat3(viewMatrix)*(vW-cameraPosition),1.); gl_Position=projectionMatrix*v; gl_PointSize=clamp((360.+130.*sin(uTime*17.+i.w*50.))/-v.z,1.,2.); }`;
export const swarmF = COMMON+`uniform float uFade; varying vec3 vW; varying float vI; void main(){ if(uFade<vI) discard; gl_FragColor=vec4(mix(vec3(.13,.11,.17),fogged(vec3(.15,.13,.19)*(uSky+uSunCol*.4),vW),.55),0.); }`;
export const birdF = COMMON+`uniform float uGull,uFade; varying vec3 vW,vC; varying float vU;
void main(){ if(uFade<bayer4(gl_FragCoord.xy)) discard; vec3 c=uGull>.5?mix(vec3(.95,.95,.97),vec3(.62,.66,.74),vC.r):mix(vec3(.38,.31,.29),vec3(.24,.20,.23),vC.r); c=mix(c,vec3(.13,.12,.17),vC.g); c=mix(c,vec3(.95,.66,.25),vC.b); if(!gl_FrontFacing) c*=.82; gl_FragColor=vec4(fogged(c*(uSky*.9+uSunCol*.65),vW),.3); }`;
export const skyV = `varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position*600.,1.); gl_Position.z=gl_Position.w*.9999999; }`;
export const skyF = COMMON+`
uniform vec3 uDa,uDb,uDc,uMoon,uBowD; uniform vec3 uSunP,uMoonP; uniform vec2 uPh; uniform float uAur,uBow,uStar,uCity,uTown,uPuffy,uMack,uShaft,uHill; uniform vec2 uZar; uniform vec4 uFall; uniform vec3 uFallD; uniform float uPxA; uniform vec4 uMet; uniform vec3 uMetV,uMetF,uMetA; varying vec3 vP;
// плотность пышного облака: крупный ком, поверх него комья помельче
float puffD(vec2 q){ float a=texture2D(uNoise,q+uCloudOff*.5).r, b=abs(texture2D(uNoise,q*3.+uCloudOff*1.5+.37).g*2.-1.), c=abs(texture2D(uNoise,q*7.+uCloudOff*3.5+.11).r*2.-1.), e=abs(texture2D(uNoise,q*17.+uCloudOff*8.5).g*2.-1.); return a+(b-.22)*.34+(c-.22)*.20+(e-.22)*.10; }
vec2 puffQ(float az,float h,float n){ return vec2(az*n,h*n*.30); }
void main(){ vec3 d=normalize(vP); float h=max(d.y,0.), by=bayer4(gl_FragCoord.xy); vec3 c=mix(uFog,uTop,smoothstep(.0,mix(.55,.30,uPuffy),h));
  // нереальный закат: три цвета неба и огромное светило
  float md=max(dot(d,uMoon),0.); vec3 dr=mix(mix(uDb,uDa,smoothstep(.4,1.,md)),uDb,smoothstep(.02,.16,h)); dr=mix(dr,uDc,smoothstep(.13,.52,h)); c=mix(c,dr,uDream);
  float sa=acos(clamp(dot(d,uSunP),-1.,1.)), lowS=1.-smoothstep(0.,.38,uSunP.y), up1=smoothstep(-.12,.02,uSunP.y), clr=(1.-uOver)*(1.-uOver)*(1.-uDream); vec3 sc=mix(vec3(1.,.96,.82),vec3(1.,.56,.24),lowS);
  c+=sc*(exp(-sa*10.)*.42+exp(-sa*3.2)*.26*(.5+.7*lowS))*up1*clr; c=mix(c,mix(c,vec3(1.,.62,.36),.55),lowS*up1*clr*(1.-.8*uPuffy)*smoothstep(.30,.0,h)*smoothstep(1.7,.2,sa)); { float R=mix(.013,.018,lowS), k=up1*clr; vec3 hot=mix(vec3(1.35,1.30,1.16),sc*1.3,.35); c+=sc*exp(-sa*30.)*.55*k; c=mix(c,hot,smoothstep(R*2.1,R*.5,sa)*k); } // солнце слепит: яркая середина без края тает в сиянии

  // МЕТЕОРИТ. uMetA: x яркость дымного следа, y длина пройденного пути, z сколько секунд летит
  if(uMetA.x>.01&&dot(d,uMet.xyz)>.3){ vec3 p=d-uMet.xyz, sd=normalize(cross(uMetV,uMet.xyz)); float q=-dot(p,uMetV), ac=dot(p,sd), r=length(vec2(q,ac)), L=uMetA.y, n1=texture2D(uNoise,vec2(q*1.6+uMetA.z*.9,ac*5.+.2)).r, n2=texture2D(uNoise,vec2(q*5.+uMetA.z*2.6,ac*16.)).g;
    // дымный след висит, расползается и гаснет
    float u=clamp(q/max(L,.01),0.,1.), sw=(.0025+.010*u*(1.6-uMetA.x))*(.6+.9*n1); float sm=step(0.,q)*step(q,L)*smoothstep(sw,sw*.25,abs(ac+(n1-.5)*.012*u))*smoothstep(1.,.55,u)*uMetA.x; c=mix(c,vec3(.62,.50,.66),step(by,sm*.62)*.55);
    if(uMet.w>.01){ float F=min(L,.36), t=clamp(q/max(F,.01),0.,1.), w=.0135*smoothstep(-.012,.012,q)*pow(1.-t,1.25)+.0008; // пламя: узкая капля, края рвутся
      float body=step(0.,q+.004)*smoothstep(w,w*.35,abs(ac)*(1.+(n2-.35)*1.7*smoothstep(0.,.25,t)))*step(q,F); vec3 fc=mix(vec3(1.5,1.42,1.25),vec3(1.4,.92,.42),smoothstep(0.,.16,t)); fc=mix(fc,vec3(1.15,.42,.20),smoothstep(.14,.48,t)); fc=mix(fc,vec3(.62,.20,.46),smoothstep(.45,.95,t));
      c=mix(c,fc,step(by,body*(1.15-.75*t)*uMet.w)); float th=step(0.,q)*step(q,F*.55)*step(abs(ac),.0035*(1.-q/(F*.55))); c=mix(c,vec3(1.6,1.5,1.3),th*uMet.w);
      // искры отлетают и отстают
      for(int k=0;k<2;k++){ float K=float(k), g=mix(46.,30.,K), x=q*g-uMetA.z*mix(2.2,1.4,K), id=floor(x); float h1=hash3(vec3(id,K,3.)), h2=hash3(vec3(id,K,8.)); vec2 e=vec2((fract(x)-.5)/g,ac-(h1-.5)*(.012+.16*q)); c+=vec3(1.4,.75,.30)*step(max(abs(e.x),abs(e.y)),.0020*(1.-t*.5))*step(.35,h2)*step(.01,q)*step(q,F)*uMet.w; }
      // осколки по бокам под конец полёта
      float sp=smoothstep(1.5,2.6,uMetA.z); for(int k=0;k<2;k++){ float s=k==0?1.:-1.; vec2 e=vec2(q-.030*sp*(k==0?1.:1.7),ac-s*.017*sp); float tw=.0034*(1.-clamp(e.x/.07,0.,1.)); c=mix(c,vec3(1.45,1.05,.55),sp*uMet.w*max(step(length(e),.0040),step(0.,e.x)*step(e.x,.07)*step(abs(e.y),tw)*step(by,1.-e.x/.07))); }
      c+=(vec3(.55,1.,.80)*exp(-r*34.)*.75+vec3(1.,.62,.32)*exp(-r*9.)*.38)*uMet.w*(.9+.2*n2); c=mix(c,vec3(1.8,1.75,1.6),step(length(vec2(q*.8,ac)),.0098)*uMet.w); } }
  if(uMetF.z>.01) { float a=max(dot(normalize(d.xz),uMetF.xy),0.), g=uMetF.z; c+=vec3(1.,.55,.28)*g*exp(-h*mix(5.,9.,g))*pow(a,14.)+vec3(1.4,1.1,.7)*g*g*exp(-h*22.)*pow(a,90.); }
  float az=atan(d.z,d.x)/6.28318; { float a2=fract(az); if(fwidth(az)>.5) az=a2; } // без шва там, где круг замыкается
  float mir=step(-9e3,uClipY); float sv=smoothstep(.3,.7,uNight+uDream)*clamp(uNight*(1.-uOver)+uDream*.35,0.,1.)*smoothstep(.03,.26,h);
  // ЗВЁЗДЫ: каждая ровно в одну точку экрана, яркость у всех разная, ярких мало, и только у них есть лучики. Млечный путь: бледная полоса, где мелких звёзд больше
  if(sv>.01){ float el=asin(clamp(d.y,-1.,1.)), mw=dot(d,normalize(vec3(.42,.50,-.76))), mn=texture2D(uNoise,vec2(az*1.7,el*.45)).r, mb=exp(-mw*mw*(26.+30.*mn))*smoothstep(.30,.62,mn+.12), P=uPxA*mix(.54,.95,mir); c+=vec3(.34,.33,.52)*floor(mb*5.+by)/5.*.20*sv;
    for(int k=0;k<2;k++){ float K=float(k), S=mix(.017,.041,K), rw=floor(el/S), cn=max(4.,floor(6.28318*cos((rw+.5)*S)/S)), u=fract(az)*cn, id=floor(u), r1=hash3(vec3(id,rw,4.+K)), r2=hash3(vec3(id,rw,9.+K)), r3=hash3(vec3(id,rw,15.+K)); vec2 q=abs(vec2((u-id-.12-.76*r1)/cn*6.28318*cos(el),el-(rw+.12+.76*r2)*S)); float on=step(r3,k==0?.20+.45*mb+.35*uStar:.16), r4=fract(r3*173.7+r1*7.), tw=1.-.35*step(.6,r4)*(.5+.5*sin(uTime*(1.1+2.*r1)+r2*40.));
      float br=k==0?mix(.14,.58,r4*r4):mix(.70,1.,r4), pt=step(max(q.x,q.y),P); if(k==1&&r4>.72) pt+=.30*step(min(q.x,q.y),P)*step(max(q.x,q.y),P*3.)*(1.-pt); c+=mix(vec3(.72,.80,1.),vec3(1.,.90,.76),step(.72,r1))*pt*on*br*tw*sv; } }
  // луна с тёмной стороной и кратерами
  { float ma=acos(clamp(dot(d,uMoonP),-1.,1.)), mv=smoothstep(.18,.6,uNight)*(1.-uOver*.9)*(1.-uDream)*smoothstep(-.06,.03,uMoonP.y); c+=vec3(.55,.62,.95)*(exp(-ma*24.)*.34+exp(-ma*5.)*.10)*mv; if(ma<.023){ vec3 mr=normalize(cross(vec3(0.,1.,0.),uMoonP)), mu=cross(uMoonP,mr); vec2 p=vec2(dot(d,mr),dot(d,mu))/.021; if(dot(p,p)<1.){ float cr=texture2D(uNoise,p*.16+.4).r*.6+texture2D(uNoise,p*.38).g*.4, lit=step(uPh.x*sqrt(1.-p.y*p.y),p.x*uPh.y+(by-.5)*.10); float dk=1.-smoothstep(.10,.55,dot(c,vec3(.3,.59,.11))), sp=(1.-.30*smoothstep(.50,.56,cr)-.16*smoothstep(.58,.63,cr)); /* луна прибавляет свет к небу: на светлом небе она полупрозрачная и его цвета, ночью плотная */ vec3 ml=vec3(1.,.97,.88)*mix(.52*sp,.55+.42*sp,dk); c=mix(c,1.-(1.-min(c,1.))*(1.-ml),lit*mv); /* тёмная часть прозрачна: там видно небо */ } } }
  // падающая звезда: тонкая светлая нить с гаснущим хвостом. Толщина примерно в одну точку экрана
  if(uFall.w>.01){ float el=asin(clamp(d.y,-1.,1.)), da=mod(atan(-d.z,d.x)-uFall.x+3.14159,6.28318)-3.14159; vec2 q=vec2(da*cos(uFall.y),el-uFall.y); float L=uFallD.z, s=dot(q,uFallD.xy)/L, w=abs(q.x*uFallD.y-q.y*uFallD.x), k=uFall.z, tl=.45; float on=step(max(0.,k-tl),s)*step(s,k)*step(s,1.); c+=vec3(.95,.97,1.)*on*step(w,max(.0007,uPxA*.5))*pow(clamp((s-k+tl)/tl,0.,1.),1.6)*uFall.w*(1.-uOver); }
  // сияние
  if(uAur>.01){ float r=texture2D(uNoise,vec2(az*2.+uTime*.002,uTime*.003)).r, lo=.13+.22*(r-.5), y=(h-lo)/.42, ray=texture2D(uNoise,vec2(az*9.+r*.4,uTime*.006+.3)).g; float k=smoothstep(0.,.05,y)*(1.-smoothstep(.1,1.,y))*(.25+1.1*smoothstep(.35,.7,ray)); c+=mix(vec3(.12,.85,.55),vec3(.50,.22,.80),smoothstep(.15,.7,y))*k*uAur*.5; }
  // радуга
  if(uBow>.01){ float a=acos(clamp(dot(d,uBowD),-1.,1.)), t=(a-.43)/.135; if(t>0.&&t<1.){ vec3 r=clamp(.5+.5*cos(6.28318*(vec3(.70,.42,.14)-t*.82)),0.,1.); r=mix(vec3(dot(r,vec3(.33))),r,.75)*.75+.27; c=mix(c,r,uBow*.27*pow(sin(t*3.14159),1.6)*smoothstep(-.02,.20,d.y)*(.7+.3*texture2D(uNoise,d.xy*.6).r)); } }
  vec3 c0=c; // небо без облаков: в него облака тают у горизонта
  vec2 q=d.xz/(h+.14)*mix(vec2(1.),vec2(.45,1.),uDream); float n=texture2D(uNoise,q*.055+uCloudOff).r*.7+texture2D(uNoise,q*.16+uCloudOff*1.5).g*.3+(texture2D(uBrush,q*.12).r-.5)*.13;
  float cl=smoothstep(mix(.56,.36,max(uCloud,uOver)),mix(.66,.6,uOver),n)*smoothstep(0.,.13,h); vec3 cc=mix(uSky*1.15+uSunCol*.55,uFog,.35); cc=mix(cc,mix(uDa,uDb,smoothstep(.05,.45,h))*1.05,uDream*.85); c=mix(c,mix(cc,cc*.75,smoothstep(.55,.8,n)),cl*mix(.85,.7,uDream)*(1.-uPuffy)*(1.-uMack*.8));
  float wl=(1.-smoothstep(.10,.60,uSunP.y))*(1.-uNight); // низкое солнце красит облака персиковым
  if(uPuffy>.01) for(int i=0;i<2;i++){ float I=float(i), n=i==0?5.:3.; vec2 pq=puffQ(az,h,n)+I*.41, sd=vec2(fract(atan(uLum.z,uLum.x)/6.28318-az+.5)-.5,(uLum.y-h)*.16); vec2 ld=vec2(sin(sd.x*6.28318),(uLum.y-h)*1.1+.2); ld*=.030/max(length(ld),.5); // дальний слой мельче и ниже, ближний крупнее
    float D=puffD(pq), cut=mix(.80,i==0?.535:.50,uPuffy)-.10*uShaft, k=smoothstep(cut,cut+.03,D+(by-.5)*.02)*(i==0?smoothstep(.03,.07,h)*smoothstep(.34,.20,h):smoothstep(.17,.30,h)*smoothstep(.95,.7,h));
    if(k>.01){ float D2=puffD(pq+ld), D3=puffD(pq+ld*.35), lit=clamp(.46+.20*wl+(D-D2)*2.0+(D-D3)*2.2-(D-cut)*1.3,0.,1.), thick=smoothstep(cut,cut+.26,D), dn=1.-uNight; lit=floor(lit*6.+by)/6.;
      vec3 hi=mix(mix(uSunCol*.62+uSky*.72,vec3(1.06,.75,.53),wl*.95),mix(uSky,uLumC,.35)*.95,uNight), lo=mix(mix(uSky,uFog,.38),mix(uTop,uSky,.6)*.9,uNight*.6); lo=mix(lo,vec3(.60,.58,.72),wl*.9); lo*=1.-.18*thick-.30*uShaft-.22*uOver; hi*=1.-.3*uShaft;
      vec3 pc=mix(lo,hi,lit); pc+=uLumC*uLumI*(1.-thick)*pow(max(dot(d,uLum),0.),10.)*.35; pc=mix(pc,uFog,smoothstep(.22,.02,h)*.35); c=mix(c,pc,k*(1.-uDream*.7)); } }
  if(uMack>.01){ float lh=log(h+.07); float m1=texture2D(uNoise,vec2(az*3.,h*1.1)+uCloudOff*.5).r, m2=texture2D(uNoise,vec2(az*9.,h*3.)+uCloudOff).g; float rp=.5+.5*sin(lh*34.+m1*17.+m2*7.), rq=.5+.5*sin(az*6.28318*34.+lh*9.+m2*14.); float k=smoothstep(.38,.56,m1)*smoothstep(.40,.62,rp*.6+rq*.4+(by-.5)*.14)*smoothstep(.04,.16,h)*uMack; vec3 mc=mix(uSky*.7+uSunCol*.6,mix(uLumC,vec3(1.,.93,.90),.55)*1.04,uLow*(1.-uNight)*.9); mc=mix(mc,mix(uTop,uSky,.8)*1.1,uNight); c=mix(c,mc,k*.82); }
  // дождь вдали: косые полосы под тучей
  if(uShaft>.01){ float sx=az*6.28318+(h-.1)*.35, sw=smoothstep(.50,.64,texture2D(uNoise,vec2(sx*.159155+uTime*.0006,.71)).r), st2=texture2D(uNoise,vec2(sx*3.1831,h*.25-uTime*.012)).g; float k=sw*smoothstep(.34,.16,h)*smoothstep(.25,.65,st2+.18)*uShaft; c=mix(c,mix(uSky,uTop,.4)*.62,floor(k*7.+by)/7.*.72); }
  if(uZar.y>.02){ float da=abs(fract(az-uZar.x/6.28318+.5)-.5)*6.283; float zn=puffD(puffQ(az,h,5.)); c+=vec3(.75,.72,1.)*uZar.y*exp(-da*2.6)*smoothstep(.55,.05,h)*smoothstep(.40,.62,zn)*1.1; }
  if(uDream>.01){ float m=acos(clamp(dot(d,uMoon),-1.,1.)); c=mix(c,uDa*1.08,.75*smoothstep(.36,.09,m)*uDream); { float R=.022, k=uDream; vec3 hot=mix(vec3(1.35,1.30,1.16),vec3(1.3,1.1,.8),.35); c+=vec3(1.,.82,.52)*exp(-m*22.)*.60*k; c=mix(c,hot,smoothstep(R*2.1,R*.5,m)*k); } }
  float sw=mix(.55,.30,uPuffy); c=mix(c,c0,smoothstep(.21,.05,h)*(1.-uDream)); // у горизонта всё тонет в одной дымке
  // дальние горы слоями: гребень всегда чуть темнее неба за ним, подножие уходит в дымку
  float vis=clamp(1.-uFogK*48.,0.,1.)*(1.-uWet*uOver); /* в грозу далёкой полосы нет, иначе она висит ровной чертой */ for(int i=0;i<3;i++){ float I=float(i), hh=(.075-.021*I)*(.35+1.5*abs(texture2D(uNoise,vec2(az*(2.+I)+I*.31,I*.27+.1)).r-.5)*2.)+(texture2D(uNoise,vec2(az*(9.+I*3.),I*.4)).g-.5)*.02; hh=mix(.006+.003*(2.-I)+.007*texture2D(uNoise,vec2(az*(7.+I*2.),I*.37)).r+.005*texture2D(uNoise,vec2(az*(61.+I*20.),.2+I*.3)).g,hh*max(uHill,.45),smoothstep(0.,.3,uHill)); /* на равнине вместо гор низкая полоса далёкого леса */ c=mix(c,mix(mix(uFog,uDb,uDream),mix(uTop,uDc,uDream),mix(.10+.12*I,max(.22+.2*I,smoothstep(0.,sw,hh)+.16),clamp(d.y/max(hh,.001),0.,1.))),step(d.y,hh)*vis*.85); }
  // силуэт далёкого города, без огней: он брошен
  if(uCity>.01){ /* город вдали тонет в тумане не слабее ближних домов: та же формула, что в fogged(), для 300 м; в ясную погоду и ясной ночью (uFogK до .0045) всё как раньше */ float cv=vis*min(1.,exp(1.666-pow(300.*uFogK,1.7))), lv=mix(cv,vis,.35); float ca=abs(fract(az*1.+.5+.13)-.5), wd=smoothstep(.17,.03,min(ca,.5-ca)); for(int i=0;i<2;i++){ float I=float(i), x=az*mix(330.,230.,I)+I*7., ix=floor(x), hr=hash3(vec3(ix,I,5.)), hh=(.012+.050*hr*hr+.045*step(.93,hr))*wd*mix(1.,.72,I)*step(.16,hash3(vec3(ix,I,8.)))*uCity; if(d.y<hh+.006*wd&&d.y>-.01){ float an=step(.93,hr)*step(abs(fract(x)-.5),.05)*.018; if(d.y<hh+an){ c=mix(c,mix(mix(uFog,uDb,uDream),uTop*.8,max(.30+.22*I,smoothstep(0.,sw,h)+.18)*smoothstep(-.02,.03,d.y)),cv*.95*(1.-.72*uTown)); if(d.y<hh-.003&&d.y>.004){ vec2 wq=vec2(x*4.,d.y/.0046); float wl=step(fract(wq.x),.42)*step(fract(wq.y),.42)*step(.60,hash3(vec3(floor(wq),I+3.))); c=mix(c,vec3(1.12,.72,.36),wl*smoothstep(.2,.6,min(uNight,uDark*1.2))*lv*mix(.75,.5,I)); } /* вечером в дальнем городе горят окна */ } } } }
  c=mix(c,mix(uFog,mix(uDb,uDa,.3),uDream),smoothstep(.004,-.03,d.y)); 
  if(uFr.y>.01){ float D=max(uFr.x-uCam.x,30.), fc=d.x/max(length(d.xz),.05), tp=uFr.z/(D/max(fc,.12)), ax=az*6.28318, st2=texture2D(uNoise,vec2(ax*1.3+h*.35,h*.22-uTime*.02)).g, sw2=texture2D(uNoise,vec2(ax*.35+.4,uTime*.002)).r; float k=smoothstep(tp*1.5,tp*.55,max(d.y,0.)+(sw2-.5)*tp*1.1)*smoothstep(-.02,.42,fc+(sw2-.5)*.35)*uFr.y; k*=mix(1.,.80+.35*smoothstep(.2,.8,st2),uFr.w); k=floor(clamp(k,0.,1.)*14.+by)/14.; c=mix(c,uFrC*(1.+.30*smoothstep(0.,tp,d.y)),k*.94); }
  c=mix(uFog,c,smoothstep(-.015,.05,d.y+uFr.y*.3)*(1.-uMurk)); c+=flashAt(d); gl_FragColor=vec4(c,1.); /* ступени цвета делает только последний шаг, иначе две сетки точек дают полосы */ }`;
export const postV = `uniform sampler2D tZ; uniform float uNear; uniform vec4 uSunS,uHead,uLite; varying vec2 v; varying float vVis,vHead,vLite;
float seen(vec4 h,float pad){ float a=0.; if(h.z>.003) for(int i=0;i<9;i++){ float k=float(i), d=texture2D(tZ,clamp(h.xy+vec2(cos(k*2.4),sin(k*2.4)*1.6)*.006*sqrt(k/9.),.002,.998)).r; a+=step(h.w-pad,1400.*uNear/(1400.-d*(1400.-uNear))); } return a/9.; }
void main(){ v=uv; float a=0.; for(int i=0;i<13;i++){ float k=float(i), r=.017*sqrt(k/13.); vec2 p=uSunS.xy+vec2(cos(k*2.4),sin(k*2.4)*1.6)*r; { float q=texture2D(tZ,clamp(p,.002,.998)).r; a+=step(1200.,1400.*uNear/(1400.-q*(1400.-uNear))); } } vVis=a/13.; vHead=seen(uHead,1.2); vLite=seen(uLite,4.); gl_Position=vec4(position.xy,0.,1.); }`;
// последний шаг: тёмный контур в цвет предмета и ступени цвета
export const postF = `
uniform vec3 uGrS,uGrH; uniform float uGrK; uniform sampler2D tD,tZ,uNoise,tGlow,tHalo,tRay,tAO; uniform float uAO,uMist,uNight,uNear,uIn; uniform vec4 uWall; uniform float uTime; uniform vec3 uFog,uSky; uniform vec2 uPx; uniform float uFogK,uCamD,uAsp; uniform vec4 uSunS,uHead,uLite; uniform vec3 uSunK; varying vec2 v; varying float vVis,vHead,vLite;
float by(vec2 p){ p=mod(floor(p),4.); vec2 a=mod(p,2.), b=floor(p/2.); float A=a.x<.5?(a.y<.5?0.:3.):(a.y<.5?2.:1.), B=b.x<.5?(b.y<.5?0.:3.):(b.y<.5?2.:1.); return (A*4.+B+.5)/16.; }
float z(vec2 p){ float d=texture2D(tZ,p).r; return 1400.*uNear/(1400.-d*(1400.-uNear)); }
void main(){ vec2 t=(floor(v/uPx)+.5)*uPx; vec4 s=texture2D(tD,t); vec3 c=s.rgb; float d=z(t);
  float l=z(t-vec2(uPx.x,0.)),r=z(t+vec2(uPx.x,0.)),b=z(t-vec2(0.,uPx.y)),u=z(t+vec2(0.,uPx.y));
  float e=max(max(l-d-max(d-r,0.)*2.,r-d-max(d-l,0.)*2.),max(b-d-max(d-u,0.)*2.,u-d-max(d-b,0.)*2.));
  float k=step((uIn>.5&&d<14.?.045+d*.012:s.a>.8?.3:.8)+d*.0035,e)*smoothstep(260.,130.,d)*smoothstep(.62,.08,1.-exp(-pow(max(0.,d-uCamD*.75)*uFogK,1.7)))*smoothstep(.25,.7,s.a); c=mix(c,c*vec3(.40,.36,.47),k*.92);
  // мягкие тени в углах и под предметами
  if(uAO>.5&&!(uIn>.5&&d<9.)){ vec2 h=uPx*1.; float o=(texture2D(tAO,t+vec2(-h.x,-h.y)).r+texture2D(tAO,t+vec2(h.x,-h.y)).r+texture2D(tAO,t+vec2(-h.x,h.y)).r+texture2D(tAO,t+h).r)*.25; float fg=smoothstep(.75,.1,1.-exp(-pow(max(0.,d-uCamD*.75)*uFogK,1.7))), lt=dot(c,vec3(.3,.59,.11)); c*=mix(vec3(1.),mix(vec3(.42,.40,.55),vec3(1.),o),fg*smoothstep(1.,.75,lt*(.4+uNight))*smoothstep(.03,.2,s.a)); }
  // стены ливня: полосы воды на разной глубине. Каждая проступает постепенно за своим расстоянием, поэтому у земли и холмов нет ровного края
  if(uWall.x>.01){ vec2 q=(v*2.-1.)*uWall.z*vec2(uAsp,1.); float az=uWall.y+atan(q.x), el=uWall.w+atan(q.y), w=0.; for(int i=0;i<3;i++){ float I=float(i), D=uCamD*(.55+.45*I)+18.+34.*I, x=az*(3.2+1.7*I)+el*.35+uTime*(.05-.012*I)+I*3.7; float n=texture2D(uNoise,vec2(x*.42,el*.10+uTime*(.42-.08*I))).r*.5+texture2D(uNoise,vec2(x*1.7,el*.22+uTime*(.95-.15*I))).g*.5; w+=smoothstep(.40,.74,n)*smoothstep(D*.7,D*1.7,d)*(.42-.07*I); } c=mix(c,uFog*1.10+uSky*.12,min(w,.75)*uWall.x); }
  if(uSunS.z>.003){ vec2 as=vec2(uAsp,1.), p=(t-.5)*as, S=(uSunS.xy-.5)*as, D=p-S; float dt=by(v/uPx), L=length(D), I=uSunS.z*vVis; vec3 K=uSunK, f=vec3(0.);
    // мягкое свечение без лучей и полос
        f+=K*(exp(-L*11.)*.36+exp(-L*2.2)*.07)*I;
    f+=vec3(1.,.55,.35)*smoothstep(.03,0.,abs(L-.47))*.05*I+vec3(.45,.9,.6)*smoothstep(.03,0.,abs(L-.45))*.05*I+vec3(.4,.55,1.)*smoothstep(.03,0.,abs(L-.43))*.05*I;
    for(int i=0;i<6;i++){ float k=i==0?-.32:i==1?.28:i==2?.52:i==3?.86:i==4?1.22:1.55, R=i==0?.035:i==1?.022:i==2?.060:i==3?.030:i==4?.105:.050; vec3 gc=i==0?vec3(1.,.7,.35):i==1?vec3(.5,1.,.7):i==2?vec3(.45,.65,1.):i==3?vec3(1.,.5,.6):i==4?vec3(.55,.9,.75):vec3(1.,.8,.4); vec2 q=abs(p+S*k); float hx=max(q.x*.866+q.y*.5,q.y); f+=gc*smoothstep(R,R*.90,hx)*(.35+.65*smoothstep(R*.3,R,hx))*.115*I; }
    c=min(c,vec3(1.)); c+=f*(1.-c*.45); }
  // фара смотрит прямо в камеру: засвет, звезда лучей, полоса и цветные блики напротив
  for(int H=0;H<2;H++){ vec4 hd=H==0?uHead:uLite; float hI=hd.z*(H==0?vHead:vLite); if(hI<.01) continue; vec2 as=vec2(uAsp,1.), p=(t-.5)*as, S=(hd.xy-.5)*as, D=p-S; float dt=by(v/uPx), L=length(D), an=atan(D.y,D.x); vec3 K=vec3(1.,.84,.55), f=K*(exp(-L*30.)*1.5+exp(-L*8.)*.55+exp(-L*2.2)*.20);
    f+=K*(exp(-L*6.)*pow(abs(cos(an*3.+.5)),40.)*.75+exp(-L*10.)*pow(abs(cos(an*7.+1.1)),18.)*.35); f+=vec3(1.,.90,.72)*exp(-abs(D.y)*120.)*exp(-abs(D.x)*2.4)*.55; f+=vec3(1.,.6,.3)*smoothstep(.016,0.,abs(L-.21))*.10;
    for(int i=0;i<5;i++){ float k=i==0?.45:i==1?.8:i==2?1.15:i==3?1.5:-.3, R=i==0?.02:i==1?.045:i==2?.028:i==3?.085:.03; vec3 gc=i==0?vec3(1.,.8,.4):i==1?vec3(.5,.9,.75):i==2?vec3(1.,.55,.4):i==3?vec3(.5,.65,1.):vec3(1.,.75,.45); vec2 q=abs(p+S*k); float hx=max(q.x*.866+q.y*.5,q.y); f+=gc*smoothstep(R,R*.9,hx)*(.35+.65*smoothstep(R*.3,R,hx))*.13; }
    f*=hI; c=min(c,vec3(1.)); c=min(c+f*(1.-c*.45),vec3(1.)); }
  // свечение вокруг ярких мест
  { vec3 G=(texture2D(tGlow,v).rgb*.62+texture2D(tHalo,v).rgb*1.6)*(1.+.7*uNight)*(1.-.78*uIn)*(uSunS.z>.003?1.-.8*vVis*exp(-length((v-uSunS.xy)*vec2(uAsp,1.))*3.):1.); c=min(c,vec3(1.)); c+=G*(1.-c*.55); c=min(c,vec3(1.)); }
  float g=dot(c,vec3(.3,.59,.11)); c*=mix(uGrS,uGrH,smoothstep(.12,.72,g)); c=mix(vec3(g),c,1.12*uGrK); // свой цвет у каждого края: отдельно тени, отдельно свет c=mix(c,c*c*(3.-2.*c),.3); vec2 q=v-.5; c*=1.-dot(q,q)*.3;
  float N=26.; gl_FragColor=vec4(floor(clamp(c,0.,1.)*N+.5+(by(v/uPx)-.5))/N,1.); } // точки по всему кадру: без них вокруг солнца в тумане видны кольца`;

// водопад: uf.x метры поперёк струи, uf.y секунды падения (вода ускоряется, и полосы сами растягиваются книзу); kf: край, путь от начала, доля высоты, 1 у пены на воде
export const fallV = `attribute vec2 uf; attribute vec4 kf; varying vec2 vU; varying vec4 vK; varying vec3 vW,vN; void main(){ vU=uf; vK=kf; vN=normal; vW=position; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(position-cameraPosition),1.); }`;
export const fallF = COMMON+`varying vec2 vU; varying vec4 vK; varying vec3 vW,vN;
void main(){ float by=bayer4(gl_FragCoord.xy); vec3 n=normalize(vN), c; float a;
  if(vK.w>.5){ vec2 p=floor(vW.xz/.14)*.14; float m=texture2D(uNoise,p*.05+uTime*.01).r, m2=texture2D(uNoise,p*.14-uTime*.016).g, r=vK.x+(m-.5)*.5, w=fract(r*3.2-uTime*.42+m*.8); a=max(smoothstep(.62,.12,r),smoothstep(.55,.95,w)*smoothstep(1.02,.45,r)*.9)*smoothstep(.30,.52,m2+(1.-r)*.25); if(a<by) discard; c=vec3(.90,.96,1.); }
  else { float x=floor(vU.x/.15)*.15, t=floor((vU.y-uTime)*16.+.5)/16., s1=texture2D(uNoise,vec2(x*.035,t*.075)).r, s2=texture2D(uNoise,vec2(x*.13+.4,t*.17)).g, s3=texture2D(uNoise,vec2(x*.31,t*.31+.2)).r, s=.5+((s1-.5)*.42+(s2-.5)*.40+(s3-.5)*.30)*1.25+(by-.5)*.05-vK.w*.22*(1.-smoothstep(.05,.2,vK.z));
    float edge=1.-vK.x+(s2-.5)*.9; if(edge<.10+.16*vK.z) discard; if(smoothstep(0.,4.,vK.y)<by) discard; if(vK.z>.25&&s<mix(.30,.39,vK.z)) discard; // к низу струя рвётся на пряди
    c=mix(vec3(.30,.50,.56),vec3(.50,.70,.76),step(.44,s)); c=mix(c,vec3(.74,.88,.93),step(.50,s)); c=mix(c,vec3(.95,.99,1.),step(.565,s)); c=mix(c,vec3(.36,.56,.63),step(s2+(by-.5)*.1,.40)*.6*(1.-smoothstep(.7,.95,vK.z))); c=mix(c,vec3(.93,.98,1.),smoothstep(.72,1.,vK.z)*.5); }
  c=shade(c,normalize(n+vec3(0.,.5,0.)),vW,0.); gl_FragColor=vec4(fogged(c,vW),.12); }`;
// клубы, которые живут сами по себе: водяная пыль у водопада (pk.w<4) и чёрный столб дыма над упавшим самолётом
export const plumeV = `attribute vec4 pk; attribute float ps; uniform float uTime,uPt,uGust; varying float vA,vF,vK,vR; varying vec3 vW;
float h1(float x){ return fract(sin(x*12.9898)*43758.5453); }
void main(){ vK=step(20.,pk.z); float a=fract(uTime/mix(3.4,21.,vK)+pk.x), an=pk.x*37.7, sp=pk.y*mix(.35+a,.25+a*a*1.6,vK); vec3 p=position+vec3(cos(an)*sp,pk.z*mix(a*(1.6-a)*.8,pow(a,.86),vK),sin(an)*sp); p.xz+=vec2(-1.,.55)*a*a*mix(1.5,17.,vK)*(1.+uGust*.7); vA=a; vF=h1(pk.x*91.7); vW=p;
  vR=ps*mix(.45+.75*a,.30+2.1*pow(a,.75),vK)*(.8+.4*vF); vec4 q=vec4(mat3(viewMatrix)*(p-cameraPosition),1.); gl_Position=projectionMatrix*q; gl_PointSize=q.z<-1.?min(2.*vR*projectionMatrix[1][1]*450.*uPt/-q.z,480.):0.; }`;
export const plumeF = COMMON+`varying float vA,vF,vK,vR; varying vec3 vW;
void main(){ float by=bayer4(gl_FragCoord.xy); vec2 d=gl_PointCoord*2.-1.; d.y=-d.y; float b=texture2D(uNoise,d*.11+vF*7.+vA*.12).r, r=length(d)+(b-.5)*.75; float al=smoothstep(1.,.62,r)*smoothstep(0.,mix(.07,.015,vK),vA)*(1.-smoothstep(.55,1.,vA))*mix(.62,1.02,vK); if(al<by) discard;
  vec3 n=normalize(vec3(d+(b-.5)*.5,sqrt(max(.05,1.-dot(d,d)))))*mat3(viewMatrix); vec3 c=mix(vec3(.88,.95,1.),mix(vec3(.33,.30,.34),vec3(.68,.65,.69),smoothstep(0.,.7,vA))*(.82+.36*vF),vK); vec3 w=vW+n*vR;
  c=shade(c,n,w,0.); c+=vK*vec3(1.,.42,.12)*smoothstep(.10,0.,vA)*max(0.,-n.y+.35)*(.35+.65*uNight); gl_FragColor=vec4(mix(c,fogged(c,w),mix(1.,.72,vK)),.06); }`;

// СТЁКЛА вокзала: бледный отблеск неба, пыль по краям
export const paneV = `attribute vec3 pn; attribute vec3 pu; varying vec3 vW,vN,vU; void main(){ vW=position; vN=pn; vU=pu; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(position-cameraPosition),1.); }`;
export const paneF = COMMON+`varying vec3 vW,vN,vU; uniform float uRn; void main(){ if(vW.y<uClipY) discard; vec3 v=normalize(uCam-vW), n=normalize(vN); if(dot(n,v)<0.) n=-n; float by=bayer4(gl_FragCoord.xy), fr=pow(1.-max(dot(n,v),0.),2.5), d=texture2D(uNoise,floor(vW.xz/.15+vW.y)*.02).r; vec3 r=reflect(-v,n); vec3 c=mix(uFog,uSky*1.25+.06,smoothstep(0.,.6,r.y)); float st=step(.5,fract((vU.x+vU.y)*1.3+vU.z*7.+dot(v.xz,vec2(1.7,1.1))))*step(.55,fract((vU.x+vU.y)*.65+vU.z*3.)), gl=pow(max(dot(r,uLum),0.),24.)*uLumI; float a=.05+.24*fr+.07*st+.08*step(.58,d); c=mix(c,vec3(.55,.62,.52)*(uSky+.2),.35*step(.58,d)); c+=uLumC*step(by,gl)*.8; a=max(a,step(by,gl)*.8);
  // дождь: струйки ползут вниз по стеклу. Две крупности: мелкая вблизи, крупная издали, чтобы не рябило
  if(uRn>.01){ float sl=sqrt(max(0.,1.-n.y*n.y)), V=vW.y/max(sl,.25), sp=.25+.75*sl, far=smoothstep(22.,70.,distance(vW,uCam)), w=0.;
    for(int i=0;i<2;i++){ float S=i==0?1.:2.6, q=vU.x/(.2*S), ci=floor(q), h=hash3(vec3(ci,floor(vU.z*97.),float(i)*5.+3.)), v=V/(S*1.5)+h*31., wob=(floor(fract(sin(floor(v*2.5)*7.1+h*50.)*91.7)*3.)-1.)*.16, t=v*.42+uTime*(.16+.4*h)*sp, y=fract(t), on=step(1.-uRn*.62,fract(h*17.3+floor(t)*.618)), cx=step(abs(q-ci-.5-wob),.14);
      w=max(w,on*cx*(step(y,.07)+step(.07,y)*step(y,.92)*(.72-.5*y))*(i==0?1.-far:far)); }
    vec3 P=vec3(floor(vec2(vU.x,V)/.07),floor(vU.z*97.)); float tk=floor(uTime*.9+hash3(P)*9.); w=max(w,step(1.-.03*uRn,hash3(P+tk*3.1))*.6*(1.-far)); /* отдельные капли */
    c=mix(c,uSky*1.1+uFog*.45+.05,min(1.,w*1.4)); a=max(a,w*.72); a+=.05*uRn; }
  gl_FragColor=vec4(fogged(c,vW),a); }`;
// ЛУЧИ СВЕТА из дыр в крыше: лента вдоль солнечного луча, всегда боком к камере
export const shaftV = `attribute vec4 ra; attribute vec2 ru; uniform vec3 uLum,uCam; varying vec2 vU; varying float vS; varying vec3 vW; void main(){ vec3 l=normalize(uLum); float len=min(ra.y/max(l.y,.15),38.); vec3 s=normalize(cross(l,uCam-position)); vW=position-l*len*ru.y+s*(ru.x*ra.x*(1.+ru.y*.55)); vU=ru; vS=ra.z; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(vW-cameraPosition),1.); }`;
export const shaftF = COMMON+`varying vec2 vU; varying float vS; varying vec3 vW; void main(){ if(vW.y<uClipY) discard; float by=bayer4(gl_FragCoord.xy), e=1.-vU.x*vU.x, du=texture2D(uNoise,vec2(vW.x+vW.z,vW.y*.6-uTime*.25)*.03+vS).r; float a=e*e*smoothstep(1.,.55,vU.y)*smoothstep(0.,.06,vU.y)*(.55+.9*du)*uLumI*smoothstep(.12,.35,uLum.y)*(1.-uOver)*(1.-uNight)*.15; a=floor(a*14.+by)/14.; if(a<=0.) discard; gl_FragColor=vec4(uLumC,a); }`;
// ЛЕПЕСТКИ (вид 0) и СВЕТЛЯЧКИ (вид 1): точки, которые живут в своём столбе воздуха
export const moteV = `attribute vec4 mk; uniform float uTime,uGust,uNight; varying float vK,vA,vR; void main(){ vec3 p=position; float t=uTime; vK=mk.x; vR=mk.w; if(mk.x<.5){ float f=fract(mk.y+t*(.05+.03*mk.w)); p.y+=mk.z*(1.-f)-.2; p.x+=sin(t*.9+mk.w*40.)*.9-(.5+uGust)*f*5.; p.z+=cos(t*.7+mk.w*60.)*1.1+f*2.; vA=smoothstep(0.,.08,f)*smoothstep(1.,.94,f); } else { p.x+=sin(t*.31+mk.w*50.)*2.6+sin(t*.83+mk.y*30.)*.7; p.z+=cos(t*.27+mk.y*47.)*2.6; p.y+=mk.z+sin(t*.6+mk.w*33.)*.5; vA=smoothstep(.15,.75,sin(t*(1.1+mk.y*.8)+mk.w*60.)*.5+.5)*uNight; } vec4 v=vec4(mat3(viewMatrix)*(p-cameraPosition),1.); gl_Position=projectionMatrix*v; float d=max(-v.z,1.); gl_PointSize=mk.x<.5?clamp(95./d,1.,3.5):clamp(420./d,3.,13.); if(d>190.) vA=0.; }`;
export const moteF = COMMON+`varying float vK,vA,vR; void main(){ float by=bayer4(gl_FragCoord.xy); if(vK<.5){ if(vA<by) discard; gl_FragColor=vec4(mix(vec3(.96,.78,.85),vec3(.99,.94,.95),vR)*(uSky*.95+uSunCol*.7),.9); } else { vec2 q=gl_PointCoord-.5; float d=length(q)*2., a=(step(d,.30)+.45*pow(max(1.-d,0.),2.))*vA; if(a<.02) discard; gl_FragColor=vec4(mix(vec3(.75,1.,.35),vec3(1.,1.,.7),step(d,.3)),a); } }`;
// МОРЕ ОБЛАКОВ: волнистый слой под хребтом. Три оболочки, верхние прорежены точками, поэтому край у склонов мягкий
export const seaV = `attribute float sh; uniform vec4 uCs; uniform float uTime; uniform sampler2D uNoise; varying vec3 vW,vN; varying float vS,vH; float hC(vec2 p){ vec2 q=p-vec2(uTime*1.3,uTime*.5); float a=texture2D(uNoise,q*.0011).r, b=texture2D(uNoise,q*.0042+.3).g, c=texture2D(uNoise,q*.013+uTime*.0015).r; return (a-.5)*46.+(abs(b-.5)*-2.+.35)*20.+(abs(c-.5)*-2.+.3)*7.; }
void main(){ vec2 p=position.xz+uCs.xz; float h=hC(p), hx=hC(p+vec2(6.,0.)), hz=hC(p+vec2(0.,6.)); vN=normalize(vec3(h-hx,3.6,h-hz)); vS=sh; vH=h; vW=vec3(p.x,uCs.y+h+(sh-1.)*1.5,p.y); gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(vW-cameraPosition),1.); }`;
export const seaF = COMMON+`uniform vec4 uCs,uCe; varying vec3 vW,vN; varying float vS,vH; void main(){ float by=bayer4(gl_FragCoord.xy), n1=texture2D(uNoise,vW.xz*.03-uTime*.004).g; float a=(vS<.5?1.:vS<1.5?.66:.33)+(n1-.5)*.7*step(.5,vS); a*=smoothstep(uCe.y+60.,uCe.y-20.,abs(vW.x-uCe.x)); if(a<by) discard; vec3 n=normalize(vN+vec3(n1-.5,0.,texture2D(uNoise,vW.xz*.05).r-.5)*.6); float l=max(dot(n,uSun),0.), f=floor(smoothstep(.15,.95,l+.25*(n1-.5))*5.+by)/5.; vec3 c=mix(uSky*.66+uFog*.14,uSky*.55+uSunCol*.72+.05,clamp(f,0.,1.)); c*=mix(1.04,.74,smoothstep(5.,-13.,vH)); float bk=pow(max(dot(normalize(vW-uCam),uLum),0.),6.)*uLumI; c+=uLumC*bk*.22; gl_FragColor=vec4(fogged(min(c,vec3(1.02)),vW),0.); }`;
// ФЛАЖКИ на верёвке: треплются на ветру
export const flagV = `attribute vec4 fd; attribute vec2 fu; uniform float uTime,uGust; varying vec3 vW,vC,vN; void main(){ float s=fd.w*6.283, w=sin(uTime*(4.+fd.w*2.)+s+position.x*.4), l=fu.y*(.35+.4*min(uGust,2.))*(.6+.4*w); vec3 a=vec3(fd.x,0.,fd.y), b=normalize(vec3(-fd.y,0.,fd.x)); vec3 p=position+a*(fu.x*.25)+b*l*.52+vec3(0.,-fu.y*.5*(1.-.45*min(l*l*2.,.8)),0.); p+=b*.06*sin(uTime*7.+fu.x*3.+s)*fu.y; vN=normalize(b+vec3(0.,.5,0.)+a*w*.4); int k=int(fd.z+.5); vC=k==0?vec3(.31,.52,.78):k==1?vec3(.95,.94,.90):k==2?vec3(.85,.28,.24):k==3?vec3(.31,.60,.35):vec3(.91,.75,.29); vW=p; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(p-cameraPosition),1.); }`;
export const flagF = COMMON+`varying vec3 vW,vC,vN; void main(){ if(vW.y<uClipY) discard; vec3 n=normalize(vN); if(!gl_FrontFacing) n.xz=-n.xz; gl_FragColor=vec4(fogged(shade(vC,n,vW,0.),vW),.12); }`;

// линза tilt-shift: полоса вдоль поезда резкая, дальше картинка размывается и собирается из точек. uTs: точка на оси (0..1), угол, полуширина; uTk: сила
export const tiltV = `varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }`;
export const tiltF = `uniform sampler2D tC; uniform vec2 uPx; uniform vec4 uTs; uniform float uTk,uAsp; varying vec2 v;
float by(vec2 p){ p=mod(floor(p),4.); vec2 a=mod(p,2.), b=floor(p/2.); float A=a.x<.5?(a.y<.5?0.:3.):(a.y<.5?2.:1.), B=b.x<.5?(b.y<.5?0.:3.):(b.y<.5?2.:1.); return (A*4.+B+.5)/16.; }
void main(){ vec2 px=floor(v/uPx), t=(px+.5)*uPx, d=(t-uTs.xy)*vec2(uAsp,1.); vec4 s=texture2D(tC,t); float o=by(px);
  float q=abs(d.y*cos(uTs.z)-d.x*sin(uTs.z)), b=smoothstep(uTs.w,uTs.w+.40,q)*(.35+.65*uTk);
  float lv=floor(b*6.+o); if(lv<.5){ gl_FragColor=s; return; } /* граница резкости рассыпана на точки */
  float R=lv/6.*(4.+12.*uTk)/560./uPx.y; vec3 c=vec3(0.); float W=0.;
  for(int i=0;i<28;i++){ float k=float(i)+.5; vec3 e=texture2D(tC,clamp(t+vec2(cos(k*2.39996),sin(k*2.39996))*sqrt(k/28.)*R*uPx,uPx*.5,1.-uPx*.5)).rgb; float l=dot(e,vec3(.3,.59,.11)), w=1.+5.*l*l*l*l; c+=e*w; W+=w; } c/=W; /* светлое расплывается кружком, как в настоящем объективе */
  float g=dot(c,vec3(.3,.59,.11)); c=mix(vec3(g),c,1.+.18*b); float N=mix(20.,9.,b); gl_FragColor=vec4(floor(clamp(c,0.,1.)*N+o)/N,1.); }`;

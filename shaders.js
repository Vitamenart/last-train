// Общий свет, тени облаков и туман для всех материалов.
// ВСЕ точки считаются от камеры (X-cameraPosition), а не от начала мира: до него сотня километров, и из-за округления окна и снег мерцали
export const COMMON = `
uniform float uTime,uCloud,uWet,uPud,uSnow,uNight,uFogK,uCamD,uFlash,uFlood,uDream,uClipY,uOver; uniform vec3 uTop,uSun,uSunCol,uSky,uGnd,uFog,uCam,uLamp,uLampDir; uniform vec2 uCloudOff,uEdge; uniform vec3 uCars[5],uCarD[5],uBeam,uBeamD; uniform vec3 uLum,uLumC; uniform float uLumI,uLow,uMist,uMurk,uPour,uHaunt; uniform vec4 uBolt; uniform sampler2D uNoise,uBrush,uSM; uniform mat4 uSMat;
float cloudShade(vec3 w){ // крупные пятна, сотни метров: чем облачнее, тем больше земли в тени; край рваный, но мягкий
  float c=texture2D(uNoise,w.xz*.0017+uCloudOff).r*.8+texture2D(uNoise,w.xz*.0075+uCloudOff*3.6).g*.2, a=mix(.60,.48,uCloud); return 1.-smoothstep(.05,.45,uCloud)*.92*smoothstep(a,a+.055,c); }
float bayer4(vec2 p){ p=mod(floor(p),4.); vec2 a=mod(p,2.), b=floor(p/2.); float A=a.x<.5?(a.y<.5?0.:3.):(a.y<.5?2.:1.), B=b.x<.5?(b.y<.5?0.:3.):(b.y<.5?2.:1.); return (A*4.+B+.5)/16.; }
// брызги ливня на земле и крышах
float splat(vec3 w,float up){ if(uPour<.02||up<.6) return 0.; vec2 q=w.xz/.4, id=floor(q), o=abs(fract(q)-.5); float ph=fract(sin(dot(id,vec2(12.9898,78.233)))*43758.5453), t=floor(uTime*8.+ph*8.), r=fract(sin(dot(id+t*1.7,vec2(39.346,11.135)))*24634.6345); return step(max(o.x,o.y),.24)*step(1.-.16*uPour,r)*smoothstep(150.,60.,distance(w,uCam)); }
// точечная прозрачность: всё, что закрывает поезд, плавно редеет точками вокруг него
float seeThrough(vec3 w){ vec3 a=(viewMatrix*vec4(w,1.)).xyz; float o=1.; for(int i=0;i<5;i++){ vec3 c=(viewMatrix*vec4(uCars[i],1.)).xyz; float r=length((a.xy/-a.z-c.xy/-c.z)*vec2(1.,1.15))*-c.z; o=min(o,max(smoothstep(4.5,17.,r),1.-smoothstep(1.5,7.,a.z-c.z))); }
  return min(o,smoothstep(uCamD*.2,uCamD*.42,-a.z)); }
// мелочь (трава, камни, кусты) не прячется, пропускаем её только у самого объектива
void lensFade(vec3 w){ if(smoothstep(2.5,8.,distance(w,uCam))<bayer4(gl_FragCoord.xy)) discard; }
void dotFade(vec3 w){ if(seeThrough(w)<bayer4(gl_FragCoord.xy)) discard; }
float dots(float v,float n){ return floor(v*n+bayer4(gl_FragCoord.xy))/n; } // ступени яркости, между которыми рассыпаны точки
float hash3(vec3 p){ p=fract(p*vec3(.1031,.1130,.1369)); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }
float sunShadow(vec3 w,vec3 n){ vec3 q=(uSMat*vec4(w+n*.16,1.)).xyz*.5+.5; vec2 e=abs(q.xy-.5); if(max(e.x,e.y)>.495) return 1.;
  float far=smoothstep(.24,.485,max(length(e),max(e.x,e.y))+(texture2D(uNoise,w.xz*.012).g-.5)*.08); // вдали тени постепенно тают, без черты
  return max(far,step(q.z-.0012,texture2D(uSM,q.xy).r)); }
vec3 warm(vec3 w,vec3 n,float glow){
  float g=glow; for(int i=0;i<5;i++){ vec3 q=(w-uCars[i])*vec3(1.,1.4,1.); g+=(i>1?.38:.75)*exp(-dot(q,q)*.022); }
  // окна вагонов: светлые прямоугольники на земле по обе стороны поезда
  float pw=0.; for(int i=2;i<4;i++){ vec3 q=w-uCars[i]; float lx=dot(q.xz,uCarD[i].xy), lz=abs(dot(q.xz,vec2(-uCarD[i].y,uCarD[i].x)))-1.5; if(lz>.15&&lz<5.4&&q.y<.9&&abs(lx)<9.){ float x=lx/(1.+lz*.05), f=abs(fract(x/1.3+.5)-.5)*1.3; pw+=(1.-smoothstep(.36-lz*.05,.46+lz*.05,f))*step(abs(x),4.5)*smoothstep(.15,.9,lz)*pow(smoothstep(5.4,.6,lz),1.3); } }
  pw=dots(min(pw,1.),4.);
  // луч маяка скользит по воде и берегу
  vec3 bv=w-uBeam; float bl=length(bv.xz), bs=smoothstep(.978,.995,dot(bv.xz/max(bl,.1),uBeamD.xz))*smoothstep(230.,30.,bl);
  vec3 v=w-uLamp; float d=length(v), c=dot(v/d,uLampDir); float s=smoothstep(.80,.985,c)*pow(smoothstep(85.,4.,d),1.3); s=dots(s,5.);
  g=dots(1.-exp(-g*.85),7.); return (g*vec3(.92,.46,.16)+(s+dots(bs,5.)*.9)*vec3(.8,.68,.42))*uNight+pw*vec3(.58,.35,.13)*min(1.,uNight*1.7); }
// снег на ветках: вблизи чёткие пятна, вдали мягче, чтобы мелкие белые точки не рябили на ходу
float snowOn(float q,vec3 w){ float t=1.25-uSnow*.55, f=smoothstep(45.,150.,distance(w,uCam)); return mix(step(t,q),smoothstep(t-.5,t+.35,q),f*.75)*step(.05,uSnow); }
vec3 gS=vec3(0.); // у листвы и хвои тень берётся одна на весь комок, иначе снег на ветках мигает
vec3 shade(vec3 a,vec3 n,vec3 w,float glow){
  float nl=dot(n,uSun), d=smoothstep(-.1,.85,nl);
  float lit=d*min(cloudShade(w),mix(.08,1.,sunShadow(w+gS,n))); lit=clamp(floor(lit*4.+.5+(bayer4(gl_FragCoord.xy)-.5)*.5)/4.,0.,1.);
  vec3 L=mix(uGnd,uSky,floor((n.y*.5+.5)*3.+.5)/3.)+uSunCol*lit; if(uFlash>.004){ float bl=uBolt.w>.5?max(0.,dot(n,normalize(uBolt.xyz-w)))*1.5+.12:.8; L+=uFlash*bl*vec3(.72,.80,1.15); }
  vec3 W=warm(w,n,glow); float dk=1.-.2*uNight*smoothstep(.55,.95,a.g); return a*dk*(L+W*1.25); }
// отблеск солнца или луны на поверхности: gloss острота, amt сила
float glint(vec3 w,vec3 n,float gloss,float amt){ float s=pow(max(dot(n,normalize(normalize(uCam-w)+uLum)),0.),gloss)*amt*uLumI*cloudShade(w)*sunShadow(w,n); return clamp(floor(s*5.+bayer4(gl_FragCoord.xy))/5.,0.,1.); }
float gMist=1.; // где низкий туман закрыл предмет, там не нужен и контур
vec3 flashAt(vec3 d){ if(uFlash<.004) return vec3(0.); float ba=uBolt.w>.5?max(0.,dot(normalize(d.xz+1e-4),normalize(uBolt.xz-uCam.xz))):.5; return uFlash*vec3(.72,.80,1.08)*(.10+.62*pow(ba,5.)*smoothstep(.75,.0,d.y)); }
vec3 fogged(vec3 c,vec3 w){ if(w.y<uClipY) discard; float d=max(0.,distance(w,uCam)-uCamD*.75); float f=1.-exp(-pow(d*uFogK,1.7)); f=max(f,(1.-exp(-d*uFogK*2.2))*smoothstep(12.,-6.,w.y)*.55); f=floor(clamp(f,0.,1.)*24.+.5+(bayer4(gl_FragCoord.xy)-.5))/24.; 
  // низкий туман стелется у земли, макушки и крыши торчат над ним
  if(uMist>.01){ float base=uCars[1].y-2., nn=texture2D(uNoise,w.xz*.006+uTime*.0022).r*.7+texture2D(uNoise,w.xz*.021-uTime*.003).g*.3; float m=uMist*smoothstep(8.+nn*9.,-3.,w.y-base)*(1.-exp(-max(0.,distance(w,uCam)-uCamD*mix(.55,.35,uHaunt))*mix(.028,.045,uHaunt)))*smoothstep(mix(.28,.12,uHaunt),mix(.58,.46,uHaunt),nn+.12); f=max(f,floor(m*.93*12.+.5+(bayer4(gl_FragCoord.xy)-.5)*.9)/12.); gMist=1.-smoothstep(.12,.55,m); }
  // край построенного мира: сначала всё уходит в дымку, потом растворяется точками в небе
  float e=max(max(w.x-uEdge.y,uEdge.x-w.x),abs(w.z-uCam.z)-590.); f=max(f,smoothstep(-170.,-60.,e)); if(smoothstep(-60.,-4.,e)>bayer4(gl_FragCoord.xy)+.02) discard; return mix(c,uFog+flashAt(normalize(w-uCam)),min(f,1.)); }
`;
export const terrainV = `
attribute vec3 cA,cB,cC,cR; attribute vec4 misc; attribute vec2 tY; varying float vS; varying vec3 vA,vB,vC,vR,vW,vN; varying vec4 vM; varying float vT;
void main(){ vA=cA;vB=cB;vC=cC;vR=cR;vM=misc;vN=normal;vT=tY.x;vS=tY.y;vW=position; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(position-cameraPosition),1.); }`;
export const terrainF = COMMON+`
varying vec3 vA,vB,vC,vR,vW,vN; varying vec4 vM; varying float vT,vS;
float relief(vec2 p){ vec2 v=texture2D(uNoise,p*.0085).rg; return abs(v.r-.5)*2.+(abs(v.g-.5)*2.)*.45; }
void main(){ vec3 n=normalize(vN);
  // мелкий рельеф склонов: гребни и ложбины, которых нет в сетке земли, видны по свету и снегу
  // проекция одна на весь мир: если крутить её за наклоном склона, вдали от начала карты рисунок закручивается в разводы
  { float sl=smoothstep(.96,.8,n.y); vec2 p=vW.xz+vW.y*vec2(.6,-.8); float r0=relief(p), rx=relief(p+vec2(1.6,0.))-r0, rz=relief(p+vec2(0.,1.6))-r0; n=normalize(n-sl*2.1*vec3(rx,(.6*rx-.8*rz)*.7,rz)); }
  vec2 t=floor(vW.xz/.15)*.15, tb=floor(vW.xz/.3)*.3; float h=hash3(vec3(t,1.)*2.381), hb=hash3(vec3(tb,2.)), ed=(bayer4(gl_FragCoord.xy)-.5)*.65+(h-.5)*.35; // ed: точки на границах, размером с пиксель картинки
  float m=texture2D(uNoise,t*.011).r+(h-.5)*.07, k=texture2D(uNoise,t*.026).g+(h-.5)*.1;
  vec3 c=mix(vA,vB,step(.5,m)); c=mix(c,mix(vA,vB,.5),step(abs(m-.5),.025)); c=mix(c,vC,step(.57,k)); c*=.95+.09*hb; c*=1.-.13*step(.93,h)+.1*step(h,.05);
  // скалы: зерно того же размера, что у травы. Рисунок берётся в плоскости стены, иначе на обрыве он вытягивается в полосы
  float rk=step(n.y+ed*.13,.77); vec2 q=abs(n.x)>abs(n.z)?vW.zy:vW.xy, qt=floor(q/.15)*.15; float hr=hash3(vec3(qt*2.381,5.)), h2=hash3(vec3(qt*1.733,8.)); vec2 qj=q+(vec2(hr,h2)-.5)*vec2(1.1,.3);
  float g1=texture2D(uNoise,qj*vec2(.019,.047)).r, g2=texture2D(uNoise,qj*vec2(.05,.09)+.37).g, mr=texture2D(uNoise,qj*.011).r+(hr-.5)*.07; vec3 rc=vR*(.93+.13*hr); rc*=1.-.10*step(.56,g1)+.09*step(g1,.43); rc*=1.-.12*step(.60,g2)+.08*step(g2,.38);
  float cr=abs(texture2D(uNoise,qj*vec2(.013,.034)+.7).g-.5); rc*=1.-.22*step(cr,.012+.010*hr); // тонкие трещины
  // большие наклонные пласты, тёмные промоины сверху вниз, пятна мха и светлые осыпи на пологом
  float eb=ed*.09, ba=texture2D(uNoise,vec2((q.x+(hr-.5)*5.)*.0015,(q.y+q.x*.22)*.021)).r+eb, gu=texture2D(uNoise,vec2(q.x*.021+ba*.05,(q.y+(h2-.5)*3.2)*.0024)).g+eb; rc*=.88+.10*step(.44,ba)+.11*step(.55,ba); rc=mix(rc,rc*vec3(1.1,1.,.88),step(.6,ba)); rc*=1.-.19*step(.58,gu)+.08*step(gu,.36);
  float sl=n.y+ed*.1; rc=mix(rc,mix(vR*(.90+.22*hr),vC,.25),step(.63,sl)); rc=mix(rc,vC*(.80+.12*hr),step(.55,mr)*step(.5,sl)*step(vW.y-vT,46.+k*30.)*.8); c=mix(c,rc,rk);
  float up=vW.y-vT, sn=vM.x*(.80+smoothstep(6.,42.,up))+(m-.5)*1.2; float cover=max(step(.62,sn),step(vM.x>.02?41.+(m-.5)*50.:74.,up)); cover=max(cover,step(h*.9+.06,uSnow)); cover*=step(.6+ed*.17,n.y); c=mix(c,vec3(.84,.88,.97)*(.96+.05*hb),cover);
  // дорога у переезда
  if(vM.y<-.01){ float rd=9.*(1.+vM.y)+ed*.7; vec3 as=mix(vec3(.43,.42,.47),vec3(.60,.50,.40),step(.5,vR.r))*(.86+.2*hb+.08*h); if(rd<2.5) c=mix(rd<.24&&fract(vW.z/4.2)<.55?vec3(.92,.90,.82):as,vec3(.84,.88,.97),step(h*.9+.2,uSnow)*.8); else if(rd<3.4) c=mix(c,as*.86,step(.45,h)); }
  float ad=min(abs(vM.z),abs(vS)); if(vM.y>.5) c=vec3(.52,.53,.58)*(.9+.14*hb)*(1.-.2*step(.92,fract(vW.x/4.))); 
  else if((vM.y>=-.01||9.*(1.+vM.y)>2.7)&&ad+ed*1.1<2.7&&abs(up+.35)<.9) c=mix(vec3(.44,.39,.40)*(.78+.42*h),c,.35*uSnow);
  float wet=max(uWet,uPud*.6); c*=1.-.24*wet; vec3 o=shade(c,n,vW,vM.w);
  // мокрая земля: лужи с небом; низкое солнце золотит землю, снег искрится
  float flat1=smoothstep(.965,.99,n.y), pud=flat1*step(1.06-uPud*.385,texture2D(uNoise,t*.034+.3).r+.25*texture2D(uNoise,t*.13).g+(h-.5)*.03); vec3 vv=normalize(uCam-vW); float fr=pow(1.-max(vv.y,0.),2.); o=mix(o,mix(uFog,uSky*1.2,.35)*(.62+.4*fr),pud*.62);
  o=mix(o,uLumC*1.12,max(glint(vW,mix(n,vec3(0.,1.,0.),pud),mix(22.,90.,pud),mix(.10+.30*uLow+.35*wet,1.6,pud)),0.)*(.55+.4*pud));
  float ice=cover*step(.988,hash3(vec3(t,floor(uTime*1.6+hb*7.)+2.)))*pow(max(dot(n,normalize(vv+uLum)),0.),5.)*uLumI; o+=uLumC*ice*.8; o+=(uSky*.5+.12)*splat(vW,n.y);
  o=fogged(o,vW); gl_FragColor=vec4(o,(1.)*gMist); }`;
export const plantV = `
attribute vec3 color; attribute vec4 k; attribute vec3 iP; attribute vec4 iS; attribute vec4 iC; uniform float uTime,uGust,uWind,uGale; uniform vec3 uCars[5],uCam; uniform float uImpD; varying float vLod,vSm; varying vec4 vS; varying vec3 vW,vN,vC; varying vec4 vK; varying float vGl;
void main(){ float r=iS.y*1.5708+iS.w, c=cos(r), s=sin(r); vec3 p=vec3(position.x*c+position.z*s,position.y,position.z*c-position.x*s)*iS.x; float far=1.; vSm=step(7.5,iS.y); if(iS.y>7.5){ float hr=fract(sin(iP.x*12.9898+iP.z*78.233)*43758.5453), D=125.+165.*hr; far=1.-smoothstep(D-34.,D,distance(iP.xz,uCars[1].xz)); p*=far; vLod=0.; } else { vLod=smoothstep(uImpD-16.,uImpD,distance(iP.xz,uCam.xz)); far=step(vLod,.999); p*=far; } vN=vec3(normal.x*c+normal.z*s,normal.y,normal.z*c-normal.x*s);
  vS=vec4(iP+p,k.z>.5&&(k.z<2.5||k.z>4.5)?max(abs(k.x),abs(k.y))*iS.x:0.);
vec3 p0=p;
#ifndef CALM
  p.xz+=vec2(1.,.6)*sin(uWind+iP.x*.3+iP.z*.2)*.0022*(1.+uGust*1.4)*p.y*p.y*iS.z;
  if(uGale>.01){ float b=uGale*(.55+.45*sin(uWind*.23+iP.x*.03+iP.z*.02))*min(p.y*p.y*.034,p.y*.42)*iS.z; p.xz+=vec2(-.94,.35)*b; p.y-=b*.25; }
#endif
  vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), up=normalize(mix(vec3(0.,1.,0.),vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]),k.z>2.5&&k.z<4.5?.25:.8));
  if(k.z>.5){ vec3 e=(rt*k.x+up*k.y)*iS.x*far; p+=e; p0+=e; } if(k.z>2.5&&k.z<3.5) p.xz+=vec2(.7,.4)*sin(uWind*1.35+iP.x+iP.z)*.05*(1.+uGust)*step(0.,k.y);
  vK=vec4(k.x==0.?0.:sign(k.x),k.y==0.?0.:sign(k.y),k.z,k.w+iS.w*7.); vW=iP+p; vC=color*iC.rgb; vGl=iC.a; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(iP-cameraPosition+p),1.);
  if(k.z<2.5||k.z>4.5){ vec4 g=projectionMatrix*vec4(mat3(viewMatrix)*(iP-cameraPosition+p0),1.); gl_Position.z=g.z/g.w*gl_Position.w; } } // ветер качает картинку, но не меняет, какая лапа впереди: иначе снег мигает
`;
// форма комка на сетке 8×8 пикселей
const CLUMP=`
float clump(out float h){ h=.5; if(vK.z<.5) return 1.; vec2 g=floor((vK.xy*.5+.5)*(vK.z>1.5&&vK.z<2.5?vec2(16.,13.):vK.z>3.5?vec2(6.):vK.z>2.5?vec2(13.,12.):vec2(15.,13.))); vec2 u=vK.xy; float v=floor(vK.w+.5); h=hash3(vec3(g,v)); 
  if(vK.z<1.5) return step(length((g+.5)/vec2(7.5,6.5)-1.),.72+.42*h);
  if(vK.z<2.5){ vec2 q=(g+.5)/vec2(8.,6.5)-1.; return step(abs(q.x)*(.75+.5*max(q.y+.2,0.))+max(-q.y*.5-.1+abs(q.x)*.25,0.),.62+.5*(h-.35))*step(q.y,.85-abs(q.x)*.8+h*.2); }
  if(vK.z<3.5){ float b=hash3(vec3(g.x,v,5.)); return step(.42,b)*step((g.y+.5)/12.,.35+.65*hash3(vec3(g.x,v,8.))); }
  if(vK.z<4.5) return step(length(u),1.05); return step(length(vec2(u.x,u.y*.9)),.7+.4*h); }`;
export const plantF = COMMON+`
varying vec3 vW,vN,vC; varying vec4 vK,vS; varying float vGl,vLod,vSm;`+CLUMP+`
void main(){ float h; if(vLod>bayer4(gl_FragCoord.xy)) discard; if(clump(h)<.5) discard; if(vSm>.5) lensFade(vW); else dotFade(vW); vec3 n=normalize(vN), c=vC;
  if(vK.z>.5&&vK.z<2.5){ c*=.84+.3*step(.5,h)*step(-.1,vK.y+h*.4)+.06*vK.y; c=mix(c,vec3(.86,.9,.98),snowOn(n.y*.75+h*.5,vW)); }
  else if(vK.z<.5){ float g=hash3(floor(vW*vec3(7.,3.2,7.))); c*=.84+.28*g; } else if(vK.z<3.5) c*=.72+.32*(vK.y*.5+.5);
  c*=1.-.15*uWet; if(vS.w>0.) gS=vS.xyz+uSun*vS.w*.9-vW; vec3 o=shade(c,n,vW,vGl); if(vK.z>.5){ float bk=pow(max(dot(normalize(vW-uCam),uLum),0.),5.)*uLumI*(.4+.6*uLow)*cloudShade(vW); o+=c*uLumC*floor(bk*4.+bayer4(gl_FragCoord.xy))/4.*.75; } o=fogged(o,vW); gl_FragColor=vec4(o,(vK.z>2.5&&vK.z<4.5?.2:.6)*gMist); }`;
// ДАЛЬНИЕ ДЕРЕВЬЯ. Модель один раз снята с 6 сторон и 2 высот в общую картинку; вдали рисуется плоская карточка
// с нужным ракурсом. Во второй картинке лежат нормали, поэтому свет, снег и время суток ложатся как на модель.
export const bakeF = `precision highp float; varying vec3 vW,vN,vC; varying vec4 vK; float hash3(vec3 p){ p=fract(p*vec3(.1031,.1130,.1369)); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }`+CLUMP+`
void main(){ float h; if(clump(h)<.5) discard; vec3 n=normalize(vN), c=vC; float leaf=step(.5,vK.z)*step(vK.z,2.5);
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
const IMPUV=`uniform sampler2D tImpC,tImpN; varying vec3 vT; varying vec2 vU; varying float vA,vE; vec2 impUv(float by){ float a=mod(floor(vA+.5+(by-.5)*.4)+12.,6.), e=step(.26+(by-.5)*.12,vE), n=vT.x+a+e*6.; return (vec2(mod(n,21.),floor(n/21.))+clamp(vU,.004,.996))/21.; }`;
export const impF = COMMON+IMPUV+`
varying vec3 vW,vC; varying vec2 vR; varying float vGl,vLod,vH;
void main(){ float by=bayer4(gl_FragCoord.xy); if(vLod<=by) discard; vec2 q=impUv(bayer4(gl_FragCoord.xy+vec2(1.,2.))); vec4 A=texture2D(tImpC,q); if(A.a<.5) discard; dotFade(vW); vec4 N=texture2D(tImpN,q); vec3 m=N.xyz*2.-1., n=normalize(vec3(m.x*vR.x+m.z*vR.y,m.y,m.z*vR.x-m.x*vR.y)), c=A.rgb/.75*vC;
  if(N.a>.03) c=mix(c,vec3(.86,.9,.98),snowOn(N.a*1.25,vW)); c*=1.-.15*uWet; vec3 o=shade(c,n,vW+uSun*vH,vGl);
  if(N.a>.03){ float bk=pow(max(dot(normalize(vW-uCam),uLum),0.),5.)*uLumI*(.4+.6*uLow)*cloudShade(vW); o+=c*uLumC*floor(bk*4.+by)/4.*.75; } o=fogged(o,vW); gl_FragColor=vec4(o,(.6)*gMist); }`;
export const impD = IMPUV+`void main(){ if(texture2D(tImpC,impUv(.5)).a<.5) discard; gl_FragColor=vec4(1.); }`;
export const plantD = `varying vec4 vK; float hash3(vec3 p){ p=fract(p*vec3(.1031,.1130,.1369)); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }`+CLUMP+`void main(){ float h; if(clump(h)<.5) discard; gl_FragColor=vec4(1.); }`;
export const depthF = `void main(){ gl_FragColor=vec4(1.); }`;
export const solidV = `
attribute vec3 color,ex; varying vec3 vW,vN,vC,vL,vM; varying float vE,vX,vS;
void main(){ vC=color; vE=ex.x; vX=ex.y; vS=ex.z; vL=position; vM=normal; vec4 w=modelMatrix*vec4(position,1.); vN=normalize(mat3(modelMatrix)*normal); vW=w.xyz; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(modelMatrix[3].xyz-cameraPosition+mat3(modelMatrix)*position),1.); }`;
// МИР В ОТРАЖЕНИИ: небо с облаками, дальние холмы, ближние деревья и земля у путей. Им блестят стёкла, краска и латунь поезда
const MIRROR=`uniform vec3 uRefG,uRefT; uniform float uRefD;
vec3 mirrorWorld(vec3 P0,vec3 r,vec3 n,float by){ float k=1./max(length(r.xz),.12), base=uCars[1].y-2.; vec3 c=mix(mix(uFog,uTop,.35),uTop*1.08,smoothstep(0.,.34,r.y));
  vec2 cu=r.xz/max(r.y+.18,.12)*.05+uCloudOff*2.; float cl=texture2D(uNoise,cu).r*.7+texture2D(uNoise,cu*3.1).g*.3; c=mix(c,uSky*.75+uSunCol*.45,step(by,smoothstep(.50,.64,cl+uCloud*.12))*.8);
  for(int i=0;i<2;i++){ float D=i==0?95.:24., K=float(i); vec3 P=P0+r*(D*k); float s=P.x*.9+P.z*.35, y=P.y-base, a=texture2D(uNoise,vec2(s*mix(.0016,.011,K),.31+K*.4)).r, b=texture2D(uNoise,vec2(s*mix(.009,.06,K),.77)).g, top=i==0?mix(8.,26.,a)+b*4.:mix(-2.5,8.5,uRefD)*(.35+a)+b*mix(1.,5.,uRefD)-.4;
    vec3 q=mix(i==0?mix(uRefG,uRefT,.5):uRefT*(.75+.6*b),uRefG,step(y,.4)); q=q*(uSky*.75+uSunCol*.55); c=mix(c,mix(q,uFog,i==0?.5:.12),step(y+(by-.5)*.5,top)); }
  return c; }
`;
export const solidF = COMMON+MIRROR+`
varying vec3 vW,vN,vC,vL,vM; varying float vE,vX,vS;
// пиксельные текстуры: доски, черепица, кирпич, каменные блоки
vec3 skin(vec3 c){ float X=vX<-.5?-vX-1.:vX; vec3 m=normalize(vM), t=abs(m.y)>.97?vec3(1.,0.,0.):normalize(cross(vec3(0.,1.,0.),m)), b=cross(m,t); vec2 u=vec2(dot(vL,t),dot(vL,b))+.01; vec2 p=floor(u/.085);
  float h=hash3(vec3(p,3.));
  if(X<.5) return c*(.94+.1*h);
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
void main(){
#ifdef FADE
  if(vX>-.5) dotFade(vW);
#endif
  vec3 n=normalize(vN), c=skin(vC); float h=hash3(floor(vL*8.)+5.);
  if(n.y>.4) c=mix(c,vec3(.86,.9,.98),step(h*.9+.06,uSnow)); c*=1.-.15*uWet;
  vec3 o=shade(c,n,vW,0.);
  if(vE<-.01){ // краска, сталь и латунь: пиксельная маска решает, где отполировано, а где потёрто
    vec3 v=normalize(uCam-vW), t=abs(n.y)>.9?vec3(1.,0.,0.):vec3(0.,1.,0.); float by=bayer4(gl_FragCoord.xy), nv=max(dot(n,v),0.); vec2 px=floor(vec2(vL.x+vL.z*.7,vL.y+vL.z*.7)/.07); float wear=texture2D(uNoise,px*.0061+.13).r*.6+texture2D(uNoise,px*.029).g*.4, m=smoothstep(.34,.60,wear)*.8+.2; m*=.72+.28*step(.22,hash3(vec3(px,7.))); m*=1.-.55*step(.86,texture2D(uNoise,vec2(px.x*.011,px.y*.0009+.6)).g+.25*(1.-smoothstep(1.2,1.9,vL.y)));
    float mx=max(vC.r,max(vC.g,vC.b)), mn=min(vC.r,min(vC.g,vC.b)), brass=step(.62,vC.r)*step(vC.b,vC.r*.55)*step(vC.r*.55,vC.g), steel=step(mx-mn,.09)*smoothstep(.35,.6,mx), met=max(brass,steel*.75);
    vec3 r=reflect(-v,n); r.y=r.y*.75+.14*(1.-abs(n.y)); r=normalize(r); vec3 e=mirrorWorld(vW,r,n,by); e=mix(e,e*vC*1.9,brass*.75); e*=mix(1.,.62,uNight);
    float lum=dot(e,vec3(.3,.5,.2)), f=(.13+.62*pow(1.-nv,3.))*mix(1.,2.3,met)*m*(1.+.5*uWet); f*=mix(.55,1.25,smoothstep(.2,.8,lum)); f=floor(clamp(f,0.,.78)*8.+by)/8.; o=mix(o,e,f);
    vec3 hv=normalize(v+uLum); float sp=dot(n,hv), cs=cloudShade(vW)*min(uLumI,1.); o+=-vE*uLumC*cs*m*(step(.968+.02*(by-.5),sp)*.75+step(.90+.05*(by-.5),sp)*.20)*(1.-.45*uNight); }
  if(vE>3.5){ float up=.72+.28*n.y+.12*abs(n.z); o=mix(vC*up*(uSky*.80+uSunCol*.24+.12),vC*up*vec3(1.42,1.10,.72)+vec3(.17,.10,.03),smoothstep(.12,.55,uNight)); }
  else if(vE>2.) o=mix(o,vC*1.35,.45+.55*uNight); else if(vE>.01) o=mix(o,vec3(1.18,.74,.32)*(.9+.2*h),smoothstep(.12,.5,uNight*vE));
  o+=(uSky*.5+.12)*splat(vW,n.y); o=fogged(o,vW); gl_FragColor=vec4(o,(vE>3.5?.12:1.)*gMist); }`;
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
void main(){ float r=length(vU); if(r>1.) discard; float w=vS*6.28+vA*(vS-.5)*2.2; mat2 M=mat2(cos(w),sin(w),-sin(w),cos(w)); vec2 q=M*vU; float n=nz(q), by=bayer4(gl_FragCoord.xy), nr=smoothstep(.25,.80,distance(vW,uCam)/uCamD); // дым между камерой и поездом редеет, чтобы поезд было видно
  float d=1.-r+(n-.5)*1.38-vA*vA*.35, al=smoothstep(.12,.58,d)*pow(1.-vA,.75)*.93*smoothstep(0.,.02,vA)*nr; al=floor(al*10.+by)/10.; if(al<=0.) discard;
  vec2 g=vec2(nz(q+vec2(.09,0.))-n,nz(q+vec2(0.,.09))-n)*M*3.6; vec3 N=normalize(vR*(vU.x-g.x)+vUp*(vU.y-g.y)+vF*sqrt(1.-r*r)*.72); float k=clamp(.47+.46*dot(N,normalize(uSun+vec3(0.,.55,0.)))+(n-.5)*.4,0.,1.); k=floor(k*9.+(by-.5)*.9+.5)/9.;
  vec3 c=mix(vec3(.55,.52,.68),vec3(.98,.97,1.),k)*mix(.74,1.,smoothstep(0.,.25,vA));
  vec3 L=mix(uGnd,uSky,.4+.6*k)*(1.+.45*uOver*(1.-uNight*.4))+uSunCol*k*min(1.,cloudShade(vW)+.25), o=c*L+c*warm(vW,N,0.)*.7; o=mix(o,c*mix(uTop*1.15,uSunCol*1.2,k),uDream*.55); o+=uLumC*pow(max(dot(normalize(vW-uCam),uLum),0.),8.)*uLumI*(1.-d*.6)*.5; o=fogged(o,vW); gl_FragColor=vec4(o,(al)*gMist); }`;
// вода: базовый уровень биома + потоп, который идёт следом за поездом
const SWELL=`
uniform float uGust; // волны океана: высота и наклон в точке
vec3 swell(vec2 p){ float t=uTime, a=dot(p,vec2(.24,.33))+t*1.05, b=dot(p,vec2(-.19,.43))+t*1.3+1.7, c=dot(p,vec2(.58,-.27))+t*1.75; return vec3(sin(a)*.5+sin(b)*.32+sin(c)*.18, cos(a)*.5*vec2(.24,.33)+cos(b)*.32*vec2(-.19,.43)+cos(c)*.18*vec2(.58,-.27)); }
float power(){ return .42+.2*min(uGust,3.); }`;
export const waterV = `
attribute vec4 wa; uniform float uTime,uFlood; varying vec3 vW; varying float vD,vGl,vSea,vL,vCalm;`+SWELL+`
void main(){ vec3 p=position; vCalm=step(5.,wa.w); float s=smoothstep(0.,95.,uFlood-p.x+10.*sin(p.z*.05+uTime*.15)+5.*sin(p.z*.13)); s*=1.-smoothstep(0.,9.,wa.z);
  float l=mix(wa.x,wa.z+4.5,s); vD=l-wa.y; vGl=wa.w-10.*vCalm; vL=wa.x; vSea=smoothstep(3.6,5.4,vD)*(1.-vCalm); p.y=l+swell(p.xz).x*power()*smoothstep(2.,6.,vD)*(1.-vCalm); vW=p; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(p-cameraPosition),1.); }`;
export const waterF = COMMON+SWELL+`
float lv0(float h,float b){ return h+(b-.5)*.18; }
uniform sampler2D tRefl; uniform mat4 uRMat; uniform float uRefl,uWake; varying vec3 vW; varying float vD,vGl,vSea,vL,vCalm;
void main(){ if(vD<-.6||length(vec2(dFdx(vL),dFdy(vL)))>.12*(length(dFdx(vW.xz))+length(dFdy(vW.xz)))) discard; vec2 p=floor(vW.xz/.14)*.14; float by=bayer4(gl_FragCoord.xy), b=texture2D(uBrush,p*vec2(.028,.05)+uTime*.006).r, m=texture2D(uNoise,p*.02-uTime*.004).r, m2=texture2D(uNoise,p*.05+uTime*.008).g;
  vec3 sw=swell(p+(m-.5)*9.); float far=smoothstep(330.,60.,distance(vW,uCam)), hgt=sw.x*vSea; vec2 gr=sw.yz*power()*vSea*(.35+.65*far);
  vec3 v=normalize(uCam-vW); vec3 n=normalize(vec3((m2-.5)*.25-gr.x*1.7,1.,(m-.5)*.4-gr.y*1.7)); float fr=pow(1.-max(dot(v,n),0.),2.2);
  vec3 c=mix(vec3(.34,.56,.54),vec3(.12,.27,.40),smoothstep(0.,4.5,vD)); c=mix(c,vec3(.20,.13,.36),uDream*.8); c=shade(c*(.92+.16*b),n,vW,vGl);
  // отражение: картинка мира, снятая из-под воды; волны сдвигают её полосами
  vec4 q=uRMat*vec4(vW.x,vW.y,vW.z,1.); vec2 uv=q.xy/q.w*.5+.5+vec2(gr.x*.05,(m-.5)*.03+(m2-.5)*.022+(b-.5)*.008+(gr.x+gr.y)*.10);
  vec3 rf=mix(mix(uFog,uSky*1.25,.4),texture2D(tRefl,clamp(uv,.002,.998)).rgb,uRefl); c=mix(c,rf,clamp(.2+.55*fr*(.85+.2*b)+uDream*.32+uRefl*.12,0.,.9));
  // длинные изогнутые струи: светлые и тёмные линии текут по воде, как в видео
  float near=smoothstep(300.,40.,distance(vW,uCam)), deep=smoothstep(.5,2.,vD); vec2 wp=p+vec2(sin(p.y*.07+uTime*.12),sin(p.x*.05-uTime*.1))*5.+gr*6.;
  float s1=texture2D(uNoise,wp*vec2(.0045,.0125)+vec2(uTime*.0035,0.)).r+hgt*.05, s2=texture2D(uNoise,wp*vec2(.0075,.019)-vec2(uTime*.005,.3)).g+hgt*.06; float l1=abs(fract(s1*7.)-.5), l2=abs(fract(s2*6.)-.5);
  vec3 hi=mix(rf,uSky+uSunCol*.7,.45)+.10; float brk=step(by,smoothstep(.40,.50,texture2D(uNoise,p*.03+uTime*.004).g)); c*=1.-.24*step(by,smoothstep(.425,.475,l1))*deep; c=mix(c,hi,step(by,smoothstep(.050+.02*vSea,.012,l1))*brk*near*deep*.75); c=mix(c,hi,step(by,smoothstep(.040,.006,l2))*step(.5,m2)*near*deep*.55); c*=1.-.16*step(by,smoothstep(-.22,-.40,lv0(hgt,b)))*near; c+=(uSky*.12+uSunCol*.10)*step(by,smoothstep(.24,.44,lv0(hgt,b)))*near;
  // круги на воде: появляются в случайных местах и расходятся
  for(int k=0;k<2;k++){ float K=float(k), sz=mix(15.,7.,K), T=uTime*mix(.30,.62,K); vec2 cp=vW.xz/sz+K*.37, id=floor(cp); float rr=hash3(vec3(id,3.+K)), ff=fract(T+rr), tn=floor(T+rr), on=step(k==0?.55:mix(.93,.25,uWet),hash3(vec3(id,tn+K*7.))); vec2 ce=.5+.22*(vec2(hash3(vec3(id,tn+1.)),hash3(vec3(id,tn+2.)))-.5); float dd=length(cp-id-ce)*sz, R=ff*sz*.36, wd=.16+distance(vW,uCam)*.0012; float ring=step(abs(dd-R),wd)+step(abs(dd-R*.62),wd*.8)*step(.25,ff); c=mix(c,hi+.08,min(ring,1.)*on*(1.-ff)*near*deep*.85); }
  // блики: вытянутые яркие мазки в сторону солнца
  vec2 vf=normalize(uCam.xz-vW.xz), sf=normalize(uLum.xz); float al=p.x+p.y*.25, ac=p.y; float gn=texture2D(uNoise,vec2(al*.020+uTime*.006,ac*.075+m*.08)).g*.65+texture2D(uNoise,vec2(al*.030-uTime*.01,ac*.10)).r*.35, to=smoothstep(-.2,1.,-dot(vf,sf)); float gls=step(by,smoothstep(.735,.785,gn+.12*to))*deep*(1.-uOver)*(1.-.75*uNight*(1.-uDream)); c=mix(c,vec3(1.,.95,.80),gls*.92); c=mix(c,vec3(1.,.82,.50),step(by,smoothstep(.715,.775,gn+.12*to))*(1.-gls)*deep*(1.-uOver)*.4*(1.-.75*uNight));
  float gp=pow(max(dot(reflect(-v,n),uLum),0.),mix(60.,16.,uLow))*uLumI*(1.-uDream*.5); c=mix(c,uLumC*1.12,step(by,smoothstep(.54,.66,gn*.55+gp*.62))*smoothstep(.02,.2,gp)*smoothstep(-.1,.8,vD)*.9);
  float cap=step(.66-.08*min(uGust,3.),hgt)*step(by,smoothstep(.47,.63,m2+(b-.5)*.5));
  // прибой: валы идут к берегу, перед самым берегом пена шире и рвётся кружевом
  float e=vD+(b-.5)*.55, f=smoothstep(.34,.16,e)*step(-.3,e), ph=vD*.42+uTime*.16+(m-.5)*1.5, w=fract(ph), nearS=smoothstep(4.6,.6,vD);
  float roll=step(w,.05+.13*nearS)*step(by,smoothstep(.28,.44,b+m2*.3)), lace=step(w,.18+.42*nearS)*step(by,smoothstep(.54,.66,texture2D(uBrush,p*.09+vec2(0.,uTime*.01)).r+nearS*.08)); f=max(f,max(roll,lace*.75)*step(.02,nearS)*smoothstep(4.6,3.4,vD)*(1.-vCalm));
  // след поезда в затопленной долине: пена у колёс и волны, которые расходятся в стороны
  if(uWake*vCalm>.01) for(int i=0;i<4;i++){ vec2 q3=vW.xz-uCars[i].xz; float la=dot(q3,uCarD[i].xy), lc=abs(dot(q3,vec2(-uCarD[i].y,uCarD[i].x))), in1=smoothstep(8.2,6.8,abs(la)); f=max(f,in1*uWake*step(by,smoothstep(2.9,1.7,lc+(b-.5)*1.6))); }
  // волна от носа паровоза: две косые гряды расходятся клином, внутри клина гребни ёлочкой. A метров позади носа, L в сторону от поезда
  if(uWake*vCalm>.01){ float A=-99.,L=99.,bl=1e5; for(int i=0;i<4;i++){ vec2 q3=vW.xz-uCars[i].xz; float la=dot(q3,uCarD[i].xy); if(abs(la)<bl){ bl=abs(la); A=uCarD[i].z-la; L=abs(dot(q3,vec2(-uCarD[i].y,uCarD[i].x))); } }
    float jg=(m-.5)*1.6+(b-.5)*.7, E=1.7+max(A,0.)*.36, fall=smoothstep(95.,18.,A)*uWake, ins=smoothstep(E+.3,E-.5,L+jg*.3)*smoothstep(0.,2.5,A);
    float cr=smoothstep(1.05+.012*A,.25,abs(L-E+jg*.35))*smoothstep(-.9,.4,A)*fall, back=smoothstep(1.6,.4,abs(L-E+1.9+jg*.3))*smoothstep(3.,7.,A)*fall;
    float ph=fract((A-L*1.25)/4.6+jg*.07), wd=mix(.17,.07,clamp(L/16.,0.,1.)), fe=smoothstep(wd+.05,wd*.35,abs(ph-.5))*ins*fall;
    c*=1.-.26*step(by,max(back,smoothstep(.26,.10,abs(ph-.80))*ins*fall)); c=mix(c,hi+.10,step(by,fe)*.85); f=max(f,step(by,cr));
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
attribute vec3 color; attribute vec4 i; uniform vec3 uB,uBd; uniform float uTime,uBank; varying vec3 vW,vC; varying float vU;
void main(){ float f=.5+.5*sin(uTime*.55+i.w*1.7), am=mix(.16,1.,smoothstep(.25,.6,f)), t=uTime*(6.6+.5*sin(i.w))+i.w*2.; vec3 p=position; float s=abs(p.z), g=sign(p.z), a=.10+sin(t)*.62*am, b2=a-.16+sin(t-1.15)*.55*am;
  if(s>.13){ float u=min(s,.55)-.13, o=max(s-.55,0.); p.y+=sin(a)*u+sin(b2)*o; p.z=g*(.13+cos(a)*u+cos(b2)*o); p.x-=.10*o*(1.-am); } p.y-=sin(t)*.07*am; vU=normal.y>.0?1.:0.;
  float c=cos(uBank*g*0.+uBank), q=sin(uBank); p=vec3(p.x,p.y*c-p.z*q,p.y*q+p.z*c)*1.2; vec3 sd=vec3(-uBd.z,0.,uBd.x); vW=uB+i.xyz+uBd*p.x+vec3(0.,p.y,0.)+sd*p.z; vW.y+=sin(uTime*.9+i.w*3.)*.5; vC=color; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(vW-cameraPosition),1.); }`;
export const birdF = COMMON+`uniform float uGull,uFade; varying vec3 vW,vC; varying float vU;
void main(){ if(uFade<bayer4(gl_FragCoord.xy)) discard; vec3 c=uGull>.5?mix(vec3(.95,.95,.97),vec3(.62,.66,.74),vC.r):mix(vec3(.38,.31,.29),vec3(.24,.20,.23),vC.r); c=mix(c,vec3(.13,.12,.17),vC.g); c=mix(c,vec3(.95,.66,.25),vC.b); if(!gl_FrontFacing) c*=.82; gl_FragColor=vec4(fogged(c*(uSky*.9+uSunCol*.65),vW),.3); }`;
export const skyV = `varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position*600.,1.); gl_Position.z=gl_Position.w*.9999999; }`;
export const skyF = COMMON+`
uniform vec3 uDa,uDb,uDc,uMoon,uBowD; uniform vec3 uSunP,uMoonP; uniform vec2 uPh; uniform float uAur,uBow,uStar,uCity,uPuffy,uMack,uShaft,uHill; uniform vec2 uZar; uniform vec4 uMet; uniform vec3 uMetV,uMetF,uMetA; varying vec3 vP;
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
  vec2 sg=vec2(floor(az*1500.),floor(d.y*240.)); float sr=hash3(vec3(sg,4.)), st=step(mix(.9975,.991,uStar),sr)*(.4+.6*fract(sr*577.+uTime*.25*step(.5,fract(sr*91.)))); c+=st*smoothstep(.3,.7,uNight+uDream)*clamp(uNight*(1.-uOver)+uDream*.35,0.,1.)*smoothstep(.06,.3,h)*vec3(.85,.88,1.);
  // луна с тёмной стороной и кратерами
  { float ma=acos(clamp(dot(d,uMoonP),-1.,1.)), mv=smoothstep(.18,.6,uNight)*(1.-uOver*.9)*(1.-uDream)*smoothstep(-.06,.03,uMoonP.y); c+=vec3(.55,.62,.95)*(exp(-ma*24.)*.34+exp(-ma*5.)*.10)*mv; if(ma<.023){ vec3 mr=normalize(cross(vec3(0.,1.,0.),uMoonP)), mu=cross(uMoonP,mr); vec2 p=vec2(dot(d,mr),dot(d,mu))/.021; if(dot(p,p)<1.){ float cr=texture2D(uNoise,p*.16+.4).r*.6+texture2D(uNoise,p*.38).g*.4, lit=step(uPh.x*sqrt(1.-p.y*p.y),p.x*uPh.y+(by-.5)*.10); c=mix(c,vec3(1.,.97,.88)*(1.-.12*step(.53,cr)-.08*step(.60,cr)),lit*mv); /* тёмная часть прозрачна: там видно небо */ } } }
  if(uStar>.01){ float T=uTime*.45, id=floor(T), f=fract(T); vec2 o=vec2(hash3(vec3(id,1.,2.))-.5,.25+.3*hash3(vec3(id,3.,2.))), a=vec2(fract(az-uTime*0.+o.x+.5)-.5,d.y-o.y), dir=normalize(vec2(.35,-1.)); float t=dot(a,dir), w=abs(a.x*dir.y-a.y*dir.x); c+=step(w,.0022)*step(t,f*.5)*smoothstep(f*.5-.12,f*.5,t)*step(f,.55)*uStar*vec3(1.,.95,.85); }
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
  if(uCity>.01){ float ca=abs(fract(az*1.+.5+.13)-.5), wd=smoothstep(.17,.03,min(ca,.5-ca)); for(int i=0;i<2;i++){ float I=float(i), x=az*mix(330.,230.,I)+I*7., ix=floor(x), hr=hash3(vec3(ix,I,5.)), hh=(.012+.050*hr*hr+.045*step(.93,hr))*wd*mix(1.,.72,I)*step(.16,hash3(vec3(ix,I,8.)))*uCity; if(d.y<hh+.006*wd&&d.y>-.01){ float an=step(.93,hr)*step(abs(fract(x)-.5),.05)*.018; if(d.y<hh+an){ c=mix(c,mix(mix(uFog,uDb,uDream),uTop*.8,max(.30+.22*I,smoothstep(0.,sw,h)+.18)*smoothstep(-.02,.03,d.y)),vis*.95); } } } }
  c=mix(c,mix(uFog,mix(uDb,uDa,.3),uDream),smoothstep(.004,-.03,d.y)); 
  c=mix(uFog,c,smoothstep(-.015,.05,d.y)*(1.-uMurk)); c+=flashAt(d); gl_FragColor=vec4(c,1.); /* ступени цвета делает только последний шаг, иначе две сетки точек дают полосы */ }`;
export const postV = `uniform sampler2D tZ; uniform vec4 uSunS,uHead,uLite; varying vec2 v; varying float vVis,vHead,vLite;
float seen(vec4 h,float pad){ float a=0.; if(h.z>.003) for(int i=0;i<9;i++){ float k=float(i), d=texture2D(tZ,clamp(h.xy+vec2(cos(k*2.4),sin(k*2.4)*1.6)*.006*sqrt(k/9.),.002,.998)).r; a+=step(h.w-pad,1400./(1400.-d*1399.)); } return a/9.; }
void main(){ v=uv; float a=0.; for(int i=0;i<13;i++){ float k=float(i), r=.017*sqrt(k/13.); vec2 p=uSunS.xy+vec2(cos(k*2.4),sin(k*2.4)*1.6)*r; a+=step(.9999,texture2D(tZ,clamp(p,.002,.998)).r); } vVis=a/13.; vHead=seen(uHead,1.2); vLite=seen(uLite,4.); gl_Position=vec4(position.xy,0.,1.); }`;
// последний шаг: тёмный контур в цвет предмета и ступени цвета
export const postF = `
uniform sampler2D tD,tZ,uNoise,tGlow,tHalo,tRay,tAO; uniform float uAO,uMist,uNight; uniform vec4 uWall; uniform float uTime; uniform vec3 uFog,uSky; uniform vec2 uPx; uniform float uFogK,uCamD,uAsp; uniform vec4 uSunS,uHead,uLite; uniform vec3 uSunK; varying vec2 v; varying float vVis,vHead,vLite;
float by(vec2 p){ p=mod(floor(p),4.); vec2 a=mod(p,2.), b=floor(p/2.); float A=a.x<.5?(a.y<.5?0.:3.):(a.y<.5?2.:1.), B=b.x<.5?(b.y<.5?0.:3.):(b.y<.5?2.:1.); return (A*4.+B+.5)/16.; }
float z(vec2 p){ float d=texture2D(tZ,p).r; return 1400./(1400.-d*1399.); }
void main(){ vec2 t=(floor(v/uPx)+.5)*uPx; vec4 s=texture2D(tD,t); vec3 c=s.rgb; float d=z(t);
  float l=z(t-vec2(uPx.x,0.)),r=z(t+vec2(uPx.x,0.)),b=z(t-vec2(0.,uPx.y)),u=z(t+vec2(0.,uPx.y));
  float e=max(max(l-d-max(d-r,0.)*2.,r-d-max(d-l,0.)*2.),max(b-d-max(d-u,0.)*2.,u-d-max(d-b,0.)*2.));
  float k=step((s.a>.8?.3:.8)+d*.0035,e)*smoothstep(260.,130.,d)*smoothstep(.62,.08,1.-exp(-pow(max(0.,d-uCamD*.75)*uFogK,1.7)))*smoothstep(.25,.7,s.a); c=mix(c,c*vec3(.40,.36,.47),k*.92);
  // мягкие тени в углах и под предметами
  if(uAO>.5){ vec2 h=uPx*1.; float o=(texture2D(tAO,t+vec2(-h.x,-h.y)).r+texture2D(tAO,t+vec2(h.x,-h.y)).r+texture2D(tAO,t+vec2(-h.x,h.y)).r+texture2D(tAO,t+h).r)*.25; float fg=smoothstep(.75,.1,1.-exp(-pow(max(0.,d-uCamD*.75)*uFogK,1.7))), lt=dot(c,vec3(.3,.59,.11)); c*=mix(vec3(1.),mix(vec3(.42,.40,.55),vec3(1.),o),fg*smoothstep(1.,.75,lt*(.4+uNight))*smoothstep(.03,.2,s.a)); }
  // стены ливня: полосы воды на разной глубине. Каждая проступает постепенно за своим расстоянием, поэтому у земли и холмов нет ровного края
  if(uWall.x>.01){ vec2 q=(v*2.-1.)*uWall.z*vec2(uAsp,1.); float az=uWall.y+atan(q.x), el=uWall.w+atan(q.y), w=0.; for(int i=0;i<3;i++){ float I=float(i), D=uCamD*(.55+.45*I)+18.+34.*I, x=az*(3.2+1.7*I)+el*.35+uTime*(.05-.012*I)+I*3.7; float n=texture2D(uNoise,vec2(x*.42,el*.10+uTime*(.42-.08*I))).r*.5+texture2D(uNoise,vec2(x*1.7,el*.22+uTime*(.95-.15*I))).g*.5; w+=smoothstep(.40,.74,n)*smoothstep(D*.7,D*1.7,d)*(.42-.07*I); } c=mix(c,uFog*1.10+uSky*.12,min(w,.75)*uWall.x); }
  if(uSunS.z>.003){ vec2 as=vec2(uAsp,1.), p=(t-.5)*as, S=(uSunS.xy-.5)*as, D=p-S; float dt=by(v/uPx), L=length(D), I=uSunS.z*vVis; vec3 K=uSunK, f=vec3(0.);
    // лучи между деревьями и домами
    float ray=texture2D(tRay,v+(dt-.5)*uPx*4.).r; f+=K*pow(ray,1.35)*(exp(-L*2.0)*.85+exp(-L*.8)*.16*uSunS.w)*uSunS.z*(.55+.45*uSunS.w)*(1.+.5*uMist)*(1.-.85*exp(-L*5.))*(d>1200.?.35:1.);
    f+=K*(exp(-L*9.)*.40+exp(-L*1.9)*.10)*I; float an=atan(D.y,D.x); f+=K*exp(-L*7.)*pow(abs(cos(an*4.+.4)),26.)*.55*I; f+=mix(K,vec3(.6,.75,1.),.5)*exp(-abs(D.y)*95.)*exp(-abs(D.x)*3.2)*.30*I;
    f+=vec3(1.,.55,.35)*smoothstep(.03,0.,abs(L-.47))*.05*I+vec3(.45,.9,.6)*smoothstep(.03,0.,abs(L-.45))*.05*I+vec3(.4,.55,1.)*smoothstep(.03,0.,abs(L-.43))*.05*I;
    for(int i=0;i<6;i++){ float k=i==0?-.32:i==1?.28:i==2?.52:i==3?.86:i==4?1.22:1.55, R=i==0?.035:i==1?.022:i==2?.060:i==3?.030:i==4?.105:.050; vec3 gc=i==0?vec3(1.,.7,.35):i==1?vec3(.5,1.,.7):i==2?vec3(.45,.65,1.):i==3?vec3(1.,.5,.6):i==4?vec3(.55,.9,.75):vec3(1.,.8,.4); vec2 q=abs(p+S*k); float hx=max(q.x*.866+q.y*.5,q.y); f+=gc*smoothstep(R,R*.90,hx)*(.35+.65*smoothstep(R*.3,R,hx))*.115*I; }
    c=min(c,vec3(1.)); c+=f*(1.-c*.45); }
  // фара смотрит прямо в камеру: засвет, звезда лучей, полоса и цветные блики напротив
  for(int H=0;H<2;H++){ vec4 hd=H==0?uHead:uLite; float hI=hd.z*(H==0?vHead:vLite); if(hI<.01) continue; vec2 as=vec2(uAsp,1.), p=(t-.5)*as, S=(hd.xy-.5)*as, D=p-S; float dt=by(v/uPx), L=length(D), an=atan(D.y,D.x); vec3 K=vec3(1.,.84,.55), f=K*(exp(-L*30.)*1.5+exp(-L*8.)*.55+exp(-L*2.2)*.20);
    f+=K*(exp(-L*6.)*pow(abs(cos(an*3.+.5)),40.)*.75+exp(-L*10.)*pow(abs(cos(an*7.+1.1)),18.)*.35); f+=vec3(1.,.90,.72)*exp(-abs(D.y)*120.)*exp(-abs(D.x)*2.4)*.55; f+=vec3(1.,.6,.3)*smoothstep(.016,0.,abs(L-.21))*.10;
    for(int i=0;i<5;i++){ float k=i==0?.45:i==1?.8:i==2?1.15:i==3?1.5:-.3, R=i==0?.02:i==1?.045:i==2?.028:i==3?.085:.03; vec3 gc=i==0?vec3(1.,.8,.4):i==1?vec3(.5,.9,.75):i==2?vec3(1.,.55,.4):i==3?vec3(.5,.65,1.):vec3(1.,.75,.45); vec2 q=abs(p+S*k); float hx=max(q.x*.866+q.y*.5,q.y); f+=gc*smoothstep(R,R*.9,hx)*(.35+.65*smoothstep(R*.3,R,hx))*.13; }
    f*=hI; c=min(c,vec3(1.)); c=min(c+f*(1.-c*.45),vec3(1.)); }
  // свечение вокруг ярких мест
  { vec3 G=(texture2D(tGlow,v).rgb*.85+texture2D(tHalo,v).rgb*1.3)*(1.+.7*uNight)*(uSunS.z>.003?1.-.8*vVis*exp(-length((v-uSunS.xy)*vec2(uAsp,1.))*3.):1.); c=min(c,vec3(1.)); c+=G*(1.-c*.55); c=min(c,vec3(1.)); }
  float g=dot(c,vec3(.3,.59,.11)); c=mix(vec3(g),c,1.12); c=mix(c,c*c*(3.-2.*c),.3); vec2 q=v-.5; c*=1.-dot(q,q)*.3;
  float N=26.; gl_FragColor=vec4(floor(clamp(c,0.,1.)*N+.5+(by(v/uPx)-.5))/N,1.); } // точки по всему кадру: без них вокруг солнца в тумане видны кольца`;

// водопад: uf.x метры поперёк струи, uf.y секунды падения (вода ускоряется, и полосы сами растягиваются книзу); kf: край, путь от начала, доля высоты, 1 у пены на воде
export const fallV = `attribute vec2 uf; attribute vec4 kf; varying vec2 vU; varying vec4 vK; varying vec3 vW,vN; void main(){ vU=uf; vK=kf; vN=normal; vW=position; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(position-cameraPosition),1.); }`;
export const fallF = COMMON+`varying vec2 vU; varying vec4 vK; varying vec3 vW,vN;
void main(){ float by=bayer4(gl_FragCoord.xy); vec3 n=normalize(vN), c; float a;
  if(vK.w>.5){ vec2 p=floor(vW.xz/.14)*.14; float m=texture2D(uNoise,p*.05+uTime*.01).r, m2=texture2D(uNoise,p*.14-uTime*.016).g, r=vK.x+(m-.5)*.5, w=fract(r*3.2-uTime*.42+m*.8); a=max(smoothstep(.62,.12,r),smoothstep(.55,.95,w)*smoothstep(1.02,.45,r)*.9)*smoothstep(.30,.52,m2+(1.-r)*.25); if(a<by) discard; c=vec3(.90,.96,1.); }
  else { float x=floor(vU.x/.15)*.15, t=floor((vU.y-uTime)*16.+.5)/16., s1=texture2D(uNoise,vec2(x*.035,t*.075)).r, s2=texture2D(uNoise,vec2(x*.13+.4,t*.17)).g, s3=texture2D(uNoise,vec2(x*.31,t*.31+.2)).r, s=.5+((s1-.5)*.42+(s2-.5)*.40+(s3-.5)*.30)*1.25+(by-.5)*.05;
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

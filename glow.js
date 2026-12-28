// СВЕЧЕНИЕ, ЛУЧИ СОЛНЦА И МЯГКИЕ ТЕНИ В УГЛАХ. Всё считается в маленьких картинках и складывается в последнем шаге (postF)
import * as THREE from './three.module.js';
const HEAD=`precision highp float; varying vec2 v; uniform sampler2D tD,tZ,tA,tB; uniform vec2 uPx,uStep; uniform float uNear,uNight,uK,uAsp,uTan,uMist; uniform vec4 uSunS;
float lum(vec3 c){ return dot(c,vec3(.3,.59,.11)); }
float z(vec2 p){ return 1400.*uNear/(1400.-texture2D(tZ,p).r*(1400.-uNear)); }
float by(vec2 p){ p=mod(floor(p),4.); vec2 a=mod(p,2.), b=floor(p/2.); float A=a.x<.5?(a.y<.5?0.:3.):(a.y<.5?2.:1.), B=b.x<.5?(b.y<.5?0.:3.):(b.y<.5?2.:1.); return (A*4.+B+.5)/16.; }
`;
const P={
  // уменьшенный кадр: в rgb только яркое, в a средняя яркость. Метка .03 в прозрачности кадра значит "светится само" (молния)
  bright:`void main(){ vec3 s=vec3(0.); float m=0., T=mix(.80,.56,uNight); for(int y=0;y<4;y++) for(int x=0;x<4;x++){ vec4 c=texture2D(tD,v+(vec2(float(x),float(y))-1.5)*uPx); float L=max(lum(c.rgb),max(c.r,max(c.g,c.b))*.82), own=step(abs(c.a-.03),.006); s+=c.rgb*max(smoothstep(T,T+.22,L)*(1.-own),own*.9); m+=lum(c.rgb); } gl_FragColor=vec4(min(s/16.,1.),m/16.); }`,
  wide:`void main(){ vec4 s=vec4(0.); for(int y=0;y<5;y++) for(int x=0;x<5;x++) s+=texture2D(tA,v+(vec2(float(x),float(y))-2.)*uStep); gl_FragColor=s/25.; }`,
  // светится только то, что ярче своего окружения: снег и небо целиком не засвечиваются
  blurX:`void main(){ vec3 s=vec3(0.); float w=0.; for(int i=-4;i<=4;i++){ float k=float(i), g=exp(-k*k/9.); vec2 q=v+vec2(k*uStep.x*1.7,0.); vec4 c=texture2D(tA,q); float a=texture2D(tB,q).a; s+=c.rgb*(1.-.85*smoothstep(.42,.72,a))*max(smoothstep(.03,.34,c.a-a+max(0.,lum(c.rgb)-a)*.6),smoothstep(.8,1.,min(c.r,c.b))*step(a,.9)*.5)*g; w+=g; } gl_FragColor=vec4(s/w,1.); }`,
  blurY:`void main(){ vec3 s=vec3(0.); float w=0.; for(int i=-4;i<=4;i++){ float k=float(i), g=exp(-k*k/9.); s+=texture2D(tA,v+vec2(0.,k*uStep.y*1.7)).rgb*g; w+=g; } gl_FragColor=vec4(s/w,1.); }`,
  halo:`void main(){ vec3 s=vec3(0.); float w=0.; for(int y=-3;y<=3;y++) for(int x=-3;x<=3;x++){ vec2 k=vec2(float(x),float(y)); float g=exp(-dot(k,k)/6.); s+=texture2D(tA,v+k*uStep*1.35).rgb*g; w+=g; } gl_FragColor=vec4(s/w,1.); }`,
  // лучи: идём от точки к солнцу и считаем, сколько по дороге открытого яркого неба
  rays:`void main(){ float r=0., W=0., j=by(gl_FragCoord.xy); if(uSunS.z>.003) for(int i=0;i<24;i++){ float k=(float(i)+j)/24., g=1.-k*.55; vec2 q=mix(v,uSunS.xy,k*.94); W+=g; if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){ float sky=step(1200.,z(q)); r+=g*sky*smoothstep(.30,.85,lum(texture2D(tD,q).rgb)); } } gl_FragColor=vec4(vec3(W>0.?r/W:0.),1.); }`,
  // тени в углах: насколько соседние точки загораживают эту. Далёкие предметы и небо не темнеют
  ao:`void main(){ float d=z(v); if(d>170.){ gl_FragColor=vec4(1.); return; } vec2 h=vec2(uTan*uAsp,uTan); vec3 p=vec3((v*2.-1.)*h*d,-d); vec2 e=uPx*1.5; float dl=z(v-vec2(e.x,0.)),dr=z(v+vec2(e.x,0.)),dd=z(v-vec2(0.,e.y)),du=z(v+vec2(0.,e.y));
   vec3 X=abs(dl-d)<abs(dr-d)?p-vec3(((v-vec2(e.x,0.))*2.-1.)*h*dl,-dl):vec3(((v+vec2(e.x,0.))*2.-1.)*h*dr,-dr)-p, Y=abs(dd-d)<abs(du-d)?p-vec3(((v-vec2(0.,e.y))*2.-1.)*h*dd,-dd):vec3(((v+vec2(0.,e.y))*2.-1.)*h*du,-du)-p; vec3 n=normalize(cross(X,Y));
   float R=1.7, o=0., j=by(gl_FragCoord.xy)*6.283; vec2 rs=clamp(R/(d*h*2.),uPx*3.,vec2(.09)); for(int i=0;i<10;i++){ float k=(float(i)+.6)/10.; vec2 q=v+vec2(cos(float(i)*2.4+j),sin(float(i)*2.4+j))*sqrt(k)*rs; float D=z(q); vec3 w=vec3((q*2.-1.)*h*D,-D)-p; float L=length(w); o+=max(0.,dot(w/max(L,.01),n)-.12-d*.0012)*smoothstep(R*2.2,R*.6,L); }
   gl_FragColor=vec4(vec3(1.-min(1.,o/10.*2.3)*smoothstep(170.,70.,d)),1.); }` };
export function createGlow({renderer,rt,pU,U,cam}){
  const T=(f=THREE.LinearFilter)=>new THREE.WebGLRenderTarget(4,4,{depthBuffer:false,stencilBuffer:false,minFilter:f,magFilter:f}), A=T(),B=T(),C=T(),D=T(),E=T(),R=T(),O=T(), scene=new THREE.Scene(), ortho=new THREE.Camera(), quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)); quad.frustumCulled=false; scene.add(quad);
  const u=value=>({value}), own={uPx:pU.uPx,tD:pU.tD,tZ:pU.tZ,uSunS:pU.uSunS,uAsp:pU.uAsp,uNear:pU.uNear,uNight:U.uNight,uMist:U.uMist,uTan:u(.3)}, M={}; for(const k in P) M[k]=new THREE.ShaderMaterial({uniforms:{...own,tA:u(null),tB:u(null),uStep:u(new THREE.Vector2())},vertexShader:'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',fragmentShader:HEAD+P[k],depthTest:false,depthWrite:false});
  const run=(k,to,a,b)=>{ const m=M[k]; m.uniforms.tA.value=a?.texture??null; m.uniforms.tB.value=b?.texture??null; if(a) m.uniforms.uStep.value.set(1/a.width,1/a.height); quad.material=m; renderer.setRenderTarget(to); renderer.render(scene,ortho); };
  Object.assign(pU,{tGlow:u(D.texture),tHalo:u(E.texture),tRay:u(R.texture),tAO:u(O.texture),uAO:u(1),uMist:U.uMist,uNight:U.uNight}); let on={ao:true};
  return { resize(w,h){ const q=k=>[Math.max(2,Math.ceil(w/k)),Math.max(2,Math.ceil(h/k))]; for(const t of [A,C,D,R]) t.setSize(...q(4)); for(const t of [B,E]) t.setSize(...q(16)); O.setSize(...q(2)); },
    quality(ao){ on.ao=ao; }, targets:[A,B,C,D,E,R,O],
    render(){ if(this.off) return; own.uTan.value=Math.tan(cam.fov*Math.PI/360); run('bright',A); run('wide',B,A); run('blurX',C,A,B); run('blurY',D,C); run('halo',E,D); if(on.ao) run('ao',O); pU.uAO.value=on.ao?1:0; } }; }

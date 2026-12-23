/* ===================== v10: the look — HDR light, living water, detailed ground, grass, real sky and space, reflections, shadows on phones ===================== */
/* ---- 0) one shared noise texture (tileable): R soft clouds, G cell edges, B fine grain, A dots ---- */
const NOIT=(()=>{const N=256,d=new Uint8Array(N*N*4),r=rng(90210);
  const lat=P=>{const a=new Float32Array(P*P);for(let i=0;i<a.length;i++)a[i]=r();return(x,y)=>{const fx=x*P/N,fy=y*P/N,x0=fx|0,y0=fy|0;let u=fx-x0,v=fy-y0;u=u*u*(3-2*u);v=v*v*(3-2*v);const x1=(x0+1)%P,y1=(y0+1)%P;return lerp(lerp(a[y0*P+x0],a[y0*P+x1],u),lerp(a[y1*P+x0],a[y1*P+x1],u),v)}};
  const A1=[lat(4),lat(8),lat(16),lat(32)],B1=[lat(32),lat(64),lat(128)],C=11,cs=N/C,cp=[];for(let i=0;i<C*C;i++)cp.push([.12+r()*.76,.12+r()*.76]);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=(y*N+x)*4,cx=(x/cs)|0,cy=(y/cs)|0;let f1=9,f2=9;
    for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const q=cp[((cy+j+C)%C)*C+(cx+i+C)%C],dx=cx+i+q[0]-x/cs,dy=cy+j+q[1]-y/cs,ds=dx*dx+dy*dy;if(ds<f1){f2=f1;f1=ds}else if(ds<f2)f2=ds}
    f1=Math.sqrt(f1);f2=Math.sqrt(f2);
    d[k]=255*clamp((A1[0](x,y)*.5+A1[1](x,y)*.27+A1[2](x,y)*.15+A1[3](x,y)*.08-.5)*1.5+.5,0,1);d[k+1]=255*clamp((f2-f1)*1.5,0,1);d[k+2]=255*(B1[0](x,y)*.45+B1[1](x,y)*.33+B1[2](x,y)*.22);d[k+3]=255*clamp(f1,0,1)}
  const t=new G.DataTexture(d,N,N,G.RGBAFormat);t.wrapS=t.wrapT=G.RepeatWrapping;t.magFilter=G.LinearFilter;t.minFilter=G.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=isMobile?2:4;t.needsUpdate=true;return t})();
const SAFEG=renderer.capabilities.isWebGL2?'#ifndef SFC\n#define SFC\nfloat sfK(float v){return (floatBitsToUint(v)&0x7f800000u)==0x7f800000u?0.:clamp(v,0.,24.);}\nvec4 sfC(vec4 c){return vec4(sfK(c.r),sfK(c.g),sfK(c.b),min(sfK(c.a),1.));}\n#endif\n':'#ifndef SFC\n#define SFC\nvec4 sfC(vec4 c){return clamp(c,0.,24.);}\n#endif\n';
const NZU={value:NOIT},DAYU={value:1},SUNU={value:new V3(1,0,0)},CAMR={value:0};
const GLT=SAFEG+'uniform sampler2D uNz;\nvec3 triW(vec3 n){vec3 w=n*n;w*=w;return w/max(w.x+w.y+w.z,1e-5);}\nvec4 tri(vec3 p,vec3 w,float s){return texture2D(uNz,p.yz*s)*w.x+texture2D(uNz,p.zx*s)*w.y+texture2D(uNz,p.xy*s)*w.z;}\n';

/* ---- 1) every lit surface gets a soft sky-coloured rim, so shapes read against the world ---- */
G.ShaderChunk.lights_fragment_end+='\n#if defined(STANDARD) && !defined(NO_RIM) && ( NUM_HEMI_LIGHTS > 0 )\n{float rk=1.-saturate(dot(geometry.normal,geometry.viewDir));rk=rk*rk*rk*(.35+.65*saturate(dot(geometry.normal,hemisphereLights[0].direction)*.5+.5));reflectedLight.indirectDiffuse+=(diffuseColor.rgb*.7+.3)*hemisphereLights[0].skyColor*rk*.62;}\n#endif\n';

/* every surface writes a finite, bounded colour: one bad pixel in an HDR buffer would spread through the bloom blur and black out the screen (seen on iPhone) */
const SAFE='float sfK(float v){return (floatBitsToUint(v)&0x7f800000u)==0x7f800000u?0.:clamp(v,0.,24.);}\nvec4 sfC(vec4 c){return vec4(sfK(c.r),sfK(c.g),sfK(c.b),min(sfK(c.a),1.));}\n';
const GL2=renderer.capabilities.isWebGL2,SAFEF=GL2?SAFE:'vec4 sfC(vec4 c){return clamp(c,0.,24.);}\n';
G.ShaderChunk.common+='\n#ifndef SFC\n#define SFC\n'+SAFEF+'#endif\n';G.ShaderChunk.dithering_fragment+='\ngl_FragColor=sfC(gl_FragColor);\n';
{const h=G.LuminosityHighPassShader;if(h&&!h.sf){h.sf=1;h.fragmentShader=h.fragmentShader.replace('void main()',SAFEF+'void main()').replace(/vec4 texel = texture2D\( tDiffuse, vUv \);/,'vec4 texel = min(sfC(texture2D( tDiffuse, vUv )),vec4(6.));')}}

/* ---- 2) HDR post: bright things really glow, highlights roll off instead of clipping, sun shafts, speed lines ---- */
let HDR=(()=>{try{if(!renderer.capabilities.isWebGL2)return false;const gl=renderer.getContext();if(!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))return false;
  const t=gl.createTexture(),f=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,4,4,0,gl.RGBA,gl.HALF_FLOAT,null);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
  const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,null);gl.deleteFramebuffer(f);gl.deleteTexture(t);renderer.resetState&&renderer.resetState();return ok}catch(e){return false}})();
Object.assign(GRADE.uniforms,{vig:{value:.34},sat:{value:1.1},expo:{value:1},asp:{value:1},sunP:{value:new V3(0,0,0)},sunC:{value:new G.Color('#fff2d6')},lift:{value:new G.Color(0,0,0)},spd:{value:0},tm:{value:0}});
GRADE.fragmentShader=`uniform sampler2D tDiffuse;uniform float vig,sat,warp,expo,asp,spd,tm;uniform vec3 sunP,sunC,lift;varying vec2 vUv;
${SAFEF}vec3 px(vec2 u){vec4 t=texture2D(tDiffuse,u);vec4 k=sfC(t);if(k.r+k.g+k.b<=0.)k=sfC(texture2D(tDiffuse,u+vec2(.003,.002)));return k.rgb;}
float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 c=vUv-.5;float d=length(c);vec3 col;
if(warp>.001){float a=warp*.025;col=vec3(px(vUv+c*a).r,px(vUv).g,px(vUv-c*a).b);}else col=px(vUv);
if(sunP.z>.004){vec2 st=(sunP.xy-vUv)/11.,q=vUv+st*hs(gl_FragCoord.xy);float ra=0.,w=1.;for(int i=0;i<10;i++){q+=st;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec3 s=sfC(texture2D(tDiffuse,q)).rgb;ra+=clamp(max(s.r,max(s.g,s.b))-1.02,0.,1.5)*w;}w*=.93;}
 vec2 p=c*vec2(asp,1.),sp=(sunP.xy-.5)*vec2(asp,1.);float ds=length(p-sp);col+=sunC*sunP.z*(ra*.045+exp(-ds*3.4)*.16);
 vec2 g1=p+sp*.42,g2=p+sp*.85,g3=p-sp*.35;col+=sunP.z*(vec3(.35,.7,1.)*smoothstep(.075,.06,length(g1))*.05+vec3(1.,.5,.8)*smoothstep(.13,.115,length(g2))*.035+vec3(1.,.85,.4)*smoothstep(.035,.02,length(g3))*.07);}
col*=expo;float l=dot(col,vec3(.2126,.7152,.0722));col=max(mix(vec3(l),col,sat),0.);
float m=max(col.r,max(col.g,col.b));if(m>.78){float t=.78+.22*(1.-exp(-(m-.78)/.22));vec3 hp=col*(t/m);col=mix(hp,vec3(t),clamp((m-1.1)*.32,0.,.75));}
col+=lift*(1.-col)*(1.-col);col=mix(col,col*col*(3.-2.*col),.16);
if(spd>.01){float an=atan(c.y,c.x)*26.;float s=hs(vec2(floor(an),floor(tm*18.)));float f=abs(fract(an)-.5);col+=vec3(1.)*step(.72,s)*smoothstep(.5,.1,f)*smoothstep(.34,.62,d)*spd*.15;}
col*=1.-vig*smoothstep(.42,.98,d);col+=(hs(gl_FragCoord.xy+tm)-.5)/220.;gl_FragColor=vec4(col,1.);}`;
setupPost=function(){if(!POST||composer)return;try{const pr=renderer.getPixelRatio(),rt=new G.WebGLRenderTarget(Math.max(2,innerWidth*pr|0),Math.max(2,innerHeight*pr|0),{minFilter:G.LinearFilter,magFilter:G.LinearFilter,format:G.RGBAFormat,type:HDR?G.HalfFloatType:G.UnsignedByteType});
  composer=new G.EffectComposer(renderer,rt);rPass=new G.RenderPass(scene,camera);composer.addPass(rPass);bloom=new G.UnrealBloomPass(new G.Vector2(256,256),.38,.55,HDR?1.02:.94);bloom.highPassUniforms.smoothWidth.value=HDR?.25:.02;
  if(HDR)[bloom.renderTargetBright,...bloom.renderTargetsHorizontal,...bloom.renderTargetsVertical].forEach(t=>t.texture.type=G.HalfFloatType);
  composer.addPass(bloom);grade=new G.ShaderPass(GRADE);composer.addPass(grade);fxaa=new G.ShaderPass(G.FXAAShader);composer.addPass(fxaa)}catch(e){console.warn('post',e);composer=null}};

/* ---- 3) sky: graded air, lit wisps of cloud, sunset warmth, and real space once you zoom out ---- */
const SKYF=GLT+`uniform vec3 tD,hD,tN,hN,sc,sun,up,gl;uniform float day,cl,t,sp;varying vec3 vP;
void main(){vec3 d=normalize(vP);float h=dot(d,up),s=max(dot(d,sun),0.),el=dot(up,sun);vec3 tp=mix(tN,tD,day),hr=mix(hN,hD,day);
vec3 col=mix(hr,tp,pow(smoothstep(-.42,.75,h),1.25));col+=hr*.12*exp(-abs(h+.3)*6.);
float dusk=exp(-el*el*11.)*(1.-cl*.7);col=mix(col,vec3(1.,.5,.27),dusk*exp(-max(h+.3,0.)*2.6)*(.16+.5*s*s));col=mix(col,vec3(.62,.3,.62),dusk*.22*smoothstep(.1,.7,h));
col=mix(col,hr*.8,smoothstep(-.35,-1.,h));
vec3 w=triW(d);vec4 a=tri(d+vec3(t*.0016,0.,t*.0011),w,.62),b=tri(d-vec3(0.,t*.0022,0.),w,1.9);
float n=smoothstep(.5,.86,a.r*.72+b.r*.34)*smoothstep(-.4,.05,h);vec3 cc=mix(hr*1.02+.05,vec3(1.),.45*day)+sc*pow(s,5.)*.35;col=mix(col,cc,n*(.62*day+.08)*(1.-cl*.5));
col=mix(col,vec3(dot(col,vec3(.3,.5,.2)))*.72+vec3(.03,.035,.045),cl*.5);
float nb=pow(smoothstep(.38,.95,a.r*.8+b.r*.25),2.);vec3 neb=mix(gl,vec3(.3,.4,1.),smoothstep(.35,.65,b.r))*nb*.34;col+=neb*(1.-day)*(1.-cl)*.7;
if(sp>.001){vec3 k=vec3(.016,.017,.05)+vec3(.05,.03,.1)*a.r+mix(neb,vec3(.25,.12,.5)*nb*.4,.6)*1.1+mix(gl,vec3(.6,.3,1.),.5)*pow(a.a*a.r,3.)*.35;col=mix(col,k,sp);}
col+=(1.-cl*.75)*sc*(smoothstep(.99935,.9997,s)*3.2+pow(s,900.)*1.2+pow(s,60.)*.26+pow(s,7.)*.12*day*(1.-sp));gl_FragColor=sfC(vec4(col*.96,1.));}`;
function skyUp(w){const m=w.sky.material,u=m.uniforms;u.uNz=NZU;u.t=w.seaT;u.sp={value:0};u.gl={value:new G.Color(w.C.glow).multiplyScalar(.8)};m.fragmentShader=SKYF;m.needsUpdate=true;
  // the planet's own air: brightest along the ground's edge, fading out into space, lit from the sun side
  w.atm.material.dispose();w.atm.material=new G.ShaderMaterial({side:G.BackSide,transparent:true,depthWrite:false,blending:G.AdditiveBlending,uniforms:{c:{value:new G.Color(w.C.skyD[0]).lerp(new G.Color(w.C.skyD[1]),.35)},o:{value:0},sun:SUNU},vertexShader:'varying vec3 vN,vP;void main(){vN=normalize(position);vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec3 c,sun;uniform float o;varying vec3 vN,vP;void main(){vec3 V=normalize(cameraPosition-vP);vec3 N=normalize(vN);float q=dot(N,V);vec3 L=N-V*q;L/=max(length(L),1e-3);float x=sqrt(max(0.,1.-q*q)),f=clamp((1.-x)/.33,0.,1.);f=f*(.35+.65*f);gl_FragColor=vec4(c*(.55+1.*smoothstep(-.6,.6,dot(L,sun))),f*o*1.15);}'});
  // planet hanging in the sky: banded, lit by the same sun, with its own thin air
  const gp=w.skyPlanet;if(gp){const b=gp.children[0],c=b.material.color.clone();b.geometry.computeBoundingSphere();b.material.dispose();const c2=c.clone().offsetHSL(.07,.08,.2),c3=c.clone().offsetHSL(-.06,.05,-.16);
    b.material=new G.ShaderMaterial({uniforms:{uNz:NZU,a:{value:c},b:{value:c2},c:{value:c3},sun:SUNU,hz:{value:new G.Color(w.C.skyD[1])},k:{value:0}},vertexShader:'varying vec3 vO,vN,vW;void main(){vO=normalize(position);vN=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);vW=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
      fragmentShader:GLT+'uniform vec3 a,b,c,sun,hz;uniform float k;varying vec3 vO,vN,vW;void main(){vec3 w=triW(vO);vec4 n=tri(vO,w,.5);float y=vO.y*5.+n.r*1.6;vec3 col=mix(a,b,smoothstep(.2,.8,sin(y)*.5+.5));col=mix(col,c,smoothstep(.5,.9,sin(y*2.3+n.b*3.)*.5+.5)*.55);float L=dot(vN,sun);col*=.1+1.05*smoothstep(-.18,.75,L);vec3 V=normalize(cameraPosition-vW);float f=pow(clamp(1.-dot(vN,V),0.,1.),2.6);col+=mix(b,vec3(1.),.4)*f*(.25+.75*smoothstep(-.3,.5,L));gl_FragColor=sfC(vec4(mix(col,hz,k),1.));}'});
    const rg=gp.children[1];if(rg){const g=rg.geometry.parameters,cc=rg.material.color.clone();rg.material.dispose();rg.material=new G.ShaderMaterial({transparent:true,depthWrite:false,side:G.DoubleSide,uniforms:{uNz:NZU,c:{value:cc},r:{value:new G.Vector2(g.innerRadius,g.outerRadius)}},vertexShader:'varying vec3 vO;void main(){vO=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'uniform sampler2D uNz;uniform vec3 c;uniform vec2 r;varying vec3 vO;void main(){float x=(length(vO.xy)-r.x)/(r.y-r.x);float n=texture2D(uNz,vec2(x*.7,.31)).b,m=texture2D(uNz,vec2(x*2.3,.77)).r;float a=smoothstep(0.,.06,x)*smoothstep(1.,.8,x)*(.25+.75*smoothstep(.3,.65,n))*(.5+.6*m);gl_FragColor=vec4(mix(c,vec3(1.),.35*m),a*.75);}'})}}
  // clouds: soft edges and a lit crown instead of hard discs
  if(w.cloudM&&w.clouds){const im=w.clouds.children[0],g0=im.geometry;im.geometry=ico(1,3);g0.dispose();im.castShadow=false;const cm=w.cloudM;cm.defines=Object.assign({},cm.defines,{NO_RIM:1});cm.depthWrite=false;
    cm.onBeforeCompile=s=>{s.uniforms.uNz=NZU;s.uniforms.uT=w.seaT;s.vertexShader='varying vec3 vCw;varying float vCy;uniform sampler2D uNz;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCy=position.y;\n#ifdef USE_INSTANCING\nvec3 ip=instanceMatrix[3].xyz;float cn=texture2D(uNz,position.xy*.35+ip.xy*.13).r+texture2D(uNz,position.zy*.35+ip.zx*.13).r;transformed*=.72+cn*.34;vCw=(instanceMatrix*vec4(transformed,1.)).xyz;\n#endif');
      s.fragmentShader='varying vec3 vCw;varying float vCy;\n'+s.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\nfloat ce=abs(dot(normalize(normal),normalize(vViewPosition)));float ca=smoothstep(.05,.95,ce);gl_FragColor.a*=ca*(1.6-.6*ca);gl_FragColor.rgb*=mix(.8,1.1,smoothstep(-.7,.7,vCy));')};cm.customProgramCacheKey=()=>'cloud10';cm.needsUpdate=true}}

/* ---- 4) ground: patches, strata, wet shores, caustics on the sea floor, and a signature for each world ---- */
const GND={
  verdant:'float dr=smoothstep(.52,.8,nA.r);diffuseColor.rgb*=mix(vec3(1.),vec3(1.2,1.08,.66),dr*.7);diffuseColor.rgb*=mix(vec3(1.),vec3(.72,.92,.86),smoothstep(.45,.2,nA.r)*.6);',
  dunes:'diffuseColor.rgb/=(.8+.4*nB.b);diffuseColor.rgb*=.94+.12*nB.b;float rp=sin(dot(vWp,vec3(3.1,5.3,2.2))+nA.r*26.+nB.r*2.5);diffuseColor.rgb*=1.+rp*.085*shk;diffuseColor.rgb*=mix(vec3(1.),vec3(1.06,.9,.78),smoothstep(.5,.8,nA.r)*.7);gl10=pow(nB.b*tri(vWp,gw,1.7).b*1.9,14.)*.5*shk;',
  candy:'float sw=sin(nA.r*24.+nB.r*2.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.95,.92)*.92,smoothstep(.1,.5,sw)*.3*shk);diffuseColor.rgb*=.93;gl10=pow(tri(vWp,gw,1.3).b*1.25,18.)*.35*shk;',
  frost:'diffuseColor.rgb*=mix(vec3(1.1,1.09,1.06),vec3(.82,.92,1.04),smoothstep(.4,.78,nA.r)*.8);float gs=tri(vWp,gw,1.9).b;gl10=smoothstep(.7,.82,gs)*smoothstep(.5,.7,tri(vWp,gw,.6).b)*1.1*shk;',
  void:'float ck=smoothstep(.16,.0,tri(vWp,gw,.075).g)*smoothstep(.36,.62,nA.r);em10=vec3(.52,.22,1.)*ck*(.55+.45*sin(uT*1.4+nA.r*18.))*1.5;diffuseColor.rgb*=1.5;',
  city:'\n#ifdef USE_UV\nvec2 gu=abs(fract(vUv*.5)-.5);vec2 gw2=fwidth(vUv*.5)*1.4+.012;float ln=max(smoothstep(gw2.x,0.,gu.x),smoothstep(gw2.y,0.,gu.y));float on=smoothstep(.5,.66,nA.r);float fl=pow(clamp(sin(uT*1.6+(vUv.x+vUv.y)*1.1)*.5+.5,0.,1.),6.);vec3 nc=mix(vec3(.25,.95,1.),vec3(1.,.35,.85),smoothstep(.35,.6,nA.b));em10=nc*ln*on*(.3+1.5*fl)*(1.-smoothstep(26.,70.,vCd10));\n#endif\n',
  ruin:'float cg=tri(vWp,gw,.085).g;float ck=smoothstep(.15,.0,cg)*smoothstep(.40,.62,nA.r);float ht=.6+.4*sin(uT*1.1+nA.r*22.);em10=mix(vec3(1.,.16,.02),vec3(1.,.62,.14),ck*ht)*ck*(.22+.5*ht)+vec3(1.,.25,.05)*exp(-max(sh,0.)*2.4)*.3;diffuseColor.rgb*=.92;',
  toy:'',isles:'diffuseColor.rgb*=mix(vec3(1.),vec3(1.12,1.1,.72),smoothstep(.5,.8,nA.r)*.6*shk);',home:'diffuseColor.rgb*=mix(vec3(1.),vec3(1.16,.92,1.1),smoothstep(.45,.8,nA.r));'};
function groundUp(w){const m=w.terr.material,b=w.b,id=GND[b.id]!==undefined?b.id:'verdant',lava=!!b.lava;m.defines=Object.assign({},m.defines,{NO_RIM:1});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uNz:NZU,uT:w.seaT,uSea:{value:w.T.seaR},uDay:DAYU});
    s.vertexShader='varying vec3 vWp;varying float vCd10;\n'+s.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\nvWp=position;vCd10=-mvPosition.z;');
    s.fragmentShader='varying vec3 vWp;varying float vCd10;uniform float uT,uSea,uDay;\n'+GLT+s.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
vec3 gn=normalize(vWp);vec3 gw=triW(gn);vec4 nA=tri(vWp,gw,.043),nB=tri(vWp,gw,.27);float sh=length(vWp)-uSea,shk=smoothstep(.1,.6,sh),gl10=0.;vec3 em10=vec3(0.);
diffuseColor.rgb*=(.78+.44*nA.r)*(.8+.4*nB.b);
${GND[id]}
float wet=smoothstep(.42,.0,sh+(nB.r-.5)*.25);${lava?'':'diffuseColor.rgb*=1.-.36*wet;'}`)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>\n${lava?'':'roughnessFactor=mix(roughnessFactor,.34,wet*step(0.,sh)*.8);'}`)
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\ntotalEmissiveRadiance+=em10+gl10*uDay*vec3(1.,.97,.9);${lava?'':`{float ca=min(tri(vWp+vec3(uT*.21,uT*.13,-uT*.17),gw,.105).g,tri(vWp*1.07-vec3(uT*.16,-uT*.2,uT*.11)+3.1,gw,.13).g);ca=pow(clamp(1.-ca,0.,1.),7.);totalEmissiveRadiance+=diffuseColor.rgb*vec3(.8,1.05,1.1)*ca*smoothstep(.0,-.5,sh)*exp(min(sh,0.)*.16)*(.25+1.1*uDay);}`}`)};
  m.customProgramCacheKey=()=>'gnd10'+id+(lava?'L':'')+(m.bumpMap?'b':'');m.needsUpdate=true}

/* ---- 5) water: true depth, foam that hugs the shore, sky reflection, sun glitter, ripples around Pip. Lava and neon seas flow and glow ---- */
const SEAV=`attribute float aDep;uniform float uT;varying vec3 vW;varying float vD;
#include <fog_pars_vertex>
void main(){vec3 nd=normalize(position);float wv=sin(position.x*.9+uT*1.3)+sin(position.y*1.1-uT*1.1)+sin(position.z*.8+uT*.9);float k=smoothstep(-.1,1.4,aDep);vec3 p=position+nd*wv*.07*k;vD=aDep+wv*.07*k;vW=p;vec4 mvPosition=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`;
const SEAF=GLT+`uniform float uT,uR,uDay,uFo;uniform vec3 uP,sea,shal,deep,tD,hD,tN,hN,sc,sun;varying vec3 vW;varying float vD;
#include <common>
#include <fog_pars_fragment>
void main(){vec3 N=normalize(vW),V=normalize(cameraPosition-vW);vec3 w=triW(N);
vec4 a=tri(vW+vec3(uT*.35,uT*.21,-uT*.28),w,.085),b=tri(vW-vec3(uT*.24,-uT*.3,uT*.2),w,.19);
float dl=smoothstep(-.25,.35,dot(N,sun));
#if MODE==0
float dist=length(cameraPosition-vW);float cal=1./(1.+dist*.035);
vec3 nn=normalize(N+((vec3(a.r,a.b,b.r)-.5)*.5+(vec3(b.b,b.r,a.b)-.5)*.42)*cal);
float dp=distance(vW,uP);float rip=uR*exp(-dp*.8)*sin(dp*7.5-uT*8.);nn=normalize(nn+(vW-uP)/max(dp,.05)*rip*.5);
if(!gl_FrontFacing){float up=pow(abs(dot(nn,V)),3.);vec3 c=mix(deep*.7,mix(shal,hD,.5)*1.15,up*uDay+.08);c+=vec3(.7,.95,1.)*pow(clamp(1.-min(a.g,b.g),0.,1.),8.)*.35*uDay;gl_FragColor=vec4(c,.82);
#include <fog_fragment>
return;}
float dep=max(vD,0.),k=1.-exp(-dep*.85),nv=max(dot(nn,V),0.),F=.03+.72*pow(max(1.-nv,0.),4.);
vec3 col=mix(shal,sea,smoothstep(0.,.55,k));col=mix(col,deep,smoothstep(.45,1.,k)*.8);col*=.34+.74*dl;col*=.9+.24*a.r;
col+=sea*.5*pow(max(dot(-V,sun),0.),3.)*dl*(1.-k*.5);
col+=vec3(.75,.95,1.)*smoothstep(.13,.0,b.g+(a.r-.35)*.5)*(.05+.13*dl);
vec3 R=reflect(-V,nn);float rh=dot(R,N);vec3 sky=mix(mix(hN,hD,uDay),mix(tN,tD,uDay),smoothstep(0.,.7,rh));col=mix(col,sky,F);
float rs=max(dot(R,sun),0.);col+=sc*dl*(pow(rs,420.)*3.+pow(rs,50.)*.2);
float e=vD/uFo+(a.r-.5)*.34+(b.b-.5)*.16;float fo=smoothstep(.24,.08,e);float ph=.42+.26*sin(uT*.75+a.r*5.);fo=max(fo,smoothstep(.075,.0,abs(e-ph))*smoothstep(.34,.55,b.b+.08)*.85);fo=max(fo,smoothstep(.5,.95,rip*2.2)*.5);
fo*=mix(.4,1.,smoothstep(.3,.62,cal));col=mix(col,vec3(.96,1.,1.)*(.5+.56*dl),fo);gl_FragColor=vec4(col,clamp(mix(.46,.95,k)+F*.5+fo,0.,1.)*smoothstep(-.02,.09/(.35+.65*cal)*uFo,vD));
#elif MODE==1
float g=min(a.g,b.g*1.15);float crust=smoothstep(.05,.5,g+(a.r-.5)*.5);vec3 hot=mix(vec3(1.,.66,.16)*1.55,vec3(1.,.27,.03)*1.35,smoothstep(0.,.35,g));vec3 col=mix(hot,vec3(.34,.055,.015),crust);col*=.86+.2*sin(uT*.9+a.r*9.);col=mix(col,vec3(1.,.72,.24)*1.45,smoothstep(.5,.0,vD+(b.r-.5)*.5)*.75);gl_FragColor=vec4(col,1.);
#else
float g=b.g;float ln=smoothstep(.17,.0,g);float fl=smoothstep(.35,.7,a.r);vec3 base=sea*(.13+.2*a.r);vec3 col=base+sea*ln*(.5+1.3*fl)+sea*fl*.16;float F=pow(clamp(1.-dot(N,V),0.,1.),3.);col+=mix(hN,hD,uDay)*F*.45;float dp=distance(vW,uP);col+=(sea+.3)*uR*exp(-dp*.7)*smoothstep(.6,1.,sin(dp*7.-uT*8.))*.9;col=mix(col,sea*1.7+.25,smoothstep(.16,.0,vD+(a.r-.5)*.25)*.6);gl_FragColor=vec4(col,.94);
#endif
#include <fog_fragment>
gl_FragColor=sfC(gl_FragColor);
}`;
function seaUp(w){const T=w.T,tp=w.terr.geometry.attributes.position,n=tp.count,P=[],D=[],R=T.seaR;
  for(let i=0;i<n;i+=3){const l=[0,1,2].map(k=>Math.hypot(tp.getX(i+k),tp.getY(i+k),tp.getZ(i+k)));if(R-l[0]<-.4&&R-l[1]<-.4&&R-l[2]<-.4)continue;for(let k=0;k<3;k++){const f=R/l[k];P.push(tp.getX(i+k)*f,tp.getY(i+k)*f,tp.getZ(i+k)*f);D.push(R-l[k])}}
  const g=new G.BufferGeometry();g.setAttribute('position',new G.Float32BufferAttribute(P,3));g.setAttribute('aDep',new G.Float32BufferAttribute(D,1));g.boundingSphere=new G.Sphere(new V3(),R+1);
  const b=w.b,mode=b.lava?1:(b.seaGlow||0)>.5?2:0,sk=w.sky.material.uniforms,sea=new G.Color(w.C.sea),m=new G.ShaderMaterial({defines:{MODE:mode},transparent:mode!==1,fog:true,vertexShader:SEAV,fragmentShader:SEAF,
    uniforms:Object.assign(G.UniformsUtils.clone(G.UniformsLib.fog),{uNz:NZU,uT:w.seaT,uDay:DAYU,uR:{value:0},uFo:{value:b.terr==='step'?.22:1},uP:w.pushU,sun:SUNU,sea:{value:sea},shal:{value:sea.clone().lerp(new G.Color('#b8fff0'),.42)},deep:{value:sea.clone().lerp(new G.Color(w.C.deep),.45).multiplyScalar(.52).offsetHSL(.018,.05,0)},tD:sk.tD,hD:sk.hD,tN:sk.tN,hN:sk.hN,sc:sk.sc})});
  w.sea.geometry.dispose();w.sea.material.dispose();w.sea.geometry=g;w.sea.material=m;w.sea.receiveShadow=false}

/* ---- 6) ground cover: real grass, meadow flowers, sprinkles, ice shards, embers — thick around Pip, bending as he runs ---- */
const TUFT=(()=>{const tri=(P,N,C,a,b,c,ca,cb,cc)=>{[a,b,c].forEach(v=>{P.push(...v);N.push(0,1,0)});[ca,cb,cc].forEach(v=>C.push(v[0],v[1],v[2]))};
  const geo=(P,N,C)=>{const g=new G.BufferGeometry();g.setAttribute('position',new G.Float32BufferAttribute(P,3));g.setAttribute('normal',new G.Float32BufferAttribute(N,3));g.setAttribute('color',new G.Float32BufferAttribute(C,3));return g};
  const blades=(n,h,wd,sp,tip)=>{const r=rng(5+n),P=[],N=[],C=[],lo=[.6,.62,.6],md=[1,1.02,.92];for(let i=0;i<n;i++){const a=i/n*TAU+r()*.8,rd=sp*(.25+r()*.75),x=Math.cos(a)*rd,z=Math.sin(a)*rd,hh=h*(.6+r()*.55),w=wd*(.8+r()*.4),b=a+1.57+(r()-.5),dx=Math.cos(b)*w,dz=Math.sin(b)*w,lx=Math.cos(a)*hh*(.18+r()*.3),lz=Math.sin(a)*hh*(.18+r()*.3);
      const A=[x-dx,-.05,z-dz],B=[x+dx,-.05,z+dz],D=[x-dx*.75+lx*.35,hh*.55,z-dz*.75+lz*.35],E=[x+dx*.75+lx*.35,hh*.55,z+dz*.75+lz*.35],T=[x+lx,hh,z+lz];tri(P,N,C,A,B,E,lo,lo,md);tri(P,N,C,A,E,D,lo,md,md);tri(P,N,C,D,E,T,md,md,tip)}return geo(P,N,C)};
  const flower=()=>{const P=[],N=[],C=[],st=[.35,.6,.28],h=.42;tri(P,N,C,[-.016,0,0],[.016,0,0],[0,h,0],st,st,st);const w1=[1,1,1],w2=[.82,.82,.82],y=[1.25,1.05,.3];for(let i=0;i<5;i++){const a=i/5*TAU,b=a+.52,c=a-.52;tri(P,N,C,[0,h,0],[Math.cos(b)*.115,h+.035,Math.sin(b)*.115],[Math.cos(a)*.15,h+.05,Math.sin(a)*.15],w2,w1,w1);tri(P,N,C,[0,h,0],[Math.cos(a)*.15,h+.05,Math.sin(a)*.15],[Math.cos(c)*.115,h+.035,Math.sin(c)*.115],w2,w1,w1)}
    for(let i=0;i<4;i++){const a=i/4*TAU,b=a+1.571;tri(P,N,C,[0,h+.055,0],[Math.cos(b)*.045,h+.02,Math.sin(b)*.045],[Math.cos(a)*.045,h+.02,Math.sin(a)*.045],y,y,y)}return geo(P,N,C)};
  const rods=(n,l,rad,lift)=>{const r=rng(3),P=[],N=[],C=[],one=[1,1,1],sh=[.72,.72,.72];for(let i=0;i<n;i++){const a=r()*TAU,x=(r()-.5)*.9,z=(r()-.5)*.9,ux=Math.cos(a),uz=Math.sin(a);const c=k=>[x+ux*l*(k?1:-1),lift,z+uz*l*(k?1:-1)],px=-uz*rad,pz=ux*rad;const q=(k,s,y)=>{const e=c(k);return[e[0]+px*s,e[1]+y,e[2]+pz*s]};[[-1,0,0,rad],[0,rad,1,0]].forEach(([s0,y0,s1,y1],f)=>{const cc=f?sh:one;tri(P,N,C,q(0,s0,y0),q(1,s0,y0),q(1,s1,y1),cc,cc,cc);tri(P,N,C,q(0,s0,y0),q(1,s1,y1),q(0,s1,y1),cc,cc,cc)})}return geo(P,N,C)};
  const shard=()=>{const r=rng(8),P=[],N=[],C=[];for(let i=0;i<3;i++){const x=(r()-.5)*.3,z=(r()-.5)*.3,h=.14+r()*.24,w=.045+r()*.03,lx=(r()-.5)*.14,lz=(r()-.5)*.14;for(let k=0;k<4;k++){const a=k/4*TAU,b=a+1.571,s=k%2?.75:1.05;tri(P,N,C,[x+Math.cos(a)*w,-.04,z+Math.sin(a)*w],[x+lx,h,z+lz],[x+Math.cos(b)*w,-.04,z+Math.sin(b)*w],[s*.7,s*.8,s],[s*1.15,s*1.2,s*1.25],[s*.7,s*.8,s])}}return geo(P,N,C)};
  return{grass:()=>blades(7,.4,.04,.36,[1.42,1.36,.8]),dry:()=>blades(5,.42,.02,.16,[1.25,1.15,.85]),glow:()=>blades(5,.5,.026,.24,[4.2,2.6,7.5]),pink:()=>blades(7,.42,.036,.3,[1.35,1.05,1.3]),flower,sprink:()=>rods(3,.08,.032,.035),shard,ember:()=>rods(2,.035,.03,.03)}})();
const COVER={verdant:[['grass',5.6,'g'],['flower',.36,'f']],isles:[['grass',5,'g'],['flower',.3,'f']],home:[['pink',5.4,'g'],['flower',.5,'f']],void:[['glow',1.5,'g']],dunes:[['dry',.32,'s']],candy:[['sprink',2.6,'r'],['flower',.12,'f']],frost:[['shard',.42,'i']],toy:[['flower',.22,'f'],['grass',.7,'g']],ruin:[['ember',.5,'e']]};
function coverUp(w){w.cover=[];const defs=COVER[w.b.id];if(!defs)return;const T=w.T,R=w.R,g=w.terr.geometry,p=g.attributes.position,c=g.attributes.color,r=rng(w.D.seed^0x6A55),n=p.count,a=new V3(),b=new V3(),d=new V3(),e1=new V3(),e2=new V3(),nm=new V3(),pos=new V3(),up=new V3(),x=new V3(),z=new V3(),m=new G.Matrix4(),tc=new G.Color(),patch=makeNoise(w.D.seed^0x2bad);
  const Z=[];const ex=(q,rad)=>q&&Z.push([q,Math.cos(rad/R)]);ex(w.shipDir,3.7);ex(w.exitDir,3.8);ex(w.bsd,9.2);w.pdirs.forEach(q=>ex(q,2.3));w.ndirs.forEach(q=>ex(q,2));w.pads.forEach(q=>ex(q.dir,1.5));w.colliders.forEach(k=>{if(k.r>=.5&&k.h>1&&!k.jack)ex(k.d,k.r+.25)});if(w.gd)ex(w.gd,R*.3);if(w.village)ex(w.village,1.5);
  const NG=9,key=q=>((q.x+1)*.5*NG|0)*100+((q.y+1)*.5*NG|0)*10+((q.z+1)*.5*NG|0);
  for(const [kind,den0,col] of defs){const den=den0*(isMobile?1:1.5),cells=new Map(),fl=w.C.pal.flowers.map(q=>new G.Color(q));let tot=0;const minH=col==='s'||col==='e'?.5:.42;
    for(let i=0;i<n;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);d.fromBufferAttribute(p,i+2);e1.subVectors(b,a);e2.subVectors(d,a);nm.crossVectors(e1,e2);const ar=nm.length()*.5;nm.normalize();let k=ar*den;k=(k|0)+(r()<k%1?1:0);if(!k)continue;up.copy(a).normalize();if(nm.dot(up)<.74)continue;
      for(;k>0;k--){let u=r(),v=r();if(u+v>1){u=1-u;v=1-v}pos.copy(a).addScaledVector(e1,u).addScaledVector(e2,v);const h=pos.length();if(h<T.seaR+minH)continue;up.copy(pos).divideScalar(h);
        const pn=patch(up.x*5,up.y*5,up.z*5);if(col==='g'&&pn<-.34&&r()<.8)continue;if(col==='f'&&pn<.04)continue;if(Z.some(q=>up.dot(q[0])>q[1]))continue;
        tangent(up,x,z);const ya=r()*TAU,s=col==='g'?(.72+r()*.5)*(.86+clamp(pn,-.3,.6)*.9):.75+r()*.6;nm.lerp(up,.5).normalize();const zz=z.clone().multiplyScalar(Math.cos(ya)).addScaledVector(x,Math.sin(ya));const xx=x.clone().crossVectors(up,zz).normalize();zz.crossVectors(xx,up);
        m.makeBasis(xx,up,zz);m.scale(_ds.set(s,s*(.85+r()*.35),s));m.setPosition(pos);
        if(col==='f')tc.copy(fl[(r()*fl.length)|0]);else if(col==='r')tc.setHSL(r(),.85,.66);else if(col==='i')tc.setRGB(.78,.92,1.05);else if(col==='e')tc.setRGB(2.4,.7+r()*.5,.12);else{const w0=1-u-v;tc.setRGB(c.getX(i)*w0+c.getX(i+1)*u+c.getX(i+2)*v,c.getY(i)*w0+c.getY(i+1)*u+c.getY(i+2)*v,c.getZ(i)*w0+c.getZ(i+1)*u+c.getZ(i+2)*v).multiplyScalar(kind==='glow'?1.5:.92+r()*.26)}
        const kk=key(up);let cc=cells.get(kk);if(!cc)cells.set(kk,cc={m:[],c:[],d:new V3(),n:0});for(let q=0;q<16;q++)cc.m.push(m.elements[q]);cc.c.push(tc.r,tc.g,tc.b);cc.d.add(up);cc.n++;tot++}}
    if(!tot)continue;const list=[...cells.values()].map(q=>({m:new Float32Array(q.m),c:new Float32Array(q.c),d:q.d.normalize(),n:q.n})),cap=Math.min(tot,isMobile?5600:16000);
    const lit=kind!=='ember',mat=lit?new G.MeshLambertMaterial({vertexColors:true,side:G.DoubleSide}):new G.MeshBasicMaterial({vertexColors:true,side:G.DoubleSide}),fade=isMobile?14.5:24,sway=col==='g'||col==='f'||col==='s';
    if(kind==='glow')mat.emissive=new G.Color(0,0,0);
    mat.onBeforeCompile=s=>{s.uniforms.uT=w.seaT;s.uniforms.uP=w.pushU;s.uniforms.uF=w.covF;s.vertexShader='uniform float uT;uniform vec3 uP,uF;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
vec3 ip=instanceMatrix[3].xyz;float fd=distance(ip,uF);float ks=1.-smoothstep(${(fade*.62).toFixed(1)},${fade.toFixed(1)},fd);transformed*=ks;
${sway?`float hy=max(0.,position.y);float ph=ip.x*.35+ip.y*.31+ip.z*.27;float gu=sin(uT*.8+ph*.55)*.5+.5;float sw=hy*(.1+.26*gu*gu)*sin(uT*2.1+ph*1.6)+hy*.16*gu;transformed.x+=sw;transformed.z+=sw*.55;
vec3 dp=ip-uP;float dd=length(dp);if(dd<1.25){mat3 im3=mat3(instanceMatrix);vec3 q=dp/max(dd,.05);vec3 lp=vec3(dot(im3[0],q),dot(im3[1],q),dot(im3[2],q));float k=(1.-dd/1.25)*hy*1.5;transformed.x+=lp.x*k;transformed.z+=lp.z*k;transformed.y-=k*.55;}`:''}
#endif`);s.fragmentShader=s.fragmentShader.replace(/\( gl_FrontFacing \)/g,'( true )');
      if(kind==='glow')s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=max(vColor.rgb-.16,0.)*1.5;')};mat.customProgramCacheKey=()=>'cov10'+kind+fade;
    const im=new G.InstancedMesh(TUFT[kind](),mat,cap);im.setColorAt(0,tc);im.instanceMatrix.setUsage(G.DynamicDrawUsage);im.instanceColor.setUsage(G.DynamicDrawUsage);im.count=0;im.frustumCulled=false;im.receiveShadow=lit;im.castShadow=false;w.group.add(im);w.cover.push({im,list,cap,fade})}
  w.covAt=new V3(0,9e3,0)}
function coverStep(w,force){if(!w.cover||!w.cover.length)return;const far=camera.position.distanceTo(PL.pos)>34||cine.k==='menu'||AQ.lv>=3;w.cover.forEach(c=>c.im.visible=!far);if(far)return;
  w.covF.value.copy(PL.pos);if(!force&&w.covAt.distanceTo(PL.pos)<1.6)return;w.covAt.copy(PL.pos);const pd=_ds.copy(PL.pos).normalize();
  for(const c of w.cover){const cs=Math.cos(Math.min(3.1,(c.fade+w.R*.2)/w.R)),ma=c.im.instanceMatrix.array,ca=c.im.instanceColor.array;let k=0;const near=c.list.filter(q=>q.d.dot(pd)>cs);if(near.reduce((s,q)=>s+q.n,0)>c.cap)near.sort((a,b)=>b.d.dot(pd)-a.d.dot(pd));
    for(const q of near){if(k+q.n>c.cap)break;ma.set(q.m,k*16);ca.set(q.c,k*3);k+=q.n}c.im.count=k;c.im.instanceMatrix.needsUpdate=true;c.im.instanceColor.needsUpdate=true}}

/* ---- 7) props sit in the ground: darker toward the base ---- */
function propsUp(w){const ao=s=>{s.vertexShader=s.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n#ifdef USE_INSTANCING\nvColor.xyz*=mix(.6,1.1,smoothstep(-.12,1.1,position.y));\n#endif')};
  const wrap=(m,k)=>{if(!m)return;const f=m.onBeforeCompile;m.onBeforeCompile=s=>{f&&f.call(m,s);ao(s)};m.customProgramCacheKey=()=>k;m.needsUpdate=true};wrap(w.mStd,'std10');wrap(w.mSway,'sway10');
  // glowing beams add light, so fog must not turn them into grey tubes
  w.group.traverse(o=>{if(o.material&&!Array.isArray(o.material)&&!o.material.isShaderMaterial&&o.material.blending===G.AdditiveBlending)o.material.fog=false});
  // tiny parts don't need their own shadow
  w.group.updateMatrixWorld(true);w.group.traverse(o=>{if(!o.isMesh||!o.castShadow||o.isInstancedMesh)return;const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();if(g.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis()<.16)o.castShadow=false})}

/* ---- 7b) sunbeams under the sea: feathered edges, fading with depth ---- */
function raysUp(w){if(!w.sl)return;w.sl.rays.forEach(q=>{const h=q.m.geometry.parameters.height,u={o:{value:.1},c:{value:new G.Color('#bfeaff')},h:{value:h||8}},m=new G.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:G.DoubleSide,blending:G.AdditiveBlending,vertexShader:'varying vec3 vN,vV;varying float vY;void main(){vY=-position.y;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform vec3 c;uniform float o,h;varying vec3 vN,vV;varying float vY;void main(){float f=pow(abs(dot(vN,vV)),2.2);gl_FragColor=vec4(c,f*o*1.7*(1.-smoothstep(.15,.95,vY/h)));}'});Object.defineProperty(m,'opacity',{get:()=>u.o.value,set:v=>{if(u)u.o.value=v}});q.m.material.dispose();q.m.material=m})}

/* ---- 8) reflections: glass, metal and ice mirror the sky of the world they are in ---- */
const ENV={tex:null,rt:null,pm:null,set:new Set()};
function envBake(w){try{ENV.pm=ENV.pm||new G.PMREMGenerator(renderer);const sc=new G.Scene(),src=w.sky.material,m=src.clone();m.uniforms=src.uniforms;m.fragmentShader=SKYF.replace(/\}\s*$/,'gl_FragColor=linearToOutputTexel(vec4(min(gl_FragColor.rgb,vec3(3.)),1.));}');const s=new G.Mesh(new G.SphereGeometry(60,24,16),m);sc.add(s);const gd=new G.Mesh(new G.SphereGeometry(40,16,12),new G.MeshBasicMaterial({color:new G.Color(w.C.g[1]).multiplyScalar(.55)}));gd.position.copy(PL.pos).normalize().multiplyScalar(-44);sc.add(gd);
    const old=ENV.rt;ENV.rt=ENV.pm.fromScene(sc,.03,.1,100);ENV.tex=ENV.rt.texture;s.geometry.dispose();gd.geometry.dispose();gd.material.dispose();m.dispose();envScan(w);if(old)old.dispose()}catch(e){console.warn('env',e)}}
function envScan(w){if(!ENV.tex)return;const put=m=>{if(!m||!m.isMeshStandardMaterial||m.vertexColors||m===w.cloudM)return;if(m.metalness<.12&&m.roughness>.32)return;if(m.envMap===ENV.tex)return;const nw=!m.envMap;m.envMap=ENV.tex;m.envMapIntensity=m.userData.env||(m.metalness>.5?1.15:.75);if(nw)m.needsUpdate=true;ENV.set.add(m)};
  ENV.set.forEach(m=>{m.envMap=ENV.tex});Object.values(MC).forEach(put);Object.values(MT).forEach(put);[w.group,player,typeof bloop!=='undefined'&&bloop&&bloop.g].forEach(r=>r&&r.traverse(o=>{if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(put)}))}

/* ---- 9) phones get real sun shadows; if a device can't keep up, the game quietly lightens itself ---- */
QUAL.med.sh=true;QUAL.high.pr=2;
if(isMobile){sunL.shadow.mapSize.set(1024,1024);Object.assign(sunL.shadow.camera,{left:-13,right:13,top:13,bottom:-13});sunL.shadow.camera.updateProjectionMatrix()}
sunL.shadow.radius=1.6;sunL.shadow.normalBias=.045;
const AQ={lv:0,t:0,n:0,last:0,warm:2.5,done:false,base:0,pr:[1,.8,.8,.62]};
function aqSet(l){AQ.lv=l;if(S.aqL!==l){S.aqL=l;save()}const q=qual();renderer.setPixelRatio(Math.min(devicePixelRatio||1,q.pr)*AQ.pr[l]);const sh=q.sh&&l<2;if(sunL.castShadow!==sh){sunL.castShadow=sh;scene.traverse(o=>{if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true)})}resize();AQ.t=AQ.n=0;AQ.warm=1.5}
applyQuality=(f0=>function(){f0();AQ.lv=0;AQ.done=false;AQ.trial=false;AQ.t=AQ.n=0;AQ.warm=3;if(!AQ.boot){AQ.boot=1;if(S.aqL)aqSet(Math.min(3,S.aqL))}else S.aqL=0})(applyQuality);
function aqStep(){const now=performance.now(),dt=(now-AQ.last)/1000;AQ.last=now;if(AQ.done||cine.k!=='play'||PAUSED||codexOpen||dt>.3||dt<=0)return;if(AQ.warm>0){AQ.warm-=dt;return}AQ.t+=dt;AQ.n++;if(AQ.t<2.2)return;const ms=AQ.t/AQ.n*1000;AQ.t=AQ.n=0;
  const cap=ms>32.3&&ms<34.6;if(!AQ.lv&&!AQ.trial)AQ.cap=cap;else if(!cap)AQ.cap=false;
  if(AQ.trial){AQ.done=true;if(ms>36)aqSet(2);return}
  if(ms<=21.5)return;if(AQ.lv<3){aqSet(AQ.lv+1);return}
  // a steady 30 at every level means the phone itself is capping the frame rate (low power mode): keep the good picture
  if(AQ.cap){AQ.trial=true;aqSet(0)}else AQ.done=true}

/* ---- 10) wire it all up ---- */
buildWorld=(f0=>function(D){const w=f0(D);w.covF={value:new V3()};
  for(const f of [skyUp,groundUp,seaUp,coverUp,propsUp,raysUp])try{f(w)}catch(e){console.warn('v10 '+f.name,e)}
  w.envT=.05;AQ.warm=Math.max(AQ.warm,2.5);return w})(buildWorld);
equipLook=(f0=>function(){const r=f0.apply(this,arguments);if(W&&ENV.tex)envScan(W);return r})(equipLook);
const LOOK={verdant:[1.02,'#04060c'],dunes:[1,'#0c0402'],isles:[1.02,'#020810'],candy:[.95,'#0c0410'],frost:[1.0,'#020612'],void:[1.42,'#0a0418'],city:[1.08,'#080414'],ruin:[1.08,'#0c0300'],toy:[.97,'#04040c'],home:[1,'#0a0410']};
const FLR={k:0,p:new V3()};
env=(f0=>function(up){f0(up);const w=W;if(!w||!w.sky)return;const u=w.sky.material.uniforms;if(!u.sp)return;const cl=camera.position.length(),sp=w.D.pocket?0:smooth(w.R+19,Math.max(w.R+36,w.R*2.6),cl);u.sp.value=sp;DAYU.value=w.day;SUNU.value.copy(w.sunDir);
  w.stars.material.opacity=Math.max(w.stars.material.opacity,sp*.95);if(w.skyPlanet&&w.skyPlanet.children[0].material.uniforms)w.skyPlanet.children[0].material.uniforms.k.value=(1-sp)*.42*w.day;
  if(!(DV&&DV.uwK>.05)){_fc.copy(u.hN.value).lerp(u.hD.value,w.day).lerp(w.cst,(w.wx?w.wx.cl:0)*.4);scene.fog.color.lerp(_fc,.72);if(sp>0){scene.fog.near=lerp(scene.fog.near,cl*3,sp);scene.fog.far=lerp(scene.fog.far,cl*8,sp)}}
  if(w.cloudM){w.cloudM.color.lerp(_fc,.6*(1-w.day));w.cloudM.opacity=lerp(.62,.92,w.day)}
  else{const k=DV.uwK;scene.fog.near=lerp(scene.fog.near,1.5,k);scene.fog.far=lerp(scene.fog.far,30,k);scene.fog.color.lerp(_fc.set('#0a5c96').lerp(_fc2.set('#03203e'),1-w.day*.8),k*.75)}
  // light that suits real shadows: a stronger sun, a cooler fill
  if(sunL.castShadow){sunL.intensity*=1.2;hemi.intensity*=.92}
  if(w.sea&&w.sea.material.uniforms&&w.sea.material.uniforms.uR){const q=w.sea.material.uniforms.uR,wet=PL.surf==='water'||PL.surf==='hover'?1:0;q.value=lerp(q.value,wet*(.35+Math.min(1,PL.vel.length()/6)*.65),.08)}
  if(bloom&&HDR&&!wardFx.on)bloom.strength=(w.bloomK||.38)*(w.b.id==='void'||w.b.id==='city'||w.b.id==='ruin'?1.5:1.25);
  coverStep(w)})(env);
renderFrame=(f0=>function(sc,cam){const w=W;aqStep();
  if(grade){const g=grade.uniforms,main=sc===scene,L=w&&LOOK[w.b.id]||[1,'#000'];g.asp.value=camera.aspect;g.tm.value=clock%100;const uk=main&&DV?DV.uwK:0;g.expo.value=main?L[0]*(1-.12*uk):1;g.lift.value.set(L[1]);if(uk>.01)g.lift.value.lerp(_fc2.set('#02203c'),uk);if(typeof MSN!=='undefined'&&MSN.pts&&!MSN.pts.material.map){MSN.pts.material.map=glowTex;MSN.pts.material.size=.16;MSN.pts.material.needsUpdate=true}let k=0;
    if(main&&w&&w.sunDir&&w.sky.material.uniforms.sp){FLR.p.copy(cam.position).addScaledVector(w.sunDir,400).project(cam);if(FLR.p.z<1&&Math.abs(FLR.p.x)<1.35&&Math.abs(FLR.p.y)<1.35){k=1;const o=cam.position,T=w.T;for(let i=1;i<=12&&k;i++){_ds.copy(o).addScaledVector(w.sunDir,i*i*.42);const l=_ds.length();if(l>w.R*1.7)break;if(T.H(_ds.divideScalar(l))>l)k=0}
        k*=smooth(1.35,.9,Math.max(Math.abs(FLR.p.x),Math.abs(FLR.p.y)))*(1-(w.wx?w.wx.cl:0))*(DV&&DV.uwK>.3?0:1)*(w.b.id==='void'?.3:1)}}
    FLR.k=lerp(FLR.k,k,.14);g.sunP.value.set(FLR.p.x*.5+.5,FLR.p.y*.5+.5,main?FLR.k:0);if(w)g.sunC.value.set(w.C.sun);
    const pv=PL.vel.length();g.spd.value=lerp(g.spd.value,main&&cine.k==='play'&&!codexOpen&&PL.dist<18?clamp((PL.dashT>0?1:0)+(PL.boostT>0?.7:0)+(PL.launch>.3?.8:0)+(pv-12.5)*.12,0,1):0,.14)}
  if(w&&w.envT!==undefined&&cine.k!=='tunnel'){w.envT-=1/60;if(w.envT<=0){w.envT=1e9;w.envD=w.day;envBake(w)}else if(w.envD!==undefined&&Math.abs(w.envD-w.day)>.35){w.envD=w.day;envBake(w)}}
  f0(sc,cam)})(renderFrame);
/* ---- 11) watchdog: if the 3D picture is ever blank on some device, step the effects down until it isn't ---- */
const WD={lv:0,t:0,bad:0,next:.6,ok:0,c:null,x:null,last:0};
function wdBlank(){try{if(!WD.c){WD.c=document.createElement('canvas');WD.c.width=WD.c.height=16;WD.x=WD.c.getContext('2d',{willReadFrequently:true})}WD.x.clearRect(0,0,16,16);WD.x.drawImage(canvas,0,0,16,16);const d=WD.x.getImageData(0,0,16,16).data;let hi=0,mn=[255,255,255],mx=[0,0,0];for(let i=0;i<d.length;i+=4)for(let k=0;k<3;k++){const v=d[i+k];if(v<mn[k])mn[k]=v;if(v>mx[k])mx[k]=v;hi=Math.max(hi,v)}
    let same=0;for(let i=0;i<d.length;i+=4)if(d[i]+d[i+1]+d[i+2]<54)same++;WD.info=hi+'/'+same;return same>=236||(mx[0]-mn[0]<4&&mx[1]-mn[1]<4&&mx[2]-mn[2]<4)}catch(e){return false}}
function wdHeal(){WD.lv++;if(WD.lv===1){HDR=false;const o=composer;composer=null;if(o){try{o.renderTarget1.dispose();o.renderTarget2.dispose()}catch(e){}}setupPost();resize()}
  else if(WD.lv===2){QUAL.high.post=QUAL.med.post=false}
  else if(WD.lv===3){sunL.castShadow=false;QUAL.high.sh=QUAL.med.sh=false;scene.traverse(o=>{if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{m.envMap=m.envMap&&null;m.needsUpdate=true})});ENV.off=true}
  S.gfx=WD.lv;save();console.warn('picture was blank, effects stepped down to',WD.lv)}
renderFrame=(f0=>function(sc,cam){f0(sc,cam);const now=performance.now(),dt=Math.min(.1,(now-WD.last)/1000);WD.last=now;if(sc!==scene||WD.lv>=3)return;WD.t+=dt;if(WD.t<WD.next)return;if((W&&W.D.ci===8)||!(cine.k==='play'||cine.k==='menu')||(DV&&DV.uwK>.3)||PAUSED){WD.next=WD.t+1;return}
  if(wdBlank()){WD.bad++;WD.ok=0;WD.next=WD.t+.25;if(WD.bad>=3){WD.bad=0;wdHeal();WD.next=WD.t+.5}}else{WD.bad=0;WD.ok++;WD.next=WD.t+(WD.ok<6?.8:20)}})(renderFrame);
envBake=(f0=>function(w){if(!ENV.off)f0(w)})(envBake);
if(S.gfx){const n=Math.min(3,S.gfx);S.gfx=0;if(n>=1)HDR=false;if(n>=2)QUAL.high.post=QUAL.med.post=false;if(n>=3){QUAL.high.sh=QUAL.med.sh=false;ENV.off=true}WD.lv=n;S.gfx=n}
if(window.SA_TEST){const e=document.createElement('div');e.style.cssText='position:fixed;left:8px;bottom:calc(6px + env(safe-area-inset-bottom,0px));z-index:99;font:700 11px ui-monospace,monospace;color:#fff;background:rgba(0,0,0,.6);padding:3px 7px;border-radius:7px;pointer-events:none';document.body.appendChild(e);setInterval(()=>{e.textContent=`TEST · HDR ${HDR?'on':'off'} · fix ${WD.lv} · q ${AQ.lv} · pic ${WD.info||'-'}${frame.err?' · ERR':''}`},700)}


/* ---------- renderer ---------- */
const canvas=$('c');let renderer;
try{renderer=new G.WebGLRenderer({canvas,antialias:!isMobile||devicePixelRatio<2,powerPreference:'high-performance'})}
catch(e){const el=$('err');el.textContent='This device could not start WebGL, which Sad Alien needs.';el.style.display='grid';return}
renderer.shadowMap.enabled=true;renderer.shadowMap.type=G.PCFSoftShadowMap;
const scene=new G.Scene();scene.fog=new G.Fog('#ffffff',20,90);
const camera=new G.PerspectiveCamera(62,1,.1,1600);scene.add(camera);
const POST=!!(G.EffectComposer&&G.RenderPass&&G.UnrealBloomPass&&G.ShaderPass&&G.FXAAShader&&G.CopyShader&&G.LuminosityHighPassShader);
let composer=null,rPass=null,bloom=null,grade=null,fxaa=null;
const GRADE={uniforms:{tDiffuse:{value:null},vig:{value:.5},sat:{value:1.12},warp:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform sampler2D tDiffuse;uniform float vig,sat,warp;varying vec2 vUv;void main(){vec2 c=vUv-.5;float d=length(c);vec3 col;if(warp>.001){float a=warp*.025;col=vec3(texture2D(tDiffuse,vUv+c*a).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-c*a).b);}else col=texture2D(tDiffuse,vUv).rgb;float l=dot(col,vec3(.2126,.7152,.0722));col=mix(vec3(l),col,sat);col=(col-.5)*1.05+.5;col*=1.-vig*smoothstep(.4,.95,d);gl_FragColor=vec4(col,1.);}'};
function setupPost(){if(!POST||composer)return;try{composer=new G.EffectComposer(renderer);rPass=new G.RenderPass(scene,camera);composer.addPass(rPass);bloom=new G.UnrealBloomPass(new G.Vector2(256,256),.38,.42,.94);composer.addPass(bloom);grade=new G.ShaderPass(GRADE);composer.addPass(grade);fxaa=new G.ShaderPass(G.FXAAShader);composer.addPass(fxaa)}catch(e){composer=null}}
const QUAL={high:{pr:2,sh:true,post:true},med:{pr:1.5,sh:false,post:true},low:{pr:1,sh:false,post:false}};
const qual=()=>QUAL[S.q]||QUAL.med,usePost=()=>!!composer&&qual().post;
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  if(composer){const pr=renderer.getPixelRatio();composer.setPixelRatio(pr);composer.setSize(innerWidth,innerHeight);fxaa.uniforms.resolution.value.set(1/(innerWidth*pr),1/(innerHeight*pr))}
  if(tunCam){tunCam.aspect=camera.aspect;tunCam.updateProjectionMatrix()}}
function applyQuality(){const q=qual();renderer.setPixelRatio(Math.min(devicePixelRatio||1,q.pr));sunL.castShadow=q.sh;if(q.post)setupPost();resize();scene.traverse(o=>{if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true)})}
function renderFrame(sc,cam){if(usePost()){rPass.scene=sc;rPass.camera=cam;composer.render()}else renderer.render(sc,cam)}
addEventListener('resize',resize);
const sunL=new G.DirectionalLight('#ffffff',1.1);sunL.castShadow=false;
sunL.shadow.mapSize.set(isMobile?1024:2048,isMobile?1024:2048);
Object.assign(sunL.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:120});
sunL.shadow.bias=-.0006;sunL.shadow.normalBias=.03;
scene.add(sunL,sunL.target);
const hemi=new G.HemisphereLight('#bfe3ff','#3a5a2a',.55);scene.add(hemi);
const amb=new G.AmbientLight('#ffffff',.1);scene.add(amb);

function canvasTex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return new G.CanvasTexture(c)}
const glowTex=canvasTex(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.22,'rgba(255,255,255,.6)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
const beamTex=canvasTex(4,128,(x)=>{const g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.7,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,1)');x.fillStyle=g;x.fillRect(0,0,4,128)});
const glowSprite=(col,s,op=1)=>{const m=new G.Sprite(new G.SpriteMaterial({map:glowTex,color:col,transparent:true,opacity:op,blending:G.AdditiveBlending,depthWrite:false}));m.scale.set(s,s,s);return m};
const beam=(col,h,w,op)=>{const g=new G.CylinderGeometry(w,w,h,10,1,true);g.translate(0,h/2,0);return new G.Mesh(g,new G.MeshBasicMaterial({map:beamTex,color:col,transparent:true,opacity:op,blending:G.AdditiveBlending,depthWrite:false,side:G.DoubleSide}))};

/* ---------- audio core ---------- */
const A={c:null};
function aInit(){
  if(A.c){if(A.c.state==='suspended')A.c.resume().catch(()=>{});return}
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  try{A.c=new C()}catch(e){return}
  const c=A.c;A.out=c.createGain();A.out.gain.value=S.snd?S.vol:0;
  const comp=c.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=5;comp.attack.value=.004;comp.release.value=.2;A.out.connect(comp);comp.connect(c.destination);
  const len=c.sampleRate*2.6|0,ib=c.createBuffer(2,len,c.sampleRate);
  for(let ch=0;ch<2;ch++){const d=ib.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6)}
  A.rev=c.createConvolver();A.rev.buffer=ib;const rg=c.createGain();rg.gain.value=.5;A.rev.connect(rg);rg.connect(A.out);
  A.dl=c.createDelay(1);A.dl.delayTime.value=.375;const fb=c.createGain();fb.gain.value=.3;const df=c.createBiquadFilter();df.type='lowpass';df.frequency.value=2400;
  A.dl.connect(df);df.connect(fb);fb.connect(A.dl);const dg=c.createGain();dg.gain.value=.5;df.connect(dg);dg.connect(A.out);
  const nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;A.noise=nb;
  A.sfx=c.createGain();A.sfx.gain.value=.95;A.sfx.connect(A.out);const sr=c.createGain();sr.gain.value=.16;A.sfx.connect(sr);sr.connect(A.rev);
  A.mus=c.createGain();A.mus.gain.value=S.mus;A.mus.connect(A.out);const md=c.createGain();md.gain.value=.22;A.mus.connect(md);md.connect(A.dl);const mr=c.createGain();mr.gain.value=.55;A.mus.connect(mr);mr.connect(A.rev);
  A.mx=c.createGain();A.mx.gain.value=1;A.mx.connect(A.mus);
  A.amb=c.createGain();A.amb.gain.value=.9;A.amb.connect(A.out);const ar=c.createGain();ar.gain.value=.3;A.amb.connect(ar);ar.connect(A.rev);
  A.form=c.createBiquadFilter();A.form.type='bandpass';A.form.frequency.value=1500;A.form.Q.value=1.1;A.form.connect(A.sfx);
  aLoops();if(W)worldAudio(W.D);
}
const aOn=()=>A.c&&S.snd&&A.c.state==='running';
const aT=w=>A.c.currentTime+(w||0);
function tone(f,f2,dur,vol,type,when,dest,att){
  if(!aOn()||vol<=.0002)return;const c=A.c,t=c.currentTime+(when||0),o=c.createOscillator(),g=c.createGain();
  o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2&&f2!==f)o.frequency.exponentialRampToValueAtTime(f2,t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+(att||Math.min(.012,dur*.2)));g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);g.connect(dest||A.sfx);o.start(t);o.stop(t+dur+.05);return o;
}
function nz(dur,vol,type,f,f2,q,when,dest){
  if(!aOn()||vol<=.0002)return;const c=A.c,t=c.currentTime+(when||0),s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();
  s.buffer=A.noise;fl.type=type;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+dur);fl.Q.value=q||1;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+Math.min(.015,dur*.25));g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  s.connect(fl);fl.connect(g);g.connect(dest||A.sfx);s.start(t,Math.random()*1.5);s.stop(t+dur+.05);
}
function fmT(f,ratio,idx,dur,vol,when,dest,f2){if(!aOn()||vol<=.0002)return;const c=A.c,t=c.currentTime+(when||0),o=c.createOscillator(),m=c.createOscillator(),mg=c.createGain(),g=c.createGain();
  o.frequency.setValueAtTime(f,t);m.frequency.setValueAtTime(f*ratio,t);if(f2){o.frequency.exponentialRampToValueAtTime(f2,t+dur);m.frequency.exponentialRampToValueAtTime(f2*ratio,t+dur)}
  mg.gain.setValueAtTime(f*idx,t);mg.gain.exponentialRampToValueAtTime(f*idx*.05+1,t+dur);m.connect(mg);mg.connect(o.frequency);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(dest||A.sfx);o.start(t);m.start(t);o.stop(t+dur+.05);m.stop(t+dur+.05)}
function bell(f,vol,when,dest){if(!aOn())return;[1,2.76,5.4].forEach((m,k)=>tone(f*m,0,2.4/(1+k),vol/(1+k*2.4),'sine',when,dest||A.mus))}
const mf=m=>440*Math.pow(2,(m-69)/12);
const att=p=>{if(!p)return 1;const d=p.distanceTo(PL.pos);return clamp(1.25-d/28,0,1)};
function setVol(){if(!A.c)return;const t=A.c.currentTime;A.out.gain.setTargetAtTime(S.snd?S.vol:0,t,.05);A.mus.gain.setTargetAtTime(S.mus,t,.1)}
document.addEventListener('visibilitychange',()=>{if(!A.c)return;if(document.hidden)A.c.suspend().catch(()=>{});else A.c.resume().catch(()=>{})});

/* ---------- haptics ---------- */
let lastBuzz=0;
function buzz(p){
  if(!S.hap)return;
  try{if(navigator.vibrate){navigator.vibrate(p);return}}catch(e){}
  if(!IOS)return;const now=performance.now();if(now-lastBuzz<70)return;lastBuzz=now;
  try{const l=document.createElement('label');l.setAttribute('aria-hidden','true');l.style.display='none';const i=document.createElement('input');i.type='checkbox';i.setAttribute('switch','');l.appendChild(i);document.head.appendChild(l);l.click();l.remove()}catch(e){}
}

/* ---------- geometry helpers ---------- */
const _m4=new G.Matrix4(),_q=new G.Quaternion(),_e=new G.Euler(),YV=new V3(0,1,0);
function part(g,col,p,r,s){
  if(r instanceof G.Quaternion)_q.copy(r);else _q.setFromEuler(_e.set(...(r||[0,0,0])));
  g.applyMatrix4(_m4.compose(new V3(...(p||[0,0,0])),_q,new V3(...(s||[1,1,1]))));
  if(g.index){const n=g.toNonIndexed();g.dispose();g=n}
  const c=new G.Color(col),n=g.attributes.position.count,a=new Float32Array(n*3);
  for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}
  g.setAttribute('color',new G.BufferAttribute(a,3));return g;
}
function merge(list){
  let n=0;for(const g of list)n+=g.attributes.position.count;
  const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);let o=0;
  for(const g of list){P.set(g.attributes.position.array,o);N.set(g.attributes.normal.array,o);C.set(g.attributes.color.array,o);o+=g.attributes.position.count*3;g.dispose()}
  const m=new G.BufferGeometry();m.setAttribute('position',new G.BufferAttribute(P,3));m.setAttribute('normal',new G.BufferAttribute(N,3));m.setAttribute('color',new G.BufferAttribute(C,3));return m;
}
const cyl=(a,b,h,s)=>new G.CylinderGeometry(a,b,h,Math.max(s||12,10)),cone=(r,h,s)=>new G.ConeGeometry(r,h,Math.max(s||12,9)),ico=(r,d)=>new G.IcosahedronGeometry(r,d==null?1:d),
  dod=r=>new G.DodecahedronGeometry(r,0),oct=r=>new G.OctahedronGeometry(r,0),box=(x,y,z)=>new G.BoxGeometry(x,y,z),sph=(r,w,h)=>new G.SphereGeometry(r,Math.max(w||16,12),Math.max(h||12,9)),tor=(r,t,a,b,arc)=>new G.TorusGeometry(r,t,a||6,b||16,arc);
const qTo=(x,y,z)=>new G.Quaternion().setFromUnitVectors(YV,new V3(x,y,z).normalize());
const PROPS={
  tree:P=>({L:[{g:merge([part(cyl(.11,.17,1.3,6),P.trunk,[0,.65,0]),part(ico(.78),P.leaf,[0,1.6,0]),part(ico(.52),P.leaf2,[.38,1.25,.18]),part(ico(.45),P.leaf2,[-.3,1.35,-.25])])}],c:.3,h:2.3,top:.7}),
  pine:P=>({L:[{g:merge([part(cyl(.1,.15,.8,5),P.trunk,[0,.4,0]),part(cone(.85,1.3),P.leaf,[0,1.15,0]),part(cone(.65,1.1),P.leaf2,[0,1.85,0]),part(cone(.4,.8),P.leaf,[0,2.45,0]),part(cone(.24,.32),'#ffffff',[0,2.74,0])])}],c:.3,h:2.8}),
  palm:P=>{const a=[];for(let i=0;i<5;i++)a.push(part(cyl(.09,.12,.5,6),P.trunk,[i*i*.025,.25+i*.46,0],[0,0,-i*.07]));for(let k=0;k<6;k++){const an=k/6*TAU,d=new V3(Math.cos(an),-.35,Math.sin(an)).normalize();a.push(part(cone(.24,1.4,4),k%2?P.leaf:P.leaf2,[.42+d.x*.62,2.35+d.y*.62,d.z*.62],qTo(d.x,d.y,d.z),[1,1,.35]))}return{L:[{g:merge(a)}],c:.25,h:2.5,top:.6}},
  rock:P=>({L:[{g:merge([part(dod(.6),P.rock,[0,.2,0],0,[1,.7,1.1]),part(dod(.34),P.rock2,[.52,.1,.22])])}],c:.6,h:.75,top:.5}),
  crystal:P=>{const cs=P.crys;return{L:[{g:merge([part(oct(.35),cs[0],[0,.75,0],[0,0,.1],[1,2.6,1]),part(oct(.25),cs[1%cs.length],[.35,.45,.1],[0,0,-.5],[1,2.2,1]),part(oct(.22),cs[2%cs.length],[-.3,.4,-.15],[.4,0,.4],[1,2,1])]),m:'emi'}],c:.4,h:1.6}},
  flower:P=>({L:[{g:merge([part(cyl(.025,.03,.35,4),P.grass,[0,.17,0])])},{g:merge([part(ico(.11),'#ffffff',[0,.38,0],0,[1,.6,1])]),tint:'flowers'}],c:0}),
  grass:P=>({L:[{g:merge([part(cone(.06,.45,3),P.grass,[0,.2,0],[0,0,.15]),part(cone(.05,.35,3),P.grass,[.08,.16,.04],[.2,0,-.25]),part(cone(.05,.38,3),P.grass,[-.07,.18,-.05],[-.2,0,.3])])}],c:0}),
  cactus:P=>({L:[{g:merge([part(cyl(.22,.25,1.6,8),P.cactus,[0,.8,0]),part(sph(.22,8,6),P.cactus,[0,1.6,0]),part(cyl(.12,.12,.6,6),P.cactus,[.38,.95,0],[0,0,Math.PI/2]),part(cyl(.11,.11,.5,6),P.cactus,[.62,1.2,0]),part(cyl(.1,.1,.4,6),P.cactus,[-.34,.7,0],[0,0,Math.PI/2]),part(cyl(.09,.09,.4,6),P.cactus,[-.5,.9,0]),part(ico(.1),'#ff6b8b',[0,1.82,0])])}],c:.35,h:1.9,ouch:1}),
  lolli:P=>({L:[{g:merge([part(cyl(.05,.05,1.6,6),'#ffffff',[0,.8,0])])},{g:merge([part(tor(.42,.16,8,16),'#ffffff',[0,1.75,0]),part(sph(.3),'#ffffff',[0,1.75,0],0,[1,1,.45])]),tint:'rainbow'}],c:.2,h:2.2}),
  shroom:P=>{const sp=[];for(let k=0;k<6;k++){const f=k*1.05,th=.55+(k%2)*.35;sp.push(part(sph(.09,6,4),P.spot,[Math.sin(th)*Math.cos(f)*.9,1.35+Math.cos(th)*.9*.75,Math.sin(th)*Math.sin(f)*.9]))}
    return{L:[{g:merge([part(cyl(.16,.24,1.4,8),P.stem,[0,.7,0]),part(new G.SphereGeometry(.9,12,7,0,TAU,0,Math.PI/2),P.cap,[0,1.35,0],0,[1,.75,1]),part(cyl(.9,.9,.04,12),P.stem,[0,1.36,0])])},{g:merge(sp),m:'glow'}],c:.3,h:1.9,top:.85,bounce:1}},
  pylon:P=>({L:[{g:merge([part(box(.5,2.6,.5),P.tower,[0,1.3,0]),part(box(.8,.2,.8),P.tower,[0,.1,0]),part(cone(.3,.6,4),P.tower,[0,2.9,0],[0,Math.PI/4,0])])},{g:merge([part(tor(.42,.035,4,16),P.neon,[0,.9,0],[Math.PI/2,0,0]),part(tor(.42,.035,4,16),P.neon2,[0,1.6,0],[Math.PI/2,0,0]),part(tor(.42,.035,4,16),P.neon,[0,2.3,0],[Math.PI/2,0,0]),part(sph(.1,6,4),P.neon2,[0,3.25,0])]),m:'glow'}],c:.45,h:2.6,top:.35}),
  cube:P=>({L:[{g:merge([part(box(.7,.7,.7),P.rock,[0,.35,0],[0,.4,0]),part(box(.35,.35,.35),P.rock2,[.5,.18,.3],[0,.9,0])])},{g:merge([part(box(.72,.04,.72),P.neon,[0,.55,0],[0,.4,0])]),m:'glow'}],c:.5,h:.7,top:.42}),
  gear:P=>{const a=[part(cyl(1,1,.25,20),P.brass),part(cyl(.3,.3,.4,10),P.brass2)];for(let k=0;k<10;k++){const an=k/10*TAU;a.push(part(box(.3,.25,.3),P.brass,[Math.cos(an)*1.08,0,Math.sin(an)*1.08],[0,-an,0]))}const g=merge(a);g.rotateX(Math.PI/2);return{L:[{g}],c:.9,h:1.8,spin:.8}},
  ice:P=>({L:[{g:merge([part(oct(.3),P.ice,[0,.9,0],[0,0,.08],[1,3.2,1]),part(oct(.2),P.ice,[.3,.5,.1],[0,0,-.4],[1,2.4,1])]),m:'emi'}],c:.35,h:1.8}),
  coral:P=>{const a=[part(cyl(.08,.12,.8,6),'#ffffff',[0,.4,0])];for(let k=0;k<5;k++){const an=k*1.4,d=new V3(Math.cos(an)*.65,1,Math.sin(an)*.65).normalize(),b=new V3(Math.cos(an)*.15,.5+k*.08,Math.sin(an)*.15);a.push(part(cyl(.05,.07,.55,5),'#ffffff',[b.x+d.x*.27,b.y+d.y*.27,b.z+d.z*.27],qTo(d.x,d.y,d.z)));a.push(part(sph(.08,6,4),'#ffffff',[b.x+d.x*.56,b.y+d.y*.56,b.z+d.z*.56]))}return{L:[{g:merge(a),tint:'rainbow'}],c:.3,h:1.1,top:.3}},
  spike:P=>({L:[{g:merge([part(cone(.35,2.2,5),P.spike,[0,1.1,0]),part(cone(.22,1.3,5),P.spike,[.35,.65,.1],[0,0,-.25]),part(cone(.18,1,5),P.spike,[-.3,.5,-.1],[.2,0,.3])])},{g:merge([part(cyl(.5,.55,.08,8),P.hot,[0,.04,0])]),m:'glow'}],c:.4,h:2.2}),
  bulb:P=>({L:[{g:merge([part(cyl(.03,.05,1.4,5),P.stem,[0,.7,0],[0,0,.08]),part(cyl(.02,.03,.8,4),P.stem,[.12,.4,0],[0,0,-.4])])},{g:merge([part(ico(.2,1),P.bulb,[.06,1.45,0]),part(ico(.1),P.bulb,[.28,.78,0])]),m:'glow'}],c:.15,h:1.6}),
  house:P=>({L:[{g:merge([part(box(1.5,1.2,1.3),P.wall,[0,.6,0]),part(cone(1.25,.9,4),P.roof,[0,1.65,0],[0,Math.PI/4,0]),part(box(.4,.7,.06),'#3a2a22',[0,.35,.66]),part(cyl(.1,.1,.6,6),P.wall,[.45,1.8,-.2])])},{g:merge([part(box(.3,.3,.05),P.win,[-.42,.75,.66]),part(box(.3,.3,.05),P.win,[.42,.75,.66]),part(box(.05,.3,.3),P.win,[.76,.75,0]),part(box(.05,.3,.3),P.win,[-.76,.75,0])]),m:'glow'}],c:.95,h:1.75,top:.75}),
  tower:P=>({L:[{g:merge([part(cyl(.7,.85,3,8),P.wall,[0,1.5,0]),part(cone(1,1.2,8),P.roof,[0,3.6,0]),part(cyl(.95,.95,.15,8),P.roof,[0,3,0])])},{g:merge([0,1,2,3,4,5].map(k=>{const an=k/6*TAU;return part(box(.18,.34,.05),P.win,[Math.sin(an)*.74,1.2+(k%2)*1.1,Math.cos(an)*.74],[0,an,0])})),m:'glow'}],c:.9,h:3.05,top:.9}),
  lantern:P=>({L:[{g:merge([part(cyl(.04,.05,1.3,5),'#3a3340',[0,.65,0])])},{g:merge([part(ico(.13),P.win,[0,1.38,0])]),m:'glow'}],c:.12,h:1.4})
};

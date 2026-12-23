/* ---------- world build ---------- */
let W=null;
function buildWorld(D){
  const b=D.b,R=D.R,r=rng(D.seed^0x1234567),C=worldCols(D),pal=C.pal,T=makeTerrain(D),ci=D.ci,camp=!D.pocket&&!D.home;
  const w={D,key:wkey(D),T,C,R,b,group:new G.Group(),colliders:[],islands:[],pads:[],sparks:[],inh:[],spin:[],moons:[],rings:[],seaT:{value:0},life:[],lifts:[],movers:[],chests:[],portals:[],spires:[],poi:[],en:[],proj:[],haz:[],picks:[],rebuild:[],fxs:[]};
  w.g=24;w.jumpV=10;
  w.mStd=new G.MeshStandardMaterial({vertexColors:true,flatShading:false,roughness:.72});w.mEmi=emiMat(.55);w.mGlow=new G.MeshBasicMaterial({vertexColors:true});
  w.pushU={value:new V3(0,999,0)};
  w.mSway=new G.MeshStandardMaterial({vertexColors:true,flatShading:false,roughness:.75});w.mSway.onBeforeCompile=s=>{s.uniforms.uT=w.seaT;s.uniforms.uP=w.pushU;s.vertexShader='uniform float uT;uniform vec3 uP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nvec4 wp0=instanceMatrix*vec4(0.,0.,0.,1.);float ph=wp0.x*.37+wp0.y*.23+wp0.z*.31;float hy=max(0.,position.y);float sw=hy*.07*(sin(uT*1.6+ph)+.5*sin(uT*2.7+ph*1.7));transformed.x+=sw;transformed.z+=sw*.6;\nvec3 dp=wp0.xyz-uP;float dd=length(dp);if(dd<1.6){mat3 im3=mat3(instanceMatrix);vec3 nd2=normalize(dp+vec3(.001));vec3 lp=normalize(vec3(dot(im3[0],nd2),dot(im3[1],nd2),dot(im3[2],nd2)));float k=(1.-dd/1.6)*hy*.55;transformed.x+=lp.x*k;transformed.z+=lp.z*k;transformed.y-=k*.3;}\n#endif')};w.mSway.customProgramCacheKey=()=>'sway2';
  w.mBub=new G.MeshPhongMaterial({color:'#ffffff',emissive:'#3a2a4a',transparent:true,opacity:.32,shininess:140,specular:'#ffffff',depthWrite:false});
  const findLand=(test,m)=>{for(let i=0;i<500;i++){const d=randDir(r);if(T.H(d)>T.seaR+(m||.5)&&(!test||test(d)))return d}for(let i=0;i<120;i++){const d=randDir(r);if(!test||test(d))return d}return randDir(r)};
  const dist=(a,b2)=>a.angleTo(b2)*R;
  const zones=[],far=(d,m)=>zones.every(z=>dist(z,d)>m),zone=(d,i,o)=>{T.flat(d,i,o);zones.push(d);return d};
  let vd=null,sd=null,ed=null,bsd=null,gd=null;const pdirs=[],cdirs=[],ndirs=[];
  if(D.pocket){gd=zone(findLand(null,1),R*.55,R*.85);w.gd=gd;w.village=gd}
  else{
    vd=zone(findLand(null,1.2),4.5,7.5);w.village=vd;
    for(let k=0;k<30&&!sd;k++){const c=offDir(vd,r()*TAU,10.5/R);if(T.H(c)>T.seaR+.3)sd=c}if(!sd)sd=offDir(vd,r()*TAU,10.5/R);zone(sd,3.6,5.8);w.shipDir=sd;
    if(camp&&D.exit&&D.exit!=='home'){ed=zone(findLand(x=>far(x,Math.min(16,R*.9)),.6),3.4,5.8);w.exitDir=ed}
    if(camp&&D.boss){bsd=zone(findLand(x=>far(x,Math.min(15,R*.85)),.6),8.5,12);w.bsd=bsd}
    if(camp)D.games.forEach(()=>pdirs.push(zone(findLand(x=>far(x,10),.6),2.2,3.8)));
    if(camp)for(let k=0;k<D.nests;k++){const cc=T.craters.filter(c=>!c.pit&&far(c.d,11)&&T.H(c.d)>T.seaR+.3);ndirs.push(zone(cc[0]?cc[0].d.clone():findLand(x=>far(x,11),.5),1.6,3))}}
  w.pdirs=pdirs;w.ndirs=ndirs;
  const nIs=D.pocket?0:2+((r()*2)|0);
  for(let i=0;i<nIs;i++){const d=findLand(x=>far(x,9)&&w.islands.every(o=>dist(o.dir,x)>8),.4);w.islands.push({dir:d,base:T.H(d)+6.3+r()*4,rad:2.1+r()*1.1,ph:r()*TAU})}
  w.islands.forEach(is=>{let pd=null;for(let k=0;k<24&&!pd;k++){const c=offDir(is.dir,r()*TAU,(is.rad+2.4)/R);if(T.H(c)>T.seaR+.3&&far(c,5))pd=c}
    if(!pd)pd=offDir(is.dir,r()*TAU,(is.rad+2.4)/R);T.flat(pd,1.3,2.6);w.pads.push({dir:pd,is})});
  let ld=null,lmT=null;if(!D.pocket){lmT=b.id==='verdant'||b.id==='home'?'windmill':pick(r,['arch','monolith','statue','stairs']);ld=findLand(x=>far(x,10)&&w.islands.every(o=>dist(o.dir,x)>7),.6);T.flat(ld,2.6,4.6)}
  if(camp){const hi=w.islands.slice().sort((a,b2)=>b2.base-a.base)[0];cdirs.push(hi?{isl:hi}:{dir:findLand(x=>far(x,8),.6)});const c2=findLand(x=>far(x,9)&&w.islands.every(o=>dist(o.dir,x)>5),.6);T.flat(c2,1,2);cdirs.push({dir:c2});zones.push(c2)}
  // terrain
  const det=Math.round(clamp(R*1.75,22,48)*(isMobile?.95:1));
  const tm=new G.Mesh(terrainGeo(T,det,C,r),new G.MeshStandardMaterial({vertexColors:true,flatShading:false,roughness:.88}));tm.receiveShadow=true;w.group.add(tm);w.terr=tm;
  const sm=new G.MeshStandardMaterial({color:C.sea,transparent:!b.lava,opacity:b.lava?1:.82,roughness:.08,metalness:.1,flatShading:false,emissive:C.sea,emissiveIntensity:b.seaGlow||0});
  sm.onBeforeCompile=s=>{s.uniforms.uT=w.seaT;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec3 nd=normalize(position);float wv=sin(position.x*.9+uT*1.3)+sin(position.y*1.1-uT*1.1)+sin(position.z*.8+uT*.9);transformed+=nd*wv*.07;')};
  sm.customProgramCacheKey=()=>'sea';
  const sea=new G.Mesh(ico(T.seaR,isMobile?14:20),sm);sea.receiveShadow=true;w.group.add(sea);w.sea=sea;
  w.atm=new G.Mesh(new G.SphereGeometry(R*1.5,48,32),fresnelMat(C.skyD[1],0));w.atm.material.side=G.BackSide;w.group.add(w.atm);
  // sky
  const sky=new G.Mesh(new G.SphereGeometry(700,32,20),new G.ShaderMaterial({side:G.BackSide,depthWrite:false,fog:false,
    uniforms:{tD:{value:new G.Color(C.skyD[0])},hD:{value:new G.Color(C.skyD[1])},tN:{value:new G.Color(C.skyN[0])},hN:{value:new G.Color(C.skyN[1])},sc:{value:new G.Color(C.sun)},sun:{value:new V3(1,0,0)},up:{value:new V3(0,1,0)},day:{value:1},cl:{value:0}},
    vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec3 tD,hD,tN,hN,sc,sun,up;uniform float day,cl;varying vec3 vP;void main(){vec3 d=normalize(vP);float h=dot(d,up);vec3 tp=mix(tN,tD,day),hr=mix(hN,hD,day);vec3 col=mix(hr,tp,smoothstep(-.05,.65,h));col=mix(col,hr*.55,smoothstep(0.,-.6,h));col=mix(col,vec3(dot(col,vec3(.3,.5,.2)))*.7+vec3(.03,.035,.045),cl*.5);float s=max(dot(d,sun),0.);col+=(1.-cl*.7)*sc*(pow(s,700.)*3.+pow(s,48.)*.3+pow(s,6.)*.1*day);gl_FragColor=vec4(col*.86,1.);}'}));
  sky.renderOrder=-10;sky.frustumCulled=false;w.group.add(sky);w.sky=sky;
  const sg=new G.BufferGeometry(),sp=new Float32Array(1600*3),scol=new Float32Array(1600*3),tc=new G.Color();for(let i=0;i<1600;i++){const d=randDir(r).multiplyScalar(650);sp.set([d.x,d.y,d.z],i*3);tc.setHSL(.55+r()*.5,.5,.75+r()*.25);scol.set([tc.r,tc.g,tc.b],i*3)}
  sg.setAttribute('position',new G.BufferAttribute(sp,3));sg.setAttribute('color',new G.BufferAttribute(scol,3));w.stars=new G.Points(sg,new G.PointsMaterial({vertexColors:true,size:1.8,sizeAttenuation:false,transparent:true,opacity:.8,depthWrite:false,fog:false}));w.stars.frustumCulled=false;w.group.add(w.stars);
  w.starMin=['void','city','candy','frost','ruin'].includes(b.id)||D.pocket?.35:.08;
  // the world around this one: shell lines of the bigger world outside
  if(ci>0||D.pocket){const PD=D.pocket?D.camp:CAMP[ci-1],pc=BIOMES.find(x=>x.id===PD.b).glow;
    const sh=new G.LineSegments(new G.EdgesGeometry(new G.IcosahedronGeometry(560,2)),new G.LineBasicMaterial({color:pc,transparent:true,opacity:.05,fog:false,depthWrite:false}));sh.frustumCulled=false;w.group.add(sh);w.shell=sh;
    for(let k=0;k<2;k++){const ring=new G.Mesh(tor(440+k*50,1.4+k,6,160),new G.MeshBasicMaterial({color:pc,transparent:true,opacity:.16,fog:false,depthWrite:false}));ring.rotation.set(r()*TAU,r()*TAU,0);ring.frustumCulled=false;w.group.add(ring);w.rings.push({m:ring,s:(r()-.5)*.02})}}
  // big planet hanging in the sky + nebula glows
  {const gp=new G.Group(),pr=60+r()*40,col=new G.Color(C.glow).offsetHSL(.4,0,-.1),pm=new G.Mesh(new G.SphereGeometry(pr,32,20),new G.MeshStandardMaterial({color:col,roughness:.9,emissive:col,emissiveIntensity:.18,fog:false}));gp.add(pm);
    if(r()<.7){const rg=new G.Mesh(new G.RingGeometry(pr*1.35,pr*2,64),new G.MeshBasicMaterial({color:new G.Color(C.glow),transparent:true,opacity:.35,side:G.DoubleSide,fog:false,depthWrite:false}));rg.rotation.x=1.2;rg.rotation.y=.3;gp.add(rg)}
    gp.position.copy(randDir(r).multiplyScalar(520));gp.traverse(o=>o.frustumCulled=false);w.group.add(gp);w.skyPlanet=gp}
  ['#6a4cff','#2fb8ff','#ff5fa8'].forEach(c=>{const s=glowSprite(c,520,.12);s.material.fog=false;s.position.copy(randDir(r).multiplyScalar(620));w.group.add(s)});
  for(let k=0;k<D.moons;k++){const m=new G.Mesh(ico(R*(.07+r()*.06),2),new G.MeshStandardMaterial({color:k%2?C.peak:C.pal.rock2,flatShading:true,roughness:.9}));w.group.add(m);
    w.moons.push({m,ax:randDir(r),dist:R*(2.4+k*.9+r()*.5),sp:(.02+r()*.03)*(r()<.5?-1:1),ph:r()*TAU,ref:randDir(r)})}
  // props
  const forest=makeNoise(D.seed^0x777),area=Math.pow(R/24,2)*(isMobile?.7:1)*(D.pocket?.45:1);
  const near=d=>{if(vd&&dist(d,vd)<8)return true;if(sd&&dist(d,sd)<6.2)return true;if(ed&&dist(d,ed)<5.5)return true;if(bsd&&dist(bsd,d)<12.5)return true;if(gd&&dist(gd,d)<R*.6)return true;
    for(const p of pdirs)if(dist(p,d)<3.8)return true;for(const n of ndirs)if(dist(n,d)<3)return true;for(const p of w.pads)if(dist(p.dir,d)<2.2)return true;for(const c of cdirs)if(c.dir&&dist(c.dir,d)<2)return true;return ld?dist(ld,d)<(lmT==='arch'?5.5:4):false};
  for(const[type,cnt]of b.props){const def=PROPS[type](pal),big=def.c>0,N=Math.round(cnt*area),list=[],wet=b.wet&&b.wet[type];
    def.L.forEach(L=>L.g.dispose());
    for(let t=0;list.length<N&&t<N*14;t++){const d=randDir(r),h=T.H(d);if(!wet&&h<T.seaR+.12)continue;if(wet&&h<T.seaR-1.2)continue;if(near(d))continue;
      if(big&&r()>smooth(-.25,.35,forest(d.x*2.2,d.y*2.2,d.z*2.2)))continue;list.push({d,h,s:(.75+r()*.6),yaw:r()*TAU})}
    addInst(w,type,list,pal,false)}
  // village + natives
  if(vd){const houses=[],lant=[],nh=5+((r()*4)|0);
    for(let k=0;k<nh;k++){const a=k/nh*TAU+r()*.4,d=offDir(vd,a,(3.6+r()*2.4)/R),h=T.H(d);if(h<T.seaR+.2)continue;houses.push({d,h,s:.9+r()*.3,f:toward(d,vd)})}
    for(let k=0;k<4;k++){const d=offDir(vd,k/4*TAU+.4,2.3/R);lant.push({d,h:T.H(d),s:1,yaw:0})}
    const td=offDir(vd,r()*TAU,7/R);if(T.H(td)>T.seaR+.2&&!D.home)addInst(w,b.hut==='sky'?'sky':b.hut==='block'?'block':'tower',[{d:td,h:T.H(td),s:1,f:toward(td,vd)}],pal,false);
    addInst(w,b.hut||'house',houses,pal,false);addInst(w,'lantern',lant,pal,false)}
  // islands + pads
  w.islands.forEach(is=>{const rd=is.rad,g=merge([part(cyl(rd,rd*.82,.6,9),C.g[2],[0,-.3,0]),part(cone(rd*.82,rd*1.7,9),C.rock,[0,-.6-rd*.85,0],[Math.PI,0,0]),part(dod(rd*.35),C.rock,[rd*.3,-rd*1.1,rd*.1]),part(ico(.55),pal.leaf,[rd*.45,.45,-rd*.3]),part(ico(.35),pal.leaf2,[rd*.62,.25,-rd*.05])]);
    const m=new G.Mesh(g,w.mStd);m.castShadow=m.receiveShadow=true;const rim=new G.Mesh(tor(rd*.98,.05,4,28),new G.MeshBasicMaterial({color:C.glow,transparent:true,opacity:.55}));rim.rotation.x=Math.PI/2;m.add(rim);
    place(m,is.dir,is.base);is.mesh=m;is.top=is.base;w.group.add(m)});
  w.pads.forEach(p=>{const h=T.H(p.dir),m=new G.Mesh(merge([part(cyl(1,1.15,.3,14),'#2b2f3e',[0,.15,0]),part(cyl(.8,.8,.06,14),C.glow,[0,.33,0]),part(cone(.25,.3,3),'#ffffff',[0,.42,0])]),emiMat(.6));
    place(m,p.dir,h);w.group.add(m);p.h=h;p.m=m;const s=glowSprite(C.glow,2.6,.5);s.position.copy(p.dir).multiplyScalar(h+.5);w.group.add(s)});
  // landmark
  if(ld){const lh=T.H(ld);w.landmark=lmT;
    if(lmT==='windmill'){const g=new G.Group();place(g,ld,lh-.1);w.group.add(g);const m=new G.Mesh(merge([part(cyl(.9,1.3,5.5,8),pal.wall,[0,2.75,0]),part(cone(1.3,1.6,8),pal.roof,[0,6.3,0]),part(box(.5,.9,.1),'#5a3a2a',[0,.45,1.15])]),w.mStd);m.castShadow=true;g.add(m);
      const hub=new G.Group();hub.position.set(0,5.2,1.05);g.add(hub);for(let k=0;k<4;k++){const bl=new G.Mesh(merge([part(box(.5,3,.06),'#f4efe2',[0,1.7,0]),part(box(.06,3.2,.1),'#7a5236',[0,1.6,.05])]),w.mStd);bl.rotation.z=k*Math.PI/2;bl.castShadow=true;hub.add(bl)}
      w.life.push({k:'spin',o:hub,ax:'z',sp:.9});w.colliders.push({p:ld.clone().multiplyScalar(lh),d:ld,r:1.2,h:5.5,top:1,rad:lh+5.5})}
    else if(lmT==='arch'){const m=new G.Mesh(merge([part(tor(3.2,.5,8,26,Math.PI),C.peak),part(tor(3.2,.2,6,26,Math.PI),C.glow,[0,0,.42])]),w.mEmi);m.castShadow=true;place(m,ld,lh-.2);w.group.add(m);
      [-3.2,3.2].forEach(x=>{const p=new V3(x,0,0).applyQuaternion(m.quaternion).add(m.position);const d=p.clone().normalize();w.colliders.push({p,d,r:.6,h:1.5,top:0,rad:p.length()+1.5})})}
    else if(lmT==='monolith'){const m=new G.Mesh(merge([part(box(1.4,7,.5),'#15151c',[0,3.5,0]),part(box(.12,6,.52),C.glow,[0,3.6,0]),part(box(.6,.6,.6),'#15151c',[1.4,5.5,0],[.5,.3,.2])]),emiMat(.5,{roughness:.2,metalness:.4}));m.castShadow=true;place(m,ld,lh);w.group.add(m);
      w.colliders.push({p:ld.clone().multiplyScalar(lh),d:ld,r:.9,h:7,top:.75,rad:lh+7})}
    else if(lmT==='statue'){const sp2=speciesGeo(D.civ),m=new G.Mesh(sp2.geo,new G.MeshStandardMaterial({color:C.peak,flatShading:true,roughness:.8}));m.scale.setScalar(4.2);m.castShadow=true;place(m,ld,lh-.1);w.group.add(m);
      const hh=(sp2.hy+sp2.hr)*4.2;w.colliders.push({p:ld.clone().multiplyScalar(lh),d:ld,r:1.6,h:hh,top:1.3,rad:lh+hh})}
    else{const n=8;for(let k=0;k<n;k++){const d=offDir(ld,k*.95,2.1/R),is={dir:d,base:T.H(ld)+1.35*(k+1),rad:.95,ph:k*.7,stair:true};
      const m=new G.Mesh(merge([part(cyl(.95,.75,.35,8),k===n-1?C.glow:C.peak,[0,-.17,0]),part(cone(.7,.9,8),C.rock,[0,-.8,0],[Math.PI,0,0])]),k===n-1?w.mEmi:w.mStd);m.castShadow=true;place(m,d,is.base);is.mesh=m;is.top=is.base;w.group.add(m);w.islands.push(is)}}}
  // natives
  if(vd&&D.civ&&(D.camp?D.camp.folk:true)){const sp3=speciesGeo(D.civ),imat=new G.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.55});w.species=sp3;
    const pool=D.home?['You came back! We kept your room exactly how you left it.','We heard you went inside the inside of things. Was it nice?','Your ship looks new. Did you get taller?','Welcome home. We made soup.']:D.camp.lines,ni=7+((r()*4)|0);
    for(let k=0;k<=ni;k++){const elder=k===0,d=elder?offDir(vd,r()*TAU,.8/R):offDir(vd,r()*TAU,(1.5+r()*4)/R),m=D.home?buildAlien({skin:(k+3)%SKINS.length,eyes:k%2,hat:[0,1,2,3,9][k%5],acc:k%3,char:['pip','mochi','nova','gil','zib'][k%5]},1).g:(nativeModel(D.camp&&D.camp.id,k)||new G.Mesh(sp3.geo,imat)),s=elder?1.35:.85+r()*.3;
      m.castShadow=true;m.scale.setScalar(s);
      if(elder&&!D.home){const hat=new G.Mesh(merge([part(cone(.24,.5,8),'#ffd25a',[0,.25,0]),part(cyl(.34,.34,.04,12),'#ffd25a')]),w.mStd);hat.position.y=(m.userData.top||sp3.hy+sp3.hr)-.04;m.add(hat)}
      let l1=(r()*pool.length)|0,l2=(l1+1+((r()*(pool.length-1))|0))%pool.length;
      const f=new V3();tangent(d,_x,f);w.inh.push({m,dir:d.clone(),fwd:f,face:f.clone(),speed:0,timer:r()*3,s,elder,lines:[pool[l1],pool[l2]],li:0,met:false,ph:r()*TAU,hop:0,cheer:0});w.group.add(m)}}
  // sparks
  if(D.sparks){const got=new Set(S.got[w.key]||[]),spots=[],total=D.sparks;
    const hiIs=w.islands.filter(i=>!i.stair).sort((a,b)=>b.base-a.base)[0];w.islands.filter(i=>!i.stair&&i!==hiIs).forEach(is=>spots.push({dir:offDir(is.dir,r()*TAU,Math.min(.8,is.rad*.35)/R),isl:is,off:1.1}));
    const st=w.islands.filter(i=>i.stair);if(st.length)spots.push({dir:st[st.length-1].dir,isl:st[st.length-1],off:1.1});
    if(vd){const vs=offDir(vd,r()*TAU,5/R);spots.push({dir:vs,alt:T.H(vs)+1.2});const vs2=offDir(sd,r()*TAU,7/R);spots.push({dir:vs2,alt:T.H(vs2)+1.2})}
    for(let t=0;spots.length<total&&t<500;t++){let best=null,bh=-1;for(let k=0;k<6;k++){const d=randDir(r),h=T.H(d);if(h>T.seaR+.3&&h>bh&&spots.every(s=>dist(s.dir,d)>(t<300?8:5))&&(!bsd||dist(bsd,d)>12.5)&&(!vd||dist(vd,d)>6)&&(!sd||dist(sd,d)>5)){best=d;bh=h}}if(best)spots.push({dir:best,alt:bh+1.1})}
    while(spots.length<total){const d=randDir(r);spots.push({dir:d,alt:Math.max(T.H(d),T.seaR)+1.1})}
    w.sTotal=total;w.got=0;
    spots.slice(0,total).forEach((s,i)=>{if(got.has(i)){w.got++;return}const g=sparkMesh(true);place(g,s.dir,s.alt||0);w.group.add(g);w.sparks.push(Object.assign(s,{i,g,c:g.userData.core,taken:false,ph:r()*TAU}))})}
  else{w.sTotal=0;w.got=0}
  w.need=D.need||0;
  if(!D.pocket){buildShip(w);if(camp)buildExit(w);buildChests(w,cdirs);buildPortals(w);buildGloom(w);buildArena(w)}
  buildLife(w,r);
  // ambient particles
  const pk=b.part,pc={fire:'#d9ff7a',dust:'#ffe0b0',motes:C.glow,spray:'#ffffff',embers:'#ff8a3a',spores:C.pal.spot,bubbles:'#c8faff',snow:'#ffffff'}[pk],pn=Math.round((pk==='snow'?380:200)*(isMobile?.7:1));
  const pg=new G.BufferGeometry(),pp=new Float32Array(pn*3);pg.setAttribute('position',new G.BufferAttribute(pp,3));
  const pts=new G.Points(pg,new G.PointsMaterial({map:glowTex,color:pc,size:pk==='snow'?.24:pk==='fire'?.16:.2,transparent:true,opacity:.7,blending:pk==='snow'?G.NormalBlending:G.AdditiveBlending,depthWrite:false}));
  pts.frustumCulled=false;w.group.add(pts);w.parts={pts,pos:pp,vel:new Float32Array(pn*3),n:pn,kind:pk,init:false};
  buildSky2(w,r);
  w.ctx={w:D.name,need:w.need,c:D.civ?D.civ.name:''};
  scene.add(w.group);
  return w;
}
/* sparks: gold four-point stars with a dark outline so they read on bright worlds */
const SPARKG=(()=>{const s=new G.Shape();for(let i=0;i<8;i++){const a=i/8*TAU+Math.PI/2,rr=i%2?.12:.34;i?s.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):s.moveTo(Math.cos(a)*rr,Math.sin(a)*rr)}const g=new G.ExtrudeGeometry(s,{depth:.1,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:1});g.center();return g})();
const SPARKM=new G.MeshBasicMaterial({color:'#ffe066'}),SPARKO=new G.MeshBasicMaterial({color:'#2a1f4a',side:G.BackSide});
function sparkMesh(beamOn){const g=new G.Group(),c=new G.Group();const m=new G.Mesh(SPARKG,SPARKM),o=new G.Mesh(SPARKG,SPARKO);o.scale.setScalar(1.28);c.add(o,m);g.add(c,glowSprite('#ffe27a',1.5,.75));
  const halo=new G.Mesh(tor(.5,.025,6,32),new G.MeshBasicMaterial({color:'#fff2a8',transparent:true,opacity:.6}));g.add(halo);g.userData.halo=halo;
  if(beamOn){const bm=beam('#ffe27a',9,.04,.28);g.add(bm)}g.userData.core=c;return g}

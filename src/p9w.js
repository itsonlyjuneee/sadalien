
/* ---------- clouds + weather ---------- */
function buildSky2(w,r){
  const R=w.R,cn=Math.round((isMobile?7:10)+R*.4),geo=ico(1,1),list=[];
  for(let k=0;k<cn;k++){const d=randDir(r),alt=R+7+r()*5+R*.12,n=3+((r()*3)|0),f=new V3(),x=new V3();tangent(d,x,f);
    for(let j=0;j<n;j++){const s=1.1+r()*1.4,o=(j-(n-1)/2)*1.5;const p=d.clone().multiplyScalar(alt).addScaledVector(x,o+(r()-.5)*.6).addScaledVector(f,(r()-.5)*1.2).addScaledVector(d,(r()-.3)*.6);list.push({p,s,sy:.62+r()*.2,d})}}
  w.cloudM=new G.MeshStandardMaterial({color:'#ffffff',flatShading:false,roughness:1,transparent:true,opacity:.86,emissive:'#5a6070',emissiveIntensity:.35});
  const im=new G.InstancedMesh(geo,w.cloudM,list.length);im.frustumCulled=false;im.castShadow=true;const m=new G.Matrix4(),q=new G.Quaternion();
  list.forEach((c,i)=>{q.setFromUnitVectors(YV,c.d);m.compose(c.p,q,new V3(c.s,c.s*c.sy,c.s));im.setMatrixAt(i,m)});w.clouds=new G.Group();w.clouds.add(im);w.group.add(w.clouds);
  if(w.b.id==='frost'||w.b.id==='void'){const am=new G.ShaderMaterial({transparent:true,depthWrite:false,blending:G.AdditiveBlending,side:G.DoubleSide,fog:false,uniforms:{t:w.seaT,o:{value:0}},
    vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float t,o;varying vec2 vU;void main(){float x=vU.x*40.;float w=sin(x+t*.4)*.5+sin(x*2.3-t*.7)*.3+sin(x*.7+t*.2)*.4;float b=smoothstep(.0,.35,vU.y)*smoothstep(1.,.45,vU.y+w*.12);vec3 c=mix(vec3(.2,1.,.6),vec3(.7,.3,1.),vU.y+w*.2);gl_FragColor=vec4(c*b,b*o*.75);}'});
    w.aur=new G.Mesh(new G.SphereGeometry(600,96,12,0,TAU,Math.PI*.12,Math.PI*.22),am);w.aur.frustumCulled=false;w.aur.rotation.set(r()*TAU,0,r()*TAU);w.group.add(w.aur)}
  const N=isMobile?320:460,lg=new G.BufferGeometry(),lp=new Float32Array(N*6);lg.setAttribute('position',new G.BufferAttribute(lp,3));
  const lines=new G.LineSegments(lg,new G.LineBasicMaterial({color:'#cfe6ff',transparent:true,opacity:0,depthWrite:false}));lines.frustumCulled=false;w.group.add(lines);
  const FN=isMobile?380:560,fg=new G.BufferGeometry(),fp=new Float32Array(FN*3),fc=new Float32Array(FN*3);fg.setAttribute('position',new G.BufferAttribute(fp,3));fg.setAttribute('color',new G.BufferAttribute(fc,3));
  const flakes=new G.Points(fg,new G.PointsMaterial({map:glowTex,vertexColors:true,size:.28,transparent:true,opacity:0,depthWrite:false}));flakes.frustumCulled=false;w.group.add(flakes);
  w.wx={list:w.D.wx,cur:null,k:0,cl:0,fog:0,t:25+r()*30,on:false,lines,lp,N,flakes,fp,fc,FN,init:false};
}
const WXC={snow:'#ffffff',blizzard:'#ffffff',sand:'#e8c38a',ash:'#ff9a4a',sprinkle:null,spore:'#ff9cf2'};const WXN={rain:'Rain',sand:'Sandstorm',snow:'Snow',sprinkle:'Sprinkles',data:'Data rain',ash:'Ash'};
function updWeather(dt){
  const w=W,x=w.wx;if(!x||!x.list.length)return;x.t-=dt;
  if(x.t<=0){if(!x.on){x.on=true;x.cur=x.list[(Math.random()*x.list.length)|0];x.t=50+Math.random()*40;x.init=false}else{x.on=false;x.t=60+Math.random()*60}}
  x.k=lerp(x.k,x.on?1:0,damp(.12,dt));if(!x.on&&x.k<.01)x.cur=null;const m=x.cur,k=x.k;
  x.cl=k*({rain:.3,data:.2,storm:.45,sand:.25,blizzard:.35,snow:.15,ash:.25,steam:.2,meteor:.08,spore:.1}[m]||0);
  x.fog=k*({sand:.45,blizzard:.45,steam:.35,storm:.2,rain:.1,snow:.12}[m]||0);
  const up=PL.pos.clone().normalize(),pr=PL.pos.length(),T=w.T,wind=_w.crossVectors(up,YV).normalize();if(wind.lengthSq()<.1)wind.set(1,0,0);
  const rain=m==='rain'||m==='storm'||m==='data',fl=!!m&&!rain&&m in WXC;
  x.lines.material.opacity=rain?k*.32:0;x.lines.material.color.set(m==='data'?'#5ff6ff':'#cfe6ff');x.flakes.material.opacity=fl?k*.7:0;
  if(rain){const lp=x.lp;for(let i=0;i<x.N;i++){const j=i*6;let hx=lp[j],hy=lp[j+1],hz=lp[j+2];let l=Math.hypot(hx,hy,hz);
      if(!x.init||l<pr-4||Math.hypot(hx-PL.pos.x,hy-PL.pos.y,hz-PL.pos.z)>26){const d=_d.copy(up).addScaledVector(randDir(Math.random),Math.random()*18/w.R).normalize(),a=pr+3+Math.random()*16;hx=d.x*a;hy=d.y*a;hz=d.z*a;l=a}
      const s=(m==='storm'?26:20)*dt/l;hx-=hx*s-wind.x*dt*(m==='storm'?4:1.5);hy-=hy*s-wind.y*dt*(m==='storm'?4:1.5);hz-=hz*s-wind.z*dt*(m==='storm'?4:1.5);
      const q=.75/l;lp[j]=hx;lp[j+1]=hy;lp[j+2]=hz;lp[j+3]=hx+hx*q;lp[j+4]=hy+hy*q;lp[j+5]=hz+hz*q}
    x.lines.geometry.attributes.position.needsUpdate=true;x.init=true}
  if(fl){const fp=x.fp,fc=x.fc,c=new G.Color();const sp={snow:[1.5,1],blizzard:[2,9],sand:[.3,11],ash:[1.1,1],sprinkle:[2.2,1],spore:[-.4,1.2]}[m];
    if(!x.init){for(let i=0;i<x.FN;i++){if(m==='sprinkle')c.setHSL(Math.random(),.8,.65);else c.set(WXC[m]);fc[i*3]=c.r;fc[i*3+1]=c.g;fc[i*3+2]=c.b}x.flakes.geometry.attributes.color.needsUpdate=true;x.flakes.material.size=m==='sand'?.18:m==='blizzard'?.22:.3}
    for(let i=0;i<x.FN;i++){const j=i*3;let px=fp[j],py=fp[j+1],pz=fp[j+2];const l=Math.hypot(px,py,pz)||1;
      if(!x.init||l<pr-3||l>pr+16||Math.hypot(px-PL.pos.x,py-PL.pos.y,pz-PL.pos.z)>20){const d=_d.copy(up).addScaledVector(randDir(Math.random),Math.random()*16/w.R).normalize(),a=pr+(sp[0]>0?2+Math.random()*12:-1+Math.random()*6);px=d.x*a;py=d.y*a;pz=d.z*a}
      else{const f=sp[0]*dt/l,wb=Math.sin(clock*2+i)*.6*dt;px+=-px*f+wind.x*sp[1]*dt+wb;py+=-py*f+wind.y*sp[1]*dt;pz+=-pz*f+wind.z*sp[1]*dt-wb}
      fp[j]=px;fp[j+1]=py;fp[j+2]=pz}
    x.flakes.geometry.attributes.position.needsUpdate=true;x.init=true}
  if(cine.k!=='play'||w.D.home||w.D.pocket)return;const pd=up;
  if(m==='storm'&&k>.7){x.lt=(x.lt===undefined?3:x.lt)-dt;if(x.lt<=0){x.lt=2.4+Math.random()*3.4;addHazard('bolt',Math.random()<.45?pd.clone():offDir(pd,Math.random()*TAU,(2+Math.random()*8)/w.R),1.1)}}
  if(m==='meteor'&&k>.6){x.mt=(x.mt===undefined?2:x.mt)-dt;if(x.mt<=0){x.mt=1.8+Math.random()*3;addHazard('meteor',Math.random()<.35?pd.clone():offDir(pd,Math.random()*TAU,(3+Math.random()*10)/w.R),1.8)}}
}
function addHazard(type,dir,tt){const w=W,h=Math.max(w.T.H(dir),w.T.seaR),rad=type==='bolt'?2.2:2.6;
  const ring=new G.Mesh(tor(rad,.07,6,40),new G.MeshBasicMaterial({color:type==='bolt'?'#bfe8ff':'#ff7a2a',transparent:true,opacity:.8,blending:G.AdditiveBlending,depthWrite:false}));place(ring,dir,h+.12);ring.rotateX(Math.PI/2);w.group.add(ring);
  const hz={type,dir,h,t:0,tt,ring,rad};if(type==='meteor'){const g=new G.Group();g.add(new G.Mesh(dod(.55),new G.MeshStandardMaterial({color:'#3a2a22',emissive:'#ff5a1a',emissiveIntensity:.8,flatShading:true})),glowSprite('#ff7a2a',3.4,.9));w.group.add(g);hz.obj=g;SFX.meteor()}else SFX.tele();w.haz.push(hz)}
function updHaz(dt){const w=W;for(let i=w.haz.length-1;i>=0;i--){const z=w.haz[i];z.t+=dt;const f=z.t/z.tt;
  if(z.type==='ring'){const s=.5+f*6.5;z.m.scale.set(s,s,s);z.m.material.opacity=.9*(1-f);if(f>=1){w.group.remove(z.m);disposeObj(z.m);w.haz.splice(i,1)}continue}
  if(z.type==='pring'){const s=.5+f*z.r;z.m.scale.set(s,s,s);z.m.material.opacity=.9*(1-f);if(z.dmg)for(const e of [...w.en]){if(z.hits.has(e))continue;if(Math.abs(e.dir.angleTo(z.dir)*w.R-s)<.8){z.hits.add(e);hitEnemy(e,z.dmg,z.dir.clone().multiplyScalar(w.R),'hammer');e.stun=Math.max(e.stun,.8)}}
    if(f>=1){w.group.remove(z.m);disposeObj(z.m);w.haz.splice(i,1)}continue}
  if(z.type==='vortex'){z.ring.rotation.z+=dt*8;z.m.scale.setScalar((1+Math.sin(z.t*20)*.1)*(1-.3*f));
    z.disk.rotation.z-=dt*4;[...w.en].forEach(e=>{if(e.m.g.position.distanceTo(z.pos)<z.rad)e.dir.lerp(_t.copy(z.pos).normalize(),damp(2.5,dt)).normalize()});GEMS.forEach(sd=>{if(sd.life>0&&sd.p.distanceTo(z.pos)<z.rad)sd.p.lerp(z.pos,damp(3,dt))});
    if(Math.random()<dt*30)puff(_t.copy(z.pos).add(_n.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(6)),'#c58bff',1,1,.4,.4);
    if(f>=1){const dm=4+2*z.lv;[...w.en].forEach(e=>{if(e.m.g.position.distanceTo(z.pos)<z.rad*.7)hitEnemy(e,dm,z.pos,'hole')});if(w.boss&&w.boss.live)bossHit(z.pos,z.rad*.6,2+z.lv,'hole');if(w.mg&&w.mg.hitAt)w.mg.hitAt(z.pos,z.rad*.6,'hole');
      (w.spires||[]).forEach(sp=>{if(!sp.dead&&sp.g.position.distanceTo(z.pos)<z.rad*.75)hitSpire(sp,4)});hitProps(z.pos,z.rad*.55,4);SFX.implode();puff(z.pos,'#c58bff',30,7,.7,.7);PL.shake=Math.max(PL.shake,.35);w.group.remove(z.m);disposeObj(z.m);w.haz.splice(i,1)}continue}
  if(z.type==='flash'){z.m.material.opacity=1-f;if(f>=1){w.group.remove(z.m);disposeObj(z.m);w.haz.splice(i,1)}continue}
  z.ring.material.opacity=.4+.5*Math.abs(Math.sin(z.t*(8+f*14)));const sc=1+Math.sin(z.t*10)*.04;z.ring.scale.set(sc,sc,sc);
  if(z.obj){z.obj.position.copy(z.dir).multiplyScalar(z.h+.4+42*(1-f)*(1-f));z.obj.rotation.x+=dt*4;if(Math.random()<dt*40)puff(z.obj.position,'#ff9a4a',1,1,.9,.5)}
  if(f>=1){const at=z.dir.clone().multiplyScalar(z.h),dp=at.distanceTo(PL.pos);
    if(z.type==='bolt'){const pts=[],up=z.dir,x=new V3(),y=new V3();tangent(up,x,y);let p=at.clone().addScaledVector(up,30);pts.push(p.clone());for(let k=1;k<=10;k++){const q=at.clone().addScaledVector(up,30*(1-k/10)).addScaledVector(x,(Math.random()-.5)*(k<10?1.6:0)).addScaledVector(y,(Math.random()-.5)*(k<10?1.6:0));pts.push(p.clone(),q.clone());p=q}pts.pop();
      const ln=new G.LineSegments(new G.BufferGeometry().setFromPoints(pts),new G.LineBasicMaterial({color:'#ffffff',transparent:true,opacity:1}));ln.frustumCulled=false;w.group.add(ln);w.haz.push({type:'flash',m:ln,t:0,tt:.25});
      w.flash=1;SFX.zapB();later(.2+Math.random()*.7,()=>SFX.thunder());puff(at,'#bfe8ff',16,5,.5,.5);buzz(30)}
    else{SFX.boom();puff(at,'#ff7a2a',26,6,.8,.8);puff(at,'#5a4a40',14,3,1,1.2);if(dp<12)PL.shake=Math.max(PL.shake,.6*(1-dp/12));w.group.remove(z.obj);disposeObj(z.obj);}
    if(dp<z.rad+.2)hurt(1,at);[...w.en].forEach(e=>{if(e.m.g.position.distanceTo(at)<z.rad+.5)hitEnemy(e,3,at)});hitProps(at,z.rad*.8,3);if(z.onHit)z.onHit(at);
    w.group.remove(z.ring);disposeObj(z.ring);w.haz.splice(i,1)}}}
